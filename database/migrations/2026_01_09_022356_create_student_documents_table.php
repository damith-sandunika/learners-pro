<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * 
     * Creates the student_documents table to store uploaded documents for students.
     * Documents are linked to specific students via student_id.
     * 
     * @return void
     */
    public function up(): void
    {
        Schema::create('student_documents', function (Blueprint $table) {
            $table->id();
            
            $table->foreignId('student_id')
                ->constrained('students')
                ->onDelete('cascade')
                ->comment('Foreign key to students table');

            $table->enum('document_type', ['NIC', 'Medical', 'Application', 'Other'])->comment('Type of document');
            $table->string('file_path')->comment('Storage path to the uploaded file');
            $table->string('file_name')->comment('Original file name');
            $table->unsignedBigInteger('file_size')->nullable()->comment('File size in bytes');
            $table->string('mime_type')->nullable()->comment('MIME type of the file');
            $table->timestamp('uploaded_at')->useCurrent()->comment('Upload timestamp');

            $table->timestamps();
            $table->softDeletes();

            // Indexes for performance
            $table->index('student_id');
            $table->index('document_type');
            $table->index('uploaded_at');
        });
    }

    /**
     * Reverse the migrations.
     * 
     * @return void
     */
    public function down(): void
    {
        Schema::dropIfExists('student_documents');
    }
};
