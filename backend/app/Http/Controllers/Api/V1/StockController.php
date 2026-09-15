<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\StockMovement;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class StockController extends Controller
{
    /**
     * Adjust product stock.
     */
    public function adjust(Request $request)
    {
        $validated = $request->validate([
            'product_id' => ['required', 'integer', 'exists:products,id'],
            'type' => ['required', 'in:in,out,adjustment'],
            'quantity' => ['required', 'integer', 'min:1'],
            'reference' => ['nullable', 'string', 'max:255'],
            'notes' => ['nullable', 'string'],
        ]);

        $movement = DB::transaction(function () use ($validated, $request) {

            // Lock the product row while changing stock
            $product = Product::where('id', $validated['product_id'])
                ->lockForUpdate()
                ->firstOrFail();

            $quantity = $validated['quantity'];

            if ($validated['type'] === 'in') {
                $product->increment('stock_quantity', $quantity);
            }

            if ($validated['type'] === 'out') {

                if ($product->stock_quantity < $quantity) {
                    abort(422, 'Insufficient stock.');
                }

                $product->decrement('stock_quantity', $quantity);
            }

            if ($validated['type'] === 'adjustment') {
                $product->update([
                    'stock_quantity' => $quantity,
                ]);
            }

            return StockMovement::create([
                'product_id' => $product->id,
                'user_id' => $request->user()->id,
                'type' => $validated['type'],
                'quantity' => $quantity,
                'reference' => $validated['reference'] ?? null,
                'notes' => $validated['notes'] ?? null,
            ]);
        });

        return response()->json([
            'message' => 'Stock adjusted successfully.',
            'data' => $movement->load([
                'product',
                'user',
            ]),
        ]);
    }

    /**
     * Display stock movements.
     */
    public function movements(Request $request)
    {
        $movements = StockMovement::with([
                'product',
                'user',
            ])
            ->latest()
            ->get();

        return response()->json([
            'data' => $movements,
        ]);
    }
}