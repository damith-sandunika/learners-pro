<?php

namespace App\Models;

use App\Traits\BelongsToBranch;
use Illuminate\Database\Eloquent\Model;

class Setting extends Model
{
    use BelongsToBranch;

    protected $fillable = ['key', 'value'];

    public static function getValue(string $key, mixed $default = null): mixed
    {
        $val = static::withoutGlobalScopes()->where('key', $key)->value('value');
        return $val ?? $default;
    }

    public static function setValue(string $key, mixed $value): void
    {
        static::withoutGlobalScopes()->updateOrCreate(
            ['key' => $key],
            ['value' => $value]
        );
    }
}
