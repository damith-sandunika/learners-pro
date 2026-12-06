<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     * 
     * Updates document_type enum to include NIC_Front and NIC_Back.
     */
    public function up(): void
    {
        if (DB::getDriverName() === 'mysql') {
            DB::statement("ALTER TABLE student_documents MODIFY COLUMN document_type ENUM('NIC', 'NIC_Front', 'NIC_Back', 'Medical', 'Application', 'Other') NOT NULL");
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (DB::getDriverName() === 'mysql') {
            DB::statement("ALTER TABLE student_documents MODIFY COLUMN document_type ENUM('NIC', 'Medical', 'Application', 'Other') NOT NULL");
        }
    }
};
