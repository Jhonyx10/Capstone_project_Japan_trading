<?php
namespace App\Http\Controllers;

use App\Models\Invoice;
use App\Models\RepairRequest;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class CustomerInvoiceController extends Controller
{
    /**
     * Display a listing of invoices for the authenticated customer.
     */
    public function index()
    {
        $user = Auth::user();
        // Fetch repair requests belonging to this user via vehicle relationship
        $repairRequests = RepairRequest::with('vehicle')
            ->whereHas('vehicle', function ($query) use ($user) {
                $query->where('user_id', $user->id);
            })
            ->get();

        // Collect invoice records that reference those repair requests
        $invoices = Invoice::whereIn('repair_request_id', $repairRequests->pluck('id'))
            ->with(['repairRequest:id,request_number'])
            ->orderBy('created_at', 'desc')
            ->get();

        return Inertia::render('Customer/InvoicePage', [
            'invoices' => $invoices,
            'repairRequests' => $repairRequests,
            'auth' => [
                'user' => [
                    'id' => $user->id,
                ],
            ],
        ]);
    }
}
?>
