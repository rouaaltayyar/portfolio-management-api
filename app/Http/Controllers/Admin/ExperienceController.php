<?php

namespace App\Http\Controllers\Admin;

use App\Models\Experience;

class ExperienceController extends CrudController
{
    protected string $model = Experience::class;

    protected function rules(): array
    {
        return [
            'company' => 'required|string|max:255',
            'position' => 'required|string|max:255',
            'description' => 'nullable|string',
            'start_date' => 'required|date',
            'end_date' => 'nullable|date|after_or_equal:start_date',
            'sort_order' => 'integer|min:0',
        ];
    }
}
