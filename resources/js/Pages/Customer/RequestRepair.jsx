import CustomerLayout from '@/Layouts/CustomerLayout';
import { Head, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { getStatusConfig } from '@/Utils/statusConfig';

export default function RequestRepair({ vehicles, jobTypes, repairRequests }) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [paymentType, setPaymentType] = useState('partial');

    const { data, setData, post, processing, errors, reset } = useForm({
        vehicle_id: '',
        job_type_ids: [],
        description: '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();

        const formData = {
            vehicle_id: data.vehicle_id,
            job_type_ids: data.job_type_ids,
            description: data.description,
            payment_type: paymentType,
        };

        localStorage.setItem('repairRequestData', JSON.stringify(formData));
        localStorage.setItem('totalAmount', totalLaborCost.toString());
        localStorage.setItem('paymentType', paymentType);

        window.location.href = route('customer.payment');
    };

    const handleJobTypeToggle = (jobTypeId) => {
        if (data.job_type_ids.includes(jobTypeId)) {
            setData('job_type_ids', data.job_type_ids.filter(id => id !== jobTypeId));
        } else {
            setData('job_type_ids', [...data.job_type_ids, jobTypeId]);
        }
    };

    const groupedJobTypes = jobTypes.reduce((groups, jobType) => {
        const categoryName = jobType.category ? jobType.category.name : 'Uncategorized';
        if (!groups[categoryName]) groups[categoryName] = [];
        groups[categoryName].push(jobType);
        return groups;
    }, {});

    const totalLaborCost = data.job_type_ids.reduce((total, jobTypeId) => {
        const jobType = jobTypes.find(jt => jt.id === jobTypeId);
        return total + (jobType ? parseFloat(jobType.labor_cost) : 0);
    }, 0);

    const filteredRequests = repairRequests.filter(
        r => r.invoice && r.invoice.payment_status === 'completed'
    );

    return (
        <CustomerLayout
            header={
                <h2 className="text-2xl font-bold text-gray-900">
                    Request Repair
                </h2>
            }
        >
            <Head title="Request Repair" />

            <div className="min-h-screen bg-gray-50 py-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                    {/* HEADER */}
                    <div className="flex justify-between items-center mb-8">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900">
                                My Repair Requests
                            </h1>
                            <p className="text-sm text-gray-500 mt-1">
                                Track all your repair requests
                            </p>
                        </div>

                        <button
                            onClick={() => setIsModalOpen(true)}
                            className="px-5 py-3 bg-indigo-600 text-white rounded-xl
                                       hover:bg-indigo-700 active:scale-95 transition"
                        >
                            + New Repair Request
                        </button>
                    </div>

                    {/* EMPTY */}
                    {filteredRequests.length === 0 ? (
                        <div className="bg-white rounded-2xl border p-10 text-center">
                            No repair requests yet.
                        </div>
                    ) : (
                        <>
                            {/* ================= TABLE (DESKTOP) ================= */}
                            <div className="hidden md:block bg-white rounded-2xl border overflow-hidden">
                                <table className="w-full">

                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="p-4 text-left text-xs">Request #</th>
                                            <th className="p-4 text-left text-xs">Vehicle</th>
                                            <th className="p-4 text-left text-xs">Job Types</th>
                                            <th className="p-4 text-left text-xs">Status</th>
                                            <th className="p-4 text-left text-xs">Payment</th>
                                            <th className="p-4 text-left text-xs">Date</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {filteredRequests.map(req => (
                                            <tr key={req.id} className="border-t hover:bg-gray-50">

                                                <td className="p-4 text-indigo-600 font-medium">
                                                    {req.request_number}
                                                </td>

                                                <td className="p-4">
                                                    {req.vehicle?.brand} {req.vehicle?.model}
                                                </td>

                                                <td className="p-4 text-sm text-gray-600">
                                                    {req.job_types?.map(j => j.name).join(', ')}
                                                </td>

                                                {/* STATUS FIXED (VISIBLE ON DESKTOP) */}
                                                <td className="p-4">
                                                    {(() => {
                                                      const config = getStatusConfig(req.status);
                                                      return (
                                                        <span className={`px-2 py-1 text-xs rounded-full font-medium ${config.bg}`}> 
                                                          {config.icon}
                                                          {req.status.replace('_', ' ')}
                                                        </span>
                                                      );
                                                    })()}
                                                </td>

                                                <td className="p-4">
                                                    {req.invoice?.payment_status || 'Not Paid'}
                                                </td>

                                                <td className="p-4 text-sm text-gray-500">
                                                    {new Date(req.created_at).toLocaleDateString()}
                                                </td>

                                            </tr>
                                        ))}
                                    </tbody>

                                </table>
                            </div>

                            {/* ================= MOBILE CARDS (FIXED STATUS VISIBILITY) ================= */}
                            <div className="md:hidden space-y-4">

                                {filteredRequests.map(req => (
                                    <div key={req.id}
                                        className="bg-white border rounded-2xl p-4 shadow-sm">

                                        {/* HEADER ROW */}
                                        <div className="flex justify-between items-start">

                                            <div>
                                                <div className="text-indigo-600 font-semibold text-sm">
                                                    {req.request_number}
                                                </div>

                                                <div className="text-sm font-medium text-gray-900 mt-1">
                                                    {req.vehicle?.brand} {req.vehicle?.model}
                                                </div>

                                                <div className="text-xs text-gray-500">
                                                    {req.vehicle?.chassis_number}
                                                </div>
                                            </div>

                                            {/* ✅ STATUS NOW CLEAR & PROMINENT */}
                                            {(() => {
                                                const config = getStatusConfig(req.status);
                                                return (
                                                    <span className={`px-3 py-1 text-xs rounded-full font-medium ${config.bg}`}>
                                                        {config.icon}
                                                        {req.status.replace('_', ' ')}
                                                    </span>
                                                );
                                            })()}

                                        </div>

                                        {/* JOB TYPES */}
                                        <div className="mt-3 text-sm text-gray-600">
                                            {req.job_types?.map(j => j.name).join(', ')}
                                        </div>

                                        {/* PAYMENT */}
                                        <div className="mt-3 flex justify-between text-xs">
                                            <span className="text-gray-500">Payment</span>
                                            <span className="font-medium text-gray-800">
                                                {req.invoice?.payment_status || 'Not Paid'}
                                            </span>
                                        </div>

                                        {/* DATE */}
                                        <div className="mt-2 text-xs text-gray-500">
                                            {new Date(req.created_at).toLocaleDateString()}
                                        </div>

                                    </div>
                                ))}

                            </div>
                        </>
                    )}
                </div>
            </div>

            {/* ================= MODAL (UNCHANGED LOGIC) ================= */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">

                    <div className="bg-white w-full max-w-3xl rounded-2xl overflow-y-auto max-h-[90vh]">

                        <div className="p-6 border-b flex justify-between">
                            <h3 className="font-semibold text-lg">New Repair Request</h3>
                            <button onClick={() => setIsModalOpen(false)}>✕</button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-6">

                            {/* VEHICLE */}
                            <div>
                                <label>Vehicle</label>
                                <select
                                    className="w-full border p-3 rounded-xl mt-2"
                                    value={data.vehicle_id}
                                    onChange={(e) => setData('vehicle_id', e.target.value)}
                                >
                                    <option value="">Select vehicle</option>
                                    {vehicles.map(v => (
                                        <option key={v.id} value={v.id}>
                                            {v.brand} {v.model}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* JOB TYPES */}
                            <div>
                                <label>Job Types</label>

                                {Object.entries(groupedJobTypes).map(([cat, items]) => (
                                    <div key={cat} className="mt-3">

                                        <div className="font-semibold text-sm">{cat}</div>

                                        <div className="grid md:grid-cols-2 gap-2 mt-2">

                                            {items.map(jt => (
                                                <label key={jt.id}
                                                    className="flex gap-2 border p-3 rounded-xl">

                                                    <input
                                                        type="checkbox"
                                                        checked={data.job_type_ids.includes(jt.id)}
                                                        onChange={() => handleJobTypeToggle(jt.id)}
                                                    />

                                                    <div>
                                                        <div>{jt.name}</div>
                                                        <div className="text-xs text-gray-500">
                                                            ₱{jt.labor_cost}
                                                        </div>
                                                    </div>

                                                </label>
                                            ))}

                                        </div>

                                    </div>
                                ))}

                            </div>

                            {/* DESCRIPTION (RESTORED) */}
                            <div>
                                <label>Description</label>
                                <textarea
                                    className="w-full border p-3 rounded-xl mt-2"
                                    rows={4}
                                    value={data.description}
                                    onChange={(e) => setData('description', e.target.value)}
                                    placeholder="Describe the issue..."
                                />
                            </div>

                            {/* TOTAL */}
                            {data.job_type_ids.length > 0 && (
                                <div className="p-3 bg-indigo-50 rounded-xl">
                                    Total:  ₱{totalLaborCost.toFixed(2)}
                                </div>
                            )}

                            {/* PAYMENT OPTIONS (RESTORED) */}
                            {data.job_type_ids.length > 0 && (
                                <div>
                                    <label>Payment Option</label>

                                    <div className="mt-2 space-y-2">

                                        <label className="flex justify-between border p-3 rounded-xl">
                                            <span>30% Down Payment</span>
                                            <input
                                                type="radio"
                                                value="partial"
                                                checked={paymentType === 'partial'}
                                                onChange={(e) => setPaymentType(e.target.value)}
                                            />
                                        </label>

                                        <label className="flex justify-between border p-3 rounded-xl">
                                            <span>Full Payment</span>
                                            <input
                                                type="radio"
                                                value="full"
                                                checked={paymentType === 'full'}
                                                onChange={(e) => setPaymentType(e.target.value)}
                                            />
                                        </label>

                                    </div>
                                </div>
                            )}

                            {/* ACTIONS */}
                            <div className="flex justify-end gap-3 pt-4 border-t">

                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-4 py-2 border rounded-xl"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="px-5 py-2 bg-indigo-600 text-white rounded-xl"
                                >
                                    Submit
                                </button>

                            </div>

                        </form>

                    </div>
                </div>
            )}

        </CustomerLayout>
    );
}