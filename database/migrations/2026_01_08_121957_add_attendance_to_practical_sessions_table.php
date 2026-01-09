<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * 
     * Adds attendance tracking to practical_sessions table.
     * 
     * @return void
     */
    public function up(): void
    {
        Schema::table('practical_sessions', function (Blueprint $table) {
            $table->boolean('is_present')->nullable()->after('status')->comment('Whether student was present for the session');
            $table->foreignId('marked_by')->nullable()->after('is_present')->constrained('users')->onDelete('set null')->comment('User who marked the attendance');
            $table->timestamp('attendance_marked_at')->nullable()->after('marked_by')->comment('When attendance was marked');
        });
    }

    /**
     * Reverse the migrations.
     * 
     * @return void
     */
    public function down(): void
    {
        Schema::table('practical_sessions', function (Blueprint $table) {
            $table->dropForeign(['marked_by']);
            $table->dropColumn(['is_present', 'marked_by', 'attendance_marked_at']);
        });
    }
};
