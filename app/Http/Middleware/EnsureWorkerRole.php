<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureWorkerRole
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user && in_array($user->role, ['body_builder', 'painter'], true)) {
            return $next($request);
        }

        return response()->json([
            'success' => false,
            'message' => 'Access denied. Worker account required.',
        ], 403);
    }
}
