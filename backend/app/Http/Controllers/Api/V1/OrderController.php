<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\StockMovement;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class OrderController extends Controller
{
    public function index()
{
    $orders = Order::with(['user', 'customer', 'items.product'])
        ->latest()
        ->get();

    return response()->json([
        'data' => $orders,
    ]);
}

public function show(Order $order)
{
    $order->load(['user', 'customer', 'items.product']);

    return response()->json([
        'data' => $order,
    ]);
}
public function updateStatus(Request $request, Order $order)
{
    $validated = $request->validate([
        'status' => ['required', 'in:pending,completed,cancelled'],
    ]);

    $newStatus = $validated['status'];

    if ($order->status === $newStatus) {
        return response()->json([
            'message' => 'Order is already in this status.',
            'data' => $order->fresh()->load([
                'user',
                'customer',
                'items.product',
            ]),
        ]);
    }

    if ($order->status === 'cancelled') {
        return response()->json([
            'message' => 'A cancelled order cannot be changed.',
        ], 422);
    }

    if ($order->status === 'completed' && $newStatus === 'pending') {
        return response()->json([
            'message' => 'A completed order cannot be changed back to pending.',
        ], 422);
    }

    DB::transaction(function () use ($order, $newStatus, $request) {

        if ($newStatus === 'cancelled') {

            foreach ($order->items as $item) {

                $product = Product::where('id', $item->product_id)
                    ->lockForUpdate()
                    ->firstOrFail();

                $product->increment('stock_quantity', $item->quantity);

                StockMovement::create([
                    'product_id' => $product->id,
                    'user_id' => $request->user()->id,
                    'type' => 'in',
                    'quantity' => $item->quantity,
                    'reference' => $order->order_number,
                    'notes' => 'Stock restored because order was cancelled.',
                ]);
            }
        }

        $order->update([
            'status' => $newStatus,
        ]);
});

    return response()->json([
        'message' => 'Order status updated successfully.',
        'data' => $order->fresh()->load([
            'user',
            'customer',
            'items.product',
        ]),
    ]);
}


    /**
     * Create a new order.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'customer_id'=>['nullable','integer','exists:customers,id'],
            'items' => ['required', 'array', 'min:1'],

            'items.*.product_id' => [
                'required',
                'integer',
                'exists:products,id',
            ],

            'items.*.quantity' => [
                'required',
                'integer',
                'min:1',
            ],

            'discount' => [
                'sometimes',
                'numeric',
                'min:0',
            ],

            'tax' => [
                'sometimes',
                'numeric',
                'min:0',
            ],

            'notes' => [
                'nullable',
                'string',
            ],
        ]);

        $order = DB::transaction(function () use ($validated, $request) {

            $subtotal = 0;

            $discount = $validated['discount'] ?? 0;

            $tax = $validated['tax'] ?? 0;

            $orderNumber = 'ORD-' . strtoupper(uniqid());

            $order = Order::create([
                'user_id' => $request->user()->id,
                'customer_id' => $validated['customer_id'] ?? null,
                'order_number' => $orderNumber,
                'subtotal' => 0,
                'discount' => $discount,
                'tax' => $tax,
                'total' => 0,
                'status' => 'pending',
                'notes' => $validated['notes'] ?? null,
            ]);

            foreach ($validated['items'] as $item) {

                $product = Product::where('id', $item['product_id'])
                    ->lockForUpdate()
                    ->firstOrFail();

                if (!$product->is_active) {
                    abort(422, "Product {$product->name} is inactive.");
                }

                if ($product->stock_quantity < $item['quantity']) {
                    abort(
                        422,
                        "Insufficient stock for product: {$product->name}."
                    );
                }

                $quantity = $item['quantity'];

                $unitPrice = (float) $product->price;

                $itemSubtotal = $unitPrice * $quantity;

                $subtotal += $itemSubtotal;

                OrderItem::create([
                    'order_id' => $order->id,
                    'product_id' => $product->id,
                    'quantity' => $quantity,
                    'unit_price' => $unitPrice,
                    'subtotal' => $itemSubtotal,
                ]);

                $product->decrement('stock_quantity', $quantity);

                StockMovement::create([
                    'product_id' => $product->id,
                    'user_id' => $request->user()->id,
                    'type' => 'out',
                    'quantity' => $quantity,
                    'reference' => $order->order_number,
                    'notes' => 'Stock deducted for order.',
                ]);
            }

            $total = $subtotal - $discount + $tax;

            if ($total < 0) {
                abort(422, 'Order total cannot be negative.');
            }

            $order->update([
                
                'subtotal' => $subtotal,
                'total' => $total,
            ]);

            return $order;
        });

        return response()->json([
            'message' => 'Order created successfully.',
            'data' => $order->load(['user', 'customer', 'items.product']),
            
        ], 201);
    }
}
