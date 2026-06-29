<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class PayMongoService
{
    protected string $secretKey;
    protected string $publicKey;
    protected string $apiUrl;

    public function __construct()
    {
        $this->secretKey = env('PAYMONGO_SECRET_KEY');
        $this->publicKey = env('PAYMONGO_PUBLIC_KEY');
        $this->apiUrl = 'https://api.paymongo.com/v1';
    }

    /**
     * Create a payment link for checkout
     */
    public function createPaymentLink(array $data)
    {
        try {
            $amountInCentavos = (int) ($data['amount'] * 100);
            
            $response = Http::withBasicAuth($this->secretKey, '')
                ->acceptJson()
                ->post("{$this->apiUrl}/links", [
                    'data' => [
                        'attributes' => [
                            'amount' => $amountInCentavos,
                            'description' => $data['description'] ?? 'Payment for Japan Trading',
                            'remarks' => $data['remarks'] ?? null,
                        ]
                    ]
                ]);

            if ($response->successful()) {
                return $response->json();
            }

            Log::error('PayMongo payment link creation failed', [
                'status' => $response->status(),
                'body' => $response->body(),
            ]);

            throw new \Exception('Failed to create payment link: ' . $response->body());
        } catch (\Exception $e) {
            Log::error('PayMongo service error', [
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);
            throw $e;
        }
    }

    /**
     * Create a payment source (for GCash, Maya, etc.)
     */
    public function createSource(array $data)
    {
        try {
            $amountInCentavos = (int) ($data['amount'] * 100);
            
            $response = Http::withBasicAuth($this->publicKey, '')
                ->acceptJson()
                ->post("{$this->apiUrl}/sources", [
                    'data' => [
                        'attributes' => [
                            'amount' => $amountInCentavos,
                            'redirect' => [
                                'success' => $data['redirect_success'],
                                'failed' => $data['redirect_failed'],
                            ],
                            'type' => $data['type'] ?? 'gcash',
                            'currency' => $data['currency'] ?? 'PHP',
                            'billing' => [
                                'name' => $data['name'] ?? '',
                                'email' => $data['email'] ?? '',
                                'phone' => $data['phone'] ?? '',
                            ],
                        ]
                    ]
                ]);

            if ($response->successful()) {
                return $response->json();
            }

            Log::error('PayMongo source creation failed', [
                'status' => $response->status(),
                'body' => $response->body(),
            ]);

            throw new \Exception('Failed to create payment source: ' . $response->body());
        } catch (\Exception $e) {
            Log::error('PayMongo service error', [
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);
            throw $e;
        }
    }

    /**
     * Create a payment from a source
     */
    public function createPayment(array $data)
    {
        try {
            $response = Http::withBasicAuth($this->secretKey, '')
                ->acceptJson()
                ->post("{$this->apiUrl}/payments", [
                    'data' => [
                        'attributes' => [
                            'amount' => $data['amount'],
                            'source' => [
                                'id' => $data['source_id'],
                                'type' => 'source',
                            ],
                            'currency' => $data['currency'] ?? 'PHP',
                            'description' => $data['description'] ?? 'Payment',
                            'statement_descriptor' => $data['statement_descriptor'] ?? 'Japan Trading',
                            'metadata' => $data['metadata'] ?? [],
                        ]
                    ]
                ]);

            if ($response->successful()) {
                return $response->json();
            }

            Log::error('PayMongo payment creation failed', [
                'status' => $response->status(),
                'body' => $response->body(),
            ]);

            throw new \Exception('Failed to create payment: ' . $response->body());
        } catch (\Exception $e) {
            Log::error('PayMongo service error', [
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);
            throw $e;
        }
    }

    /**
     * Retrieve a payment by ID
     */
    public function getPayment(string $paymentId)
    {
        try {
            $response = Http::withBasicAuth($this->secretKey, '')
                ->acceptJson()
                ->get("{$this->apiUrl}/payments/{$paymentId}");

            if ($response->successful()) {
                return $response->json();
            }

            throw new \Exception('Failed to retrieve payment: ' . $response->body());
        } catch (\Exception $e) {
            Log::error('PayMongo service error', [
                'message' => $e->getMessage(),
            ]);
            throw $e;
        }
    }

    /**
     * Retrieve a source by ID
     */
    public function getSource(string $sourceId)
    {
        try {
            $response = Http::withBasicAuth($this->secretKey, '')
                ->acceptJson()
                ->get("{$this->apiUrl}/sources/{$sourceId}");

            if ($response->successful()) {
                return $response->json();
            }

            throw new \Exception('Failed to retrieve source: ' . $response->body());
        } catch (\Exception $e) {
            Log::error('PayMongo service error', [
                'message' => $e->getMessage(),
            ]);
            throw $e;
        }
    }

    /**
     * Verify webhook signature
     */
    public function verifyWebhookSignature(string $payload, string $signatureHeader, string $secret): bool
    {
        $parts = explode(',', $signatureHeader);
        $signature = '';
        $timestamp = '';

        foreach ($parts as $part) {
            $keyValue = explode('=', trim($part), 2);
            if (count($keyValue) === 2) {
                $key = trim($keyValue[0]);
                $value = trim($keyValue[1], '"');
                
                if ($key === 't') {
                    $timestamp = $value;
                } elseif ($key === 'v1') {
                    $signature = $value;
                }
            }
        }

        if (empty($signature) || empty($timestamp)) {
            return false;
        }

        $expectedSignature = hash_hmac('sha256', $timestamp . '.' . $payload, $secret);

        return hash_equals($expectedSignature, $signature);
    }

    /**
     * Parse webhook event
     */
    public function parseWebhookEvent(array $payload): array
    {
        return [
            'id' => $payload['data']['id'] ?? null,
            'type' => $payload['data']['attributes']['type'] ?? null,
            'data' => $payload['data']['attributes']['data'] ?? [],
            'status' => $payload['data']['attributes']['data']['attributes']['status'] ?? null,
        ];
    }
}
