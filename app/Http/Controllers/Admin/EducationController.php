<?php

namespace App\Http\Controllers\Admin;

use App\Models\Education;

class EducationController extends CrudController
{
    protected string $model = Education::class;

    protected function rules(): array
    {
        return [
            'institution' => 'required|string|max:255',
            'degree' => 'required|string|max:255',
            'description' => 'nullable|string',
            'start_date' => 'required|date',
            'end_date' => 'nullable|date|after_or_equal:start_date',
            'sort_order' => 'integer|min:0',
        ];
    }
}
