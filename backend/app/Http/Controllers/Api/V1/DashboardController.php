<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Product;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function index(Request $request)
    {
        $today = now()->startOfDay();

        $todayOrders = Order::whereDate('created_at', $today)
            ->count();

        $todaySales = Order::whereDate('created_at', $today)
            ->where('status', 'completed')
            ->sum('total');

        $totalProducts = Product::where('is_active', true)
            ->count();

        $lowStockItems = Product::where('is_active', true)
            ->whereColumn('stock_quantity', '<=', 'low_stock_threshold')
            ->count();

        $recentOrders = Order::with([
                'customer',
                'items.product',
            ])
            ->latest()
            ->take(5)
            ->get();

        return response()->json([
            'data' => [
                'today_sales' => (float) $todaySales,
                'today_orders' => $todayOrders,
                'total_products' => $totalProducts,
                'low_stock_items' => $lowStockItems,
                'recent_orders' => $recentOrders,
            ],
        ]);
    }
}