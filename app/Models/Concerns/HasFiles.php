<?php

namespace App\Models\Concerns;

use Illuminate\Support\Facades\Storage;

/**
 * Models listing their upload columns in `const FILES` get a public `{column}_url` in JSON.
 */
trait HasFiles
{
    public function toArray(): array
    {
        $array = parent::toArray();
        foreach (static::FILES as $field) {
            $array[$field.'_url'] = $this->$field ? Storage::disk('public')->url($this->$field) : null;
        }

        return $array;
    }

    public function deleteFiles(): void
    {
        Storage::disk('public')->delete(array_filter(array_map(fn ($f) => $this->$f, static::FILES)));
    }
}
