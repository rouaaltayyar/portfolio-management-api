<?php

namespace App\Http\Controllers\Admin;

use App\Models\Testimonial;

class TestimonialController extends CrudController
{
    protected string $model = Testimonial::class;

    protected function rules(): array
    {
        return [
            'client_name' => 'required|string|max:255',
            'client_position' => 'nullable|string|max:255',
            'content' => 'required|string',
            'avatar' => 'nullable|image|max:2048',
            'sort_order' => 'integer|min:0',
        ];
    }
}
