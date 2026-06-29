<?php

namespace App\Models;

use App\Models\JobType;
use Illuminate\Database\Eloquent\Model;

class JobCategory extends Model
{
    protected $fillable = [
        'name',
        'description',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    public function jobTypes()
    {
        return $this->hasMany(JobType::class, 'category_id');
    }
}
