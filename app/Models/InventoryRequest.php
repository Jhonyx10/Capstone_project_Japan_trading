<?php

namespace App\Models;

use App\Models\InventoryItem;
use App\Models\JobTypeProcedure;
use App\Models\RepairJob;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class InventoryRequest extends Model
{
    protected $fillable = [
        'repair_job_id',
        'inventory_id',
        'user_id',
        'step_id',
        'status',
        'quantity_requested',
        'quantity_approved',
        'notes',
    ];

    protected $casts = [
        'quantity_requested' => 'decimal:2',
        'quantity_approved' => 'decimal:2',
    ];

    public function repairJob(): BelongsTo
    {
        return $this->belongsTo(RepairJob::class);
    }

    public function inventoryItem(): BelongsTo
    {
        return $this->belongsTo(InventoryItem::class, 'inventory_id');
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function step(): BelongsTo
    {
        return $this->belongsTo(JobTypeProcedure::class, 'step_id');
    }

    public function scopePending($query)
    {
        return $query->where('status', 'pending');
    }

    public function scopeApproved($query)
    {
        return $query->where('status', 'approved');
    }

    public function scopeRejected($query)
    {
        return $query->where('status', 'rejected');
    }

    public function approve($approvedQuantity = null)
    {
        $this->update([
            'status' => 'approved',
            'quantity_approved' => $approvedQuantity ?? $this->quantity_requested,
        ]);
    }

    public function reject()
    {
        $this->update([
            'status' => 'rejected',
            'quantity_approved' => null,
        ]);
    }
}
