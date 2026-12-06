<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('students', function (Blueprint $table) {
            // Check if column exists before adding
            if (!Schema::hasColumn('students', 'index_number')) {
                $table->string('index_number', 191)->nullable()->after('id');
            }
            if (!Schema::hasColumn('students', 'medical_report_number')) {
                $table->string('medical_report_number', 191)->nullable()->after('index_number');
            }
            if (!Schema::hasColumn('students', 'bc_number')) {
                $table->string('bc_number', 191)->nullable()->after('medical_report_number');
            }
            if (!Schema::hasColumn('students', 'training_time_period')) {
                $table->integer('training_time_period')->default(0)->after('bc_number');
            }
        });
        
        // Generate unique index numbers for existing students with null index_number
        if (\DB::getDriverName() === 'sqlite') {
            \DB::table('students')
                ->whereNull('index_number')
                ->orWhere('index_number', '')
                ->select('id')
                ->orderBy('id')
                ->chunk(200, function ($rows) {
                    foreach ($rows as $row) {
                        \DB::table('students')
                            ->where('id', $row->id)
                            ->update(['index_number' => 'IDX' . str_pad((string) $row->id, 8, '0', STR_PAD_LEFT)]);
                    }
                });
        } else {
            \DB::statement("
                UPDATE students 
                SET index_number = CONCAT('IDX', LPAD(id, 8, '0'))
                WHERE (index_number IS NULL OR index_number = '')
            ");
        }
        
        // Add unique constraint if not already exists
        if (Schema::hasColumn('students', 'index_number')) {
            try {
                Schema::table('students', function (Blueprint $table) {
                    $table->string('index_number', 191)->unique()->change();
                });
            } catch (\Exception $e) {
                // Constraint might already exist, ignore
            }
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('students', function (Blueprint $table) {
            $table->dropColumn(['index_number', 'medical_report_number', 'bc_number', 'training_time_period']);
        });
    }
};
