<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class JobType extends Model
{
    protected $fillable = [
        'category_id',
        'name',
        'labor_cost',
        'est_days',
        'status',
    ];

    protected $casts = [
        'labor_cost' => 'decimal:2',
        'est_days' => 'integer',
    ];

    public function category(): BelongsTo
    {
        return $this->belongsTo(JobCategory::class, 'category_id');
    }

    public function procedures(): HasMany
    {
        return $this->hasMany(JobTypeProcedure::class)->orderBy('step');
    }
}
