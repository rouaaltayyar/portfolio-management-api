<?php

namespace App\Models;

use App\Casts\SafeHtml;
use App\Models\Concerns\HasFiles;
use Illuminate\Database\Eloquent\Model;

class Testimonial extends Model
{
    use HasFiles;

    public const FILES = ['avatar'];

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return ['content' => SafeHtml::class];
    }
}
