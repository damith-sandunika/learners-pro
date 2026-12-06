<?php

namespace Database\Factories;

use App\Models\Branch;
use App\UserRole;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\User>
 */
class UserFactory extends Factory
{
    protected static ?string $password;

    public function definition(): array
    {
        return [
            'name' => fake()->name(),
            'email' => fake()->unique()->safeEmail(),
            'email_verified_at' => now(),
            'password' => static::$password ??= Hash::make('password'),
            'remember_token' => Str::random(10),
            'role' => UserRole::MANAGER->value,
            'branch_id' => fn () => Branch::firstOrCreate(['name' => 'Default Test Branch'])->id,
        ];
    }

    public function unverified(): static
    {
        return $this->state(fn (array $attributes) => [
            'email_verified_at' => null,
        ]);
    }

    public function saasAdmin(): static
    {
        return $this->state(fn (array $attributes) => [
            'role' => UserRole::SAAS_ADMIN->value,
            'branch_id' => null,
        ]);
    }

    public function owner(?int $branchId = null): static
    {
        return $this->state(fn (array $attributes) => [
            'role' => UserRole::OWNER->value,
            'branch_id' => $branchId ?? $attributes['branch_id'],
        ]);
    }

    public function manager(?int $branchId = null): static
    {
        return $this->state(fn (array $attributes) => [
            'role' => UserRole::MANAGER->value,
            'branch_id' => $branchId ?? $attributes['branch_id'],
        ]);
    }

    public function instructor(?int $branchId = null): static
    {
        return $this->state(fn (array $attributes) => [
            'role' => UserRole::INSTRUCTOR->value,
            'branch_id' => $branchId ?? $attributes['branch_id'],
        ]);
    }
}
