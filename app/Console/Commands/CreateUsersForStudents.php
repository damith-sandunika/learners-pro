<?php

namespace App\Console\Commands;

use App\Models\Student;
use App\Models\User;
use App\UserRole;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

/**
 * Create Users for Existing Students
 * 
 * Creates user accounts for students who don't have login access yet.
 * 
 * @package App\Console\Commands
 */
class CreateUsersForStudents extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'students:create-users {--dry-run : Run without making changes}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Create user accounts for students who don\'t have login access yet';

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $dryRun = $this->option('dry-run');
        
        if ($dryRun) {
            $this->info('DRY RUN MODE - No changes will be made');
        }
        
        // Find students without user accounts
        $studentsWithoutUsers = Student::whereNull('user_id')
            ->orWhereDoesntHave('user')
            ->get();
        
        if ($studentsWithoutUsers->isEmpty()) {
            $this->info('All students already have user accounts!');
            return Command::SUCCESS;
        }
        
        $this->info("Found {$studentsWithoutUsers->count()} students without user accounts.");
        
        if (!$dryRun) {
            if (!$this->confirm('Do you want to create user accounts for these students?', true)) {
                $this->info('Aborted.');
                return Command::SUCCESS;
            }
        }
        
        $created = 0;
        $skipped = 0;
        $errors = 0;
        
        foreach ($studentsWithoutUsers as $student) {
            try {
                // Prepare email - use student email or generate one
                $loginEmail = $student->email;
                if (empty($loginEmail) || !filter_var($loginEmail, FILTER_VALIDATE_EMAIL)) {
                    // Generate email from username
                    $username = $student->username ?? 'STU' . str_pad($student->id, 6, '0', STR_PAD_LEFT);
                    $loginEmail = strtolower($username) . '@student.local';
                }
                
                // Check if user already exists with this email
                $existingUser = User::where('email', $loginEmail)->first();
                if ($existingUser) {
                    $this->warn("  [SKIP] Student #{$student->id} ({$student->full_name}): User with email {$loginEmail} already exists");
                    $skipped++;
                    
                    // Link existing user to student
                    if (!$dryRun) {
                        $student->user_id = $existingUser->id;
                        $student->save();
                    }
                    continue;
                }
                
                // Generate password from plain_password if available, otherwise random
                $plainPassword = $student->plain_password ?? strtoupper(bin2hex(random_bytes(4)));
                
                if ($dryRun) {
                    $this->line("  [DRY RUN] Would create user for Student #{$student->id} ({$student->full_name})");
                    $this->line("    Email: {$loginEmail}");
                    $this->line("    Password: {$plainPassword}");
                    $created++;
                } else {
                    // Create user account
                    DB::transaction(function () use ($student, $loginEmail, $plainPassword) {
                        $userAccount = User::create([
                            'name' => $student->full_name,
                            'email' => $loginEmail,
                            'password' => Hash::make($plainPassword),
                            'role' => \App\UserRole::STUDENT->value,
                            'branch_id' => $student->branch_id,
                        ]);
                        
                        // Link student to user
                        $student->user_id = $userAccount->id;
                        
                        // Update student email if it was generated
                        if (empty($student->email) || !filter_var($student->email, FILTER_VALIDATE_EMAIL)) {
                            $student->email = $loginEmail;
                        }
                        
                        // Store password info
                        $student->password = Hash::make($plainPassword);
                        $student->raw_password = encrypt($plainPassword);
                        $student->plain_password = $plainPassword;
                        $student->credentials_generated_at = now();
                        
                        $student->save();
                    });
                    
                    $this->info("  [OK] Created user for Student #{$student->id} ({$student->full_name})");
                    $this->line("    Email: {$loginEmail}");
                    $this->line("    Password: {$plainPassword}");
                    $created++;
                }
            } catch (\Exception $e) {
                $this->error("  [ERROR] Student #{$student->id} ({$student->full_name}): {$e->getMessage()}");
                $errors++;
            }
        }
        
        $this->newLine();
        $this->info("Summary:");
        $this->info("  Created: {$created}");
        $this->info("  Skipped: {$skipped}");
        if ($errors > 0) {
            $this->error("  Errors: {$errors}");
        }
        
        return $errors > 0 ? Command::FAILURE : Command::SUCCESS;
    }
}

