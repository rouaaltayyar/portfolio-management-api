<?php

namespace App\Http\Controllers\Admin;

use App\Models\Project;

class ProjectController extends CrudController
{
    protected string $model = Project::class;

    protected function rules(): array
    {
        return [
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'url' => 'required|url:http,https|max:255',
            'image' => 'required|image|max:4096',
            'repo_url' => 'nullable|url:http,https|max:255',
            'sort_order' => 'integer|min:0',
        ];
    }
}
