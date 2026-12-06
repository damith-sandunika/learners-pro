<?php

namespace App\Actions\Students;

use App\Models\Student;
use App\Models\User;
use App\UserRole;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class CreateStudentAccountAction
{
    public function resolveUniqueUsername(array $data): ?string
    {
        $base = !empty($data['username'])
            ? $data['username']
            : (!empty($data['nic'])
                ? 'STU' . str_replace([' ', '-'], '', $data['nic'])
                : (!empty($data['email']) ? explode('@', $data['email'])[0] : null));

        if (!$base) {
            return null;
        }

        $username = $base;
        $counter = 1;
        while (Student::withoutGlobalScopes()->where('username', $username)->withTrashed()->exists()) {
            $username = $base . '-' . $counter++;
            if ($counter > 1000) {
                return $base . '-' . time();
            }
        }

        return $username;
    }

    public function createOrUpdateUser(array &$data): User
    {
        $plainPassword = !empty($data['password']) ? $data['password'] : Str::random(8);
        $loginEmail = $data['email'] ?? null;

        if (empty($loginEmail) || !filter_var($loginEmail, FILTER_VALIDATE_EMAIL)) {
            $username = $data['username'] ?? 'STU' . str_pad((string) mt_rand(1, 999999), 6, '0', STR_PAD_LEFT);
            $loginEmail = strtolower($username) . '@student.local';
            $data['email'] = $loginEmail;
        }

        try {
            $existingUser = User::where('email', $loginEmail)->first();
            $hashed = Hash::make($plainPassword);

            if (!$existingUser) {
                $userAccount = User::create([
                    'name' => $data['full_name'],
                    'email' => $loginEmail,
                    'password' => $hashed,
                    'role' => UserRole::STUDENT->value,
                    'branch_id' => $data['branch_id'],
                ]);
            } else {
                $existingUser->update([
                    'name' => $data['full_name'],
                    'password' => $hashed,
                    'role' => UserRole::STUDENT->value,
                    'branch_id' => $data['branch_id'],
                ]);
                $userAccount = $existingUser;
            }

            $data['password'] = $hashed;
            $data['raw_password'] = encrypt($plainPassword);
            $data['plain_password'] = $plainPassword;
            $data['credentials_generated_at'] = now();
            $data['user_id'] = $userAccount->id;

            return $userAccount;
        } catch (\Exception $e) {
            Log::error('Failed to create user account for student', ['email' => $loginEmail, 'error' => $e->getMessage()]);
            throw new \Exception('Failed to create user account: ' . $e->getMessage());
        }
    }
}
