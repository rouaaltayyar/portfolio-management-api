<?php

namespace App\Models;

use App\Casts\SafeHtml;
use Illuminate\Database\Eloquent\Model;

class Experience extends Model
{
    protected $guarded = ['id'];

    protected function casts(): array
    {
        return ['description' => SafeHtml::class, 'start_date' => 'date:Y-m-d', 'end_date' => 'date:Y-m-d'];
    }
}
