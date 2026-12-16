<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

/**
 * Dashboard CRUD shared by every list section (projects, services, skills...).
 * Subclasses set the model and its validation rules; upload columns come from Model::FILES.
 *
 * Uploads must be sent as multipart/form-data, so updates with files use
 * POST + `_method=PUT` (PHP does not parse multipart bodies on PUT).
 */
abstract class CrudController extends Controller
{
    /** @var class-string<Model> */
    protected string $model;

    /** Rules for creation; on update every rule becomes optional ("sometimes"). */
    abstract protected function rules(): array;

    public function index()
    {
        return $this->model::orderBy('sort_order')->orderBy('id')->get();
    }

    public function store(Request $request): JsonResponse
    {
        $item = $this->model::create($this->validated($request));

        return response()->json($item, 201);
    }

    public function show(int $id)
    {
        return $this->model::findOrFail($id);
    }

    public function update(Request $request, int $id)
    {
        $item = $this->model::findOrFail($id);
        $item->update($this->validated($request, $item));

        return $item;
    }

    public function destroy(int $id)
    {
        $item = $this->model::findOrFail($id);
        $item->delete();
        $item->deleteFiles();

        return response()->noContent();
    }

    private function validated(Request $request, ?Model $item = null): array
    {
        $rules = $item ? array_map(fn ($rule) => 'sometimes|'.$rule, $this->rules()) : $this->rules();
        $data = $request->validate($rules);

        foreach ($this->files() as $field) {
            if ($request->hasFile($field)) {
                if ($item?->$field) {
                    Storage::disk('public')->delete($item->$field);
                }
                $data[$field] = $request->file($field)->store((new $this->model)->getTable(), 'public');
            }
        }

        return $data;
    }

    private function files(): array
    {
        return defined($this->model.'::FILES') ? $this->model::FILES : [];
    }
}
