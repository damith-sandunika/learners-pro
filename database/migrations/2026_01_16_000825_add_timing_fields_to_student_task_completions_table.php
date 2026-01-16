<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * 
     * Creates student_task_completions table to track individual practical task completion sessions.
     * This is separate from student_tasks which tracks overall task status.
     */
    public function up(): void
    {
        // Check if table exists, if not create it
        if (!Schema::hasTable('student_task_completions')) {
            Schema::create('student_task_completions', function (Blueprint $table) {
                $table->id();
                $table->foreignId('student_id')
                    ->constrained('students')
                    ->onDelete('cascade');
                $table->foreignId('student_task_id')
                    ->constrained('student_tasks')
                    ->onDelete('cascade')
                    ->comment('Reference to the overall task');
                $table->date('date')->comment('Date of the completion session');
                $table->time('start_time')->comment('Start time of the session');
                $table->time('end_time')->comment('End time of the session');
                $table->foreignId('vehicle_id')
                    ->nullable()
                    ->constrained('vehicles')
                    ->onDelete('set null')
                    ->comment('Vehicle used during training');
                $table->decimal('driven_km', 8, 2)->default(0)->comment('Kilometers driven during this session');
                $table->foreignId('instructor_id')
                    ->nullable()
                    ->constrained('users')
                    ->onDelete('set null')
                    ->comment('Instructor who conducted the training');
                $table->text('notes')->nullable()->comment('Optional notes');
                $table->timestamps();
                
                $table->index(['student_id', 'date']);
                $table->index('student_task_id');
                $table->index('vehicle_id');
                $table->index('instructor_id');
            });
        } else {
            // If table exists, just add the new columns
            Schema::table('student_task_completions', function (Blueprint $table) {
                if (!Schema::hasColumn('student_task_completions', 'start_time')) {
                    $table->time('start_time')->nullable()->after('date');
                }
                if (!Schema::hasColumn('student_task_completions', 'end_time')) {
                    $table->time('end_time')->nullable()->after('start_time');
                }
                if (!Schema::hasColumn('student_task_completions', 'vehicle_id')) {
                    $table->foreignId('vehicle_id')
                        ->nullable()
                        ->after('end_time')
                        ->constrained('vehicles')
                        ->onDelete('set null');
                }
                if (!Schema::hasColumn('student_task_completions', 'driven_km')) {
                    $table->decimal('driven_km', 8, 2)->default(0)->after('vehicle_id');
                }
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (Schema::hasTable('student_task_completions')) {
            Schema::table('student_task_completions', function (Blueprint $table) {
                $table->dropForeign(['vehicle_id']);
                $table->dropColumn(['start_time', 'end_time', 'vehicle_id', 'driven_km']);
            });
            
            // Optionally drop the entire table if it was created here
            // Schema::dropIfExists('student_task_completions');
        }
    }
};
