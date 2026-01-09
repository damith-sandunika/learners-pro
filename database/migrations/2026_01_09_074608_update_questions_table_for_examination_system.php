<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * 
     * Updates questions table to link to quizzes and add image support.
     * 
     * @return void
     */
    public function up(): void
    {
        Schema::table('questions', function (Blueprint $table) {
            // Add quiz_id foreign key
            $table->foreignId('quiz_id')
                ->nullable()
                ->after('id')
                ->constrained('quizzes')
                ->onDelete('cascade')
                ->comment('Foreign key to quizzes table');
            
            // Add image fields
            $table->string('question_image', 500)->nullable()->after('question_text')->comment('Path to question image');
            $table->string('option_a_image', 500)->nullable()->after('option_a')->comment('Path to option A image');
            $table->string('option_b_image', 500)->nullable()->after('option_b')->comment('Path to option B image');
            $table->string('option_c_image', 500)->nullable()->after('option_c')->comment('Path to option C image');
            $table->string('option_d_image', 500)->nullable()->after('option_d')->comment('Path to option D image');
            
            // Update option fields to text for longer content
            $table->text('option_a')->change();
            $table->text('option_b')->change();
            $table->text('option_c')->change();
            $table->text('option_d')->change();
            
            // Add index for quiz_id
            $table->index('quiz_id');
        });
    }

    /**
     * Reverse the migrations.
     * 
     * @return void
     */
    public function down(): void
    {
        Schema::table('questions', function (Blueprint $table) {
            $table->dropForeign(['quiz_id']);
            $table->dropIndex(['quiz_id']);
            $table->dropColumn([
                'quiz_id',
                'question_image',
                'option_a_image',
                'option_b_image',
                'option_c_image',
                'option_d_image',
            ]);
            
            // Revert option fields back to string
            $table->string('option_a', 500)->change();
            $table->string('option_b', 500)->change();
            $table->string('option_c', 500)->change();
            $table->string('option_d', 500)->change();
        });
    }
};
