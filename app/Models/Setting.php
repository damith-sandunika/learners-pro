<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

use App\Traits\BelongsToBranch;

class Setting extends Model
{
    use BelongsToBranch;

    protected $fillable = ['key', 'value'];
}
