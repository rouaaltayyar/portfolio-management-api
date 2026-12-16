<?php

namespace App\Models;

use App\Casts\SafeHtml;
use App\Models\Concerns\HasFiles;
use Illuminate\Database\Eloquent\Model;

class Project extends Model
{
    use HasFiles;

    public const FILES = ['image'];

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return ['description' => SafeHtml::class];
    }
}
