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
        Schema::table('repair_requests', function (Blueprint $table) {
            $table->string('request_number')->unique()->after('customer_vehicle_id');
            $table->json('job_type_id')->nullable()->after('request_number');
           
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('repair_requests', function (Blueprint $table) {
            $table->dropColumn('payment_value');
            $table->dropColumn('payment_status');
            $table->dropColumn('job_type_id');
            $table->dropColumn('request_number');
        });
    }
};
