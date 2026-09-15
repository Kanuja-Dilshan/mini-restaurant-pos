<?php

use App\Http\Controllers\Api\V1\DashboardController;
use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\CategoryController;
use App\Http\Controllers\Api\V1\ProductController;
use App\Http\Controllers\Api\V1\StockController;
use App\Http\Controllers\Api\V1\OrderController;
use App\Http\Controllers\Api\V1\CustomerController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {

    // Login
    Route::post('/auth/login', [AuthController::class, 'login']);

    // Protected routes
    Route::middleware('auth:sanctum')->group(function () {

        // Current logged-in user
        Route::get('/auth/me', [AuthController::class, 'me']);

        // Logout
        Route::post('/auth/logout', [AuthController::class, 'logout']);

        // Categories
        Route::apiResource('categories', CategoryController::class);
        // Products
Route::apiResource('products', ProductController::class);

// Stock
Route::post('/stock/adjust', [StockController::class, 'adjust']);
Route::get('/stock/movements', [StockController::class, 'movements']);

Route::post('/orders', [OrderController::class, 'store']);
Route::get('/orders', [OrderController::class, 'index']);
Route::get('/orders/{order}', [OrderController::class, 'show']);
Route::patch('/orders/{order}/status', [OrderController::class, 'updateStatus']);

Route::get('/dashboard', [DashboardController::class, 'index']);

Route::apiResource('customers', CustomerController::class);
    });
});