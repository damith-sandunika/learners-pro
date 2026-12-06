<?php

namespace App\Traits;

use App\Models\Scopes\BranchScope;
use Illuminate\Database\Eloquent\Model;

trait BelongsToBranch
{
    /**
     * Boot the BelongsToBranch trait for a model.
     *
     * @return void
     */
    protected static function bootBelongsToBranch()
    {
        static::addGlobalScope(new BranchScope);

        static::creating(function (Model $model) {
            // Automatically assign branch_id when creating a new record
            // if it's not already set and the user is not a super admin
            if (auth()->hasUser()) {
                $user = auth()->user();
                if (!$model->branch_id && $user && method_exists($user, 'isSaasAdmin') && !$user->isSaasAdmin()) {
                    $model->branch_id = $user->branch_id;
                }
            }
        });
    }

    /**
     * Define the relationship to the Branch model.
     *
     * @return \Illuminate\Database\Eloquent\Relations\BelongsTo
     */
    public function branch()
    {
        return $this->belongsTo(\App\Models\Branch::class, 'branch_id');
    }
}
