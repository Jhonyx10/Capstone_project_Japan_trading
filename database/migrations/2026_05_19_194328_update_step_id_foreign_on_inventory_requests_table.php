<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('inventory_requests', function (Blueprint $table) {

            // 1. Drop old foreign key
            $table->dropForeign(['step_id']);

            // (optional but recommended) ensure index is clean
            $table->dropIndex(['step_id']);

            // 2. Recreate foreign key pointing to new table
            $table->foreign('step_id')
                ->references('id')
                ->on('job_type_procedures')
                ->onDelete('cascade');

            // re-add index (optional but good for performance)
            $table->index('step_id');
        });
    }

    public function down(): void
    {
        Schema::table('inventory_requests', function (Blueprint $table) {

            // rollback: drop new FK
            $table->dropForeign(['step_id']);

            // remove index
            $table->dropIndex(['step_id']);

            // restore old relationship
            $table->foreign('step_id')
                ->references('id')
                ->on('job_order_procedure_progress')
                ->onDelete('cascade');

            $table->index('step_id');
        });
    }
};