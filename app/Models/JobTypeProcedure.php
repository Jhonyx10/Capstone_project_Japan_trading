<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class JobTypeProcedure extends Model
{
    protected $fillable = [
        'job_type_id',
        'name',
        'step',
        'status',
        'description',
    ];

    protected $casts = [
        'step' => 'integer',
    ];

    public function jobType(): BelongsTo
    {
        return $this->belongsTo(JobType::class);
    }

}
