<?php

namespace App\Models;

use Stancl\Tenancy\Contracts\TenantWithDatabase;
use Stancl\Tenancy\Database\Concerns\HasDatabase;
use Stancl\Tenancy\Database\Concerns\HasDomains;
use Stancl\Tenancy\Database\Models\Tenant as BaseTenant;

class Tenant extends BaseTenant implements TenantWithDatabase
{
    use HasDatabase, HasDomains;

    public static function getCustomColumns(): array
    {
        return [
            'id',
            'company',
            'email',
            'phone',
            'address',
            'logo_path',
            'subdomain',
            'custom_domain',
            'status',
            'notification_enabled',
            'sms_enabled',
            'sms_balance',
        ];
    }

    protected $casts = [
        'notification_enabled' => 'boolean',
        'sms_enabled' => 'boolean',
        'sms_balance' => 'integer',
    ];
}
