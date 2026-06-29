<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;

class PaymentPageController extends Controller
{
    public function index()
    {
        return Inertia::render('Customer/PaymentPage');
    }
}
