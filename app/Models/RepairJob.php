<?php

namespace App\Models;

use App\Models\RepairRequest;
use App\Models\JobType;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class RepairJob extends Model
{
    use HasFactory;

    protected $fillable = [
        'repair_request_id',
        'vehicle_id',
        'job_type_id',
        'user_id',
        'source_type',
        'status',
        'notes',
        'assigned_at',
        'accepted_at',
        'started_at',
        'completed_at',
    ];

    protected $casts = [
        'job_type_id' => 'array',
        'assigned_at' => 'datetime',
        'accepted_at' => 'datetime',
        'started_at' => 'datetime',
        'completed_at' => 'datetime',
    ];

    public function vehicle()
    {
        return $this->belongsTo(Vehicle::class);
    }


    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function users()
    {
        return $this->belongsToMany(User::class, 'repair_job_user');
    }

    public function repairRequest()
    {
        return $this->belongsTo(RepairRequest::class);
    }

    public function procedureProgress()
    {
        return $this->hasMany(JobOrderProcedureProgress::class, 'repair_job_id');
    }
public function getJobTypesAttribute()
{
    return JobType::whereIn('id', $this->job_type_id ?? [])
        ->get(['id', 'name']);
}
}
