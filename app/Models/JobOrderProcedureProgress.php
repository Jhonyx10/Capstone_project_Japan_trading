<?php

namespace App\Models;

use App\Models\JobTypeProcedure;
use App\Models\RepairJob;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;

class JobOrderProcedureProgress extends Model
{
    protected $table = 'job_order_procedure_progress';

    protected $fillable = [
        'repair_job_id',
        'job_type_procedure_id',
        'user_id',
        'status',
        'notes',
        'started_at',
        'completed_at',
    ];

    protected $casts = [
        'started_at' => 'datetime',
        'completed_at' => 'datetime',
    ];

    public function repairJob()
    {
        return $this->belongsTo(RepairJob::class, 'repair_job_id');
    }

    public function jobTypeProcedure()
    {
        return $this->belongsTo(JobTypeProcedure::class, 'job_type_procedure_id');
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function scopePending($query)
    {
        return $query->where('status', 'pending');
    }

    public function scopeInProgress($query)
    {
        return $query->where('status', 'in_progress');
    }

    public function scopeCompleted($query)
    {
        return $query->where('status', 'completed');
    }

    public function scopeSkipped($query)
    {
        return $query->where('status', 'skipped');
    }

    public function start()
    {
        $this->update([
            'status' => 'in_progress',
            'started_at' => now(),
        ]);
    }

    public function complete()
    {
        $duration = null;
        if ($this->started_at) {
            $duration = $this->started_at->diffInMinutes(now());
        }

        $this->update([
            'status' => 'completed',
            'completed_at' => now(),
            'actual_duration_minutes' => $duration,
        ]);
    }

    public function skip()
    {
        $this->update([
            'status' => 'skipped',
        ]);
    }

    public function getProgressPercentage()
    {
        switch ($this->status) {
            case 'completed':
                return 100;
            case 'in_progress':
                return 50;
            case 'skipped':
                return 100;
            default:
                return 0;
        }
    }
}