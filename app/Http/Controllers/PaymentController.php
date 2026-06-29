<?php

namespace App\Http\Controllers;

use App\Models\Invoice;
use App\Models\RepairRequest;
use App\Services\PayMongoService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class PaymentController extends Controller
{
    protected PayMongoService $paymongoService;

    public function __construct(PayMongoService $paymongoService)
    {
        $this->paymongoService = $paymongoService;
    }

    public function processPayment(Request $request)
    {
        $request->validate([
            'repair_request_id' => 'required|exists:repair_requests,id',
            'payment_type' => 'required|in:partial,full',
            'payment_method' => 'required|string|in:gcash,maya,paypal',
            'name' => 'required|string',
            'email' => 'required|email',
            'mobile_number' => 'nullable|string',
        ]);

        try {
            DB::beginTransaction();

            $repairRequest = RepairRequest::findOrFail($request->repair_request_id);
            
            // Calculate total amount from job types
            $totalAmount = $repairRequest->jobTypes()->sum('labor_cost');
            
            // Calculate payment amount based on type
            $paymentAmount = $request->payment_type === 'partial' 
                ? $totalAmount * 0.30 
                : $totalAmount;

            // Create invoice with pending status
            $invoice = Invoice::updateOrCreate(
                ['repair_request_id' => $repairRequest->id],
                [
                    'total_amount' => $totalAmount,
                    'paid_amount' => 0,
                    'payment_type' => $request->payment_type,
                    'payment_status' => 'pending',
                    'payment_method' => $request->payment_method,
                    'transaction_id' => null,
                    'paid_at' => null,
                ]
            );

            // Map payment method to PayMongo source type
            $paymongoType = match($request->payment_method) {
                'gcash' => 'gcash',
                'maya' => 'paymaya',
                'paypal' => 'paypal',
                default => 'gcash',
            };

            // Create PayMongo source
            $source = $this->paymongoService->createSource([
                'amount' => $paymentAmount,
                'type' => $paymongoType,
                'currency' => 'PHP',
                'name' => $request->name,
                'email' => $request->email,
                'phone' => $request->mobile_number ?? '',
                'redirect_success' => route('payment.success', ['invoice_id' => $invoice->id]),
                'redirect_failed' => route('payment.failed', ['invoice_id' => $invoice->id]),
            ]);

            // Update invoice with source ID for tracking
            $invoice->update([
                'transaction_id' => $source['data']['id'],
            ]);

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Payment source created successfully',
                'checkout_url' => $source['data']['attributes']['redirect']['checkout_url'],
                'source_id' => $source['data']['id'],
                'invoice_id' => $invoice->id,
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'success' => false,
                'message' => 'Payment failed: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function getInvoice($repairRequestId)
    {
        $invoice = Invoice::where('repair_request_id', $repairRequestId)->first();
        
        if (!$invoice) {
            return response()->json([
                'success' => false,
                'message' => 'Invoice not found',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'invoice' => $invoice,
        ]);
    }

    public function paymentSuccess(Request $request, $invoiceId)
    {
        try {
            $invoice = Invoice::findOrFail($invoiceId);
            
            // Query PayMongo API to get the actual source status
            if ($invoice->transaction_id) {
                try {
                    // Get the source status from PayMongo (transaction_id stores source ID)
                    $source = $this->paymongoService->getSource($invoice->transaction_id);
                    
                    Log::info('Source status check', [
                        'source_id' => $invoice->transaction_id,
                        'source_data' => $source,
                    ]);
                    
                    if ($source && isset($source['data']['attributes']['status'])) {
                        $status = $source['data']['attributes']['status'];
                        
                        Log::info('Source status', [
                            'status' => $status,
                        ]);
                        
                        // Source is chargeable - create payment from it
                        if ($status === 'chargeable') {
                            try {
                                $payment = $this->paymongoService->createPayment([
                                    'amount' => $source['data']['attributes']['amount'],
                                    'source_id' => $invoice->transaction_id,
                                    'currency' => 'PHP',
                                    'description' => 'Payment for repair request #' . $invoice->repair_request_id,
                                    'statement_descriptor' => 'Japan Trading',
                                    'metadata' => [
                                        'invoice_id' => $invoice->id,
                                        'repair_request_id' => $invoice->repair_request_id,
                                    ],
                                ]);
                                
                                Log::info('Payment created from chargeable source', [
                                    'payment_id' => $payment['data']['id'],
                                    'payment_status' => $payment['data']['attributes']['status'],
                                ]);
                                
                                // Update invoice with payment ID
                                $invoice->update([
                                    'transaction_id' => $payment['data']['id'],
                                ]);
                                
                                // Check payment status
                                if ($payment['data']['attributes']['status'] === 'paid') {
                                    $paymentAmount = $payment['data']['attributes']['amount'] / 100;
                                    $invoice->update([
                                        'payment_status' => 'completed',
                                        'paid_amount' => $paymentAmount,
                                        'paid_at' => now(),
                                    ]);
                                    
                                    return redirect()->route('customer.repair-requests.index')
                                        ->with('success', 'Payment completed successfully!');
                                }
                            } catch (\Exception $e) {
                                Log::error('Failed to create payment from chargeable source', [
                                    'error' => $e->getMessage(),
                                ]);
                            }
                        }
                        
                        if ($status === 'paid' || $status === 'succeeded') {
                            $paymentAmount = $source['data']['attributes']['amount'] / 100; // Convert from centavos
                            $invoice->update([
                                'payment_status' => 'completed',
                                'paid_amount' => $paymentAmount,
                                'paid_at' => now(),
                            ]);
                            
                            return redirect()->route('customer.repair-requests.index')
                                ->with('success', 'Payment completed successfully!');
                        } elseif ($status === 'failed' || $status === 'cancelled' || $status === 'unpaid') {
                            $invoice->update([
                                'payment_status' => 'failed',
                            ]);
                            
                            return redirect()->route('customer.repair-requests.index')
                                ->with('error', 'Payment failed or was cancelled.');
                        }
                    }
                } catch (\Exception $e) {
                    // If PayMongo API call fails, fall back to processing status
                    Log::warning('Failed to query PayMongo source status', [
                        'invoice_id' => $invoiceId,
                        'source_id' => $invoice->transaction_id,
                        'error' => $e->getMessage(),
                    ]);
                }
            }
            
            // If we can't determine status, set to processing
            $invoice->update([
                'payment_status' => 'processing',
            ]);

            return redirect()->route('customer.repair-requests.index')
                ->with('success', 'Payment is being processed. You will receive a confirmation shortly.');
        } catch (\Exception $e) {
            return redirect()->route('customer.repair-requests.index')
                ->with('error', 'Payment processing failed: ' . $e->getMessage());
        }
    }

    public function paymentFailed(Request $request, $invoiceId)
    {
        try {
            $invoice = Invoice::findOrFail($invoiceId);
            
            // Update invoice status to failed
            $invoice->update([
                'payment_status' => 'failed',
            ]);

            return redirect()->route('customer.repair-requests.index')
                ->with('error', 'Payment failed. Please try again.');
        } catch (\Exception $e) {
            return redirect()->route('customer.repair-requests.index')
                ->with('error', 'Payment failed: ' . $e->getMessage());
        }
    }

    public function handleWebhook(Request $request)
    {
        $payload = $request->getContent();
        $signatureHeader = $request->header('Paymongo-Signature');
        $webhookSecret = env('PAYMONGO_WEBHOOK_SECRET');

        // Log incoming webhook for debugging
        Log::info('PayMongo webhook received', [
            'signature_header' => $signatureHeader,
            'payload_length' => strlen($payload),
            'webhook_secret_set' => !empty($webhookSecret),
        ]);

        // Temporarily skip signature verification for debugging
        // Uncomment this after debugging
        /*
        if (!$this->paymongoService->verifyWebhookSignature($payload, $signatureHeader, $webhookSecret)) {
            Log::warning('Webhook signature verification failed', [
                'signature_header' => $signatureHeader,
                'has_secret' => !empty($webhookSecret),
            ]);
            return response()->json(['error' => 'Invalid signature'], 401);
        }
        */

        $event = json_decode($payload, true);
        
        Log::info('Raw webhook payload', [
            'event' => $event,
        ]);

        $parsedEvent = $this->paymongoService->parseWebhookEvent($event);

        Log::info('Webhook event parsed', [
            'event_type' => $parsedEvent['type'],
            'event_id' => $parsedEvent['id'],
            'status' => $parsedEvent['status'],
        ]);

        try {
            DB::beginTransaction();

            // Handle payment.success event
            if ($parsedEvent['type'] === 'payment.paid') {
                $paymentData = $parsedEvent['data'];
                $sourceId = $paymentData['attributes']['source']['id'] ?? null;

                Log::info('Processing payment.paid event', [
                    'source_id' => $sourceId,
                ]);

                if ($sourceId) {
                    $invoice = Invoice::where('transaction_id', $sourceId)->first();

                    if ($invoice) {
                        $paymentAmount = $paymentData['attributes']['amount'] / 100; // Convert from centavos
                        $invoice->update([
                            'payment_status' => 'completed',
                            'paid_amount' => $paymentAmount,
                            'paid_at' => now(),
                        ]);
                        
                        Log::info('Invoice updated to completed', [
                            'invoice_id' => $invoice->id,
                            'amount' => $paymentAmount,
                        ]);
                    } else {
                        Log::warning('Invoice not found for source_id', [
                            'source_id' => $sourceId,
                        ]);
                    }
                }
            }

            // Handle payment.failed event
            if ($parsedEvent['type'] === 'payment.failed') {
                $paymentData = $parsedEvent['data'];
                $sourceId = $paymentData['attributes']['source']['id'] ?? null;

                Log::info('Processing payment.failed event', [
                    'source_id' => $sourceId,
                ]);

                if ($sourceId) {
                    $invoice = Invoice::where('transaction_id', $sourceId)->first();

                    if ($invoice) {
                        $invoice->update([
                            'payment_status' => 'failed',
                        ]);
                        
                        Log::info('Invoice updated to failed', [
                            'invoice_id' => $invoice->id,
                        ]);
                    }
                }
            }

            DB::commit();

            return response()->json(['success' => true]);
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Webhook processing failed', [
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);
            return response()->json(['error' => 'Webhook processing failed'], 500);
        }
    }

    public function testWebhook()
    {
        return response()->json([
            'message' => 'Webhook endpoint is accessible',
            'timestamp' => now(),
        ]);
    }
}
