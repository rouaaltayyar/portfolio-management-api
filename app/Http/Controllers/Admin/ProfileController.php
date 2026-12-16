<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Profile;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

/** Hero, "About me" and contact info: one record, so show/update only. */
class ProfileController extends Controller
{
    public function show()
    {
        return response()->json(Profile::firstOrCreate());
    }

    public function update(Request $request)
    {
        $profile = Profile::firstOrCreate();
        $data = $request->validate([
            'full_name' => 'sometimes|nullable|string|max:255',
            'job_title' => 'sometimes|nullable|string|max:255',
            'headline' => 'sometimes|nullable|string',
            'about' => 'sometimes|nullable|string',
            'email' => 'sometimes|nullable|email|max:255',
            'phone' => 'sometimes|nullable|string|max:50',
            'address' => 'sometimes|nullable|string|max:255',
            'years_of_experience' => 'sometimes|nullable|integer|min:0|max:100',
            'avatar' => 'sometimes|image|max:2048',
            'cv' => 'sometimes|file|mimes:pdf|max:5120',
        ]);

        foreach (Profile::FILES as $field) {
            if ($request->hasFile($field)) {
                if ($profile->$field) {
                    Storage::disk('public')->delete($profile->$field);
                }
                $data[$field] = $request->file($field)->store('profile', 'public');
            }
        }

        $profile->update($data);

        return response()->json($profile);
    }
}
