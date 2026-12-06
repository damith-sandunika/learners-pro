<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class NotificationTemplate extends Model
{
    protected $fillable = ['key', 'name', 'channel', 'subject', 'body', 'is_active'];

    protected $casts = ['is_active' => 'boolean'];
}
