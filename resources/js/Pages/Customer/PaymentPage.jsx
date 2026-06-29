import CustomerLayout from '@/Layouts/CustomerLayout';
import { Head, useForm } from '@inertiajs/react';
import { useState, useEffect } from 'react';

export default function PaymentPage() {

    const [repairRequestData, setRepairRequestData] = useState(null);
    const [totalAmount, setTotalAmount] = useState(0);
    const [paymentType, setPaymentType] = useState('partial');
    const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('gcash');
    const [agreed, setAgreed] = useState(false);
    const [processing, setProcessing] = useState(false);
    const [paymentSuccess, setPaymentSuccess] = useState(false);
    const [loading, setLoading] = useState(true);

    const { data, setData } = useForm({
        name: '',
        email: '',
        mobile_number: '',
    });

    useEffect(() => {

        const storedRepairRequestData = localStorage.getItem('repairRequestData');
        const storedTotalAmount = localStorage.getItem('totalAmount');
        const storedPaymentType = localStorage.getItem('paymentType');

        if (storedRepairRequestData) {
            setRepairRequestData(JSON.parse(storedRepairRequestData));
        }

        if (storedTotalAmount) {
            setTotalAmount(parseFloat(storedTotalAmount));
        }

        if (storedPaymentType) {
            setPaymentType(storedPaymentType);
        }

        setLoading(false);

    }, []);

    const paymentAmount =
        paymentType === 'partial'
            ? totalAmount * 0.30
            : totalAmount;

    if (loading) {
        return (
            <CustomerLayout>
                <Head title="Payment" />

                <div className="min-h-screen bg-black flex items-center justify-center">
                    <div className="text-center">
                        <div className="w-14 h-14 border-4 border-red-500/20 border-t-red-500 rounded-full animate-spin mx-auto"></div>
                        <p className="mt-4 text-gray-400">Loading payment details...</p>
                    </div>
                </div>
            </CustomerLayout>
        );
    }

    if (!repairRequestData) {
        window.location.href = route('customer.repair-requests.index');
        return null;
    }

    const handlePayment = async (e) => {

        e.preventDefault();

        if (!agreed) {
            alert('Please agree to terms and conditions');
            return;
        }

        setProcessing(true);

        try {

            const response = await fetch(route('customer.repair-requests.store'), {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content'),
                },
                body: JSON.stringify(repairRequestData),
            });

            const result = await response.json();

            if (response.ok) {

                const paymentResponse = await fetch('/api/payments/process', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json',
                    },
                    body: JSON.stringify({
                        repair_request_id: result.repair_request?.id,
                        payment_type: paymentType,
                        payment_method: selectedPaymentMethod,
                        name: data.name,
                        email: data.email,
                        mobile_number: data.mobile_number,
                    }),
                });

                const paymentResult = await paymentResponse.json();

                if (paymentResult.success) {
                    localStorage.removeItem('repairRequestData');
                    localStorage.removeItem('totalAmount');
                    localStorage.removeItem('paymentType');

                    window.location.href = paymentResult.checkout_url;
                } else {
                    alert(paymentResult.message);
                    setProcessing(false);
                }

            } else {
                alert(result.message);
                setProcessing(false);
            }

        } catch (err) {
            console.error(err);
            alert('Payment failed');
            setProcessing(false);
        }
    };

    const handleBack = () => {
        window.history.back();
    };

    return (
        <CustomerLayout>
            <Head title="Payment" />

            <div className="min-h-screen bg-gradient-to-br from-black via-[#050814] to-black text-white relative overflow-hidden">

                {/* BACKGROUND GLOW */}
                <div className="absolute top-[-200px] left-[-150px] w-[500px] h-[500px] bg-red-500/10 blur-[140px] rounded-full"></div>
                <div className="absolute bottom-[-200px] right-[-150px] w-[500px] h-[500px] bg-red-500/10 blur-[140px] rounded-full"></div>

                <div className="relative z-10 max-w-7xl mx-auto px-6 py-10">

                    {/* HERO */}
                    <div className="rounded-[32px] overflow-hidden border border-white/10 bg-white/5 backdrop-blur-xl relative p-10 mb-10">

                        <img
                            src="/images/dashboard.jpg"
                            className="absolute inset-0 w-full h-full object-cover opacity-20"
                        />

                        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-black/30"></div>

                        <div className="relative z-10">

                            <p className="text-red-400 uppercase tracking-[0.3em] text-sm">
                                Secure Payment Center
                            </p>

                            <h1 className="text-5xl font-bold mt-4">
                                Complete Your Payment
                            </h1>

                            <p className="text-gray-400 mt-4 max-w-xl">
                                Fast, secure automotive payments powered for your service request.
                            </p>

                        </div>

                    </div>

                    <div className="grid lg:grid-cols-3 gap-8">

                        {/* PAYMENT METHODS */}
                        <div className="lg:col-span-2 space-y-6">

                            <div className="rounded-[28px] border border-white/10 bg-white/5 backdrop-blur-xl p-8">

                                <div className="flex justify-between items-center mb-6">

                                    <div>
                                        <p className="text-red-400 text-sm uppercase tracking-[0.3em]">
                                            Payment Method
                                        </p>
                                        <h2 className="text-2xl font-bold mt-2">
                                            Choose Method
                                        </h2>
                                    </div>

                                    <div className="text-right">
                                        <p className="text-gray-400 text-sm">Total</p>
                                        <h3 className="text-3xl font-bold text-red-400">
                                            ₱ {paymentAmount.toFixed(2)}
                                        </h3>
                                    </div>

                                </div>

                                <div className="grid md:grid-cols-3 gap-4">

                                    {[
                                        { id: 'gcash', name: 'GCash', image: '/images/gcash.png' },
                                        { id: 'maya', name: 'Maya', image: '/images/maya.jpg' },
                                        { id: 'paypal', name: 'PayPal', image: '/images/paypal.jpg' },
                                    ].map((method) => (

                                        <button
                                            key={method.id}
                                            onClick={() => setSelectedPaymentMethod(method.id)}
                                            className={`group relative p-6 rounded-2xl border transition-all overflow-hidden ${
                                                selectedPaymentMethod === method.id
                                                    ? 'border-red-500 bg-red-500/10'
                                                    : 'border-white/10 bg-white/5 hover:border-white/20'
                                            }`}
                                        >

                                            {selectedPaymentMethod === method.id && (
                                                <div className="absolute top-3 right-3 w-3 h-3 bg-red-500 rounded-full"></div>
                                            )}

                                            <div className="w-20 h-20 mx-auto flex items-center justify-center">
                                                <img
                                                    src={method.image}
                                                    className="w-full h-full object-contain"
                                                />
                                            </div>

                                            <h3 className="text-center mt-4 font-semibold">
                                                {method.name}
                                            </h3>

                                        </button>

                                    ))}

                                </div>

                            </div>

                        </div>

                        {/* SUMMARY + FORM */}
                        <div className="space-y-6">

                            <div className="rounded-[28px] border border-white/10 bg-white/5 backdrop-blur-xl p-8">

                                <h2 className="text-xl font-bold mb-4">
                                    Customer Details
                                </h2>

                                <input
                                    className="w-full mb-3 px-4 py-3 bg-black/40 border border-white/10 rounded-xl"
                                    placeholder="Name"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                />

                                <input
                                    className="w-full mb-3 px-4 py-3 bg-black/40 border border-white/10 rounded-xl"
                                    placeholder="Email"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                />

                                <input
                                    className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl"
                                    placeholder="Mobile"
                                    value={data.mobile_number}
                                    onChange={(e) => setData('mobile_number', e.target.value)}
                                />

                                <label className="flex gap-2 mt-5 text-sm text-gray-400">
                                    <input
                                        type="checkbox"
                                        checked={agreed}
                                        onChange={(e) => setAgreed(e.target.checked)}
                                    />
                                    I agree to terms
                                </label>

                            </div>

                            <div className="flex gap-3">

                                <button
                                    onClick={handleBack}
                                    className="flex-1 py-3 rounded-xl border border-white/10 bg-white/5"
                                >
                                    Back
                                </button>

                                <button
                                    onClick={handlePayment}
                                    disabled={processing || !agreed}
                                    className="flex-1 py-3 rounded-xl bg-red-500 disabled:opacity-50"
                                >
                                    {processing ? 'Processing...' : 'Pay Now'}
                                </button>

                            </div>

                        </div>

                    </div>

                </div>

            </div>

        </CustomerLayout>
    );
}