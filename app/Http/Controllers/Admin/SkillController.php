<?php

namespace App\Http\Controllers\Admin;

use App\Models\Skill;

class SkillController extends CrudController
{
    protected string $model = Skill::class;

    protected function rules(): array
    {
        return [
            'name' => 'required|string|max:100',
            'category' => 'nullable|string|max:100',
            'level' => 'nullable|integer|between:0,100',
            'sort_order' => 'integer|min:0',
        ];
    }
}
