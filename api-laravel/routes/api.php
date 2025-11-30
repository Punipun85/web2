<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\TodoController;
use App\Http\Controllers\AuthController;
use App\Models\User;
use App\Http\Controllers\UploadController;
use Illuminate\Http\Request;

Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});

Route::middleware("auth:sanctum")->post("/upload", [UploadController::class, "upload"]);

// Health check
Route::get('/health', fn() => response()->json(['status' => 'ok']));

// Public Auth
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login',    [AuthController::class, 'login'])->name('login');

// Protected Routes
Route::middleware('auth:sanctum')->group(function () {

    // CRUD todos untuk user login
    Route::apiResource('todos', TodoController::class);

    // logout
    Route::post('/logout', [AuthController::class, 'logout']);

    // ADMIN ONLY
    Route::middleware('role:admin')->group(function () {

        Route::get('/admin/users', function () {
            return User::select('id','name','email','role','created_at')->get();
        });

        Route::get('/admin/todos', function () {
            return \App\Models\Todo::with('user')->get();
        });

    });

});
