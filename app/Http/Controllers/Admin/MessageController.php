<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Message;

/** Contact-form inbox. Visitors create messages through the public API. */
class MessageController extends Controller
{
    public function index()
    {
        return Message::latest()->paginate(20);
    }

    public function show(Message $message)
    {
        $message->read_at ??= now();
        $message->save();

        return $message;
    }

    public function destroy(Message $message)
    {
        $message->delete();

        return response()->noContent();
    }
}
