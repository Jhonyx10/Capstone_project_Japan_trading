<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Vehicle extends Model
{
    protected $fillable = [
        'user_id',
        'brand',
        'model',
        'body_type',
        'engine_type',
        'transmission',
        'chassis_number',
        'status',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
