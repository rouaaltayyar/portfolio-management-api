<?php

namespace App\Http\Controllers\Admin;

use App\Models\SocialLink;

class SocialLinkController extends CrudController
{
    protected string $model = SocialLink::class;

    protected function rules(): array
    {
        return [
            'platform' => 'required|string|max:50',
            'url' => 'required|url:http,https|max:255',
            'icon' => 'nullable|string|max:100',
            'sort_order' => 'integer|min:0',
        ];
    }
}
