<?php

namespace Database\Seeders;

use App\Models\Profile;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /** Creates the single portfolio owner (the only account that can log in to the dashboard). */
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => env('OWNER_EMAIL', 'owner@example.com')],
            ['name' => env('OWNER_NAME', 'Portfolio Owner'), 'password' => env('OWNER_PASSWORD', 'password')],
        );

        Profile::firstOrCreate([], ['full_name' => env('OWNER_NAME', 'Portfolio Owner')]);
    }
}
