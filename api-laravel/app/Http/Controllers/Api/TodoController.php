<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Todo;

class TodoController extends Controller
{
    public function index(Request $request)
    {
        $perPage = $request->get('limit', 10);

        $query = Todo::query()->where('user_id', auth()->id());

        if ($request->status === 'pending') {
            $query->where('completed', false);
        }

        if ($request->status === 'completed') {
            $query->where('completed', true);
        }

        if ($request->start_date) {
            $query->whereDate('created_at', '>=', $request->start_date);
        }

        if ($request->end_date) {
            $query->whereDate('created_at', '<=', $request->end_date);
        }

        if ($request->category_id) {
            $query->where('category_id', $request->category_id);
        }

        return $query->orderBy('created_at', 'desc')->paginate($perPage);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'file' => 'nullable|file|mimes:jpg,jpeg,png,pdf|max:2048',
            'category_id' => 'nullable|exists:categories,id'
        ]);

        $validated['user_id'] = $request->user()->id;

         if ($request->hasFile('file')) {
             $validated['file'] = $request->file('file')->store('todos', 'public');
}

        $todo = Todo::create($validated);

        return response()->json($todo, 201);
    }

    public function show(Request $request, Todo $todo)
    {
        if ($todo->user_id !== $request->user()->id) abort(403);
        return $todo;
    }

    public function update(Request $request, Todo $todo)
    {
        if ($todo->user_id !== $request->user()->id) abort(403);

        $data = $request->validate([
            'title' => 'sometimes|string|max:255',
            'description' => 'sometimes|string',
            'file' => 'sometimes|string',
            'completed' => 'sometimes|boolean',
            'category_id' => 'sometimes|exists:categories,id'
        ]);

        $todo->update($data);

        return response()->json($todo);
    }

    public function destroy(Request $request, Todo $todo)
    {
        if ($todo->user_id !== $request->user()->id) abort(403);

        $todo->delete();
        return response()->noContent();
    }
}
