<?php

namespace App\Scopes;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Scope;

class BranchScope implements Scope
{
    /**
     * Apply the scope to a given Eloquent query builder.
     *
     * @param  \Illuminate\Database\Eloquent\Builder  $builder
     * @param  \Illuminate\Database\Eloquent\Model  $model
     * @return void
     */
    public function apply(Builder $builder, Model $model)
    {
        // Only apply if we are running in a web context and user is authenticated
        if (auth()->hasUser()) {
            $user = auth()->user();
            
            // Super admins can see all data
            if ($user && method_exists($user, 'isSaasAdmin') && !$user->isSaasAdmin()) {
                $builder->where($model->getTable() . '.branch_id', $user->branch_id);
            }
        }
    }
}
