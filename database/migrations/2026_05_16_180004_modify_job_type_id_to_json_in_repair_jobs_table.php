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
        Schema::table('repair_jobs', function (Blueprint $table) {
            // Drop the column (MySQL will automatically drop the foreign key)
            $table->dropColumn('job_type_id');
            
            // Add the column as JSON
            $table->json('job_type_id')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('repair_jobs', function (Blueprint $table) {
            // Drop the JSON column
            $table->dropColumn('job_type_id');
            
            // Add back as foreignId
            $table->foreignId('job_type_id')->nullable()->constrained('job_types')->onDelete('cascade');
        });
    }
};
