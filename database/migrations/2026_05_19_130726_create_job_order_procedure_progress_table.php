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
        Schema::create('job_order_procedure_progress', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('repair_job_id');
            $table->unsignedBigInteger('job_type_procedure_id');
            $table->unsignedBigInteger('user_id');

            $table->string('status')->default('pending');
            $table->text('notes')->nullable();

            $table->timestamp('started_at')->nullable();
            $table->timestamp('completed_at')->nullable();

            $table->timestamps();

            // Foreign keys
            $table->foreign('repair_job_id')
                ->references('id')
                ->on('repair_jobs')
                ->onDelete('cascade');

            $table->foreign('job_type_procedure_id')
                ->references('id')
                ->on('job_type_procedures')
                ->onDelete('cascade');

            $table->foreign('user_id')
                ->references('id')
                ->on('users')
                ->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('job_order_procedure_progress');
    }
};
