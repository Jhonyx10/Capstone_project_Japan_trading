import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';
import { useState } from 'react';

export default function CustomerRequest({ repairRequests }) {
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const getStatusConfig = (status) => {
        const configs = {
            pending: {
                bg: 'bg-yellow-400/40',
                text: 'text-yellow-800',
                border: 'border-yellow-400/40',
                icon: (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                ),
            },
            processing: {
                bg: 'bg-blue-400/40',
                text: 'text-blue-800',
                border: 'border-blue-400/40',
                icon: (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                ),
            },
            completed: {
                bg: 'bg-emerald-400/40',
                text: 'text-emerald-800',
                border: 'border-emerald-400/40',
                icon: (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                ),
            },
            assigned: {
                bg: 'bg-indigo-400/40',
                text: 'text-indigo-800',
                border: 'border-indigo-400/40',
                icon: (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                ),
            },
            cancelled: {
                bg: 'bg-red-400/40',
                text: 'text-red-800',
                border: 'border-red-400/40',
                icon: (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                    </svg>
                ),
            },
        };
        return configs[status] || configs.pending;
    };

    const getPaymentStatusConfig = (status) => {
        const configs = {
            pending: {
                bg: 'bg-yellow-400/40',
                text: 'text-yellow-800',
                border: 'border-yellow-400/40',
            },
            processing: {
                bg: 'bg-blue-400/40',
                text: 'text-blue-800',
                border: 'border-blue-400/40',
            },
            completed: {
                bg: 'bg-emerald-400/40',
                text: 'text-emerald-800',
                border: 'border-emerald-400/40',
            },
            failed: {
                bg: 'bg-red-400/40',
                text: 'text-red-800',
                border: 'border-red-400/40',
            },
        };
        return configs[status] || configs.pending;
    };

    const { data, setData, put, processing } = useForm({
        status: '',
    });

    const handleStatusChange = (requestId, newStatus) => {
        setData('status', newStatus);
        put(route('customer-requests.update-status', requestId), {
            onSuccess: () => {
                setData('status', '');
            },
        });
    };

    const handleViewDetails = (request) => {
        setSelectedRequest(request);
        setIsModalOpen(true);
    };

    // Handle accepting a completed payment (placeholder implementation)
    const handleAcceptPayment = (requestId) => {
        // This could call an API endpoint to finalize payment acceptance.
        // For now, simply log and optionally update UI.
        console.log('Accepting payment for request', requestId);
        // Example: you might update the request status or payment status via PUT.
        // put(route('customer-requests.update-status', requestId), {
        //     onSuccess: () => {
        //         // Refresh or give feedback
        //     },
        // });
    };

    const handleAcceptRequest = (requestId) => {
        handleStatusChange(requestId, 'completed');
        closeModal();
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setSelectedRequest(null);
    };

    const formatDate = (date) => {
        if (!date) return null;
        return new Date(date).toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">Customer Requests</h2>
                        <p className="text-sm text-gray-500 mt-1">Manage and track customer repair requests</p>
                    </div>
                </div>
            }
        >
            <Head title="Customer Requests" />

            <div className="py-8">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8 space-y-8">
                    {/* Summary Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <div className="bg-indigo-400/40 border border-indigo-400/40 p-6 shadow-sm">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-indigo-800 text-sm font-medium uppercase tracking-wide">Total Requests</p>
                                    <p className="text-3xl font-bold text-gray-900 mt-2">{repairRequests.length}</p>
                                </div>
                                <div className="w-14 h-14 bg-indigo-400/20 flex items-center justify-center">
                                    <svg className="w-7 h-7 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                    </svg>
                                </div>
                            </div>
                        </div>
                        <div className="bg-emerald-400/40 border border-emerald-400/40 p-6 shadow-sm">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-emerald-800 text-sm font-medium uppercase tracking-wide">Completed</p>
                                    <p className="text-3xl font-bold text-gray-900 mt-2">{repairRequests.filter(r => r.status === 'completed').length}</p>
                                </div>
                                <div className="w-14 h-14 bg-emerald-400/20 flex items-center justify-center">
                                    <svg className="w-7 h-7 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                            </div>
                        </div>
                        <div className="bg-blue-400/40 border border-blue-400/40 p-6 shadow-sm">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-blue-800 text-sm font-medium uppercase tracking-wide">Processing</p>
                                    <p className="text-3xl font-bold text-gray-900 mt-2">{repairRequests.filter(r => r.status === 'processing').length}</p>
                                </div>
                                <div className="w-14 h-14 bg-blue-400/20 flex items-center justify-center">
                                    <svg className="w-7 h-7 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                                    </svg>
                                </div>
                            </div>
                        </div>
                        <div className="bg-yellow-400/40 border border-yellow-400/40 p-6 shadow-sm">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-yellow-800 text-sm font-medium uppercase tracking-wide">Pending</p>
                                    <p className="text-3xl font-bold text-gray-900 mt-2">{repairRequests.filter(r => r.status === 'pending').length}</p>
                                </div>
                                <div className="w-14 h-14 bg-yellow-400/20 flex items-center justify-center">
                                    <svg className="w-7 h-7 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Requests Table */}
                    <div className="bg-white border border-gray-200 shadow-sm">
                        <div className="p-6 border-b border-gray-200 bg-gray-50/40">
                            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                                <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                </svg>
                                All Customer Repair Requests
                            </h3>
                        </div>

                        <div className="p-6">
                            {repairRequests.length === 0 ? (
                                <div className="text-center py-16">
                                    <div className="w-20 h-20 bg-gray-100 flex items-center justify-center mx-auto mb-4">
                                        <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                        </svg>
                                    </div>
                                    <p className="text-gray-500 text-lg">No customer requests found</p>
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead>
                                            <tr className="border-b border-gray-200">
                                                <th className="text-left py-4 px-4 font-semibold text-gray-700 text-sm uppercase tracking-wide">Request #</th>
                                                <th className="text-left py-4 px-4 font-semibold text-gray-700 text-sm uppercase tracking-wide">Customer</th>
                                                <th className="text-left py-4 px-4 font-semibold text-gray-700 text-sm uppercase tracking-wide">Vehicle</th>
                                                <th className="text-left py-4 px-4 font-semibold text-gray-700 text-sm uppercase tracking-wide">Status</th>
                                                <th className="text-left py-4 px-4 font-semibold text-gray-700 text-sm uppercase tracking-wide">Created At</th>
                                                <th className="text-left py-4 px-4 font-semibold text-gray-700 text-sm uppercase tracking-wide">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {repairRequests.map((request) => {
                                                const statusConfig = getStatusConfig(request.status);
                                                return (
                                                    <tr key={request.id} className="border-b border-gray-100 hover:bg-gray-50/40 transition-colors">
                                                        <td className="py-4 px-4 text-gray-900 font-medium">
                                                            {request.request_number}
                                                        </td>
                                                        <td className="py-4 px-4 text-gray-600">
                                                            <div className="flex items-center gap-2">
                                                                <div className="w-8 h-8 bg-purple-400/20 flex items-center justify-center">
                                                                    <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                                                    </svg>
                                                                </div>
                                                                <span>{request.vehicle?.user?.name || 'N/A'}</span>
                                                            </div>
                                                        </td>
                                                        <td className="py-4 px-4 text-gray-600">
                                                            <div className="flex items-center gap-2">
                                                                <div className="w-8 h-8 bg-indigo-400/20 flex items-center justify-center">
                                                                    <svg className="w-4 h-4 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                                                                    </svg>
                                                                </div>
                                                                <span>{request.vehicle?.brand} {request.vehicle?.model}</span>
                                                            </div>
                                                        </td>
                                                        <td className="py-4 px-4">
                                                            <div className="relative group">
                                                                <button className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border ${statusConfig.bg} ${statusConfig.text} ${statusConfig.border}`}>
                                                                    {statusConfig.icon}
                                                                    {request.status}
                                                                </button>
                                                                <div className="absolute left-0 top-full mt-2 w-40 bg-white border border-gray-200 shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10">
                                                                    <div className="p-1">
                                                                        <button
                                                                            onClick={() => handleStatusChange(request.id, 'pending')}
                                                                            className="w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                                                                        >
                                                                            <svg className="w-4 h-4 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                                            </svg>
                                                                            Pending
                                                                        </button>
                                                                        <button
                                                                            onClick={() => handleStatusChange(request.id, 'processing')}
                                                                            className="w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                                                                        >
                                                                            <svg className="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                                                                            </svg>
                                                                            Processing
                                                                        </button>
                                                                        <button
                                                                            onClick={() => handleStatusChange(request.id, 'completed')}
                                                                            className="w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                                                                        >
                                                                            <svg className="w-4 h-4 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                                            </svg>
                                                                            Completed
                                                                        </button>
                                                                        <button
                                                                            onClick={() => handleStatusChange(request.id, 'cancelled')}
                                                                            className="w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                                                                        >
                                                                            <svg className="w-4 h-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                                                                            </svg>
                                                                            Cancelled
                                                                        </button>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="py-4 px-4 text-gray-600">
                                                            {formatDate(request.created_at)}
                                                        </td>
                                                        <td className="py-4 px-4">
                                                            <button
                                                                onClick={() => handleViewDetails(request)}
                                                                className="p-2 text-indigo-600 hover:bg-indigo-50 transition-colors"
                                                                title="View Details"
                                                            >
                                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                                </svg>
                                                            </button>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Details Modal */}
            {isModalOpen && selectedRequest && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white border border-gray-200 shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-y-auto">
                        {/* Modal Header */}
                        <div className="bg-gradient-to-r from-indigo-500/40 to-purple-500/40 border-b border-gray-200 p-6">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-indigo-500/20 flex items-center justify-center">
                                        <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                        </svg>
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold text-gray-900">
                                            Request #{selectedRequest.request_number}
                                        </h3>
                                        <p className="text-sm text-gray-600 mt-1">{formatDate(selectedRequest.created_at)}</p>
                                    </div>
                                </div>
                                <button
                                    onClick={closeModal}
                                    className="p-2 text-gray-400 hover:text-gray-600 hover:bg-white/50 transition-colors"
                                >
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>
                        </div>

                        <div className="p-8 space-y-8">
                            {/* Status Bar */}
                            <div className="flex items-center justify-between bg-gray-50/40 border border-gray-200 p-4">
                                <div className="flex items-center gap-3">
                                    <p className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Current Status:</p>
                                    {(() => {
                                        const statusConfig = getStatusConfig(selectedRequest.status);
                                        return (
                                            <span className={`inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold border ${statusConfig.bg} ${statusConfig.text} ${statusConfig.border}`}>
                                                {statusConfig.icon}
                                                {selectedRequest.status.toUpperCase()}
                                            </span>
                                        );
                                    })()}
                                </div>
                            </div>

                            {/* Vehicle Information */}
                            <div className="bg-gray-50/40 border border-gray-200 p-6">
                                <h4 className="text-base font-bold text-gray-900 mb-5 flex items-center gap-3">
                                    <div className="w-8 h-8 bg-indigo-500/20 flex items-center justify-center">
                                        <svg className="w-4 h-4 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                                        </svg>
                                    </div>
                                    Vehicle Information
                                </h4>
                                <div className="grid grid-cols-2 gap-6">
                                    <div className="bg-white border border-gray-200 p-4">
                                        <p className="text-xs text-gray-500 uppercase tracking-wide font-medium mb-1">Brand</p>
                                        <p className="text-base font-semibold text-gray-900">{selectedRequest.vehicle?.brand || 'N/A'}</p>
                                    </div>
                                    <div className="bg-white border border-gray-200 p-4">
                                        <p className="text-xs text-gray-500 uppercase tracking-wide font-medium mb-1">Model</p>
                                        <p className="text-base font-semibold text-gray-900">{selectedRequest.vehicle?.model || 'N/A'}</p>
                                    </div>
                                    <div className="bg-white border border-gray-200 p-4">
                                        <p className="text-xs text-gray-500 uppercase tracking-wide font-medium mb-1">Chassis Number</p>
                                        <p className="text-base font-semibold text-gray-900">{selectedRequest.vehicle?.chassis_number || 'N/A'}</p>
                                    </div>
                                    <div className="bg-white border border-gray-200 p-4">
                                        <p className="text-xs text-gray-500 uppercase tracking-wide font-medium mb-1">Customer</p>
                                        <p className="text-base font-semibold text-gray-900">{selectedRequest.vehicle?.user?.name || 'N/A'}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Job Types */}
                            {selectedRequest.job_types && selectedRequest.job_types.length > 0 && (
                                <div className="bg-indigo-50/40 border border-indigo-200 p-6">
                                    <h4 className="text-base font-bold text-gray-900 mb-5 flex items-center gap-3">
                                        <div className="w-8 h-8 bg-indigo-500/20 flex items-center justify-center">
                                            <svg className="w-4 h-4 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                            </svg>
                                        </div>
                                        Job Types
                                    </h4>
                                    <div className="flex flex-wrap gap-3">
                                        {selectedRequest.job_types.map((jobType) => (
                                            <span
                                                key={jobType.id}
                                                className="px-4 py-2 bg-indigo-400/40 border border-indigo-400/40 text-indigo-800 text-sm font-semibold"
                                            >
                                                {jobType.name}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Description */}
                            <div className="bg-gray-50/40 border border-gray-200 p-6">
                                <h4 className="text-base font-bold text-gray-900 mb-5 flex items-center gap-3">
                                    <div className="w-8 h-8 bg-gray-500/20 flex items-center justify-center">
                                        <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h7" />
                                        </svg>
                                    </div>
                                    Description
                                </h4>
                                <p className="text-gray-700 text-base leading-relaxed">{selectedRequest.description}</p>
                            </div>

                            {/* Admin Notes */}
                            {selectedRequest.admin_notes && (
                                <div className="bg-amber-50/40 border border-amber-200 p-6">
                                    <h4 className="text-base font-bold text-gray-900 mb-5 flex items-center gap-3">
                                        <div className="w-8 h-8 bg-amber-500/20 flex items-center justify-center">
                                            <svg className="w-4 h-4 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                            </svg>
                                        </div>
                                        Admin Notes
                                    </h4>
                                    <p className="text-gray-700 text-base leading-relaxed">{selectedRequest.admin_notes}</p>
                                </div>
                            )}

                            {/* Invoice Information */}
                            {selectedRequest.invoice ? (
                                <div className="bg-emerald-50/40 border border-emerald-200 p-6">
                                    <h4 className="text-base font-bold text-gray-900 mb-5 flex items-center gap-3">
                                        <div className="w-8 h-8 bg-emerald-500/20 flex items-center justify-center">
                                            <svg className="w-4 h-4 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                            </svg>
                                        </div>
                                        Invoice Details
                                    </h4>
                                    <div className="grid grid-cols-2 gap-6">
                                        <div className="bg-white border border-emerald-200 p-5">
                                            <p className="text-xs text-gray-500 uppercase tracking-wide font-medium mb-2">Total Amount</p>
                                            <p className="text-2xl font-bold text-gray-900">
                                                ₱{parseFloat(selectedRequest.invoice.total_amount).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                            </p>
                                        </div>
                                        <div className="bg-white border border-emerald-200 p-5">
                                            <p className="text-xs text-gray-500 uppercase tracking-wide font-medium mb-2">Paid Amount</p>
                                            <p className="text-2xl font-bold text-gray-900">
                                                ₱{parseFloat(selectedRequest.invoice.paid_amount).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                            </p>
                                        </div>
                                        <div className="bg-white border border-emerald-200 p-5">
                                            <p className="text-xs text-gray-500 uppercase tracking-wide font-medium mb-2">Payment Type</p>
                                            <p className="text-base font-semibold text-gray-900">{selectedRequest.invoice.payment_method || 'N/A'}</p>
                                        </div>
                                        <div className="bg-white border border-emerald-200 p-5">
                                            <p className="text-xs text-gray-500 uppercase tracking-wide font-medium mb-2">Payment Status</p>
                                            {(() => {
                                                const paymentConfig = getPaymentStatusConfig(selectedRequest.invoice.payment_status);
                                                return (
                                                    <div className="flex items-center">
                                                        <span className={`inline-flex items-center px-3 py-1.5 text-sm font-semibold border ${paymentConfig.bg} ${paymentConfig.text} ${paymentConfig.border}`}>
                                                            {selectedRequest.invoice.payment_status.toUpperCase()}
                                                        </span>
                                                        {selectedRequest.invoice.payment_status === 'completed' && (
                                                            <button
                                                                onClick={() => handleAcceptPayment(selectedRequest.id)}
                                                                className="ml-4 px-4 py-1.5 text-sm font-semibold bg-emerald-600 text-white hover:bg-emerald-700 transition-colors"
                                                            >
                                                                Accept Payment
                                                            </button>
                                                        )}
                                                    </div>
                                                );
                                            })()}
                                        </div>
                                    </div>
                                    {selectedRequest.invoice.transaction_id && (
                                        <div className="mt-4">
                                            <div className="bg-white border border-emerald-200 p-4">
                                                <p className="text-xs text-gray-500 uppercase tracking-wide font-medium mb-1">Transaction ID</p>
                                                <p className="text-base font-semibold text-gray-900">
                                                    {selectedRequest.invoice.transaction_id}
                                                </p>
                                            </div>
                                        </div>
                                    )}
                                    {selectedRequest.invoice.paid_at && (
                                        <div className="mt-4">
                                            <div className="bg-white border border-emerald-200 p-4">
                                                <p className="text-xs text-gray-500 uppercase tracking-wide font-medium mb-1">Paid At</p>
                                                <p className="text-base font-semibold text-gray-900">
                                                    {formatDate(selectedRequest.invoice.paid_at)}
                                                </p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className="bg-gray-50/40 border border-gray-200 p-6">
                                    <h4 className="text-base font-bold text-gray-900 mb-5 flex items-center gap-3">
                                        <div className="w-8 h-8 bg-gray-500/20 flex items-center justify-center">
                                            <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                            </svg>
                                        </div>
                                        Invoice Details
                                    </h4>
                                    <div className="bg-white border border-gray-200 p-6 text-center">
                                        <div className="w-16 h-16 bg-gray-100 flex items-center justify-center mx-auto mb-4">
                                            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                            </svg>
                                        </div>
                                        <p className="text-gray-500 text-base">No invoice generated yet</p>
                                    </div>
                                </div>
                            )}
                        {/* Footer actions */}
                        <div className="p-6 border-t border-gray-200 bg-gray-50/40 flex justify-end gap-3">
                            {(selectedRequest.status === 'pending' || selectedRequest.status === 'processing') && (
                                <button
                                    onClick={() => handleAcceptRequest(selectedRequest.id)}
                                    className="px-6 py-2.5 bg-emerald-600 text-white hover:bg-emerald-700 transition-colors font-semibold"
                                >
                                    Accept Request
                                </button>
                            )}
                            <button
                                onClick={closeModal}
                                className="px-6 py-2.5 bg-gray-600 text-white hover:bg-gray-700 transition-colors font-semibold"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            )}
        </AuthenticatedLayout>
    );
}
