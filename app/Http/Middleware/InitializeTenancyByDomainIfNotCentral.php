<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use Stancl\Tenancy\Middleware\InitializeTenancyByDomain;
use Symfony\Component\HttpFoundation\Response;

class InitializeTenancyByDomainIfNotCentral
{
    public function handle(Request $request, Closure $next): Response
    {
        $host = strtolower($request->getHost());
        $centralDomains = array_map('strtolower', config('tenancy.central_domains', ['127.0.0.1', 'localhost']));

        if (in_array($host, $centralDomains, true)) {
            Log::withContext(['host' => $host, 'tenancy' => 'central']);
            return $next($request);
        }

        return app(InitializeTenancyByDomain::class)->handle($request, function (Request $req) use ($next, $host) {
            if (function_exists('tenancy') && tenancy()->initialized) {
                Log::withContext([
                    'host' => $host,
                    'tenant_id' => tenant('id'),
                ]);

                if (tenant('status') === 'suspended') {
                    $companyName = tenant('company');
                    Log::warning('Blocked request to suspended tenant', [
                        'tenant_id' => tenant('id'),
                        'path' => $req->path(),
                    ]);
                    tenancy()->end();

                    return Inertia::render('Errors/TenantSuspended', [
                        'company' => $companyName,
                    ])->toResponse($req)->setStatusCode(403);
                }
            }

            return $next($req);
        });
    }
}
