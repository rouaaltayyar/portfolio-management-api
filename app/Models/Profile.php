<?php

namespace App\Models;

use App\Casts\SafeHtml;
use App\Models\Concerns\HasFiles;
use Illuminate\Database\Eloquent\Model;

class Profile extends Model
{
    use HasFiles;

    public const FILES = ['avatar', 'cv'];

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return ['headline' => SafeHtml::class, 'about' => SafeHtml::class];
    }
}
