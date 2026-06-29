<?php

namespace App\Models;

use App\Models\JobOrderProcedureProgress;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class RepairRequest extends Model
{
    use HasFactory;

    protected $fillable = [
        'customer_vehicle_id',
        'request_number',
        'job_type_id',
        'description',
        'status',
        'admin_notes',
        'files',
    ];

    protected $casts = [
        'job_type_id' => 'array',
    ];

    public function vehicle()
    {
        return $this->belongsTo(Vehicle::class, 'customer_vehicle_id');
    }

    public function repairJobs()
    {
        return $this->hasMany(RepairJob::class);
    }

    public function jobTypes()
    {
        return JobType::whereIn('id', $this->job_type_id ?? []);
    }

    public function invoice()
    {
        return $this->hasOne(Invoice::class);
    }

    public function procedureProgress()
    {
        return $this->hasMany(JobOrderProcedureProgress::class);
    }
}
