import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router } from '@inertiajs/react';
import { useState } from 'react';

export default function RequestInventory({ inventoryRequests }) {
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [isApproveModalOpen, setIsApproveModalOpen] = useState(false);
    const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);

    const approveForm = useForm({
        quantity_approved: '',
    });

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
            approved: {
                bg: 'bg-emerald-400/40',
                text: 'text-emerald-800',
                border: 'border-emerald-400/40',
                icon: (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                ),
            },
            rejected: {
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

    const handleApprove = (e) => {
        e.preventDefault();
        approveForm.post(route('inventory-requests.approve', selectedRequest.id), {
            onSuccess: () => {
                approveForm.reset();
                setIsApproveModalOpen(false);
                setSelectedRequest(null);
            },
        });
    };

    const handleReject = () => {
        router.post(route('inventory-requests.reject', selectedRequest.id), {}, {
            onSuccess: () => {
                setIsRejectModalOpen(false);
                setSelectedRequest(null);
            },
        });
    };

    const openApproveModal = (request) => {
        setSelectedRequest(request);
        approveForm.setData('quantity_approved', request.quantity_requested);
        setIsApproveModalOpen(true);
    };

    const openRejectModal = (request) => {
        setSelectedRequest(request);
        setIsRejectModalOpen(true);
    };

    const closeModal = () => {
        setIsApproveModalOpen(false);
        setIsRejectModalOpen(false);
        setSelectedRequest(null);
        approveForm.reset();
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
                        <h2 className="text-2xl font-bold text-gray-900">Inventory Requests</h2>
                        <p className="text-sm text-gray-500 mt-1">Manage and approve worker inventory requests</p>
                    </div>
                </div>
            }
        >
            <Head title="Inventory Requests" />

            <div className="py-8">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8 space-y-8">
                    {/* Summary Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <div className="bg-indigo-400/40 border border-indigo-400/40 p-6 shadow-sm">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-indigo-800 text-sm font-medium uppercase tracking-wide">Total Requests</p>
                                    <p className="text-3xl font-bold text-gray-900 mt-2">{inventoryRequests.length}</p>
                                </div>
                                <div className="w-14 h-14 bg-indigo-400/20 flex items-center justify-center">
                                    <svg className="w-7 h-7 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                                    </svg>
                                </div>
                            </div>
                        </div>
                        <div className="bg-yellow-400/40 border border-yellow-400/40 p-6 shadow-sm">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-yellow-800 text-sm font-medium uppercase tracking-wide">Pending</p>
                                    <p className="text-3xl font-bold text-gray-900 mt-2">{inventoryRequests.filter(r => r.status === 'pending').length}</p>
                                </div>
                                <div className="w-14 h-14 bg-yellow-400/20 flex items-center justify-center">
                                    <svg className="w-7 h-7 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                            </div>
                        </div>
                        <div className="bg-emerald-400/40 border border-emerald-400/40 p-6 shadow-sm">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-emerald-800 text-sm font-medium uppercase tracking-wide">Approved</p>
                                    <p className="text-3xl font-bold text-gray-900 mt-2">{inventoryRequests.filter(r => r.status === 'approved').length}</p>
                                </div>
                                <div className="w-14 h-14 bg-emerald-400/20 flex items-center justify-center">
                                    <svg className="w-7 h-7 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                            </div>
                        </div>
                        <div className="bg-red-400/40 border border-red-400/40 p-6 shadow-sm">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-red-800 text-sm font-medium uppercase tracking-wide">Rejected</p>
                                    <p className="text-3xl font-bold text-gray-900 mt-2">{inventoryRequests.filter(r => r.status === 'rejected').length}</p>
                                </div>
                                <div className="w-14 h-14 bg-red-400/20 flex items-center justify-center">
                                    <svg className="w-7 h-7 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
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
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                                </svg>
                                All Inventory Requests
                            </h3>
                        </div>

                        <div className="p-6">
                            {inventoryRequests.length === 0 ? (
                                <div className="text-center py-16">
                                    <div className="w-20 h-20 bg-gray-100 flex items-center justify-center mx-auto mb-4">
                                        <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                                        </svg>
                                    </div>
                                    <p className="text-gray-500 text-lg">No inventory requests found</p>
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead>
                                            <tr className="border-b border-gray-200">
                                                <th className="text-left py-4 px-4 font-semibold text-gray-700 text-sm uppercase tracking-wide">Request #</th>
                                                <th className="text-left py-4 px-4 font-semibold text-gray-700 text-sm uppercase tracking-wide">Worker</th>
                                                <th className="text-left py-4 px-4 font-semibold text-gray-700 text-sm uppercase tracking-wide">Inventory Item</th>
                                                <th className="text-left py-4 px-4 font-semibold text-gray-700 text-sm uppercase tracking-wide">Requested Qty</th>
                                                <th className="text-left py-4 px-4 font-semibold text-gray-700 text-sm uppercase tracking-wide">Approved Qty</th>
                                                <th className="text-left py-4 px-4 font-semibold text-gray-700 text-sm uppercase tracking-wide">Status</th>
                                                <th className="text-left py-4 px-4 font-semibold text-gray-700 text-sm uppercase tracking-wide">Created At</th>
                                                <th className="text-left py-4 px-4 font-semibold text-gray-700 text-sm uppercase tracking-wide">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {inventoryRequests.map((request) => {
                                                const statusConfig = getStatusConfig(request.status);
                                                return (
                                                    <tr key={request.id} className="border-b border-gray-100 hover:bg-gray-50/40 transition-colors">
                                                        <td className="py-4 px-4 text-gray-900 font-medium">
                                                            #{request.id}
                                                        </td>
                                                        <td className="py-4 px-4 text-gray-600">
                                                            <div className="flex items-center gap-2">
                                                                <div className="w-8 h-8 bg-purple-400/20 flex items-center justify-center">
                                                                    <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                                                    </svg>
                                                                </div>
                                                                <span>{request.user?.name || 'N/A'}</span>
                                                            </div>
                                                        </td>
                                                        <td className="py-4 px-4 text-gray-600">
                                                            <div className="flex items-center gap-2">
                                                                <div className="w-8 h-8 bg-indigo-400/20 flex items-center justify-center">
                                                                    <svg className="w-4 h-4 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                                                                    </svg>
                                                                </div>
                                                                <span>{request.inventory_item?.name || 'N/A'}</span>
                                                            </div>
                                                        </td>
                                                        <td className="py-4 px-4 text-gray-900 font-medium">
                                                            {parseFloat(request.quantity_requested).toFixed(2)}
                                                        </td>
                                                        <td className="py-4 px-4 text-gray-600">
                                                            {request.quantity_approved ? parseFloat(request.quantity_approved).toFixed(2) : '-'}
                                                        </td>
                                                        <td className="py-4 px-4">
                                                            <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border ${statusConfig.bg} ${statusConfig.text} ${statusConfig.border}`}>
                                                                {statusConfig.icon}
                                                                {request.status}
                                                            </span>
                                                        </td>
                                                        <td className="py-4 px-4 text-gray-600">
                                                            {formatDate(request.created_at)}
                                                        </td>
                                                        <td className="py-4 px-4">
                                                            <div className="flex gap-2">
                                                                {request.status === 'pending' && (
                                                                    <>
                                                                        <button
                                                                            onClick={() => openApproveModal(request)}
                                                                            className="p-2 text-emerald-600 hover:bg-emerald-50 transition-colors"
                                                                            title="Approve"
                                                                        >
                                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                                            </svg>
                                                                        </button>
                                                                        <button
                                                                            onClick={() => openRejectModal(request)}
                                                                            className="p-2 text-red-600 hover:bg-red-50 transition-colors"
                                                                            title="Reject"
                                                                        >
                                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                                                                            </svg>
                                                                        </button>
                                                                    </>
                                                                )}
                                                            </div>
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

            {/* Approve Modal */}
            {isApproveModalOpen && selectedRequest && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white border border-gray-200 shadow-2xl max-w-lg w-full">
                        <div className="bg-gradient-to-r from-emerald-500/40 to-teal-500/40 border-b border-gray-200 p-6">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-emerald-500/20 flex items-center justify-center">
                                        <svg className="w-6 h-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold text-gray-900">Approve Inventory Request</h3>
                                        <p className="text-sm text-gray-600 mt-1">Request #{selectedRequest.id}</p>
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

                        <div className="p-6 space-y-6">
                            {/* Request Details */}
                            <div className="bg-gray-50/40 border border-gray-200 p-4 space-y-3">
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-gray-600">Worker:</span>
                                    <span className="font-semibold text-gray-900">{selectedRequest.user?.name || 'N/A'}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-gray-600">Inventory Item:</span>
                                    <span className="font-semibold text-gray-900">{selectedRequest.inventory_item?.name || 'N/A'}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-gray-600">Requested Quantity:</span>
                                    <span className="font-semibold text-gray-900">{parseFloat(selectedRequest.quantity_requested).toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-gray-600">Available Quantity:</span>
                                    <span className="font-semibold text-gray-900">{selectedRequest.inventory_item?.quantity || 0}</span>
                                </div>
                                {selectedRequest.repair_job && (
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-gray-600">Repair Job:</span>
                                        <span className="font-semibold text-gray-900">#{selectedRequest.repair_job.id}</span>
                                    </div>
                                )}
                                {selectedRequest.step && (
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-gray-600">Step:</span>
                                        <span className="font-semibold text-gray-900">{selectedRequest.step.name}</span>
                                    </div>
                                )}
                                {selectedRequest.notes && (
                                    <div className="pt-2 border-t border-gray-200">
                                        <span className="text-sm text-gray-600 block mb-1">Notes:</span>
                                        <p className="text-sm text-gray-700">{selectedRequest.notes}</p>
                                    </div>
                                )}
                            </div>

                            {/* Quantity Input */}
                            <form onSubmit={handleApprove} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Quantity to Approve
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0.01"
                                        max={selectedRequest.inventory_item?.quantity}
                                        value={approveForm.data.quantity_approved}
                                        onChange={(e) => approveForm.setData('quantity_approved', parseFloat(e.target.value) || '')}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                        placeholder="Enter quantity to approve"
                                    />
                                    {approveForm.errors.quantity_approved && (
                                        <p className="text-red-500 text-sm mt-1">{approveForm.errors.quantity_approved}</p>
                                    )}
                                </div>

                                <div className="flex gap-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={closeModal}
                                        className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={approveForm.processing}
                                        className="flex-1 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-50"
                                    >
                                        {approveForm.processing ? 'Approving...' : 'Approve Request'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* Reject Modal */}
            {isRejectModalOpen && selectedRequest && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white border border-gray-200 shadow-2xl max-w-md w-full">
                        <div className="bg-gradient-to-r from-red-500/40 to-orange-500/40 border-b border-gray-200 p-6">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-red-500/20 flex items-center justify-center">
                                        <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                                        </svg>
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold text-gray-900">Reject Inventory Request</h3>
                                        <p className="text-sm text-gray-600 mt-1">Request #{selectedRequest.id}</p>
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

                        <div className="p-6 space-y-6">
                            <div className="bg-gray-50/40 border border-gray-200 p-4 space-y-3">
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-gray-600">Worker:</span>
                                    <span className="font-semibold text-gray-900">{selectedRequest.user?.name || 'N/A'}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-gray-600">Inventory Item:</span>
                                    <span className="font-semibold text-gray-900">{selectedRequest.inventory_item?.name || 'N/A'}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-gray-600">Requested Quantity:</span>
                                    <span className="font-semibold text-gray-900">{parseFloat(selectedRequest.quantity_requested).toFixed(2)}</span>
                                </div>
                            </div>

                            <p className="text-gray-700 text-sm">
                                Are you sure you want to reject this inventory request? This action cannot be undone.
                            </p>

                            <div className="flex gap-3 pt-4">
                                <button
                                    onClick={closeModal}
                                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleReject}
                                    className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                                >
                                    Reject Request
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
