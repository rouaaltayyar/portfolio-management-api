<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

/** There is no registration: the only account is the portfolio owner (created by the seeder). */
class AuthController extends Controller
{
    /** @unauthenticated */
    public function login(Request $request)
    {
        $credentials = $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
        ]);

        $user = User::where('email', $credentials['email'])->first();
        if (! $user || ! Hash::check($credentials['password'], $user->password)) {
            throw ValidationException::withMessages(['email' => 'The provided credentials are incorrect.']);
        }

        return ['token' => $user->createToken('dashboard')->plainTextToken, 'user' => $user];
    }

    public function me(Request $request)
    {
        return $request->user();
    }

    public function updateAccount(Request $request)
    {
        $user = $request->user();
        $data = $request->validate([
            'name' => 'sometimes|string|max:255',
            'email' => 'sometimes|email|max:255|unique:users,email,'.$user->id,
            'current_password' => 'required|current_password',
            'password' => 'sometimes|string|min:8|confirmed',
        ]);
        unset($data['current_password']);
        $user->update($data);

        return $user;
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->noContent();
    }
}
