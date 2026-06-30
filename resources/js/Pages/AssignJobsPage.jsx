import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router, Link } from '@inertiajs/react';
import { useState } from 'react';
import { getStatusConfig } from '@/Utils/statusConfig';

export default function AssignJobsPage({ vehicles, jobTypes, workers, repairJobs, customerRequests }) {
    // Group repair jobs by repair request ID to avoid duplicate rows
    const groupedJobs = Object.values(
        repairJobs.reduce((acc, job) => {
            const key = job.repair_request_id ?? `null_${job.id}`;
            if (!acc[key]) {
                acc[key] = { ...job, job_type_ids: [job.job_type_id], statuses: [job.status] };
            } else {
                acc[key].job_type_ids.push(job.job_type_id);
                if (!acc[key].statuses.includes(job.status)) {
                    acc[key].statuses.push(job.status);
                }
            }
            return acc;
        }, {})
    );
    // Helper function to get job type names from IDs or objects
    const getJobTypeNames = (jobTypeIds) => {
        if (!Array.isArray(jobTypeIds) || jobTypeIds.flat().length === 0) return '-';
        const flatIds = jobTypeIds.flat();
        return flatIds.map(item => {
            // If the element is an object (e.g., {id, name})
            if (typeof item === 'object' && item !== null) {
                if (item.name) return item.name;
                if (item.id) {
                    const type = jobTypes.find(t => t.id === item.id);
                    return type ? type.name : String(item.id);
                }
                return JSON.stringify(item);
            }
            // Primitive ID case
            const type = jobTypes.find(t => t.id === item);
            return type ? type.name : String(item);
        }).join(', ');
    };



    const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
    const [selectedJob, setSelectedJob] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [showSuggestions, setShowSuggestions] = useState(false);

    const assignForm = useForm({
        customer_request_id: '',
        repair_request_id: '',
        vehicle_id: '',
        job_type_ids: [],
        user_ids: [],
        source_type: 'manual',
        status: 'pending',
        notes: '',
    });

    const handleAssignSubmit = (e) => {
        e.preventDefault();
        assignForm.post(route('repair-jobs.store'), {
            onSuccess: () => {
                assignForm.reset();
                setIsAssignModalOpen(false);
            },
        });
    };

    const handleDeleteJob = (id) => {
        if (confirm('Are you sure you want to delete this repair job?')) {
            router.delete(route('repair-jobs.destroy', id));
        }
    };

    const handleStatusUpdate = (id, newStatus) => {
        router.put(route('repair-jobs.update', id), {
            status: newStatus,
        });
    };

    const openAssignModal = () => {
        assignForm.reset();
        assignForm.setData('source_type', 'manual');
        assignForm.setData('status', 'pending');
        assignForm.setData('job_type_ids', []);
        assignForm.setData('user_ids', []);
        assignForm.setData('customer_request_id', '');
        setSearchQuery('');
        setShowSuggestions(false);
        setIsAssignModalOpen(true);
    };

    const handleCustomerRequestChange = (requestId) => {
        assignForm.setData('customer_request_id', requestId);
        assignForm.setData('repair_request_id', requestId);

        if (requestId) {
            const selectedRequest = customerRequests.find(req => req.id === parseInt(requestId));
            if (selectedRequest) {
                // Auto-populate vehicle
                if (selectedRequest.vehicle) {
                    assignForm.setData('vehicle_id', selectedRequest.vehicle.id);
                }

                // Auto-populate job types
                if (selectedRequest.job_types && selectedRequest.job_types.length > 0) {
                    assignForm.setData('job_type_ids', selectedRequest.job_types.map(jt => jt.id));
                }

                // Set source type to request
                assignForm.setData('source_type', 'request');
                assignForm.setData('status', 'assigned');

                // Set search query to request number
                setSearchQuery(selectedRequest.request_number);
            }
        } else {
            // Clear vehicle and job types if no request selected
            assignForm.setData('vehicle_id', '');
            assignForm.setData('job_type_ids', []);
            assignForm.setData('source_type', 'manual');
            assignForm.setData('repair_request_id', '');
            setSearchQuery('');
        }
        setShowSuggestions(false);
    };

    const filteredRequests = customerRequests.filter(req =>
        req.request_number.toLowerCase().includes(searchQuery.toLowerCase()) && req.status === 'completed'
    );

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">Assign Repair Jobs</h2>
                        <p className="text-sm text-gray-500 mt-1">Manage and track all repair jobs</p>
                    </div>
                    <button
                        onClick={openAssignModal}
                        className="group flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                        </svg>
                        <span className="font-medium">Assign Job</span>
                    </button>
                </div>
            }
        >
            <Head title="Assign Jobs" />

            <div className="py-8">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8 space-y-8">
                    {/* Summary Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-2xl p-6 shadow-lg text-white">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-indigo-100 text-sm font-medium uppercase tracking-wide">Total Jobs</p>
                                    <p className="text-3xl font-bold mt-2">{groupedJobs.length}</p>
                                </div>
                                <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center">
                                    <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                    </svg>
                                </div>
                            </div>
                        </div>
                        <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-2xl p-6 shadow-lg text-white">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-emerald-100 text-sm font-medium uppercase tracking-wide">Completed</p>
                                    <p className="text-3xl font-bold mt-2">{groupedJobs.filter(j => j.statuses.includes('completed')).length}</p>
                                </div>
                                <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center">
                                    <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                            </div>
                        </div>
                        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-6 shadow-lg text-white">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-blue-100 text-sm font-medium uppercase tracking-wide">In Progress</p>
                                    <p className="text-3xl font-bold mt-2">{groupedJobs.filter(j => j.statuses.includes('in_progress')).length}</p>
                                </div>
                                <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center">
                                    <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                                    </svg>
                                </div>
                            </div>
                        </div>
                        <div className="bg-gradient-to-br from-amber-500 to-amber-600 rounded-2xl p-6 shadow-lg text-white">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-amber-100 text-sm font-medium uppercase tracking-wide">Pending</p>
                                    <p className="text-3xl font-bold mt-2">{groupedJobs.filter(j => j.statuses.includes('pending')).length}</p>
                                </div>
                                <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center">
                                    <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Repair Jobs Section */}
                    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
                        <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
                            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                                <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                                </svg>
                                Repair Jobs
                            </h3>
                        </div>

                        <div className="p-6">
                            {repairJobs.length === 0 ? (
                                <div className="text-center py-16">
                                    <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                        </svg>
                                    </div>
                                    <p className="text-gray-500 text-lg">No repair jobs found</p>
                                    <p className="text-gray-400 text-sm mt-1">Click "Assign Job" to create one</p>
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead>
                                            <tr className="border-b border-gray-200">
                                                <th className="text-left py-4 px-4 font-semibold text-gray-700 text-sm uppercase tracking-wide">Vehicle</th>
                                                <th className="text-left py-4 px-4 font-semibold text-gray-700 text-sm uppercase tracking-wide">Job Type</th>
                                                <th className="text-left py-4 px-4 font-semibold text-gray-700 text-sm uppercase tracking-wide">Assigned To</th>
                                                <th className="text-left py-4 px-4 font-semibold text-gray-700 text-sm uppercase tracking-wide">Source</th>
                                                <th className="text-left py-4 px-4 font-semibold text-gray-700 text-sm uppercase tracking-wide">Status</th>
                                                <th className="text-left py-4 px-4 font-semibold text-gray-700 text-sm uppercase tracking-wide">Notes</th>
                                                <th className="text-left py-4 px-4 font-semibold text-gray-700 text-sm uppercase tracking-wide">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {groupedJobs.map((job) => {
                                                const statusConfig = getStatusConfig(job.status);
                                                return (
                                                    <tr key={job.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                                                        <td className="py-4 px-4 font-medium text-gray-900">
                                                            <div className="flex items-center gap-2">
                                                                <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center">
                                                                    <svg className="w-4 h-4 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                                                                    </svg>
                                                                </div>
                                                                <span>{job.vehicle?.brand} {job.vehicle?.model}</span>
                                                            </div>
                                                        </td>
                                                        <td className="py-4 px-4 text-gray-600">{getJobTypeNames(job.job_type_ids)}</td>
                                                        <td className="py-4 px-4 text-gray-900 font-medium">
                                                            <div className="flex flex-col gap-1">
                                                                {job.users && job.users.length > 0 ? (
                                                                    job.users.map((worker) => (
                                                                        <div key={worker.id} className="flex items-center gap-1.5">
                                                                            <div className="w-6 h-6 bg-purple-100 rounded-lg flex items-center justify-center">
                                                                                <svg className="w-3.5 h-3.5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                                                                </svg>
                                                                            </div>
                                                                            <span className="text-sm font-semibold">{worker.name}</span>
                                                                        </div>
                                                                    ))
                                                                ) : (
                                                                    <div className="flex items-center gap-2">
                                                                        <div className="w-6 h-6 bg-purple-100 rounded-lg flex items-center justify-center">
                                                                            <svg className="w-3.5 h-3.5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                                                            </svg>
                                                                        </div>
                                                                        <span className="text-sm font-semibold">{job.user?.name || '-'}</span>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </td>
                                                        <td className="py-4 px-4 text-gray-600">{job.source_type}</td>
                                                        <td className="py-4 px-4">
                                                            <div className="flex flex-wrap gap-1.5">
                                                                {job.statuses && job.statuses.length > 0 && job.statuses.map((status, idx) => {
                                                                    const config = getStatusConfig(status);
                                                                    return (
                                                                        <span key={idx} className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border ${config.bg}`}>
                                                                            {config.icon}
                                                                            {status.replace('_', ' ')}
                                                                        </span>
                                                                    );
                                                                })}
                                                            </div>
                                                        </td>
                                                        <td className="py-4 px-4 text-gray-600 max-w-xs truncate">{job.notes || '-'}</td>
                                                        <td className="py-4 px-4">
                                                            <div className="flex items-center gap-2">
                                                                <button
                                                                    onClick={() => setSelectedJob(job)}
                                                                    className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                                                                    title="View Details"
                                                                >
                                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                                    </svg>
                                                                </button>
                                                                <Link
                                                                    href={route('repair-jobs.flow', job.id)}
                                                                    className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                                                                    title="View Flow"
                                                                >
                                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                                                    </svg>
                                                                </Link>
                                                                <div className="relative group">
                                                                    <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Change Status">
                                                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                                                                        </svg>
                                                                    </button>
                                                                    <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-100 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10">
                                                                        <div className="p-1">
                                                                            <button
                                                                                onClick={() => handleStatusUpdate(job.id, 'pending')}
                                                                                className="w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 rounded-lg flex items-center gap-2"
                                                                            >
                                                                                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                                                </svg>
                                                                                Pending
                                                                            </button>
                                                                            <button
                                                                                onClick={() => handleStatusUpdate(job.id, 'assigned')}
                                                                                className="w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 rounded-lg flex items-center gap-2"
                                                                            >
                                                                                <svg className="w-4 h-4 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                                                </svg>
                                                                                Assigned
                                                                            </button>
                                                                            <button
                                                                                onClick={() => handleStatusUpdate(job.id, 'accepted')}
                                                                                className="w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 rounded-lg flex items-center gap-2"
                                                                            >
                                                                                <svg className="w-4 h-4 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                                                                                </svg>
                                                                                Accepted
                                                                            </button>
                                                                            <button
                                                                                onClick={() => handleStatusUpdate(job.id, 'in_progress')}
                                                                                className="w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 rounded-lg flex items-center gap-2"
                                                                            >
                                                                                <svg className="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                                                                                </svg>
                                                                                In Progress
                                                                            </button>
                                                                            <button
                                                                                onClick={() => handleStatusUpdate(job.id, 'completed')}
                                                                                className="w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 rounded-lg flex items-center gap-2"
                                                                            >
                                                                                <svg className="w-4 h-4 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                                                </svg>
                                                                                Completed
                                                                            </button>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                                <button
                                                                    onClick={() => handleDeleteJob(job.id)}
                                                                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                                                    title="Delete"
                                                                >
                                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                                    </svg>
                                                                </button>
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

            {/* Assign Job Modal */}
            {isAssignModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl shadow-xl max-w-6xl w-full mx-4 max-h-[90vh] overflow-y-auto">
                        <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                            <h3 className="text-lg font-semibold text-gray-900">Assign New Repair Job</h3>
                            <button
                                onClick={() => {
                                    setIsAssignModalOpen(false);
                                    assignForm.reset();
                                    setSearchQuery('');
                                    setShowSuggestions(false);
                                }}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        <form onSubmit={handleAssignSubmit} className="p-6">
                            <div className="grid grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Customer Request (Optional)</label>
                                    <div className="relative">
                                        <input
                                            type="text"
                                            value={searchQuery}
                                            onChange={(e) => {
                                                setSearchQuery(e.target.value);
                                                setShowSuggestions(true);
                                            }}
                                            onFocus={() => setShowSuggestions(true)}
                                            onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                                            placeholder="Search by request number..."
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        />
                                        {showSuggestions && searchQuery && (
                                            <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                                                {filteredRequests.length > 0 ? (
                                                    filteredRequests.map((request) => (
                                                        <div
                                                            key={request.id}
                                                            onClick={() => handleCustomerRequestChange(request.id)}
                                                            className="px-3 py-2 hover:bg-gray-100 cursor-pointer"
                                                        >
                                                            {request.request_number} - {request.vehicle?.brand} {request.vehicle?.model}
                                                        </div>
                                                    ))
                                                ) : (
                                                    <div className="px-3 py-2 text-gray-500">No requests found</div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                    {assignForm.errors.customer_request_id && <p className="text-red-500 text-sm mt-1">{assignForm.errors.customer_request_id}</p>}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Vehicle</label>
                                    <select
                                        value={assignForm.data.vehicle_id}
                                        onChange={(e) => assignForm.setData('vehicle_id', e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        disabled={!!assignForm.data.customer_request_id}
                                    >
                                        <option value="">Select a vehicle</option>
                                        {vehicles.map((vehicle) => (
                                            <option key={vehicle.id} value={vehicle.id}>
                                                {vehicle.brand} {vehicle.model} - {vehicle.chassis_number}
                                            </option>
                                        ))}
                                    </select>
                                    {assignForm.data.customer_request_id && (
                                        <p className="text-xs text-gray-500 mt-1">Auto-populated from customer request</p>
                                    )}
                                    {assignForm.errors.vehicle_id && <p className="text-red-500 text-sm mt-1">{assignForm.errors.vehicle_id}</p>}
                                </div>

                                <div className="col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Job Types</label>
                                    <div className="grid grid-cols-3 gap-2 max-h-48 overflow-y-auto border border-gray-300 rounded-lg p-3">
                                        {jobTypes.map((type) => (
                                            <label key={type.id} className="flex items-center space-x-3 cursor-pointer hover:bg-gray-50 p-2 rounded">
                                                <input
                                                    type="checkbox"
                                                    value={type.id}
                                                    checked={assignForm.data.job_type_ids.includes(type.id)}
                                                    onChange={(e) => {
                                                        if (e.target.checked) {
                                                            assignForm.setData('job_type_ids', [...assignForm.data.job_type_ids, type.id]);
                                                        } else {
                                                            assignForm.setData('job_type_ids', assignForm.data.job_type_ids.filter(id => id !== type.id));
                                                        }
                                                    }}
                                                    disabled={!!assignForm.data.customer_request_id}
                                                    className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                                                />
                                                <div className="flex-1">
                                                    <span className="text-sm text-gray-900">{type.name}</span>
                                                    <span className="text-sm text-gray-500 ml-2">₱{type.labor_cost}</span>
                                                </div>
                                            </label>
                                        ))}
                                    </div>
                                    {assignForm.data.customer_request_id && (
                                        <p className="text-xs text-gray-500 mt-1">Auto-populated from customer request</p>
                                    )}
                                    {assignForm.errors.job_type_ids && <p className="text-red-500 text-sm mt-1">{assignForm.errors.job_type_ids}</p>}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Assign To (Select Workers)</label>
                                    <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto border border-gray-300 rounded-lg p-3">
                                        {workers.map((worker) => (
                                            <label key={worker.id} className="flex items-center space-x-3 cursor-pointer hover:bg-gray-50 p-2 rounded">
                                                <input
                                                    type="checkbox"
                                                    value={worker.id}
                                                    checked={assignForm.data.user_ids.includes(worker.id)}
                                                    onChange={(e) => {
                                                        const val = parseInt(e.target.value);
                                                        if (e.target.checked) {
                                                            assignForm.setData('user_ids', [...assignForm.data.user_ids, val]);
                                                        } else {
                                                            assignForm.setData('user_ids', assignForm.data.user_ids.filter(id => id !== val));
                                                        }
                                                    }}
                                                    className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                                                />
                                                <span className="text-sm text-gray-900">{worker.name}</span>
                                            </label>
                                        ))}
                                    </div>
                                    {assignForm.errors.user_ids && <p className="text-red-500 text-sm mt-1">{assignForm.errors.user_ids}</p>}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Source Type</label>
                                    <select
                                        value={assignForm.data.source_type}
                                        onChange={(e) => assignForm.setData('source_type', e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    >
                                        <option value="manual">Manual</option>
                                        <option value="request">From Request</option>
                                        <option value="scheduled">Scheduled</option>
                                    </select>
                                    {assignForm.errors.source_type && <p className="text-red-500 text-sm mt-1">{assignForm.errors.source_type}</p>}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                                    <select
                                        value={assignForm.data.status}
                                        onChange={(e) => assignForm.setData('status', e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    >
                                        <option value="pending">Pending</option>
                                        <option value="assigned">Assigned</option>
                                        <option value="accepted">Accepted</option>
                                        <option value="in_progress">In Progress</option>
                                        <option value="completed">Completed</option>
                                    </select>
                                    {assignForm.errors.status && <p className="text-red-500 text-sm mt-1">{assignForm.errors.status}</p>}
                                </div>

                                <div className="col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                                    <textarea
                                        value={assignForm.data.notes}
                                        onChange={(e) => assignForm.setData('notes', e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        placeholder="Enter job notes (optional)"
                                        rows="3"
                                    />
                                    {assignForm.errors.notes && <p className="text-red-500 text-sm mt-1">{assignForm.errors.notes}</p>}
                                </div>
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsAssignModalOpen(false);
                                        assignForm.reset();
                                        setSearchQuery('');
                                        setShowSuggestions(false);
                                    }}
                                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={assignForm.processing}
                                    className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50"
                                >
                                    {assignForm.processing ? 'Assigning...' : 'Assign Job'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Job Details Modal */}
            {selectedJob && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
                        <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                            <h3 className="text-lg font-semibold text-gray-900">Repair Job Details</h3>
                            <button
                                onClick={() => setSelectedJob(null)}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        <div className="p-6 space-y-6">
                            {/* Vehicle Information */}
                            <div className="bg-gray-50 rounded-lg p-4">
                                <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h8m-8 4h8m-4 4h4M5 3h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2z" />
                                    </svg>
                                    Vehicle Information
                                </h4>
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <span className="text-gray-500">Brand:</span>
                                        <span className="ml-2 font-medium text-gray-900">{selectedJob.vehicle?.brand || '-'}</span>
                                    </div>
                                    <div>
                                        <span className="text-gray-500">Model:</span>
                                        <span className="ml-2 font-medium text-gray-900">{selectedJob.vehicle?.model || '-'}</span>
                                    </div>
                                    <div>
                                        <span className="text-gray-500">Chassis Number:</span>
                                        <span className="ml-2 font-medium text-gray-900">{selectedJob.vehicle?.chassis_number || '-'}</span>
                                    </div>
                                    <div>
                                        <span className="text-gray-500">Year:</span>
                                        <span className="ml-2 font-medium text-gray-900">{selectedJob.vehicle?.year || '-'}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Job Types */}
                            <div className="bg-gray-50 rounded-lg p-4">
                                <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                    </svg>
                                    Job Types
                                </h4>
                                <div className="space-y-2">
                                    {selectedJob.job_type_id && selectedJob.job_type_id.length > 0 ? (
                                        selectedJob.job_type_id.map((typeId) => {
                                            const type = jobTypes.find(t => t.id === typeId);
                                            return type ? (
                                                <div key={type.id} className="flex justify-between items-center text-sm bg-white p-2 rounded border">
                                                    <span className="text-gray-900">{type.name}</span>
                                                    <span className="text-gray-600">₱{type.labor_cost}</span>
                                                </div>
                                            ) : null;
                                        })
                                    ) : (
                                        <p className="text-gray-500 text-sm">No job types assigned</p>
                                    )}
                                </div>
                            </div>

                            {/* Assigned Workers */}
                            <div className="bg-gray-50 rounded-lg p-4">
                                <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                    </svg>
                                    Assigned Workers
                                </h4>
                                <div className="space-y-1.5 text-sm">
                                    {selectedJob.users && selectedJob.users.length > 0 ? (
                                        selectedJob.users.map((worker) => (
                                            <div key={worker.id} className="font-semibold text-gray-900 flex items-center gap-1.5">
                                                <span>• {worker.name}</span>
                                            </div>
                                        ))
                                    ) : (
                                        <span className="font-medium text-gray-900">{selectedJob.user?.name || '-'}</span>
                                    )}
                                </div>
                            </div>

                            {/* Status and Source */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-gray-50 rounded-lg p-4">
                                    <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                        Status
                                    </h4>
                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${selectedJob.status === 'completed'
                                        ? 'bg-green-100 text-green-800'
                                        : selectedJob.status === 'in_progress'
                                            ? 'bg-blue-100 text-blue-800'
                                            : selectedJob.status === 'assigned'
                                                ? 'bg-yellow-100 text-yellow-800'
                                                : 'bg-gray-100 text-gray-800'
                                        }`}>
                                        {selectedJob.status}
                                    </span>
                                </div>
                                <div className="bg-gray-50 rounded-lg p-4">
                                    <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                        Source
                                    </h4>
                                    <span className="text-sm font-medium text-gray-900">{selectedJob.source_type}</span>
                                </div>
                            </div>

                            {/* Timestamps */}
                            <div className="bg-gray-50 rounded-lg p-4">
                                <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    Timeline
                                </h4>
                                <div className="space-y-2 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-gray-500">Assigned At:</span>
                                        <span className="font-medium text-gray-900">{selectedJob.assigned_at ? new Date(selectedJob.assigned_at).toLocaleString() : '-'}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-500">Accepted At:</span>
                                        <span className="font-medium text-gray-900">{selectedJob.accepted_at ? new Date(selectedJob.accepted_at).toLocaleString() : '-'}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-500">Started At:</span>
                                        <span className="font-medium text-gray-900">{selectedJob.started_at ? new Date(selectedJob.started_at).toLocaleString() : '-'}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-500">Completed At:</span>
                                        <span className="font-medium text-gray-900">{selectedJob.completed_at ? new Date(selectedJob.completed_at).toLocaleString() : '-'}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Notes */}
                            {selectedJob.notes && (
                                <div className="bg-gray-50 rounded-lg p-4">
                                    <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                        </svg>
                                        Notes
                                    </h4>
                                    <p className="text-sm text-gray-700">{selectedJob.notes}</p>
                                </div>
                            )}

                            <div className="flex gap-3 pt-4">
                                <button
                                    onClick={() => setSelectedJob(null)}
                                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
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
