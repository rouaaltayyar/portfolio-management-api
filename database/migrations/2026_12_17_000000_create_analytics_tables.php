<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // One row per day: cheap to store, enough for a 30-day chart.
        Schema::create('page_views', function (Blueprint $table) {
            $table->id();
            $table->date('date')->unique();
            $table->unsignedInteger('views')->default(0);
        });

        Schema::table('projects', function (Blueprint $table) {
            $table->unsignedInteger('clicks')->default(0);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('page_views');
        Schema::table('projects', fn (Blueprint $table) => $table->dropColumn('clicks'));
    }
};
