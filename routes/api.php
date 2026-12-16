<?php

use App\Http\Controllers\Admin;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\PortfolioController;
use Illuminate\Support\Facades\Route;

// Public: what visitors of the portfolio see.
Route::get('/portfolio', [PortfolioController::class, 'show']);
Route::get('/projects/{project}', [PortfolioController::class, 'project']);
Route::post('/views', [PortfolioController::class, 'trackView'])->middleware('throttle:30,1');
Route::post('/projects/{project}/click', [PortfolioController::class, 'trackClick'])->middleware('throttle:30,1');
Route::post('/contact', [PortfolioController::class, 'contact'])->middleware('throttle:5,1');
Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:5,1');

// Dashboard: owner only (Bearer token from /login).
Route::prefix('admin')->middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::get('/stats', Admin\StatsController::class);
    Route::put('/account', [AuthController::class, 'updateAccount']);
    Route::post('/logout', [AuthController::class, 'logout']);

    Route::get('/profile', [Admin\ProfileController::class, 'show']);
    Route::match(['put', 'post'], '/profile', [Admin\ProfileController::class, 'update']);

    Route::apiResources([
        'social-links' => Admin\SocialLinkController::class,
        'services' => Admin\ServiceController::class,
        'skills' => Admin\SkillController::class,
        'projects' => Admin\ProjectController::class,
        'experiences' => Admin\ExperienceController::class,
        'educations' => Admin\EducationController::class,
        'testimonials' => Admin\TestimonialController::class,
    ]);

    Route::apiResource('messages', Admin\MessageController::class)->only(['index', 'show', 'destroy']);
});
