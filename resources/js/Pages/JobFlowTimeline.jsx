import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';

export default function JobFlowTimeline({ repairJob, timelineData }) {
    const getStatusConfig = (status) => {
        const configs = {
            completed: {
                bg: 'bg-gradient-to-br from-emerald-400 to-emerald-600',
                ring: 'ring-emerald-200',
                badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
                icon: (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                    </svg>
                ),
            },
            in_progress: {
                bg: 'bg-gradient-to-br from-blue-400 to-blue-600',
                ring: 'ring-blue-200',
                badge: 'bg-blue-50 text-blue-700 border-blue-200',
                icon: (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                ),
            },
            skipped: {
                bg: 'bg-gradient-to-br from-gray-400 to-gray-500',
                ring: 'ring-gray-200',
                badge: 'bg-gray-50 text-gray-600 border-gray-200',
                icon: (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                    </svg>
                ),
            },
            pending: {
                bg: 'bg-gradient-to-br from-gray-300 to-gray-400',
                ring: 'ring-gray-200',
                badge: 'bg-gray-50 text-gray-500 border-gray-200',
                icon: (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                ),
            },
        };
        return configs[status] || configs.pending;
    };

    const calculateProgress = (procedures) => {
        if (!procedures || procedures.length === 0) return 0;
        const completed = procedures.filter(p => p.status === 'completed').length;
        return Math.round((completed / procedures.length) * 100);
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

    const overallProgress = timelineData.reduce((total, jobType) => {
        return total + calculateProgress(jobType.procedures);
    }, 0) / (timelineData.length || 1);

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">Job Flow Timeline</h2>
                        <p className="text-sm text-gray-500 mt-1">Track repair job progress in real-time</p>
                    </div>
                    <Link
                        href={route('repair-jobs.index')}
                        className="group flex items-center gap-2 px-5 py-2.5 bg-white border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 hover:border-gray-300 transition-all duration-200 shadow-sm hover:shadow"
                    >
                        <svg className="w-5 h-5 text-gray-400 group-hover:text-gray-600 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                        <span className="font-medium">Back to Jobs</span>
                    </Link>
                </div>
            }
        >
            <Head title="Job Flow Timeline" />

            <div className="py-8">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8 space-y-8">
                    {/* Repair Job Summary Card */}
                    <div className="bg-gradient-to-br from-white to-gray-50 rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
                        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-8 py-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h3 className="text-xl font-bold text-white">Repair Job Overview</h3>
                                    <p className="text-indigo-100 text-sm mt-1">Job ID: #{repairJob.id}</p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="text-right">
                                        <p className="text-indigo-100 text-xs uppercase tracking-wide">Overall Progress</p>
                                        <p className="text-3xl font-bold text-white">{Math.round(overallProgress)}%</p>
                                    </div>
                                    <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                                        <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                        </svg>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="p-8">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                                    <div className="flex items-center gap-3">
                                        <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center">
                                            <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                                            </svg>
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">Vehicle</p>
                                            <p className="font-semibold text-gray-900 mt-1">
                                                {repairJob.vehicle?.brand} {repairJob.vehicle?.model}
                                            </p>
                                            <p className="text-xs text-gray-400 mt-0.5">{repairJob.vehicle?.chassis_number}</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                                    <div className="flex items-center gap-3">
                                        <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                                            <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                            </svg>
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">Assigned Worker(s)</p>
                                            <p className="font-semibold text-gray-900 mt-1">
                                                {repairJob.users && repairJob.users.length > 0
                                                    ? repairJob.users.map(u => u.name).join(', ')
                                                    : repairJob.user?.name || '-'}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                                <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                                    <div className="flex items-center gap-3">
                                        <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
                                            <svg className="w-6 h-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                            </svg>
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">Status</p>
                                            <span className={`inline-block mt-1 px-3 py-1 rounded-lg text-xs font-semibold ${repairJob.status === 'completed' ? 'bg-emerald-100 text-emerald-700' :
                                                    repairJob.status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
                                                        repairJob.status === 'assigned' ? 'bg-yellow-100 text-yellow-700' :
                                                            'bg-gray-100 text-gray-600'
                                                }`}>
                                                {repairJob.status.replace('_', ' ').toUpperCase()}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                                    <div className="flex items-center gap-3">
                                        <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                                            <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                            </svg>
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">Created</p>
                                            <p className="font-semibold text-gray-900 mt-1">{formatDate(repairJob.created_at)}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Timeline Sections */}
                    {timelineData.map((jobTypeData, jobTypeIndex) => {
                        const progress = calculateProgress(jobTypeData.procedures);
                        const statusConfig = progress === 100 ? getStatusConfig('completed') :
                            progress > 0 ? getStatusConfig('in_progress') :
                                getStatusConfig('pending');

                        return (
                            <div key={jobTypeData.job_type.id} className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
                                {/* Job Type Header */}
                                <div className="bg-gradient-to-r from-gray-50 to-white px-8 py-6 border-b border-gray-100">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                            <div className={`w-14 h-14 rounded-2xl ${statusConfig.bg} flex items-center justify-center shadow-lg`}>
                                                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                                                </svg>
                                            </div>
                                            <div>
                                                <h3 className="text-xl font-bold text-gray-900">{jobTypeData.job_type.name}</h3>
                                                <p className="text-sm text-gray-500 mt-1">
                                                    {jobTypeData.procedures.length} procedure{jobTypeData.procedures.length !== 1 ? 's' : ''}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <div className="text-right">
                                                <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">Progress</p>
                                                <p className="text-2xl font-bold text-gray-900">{progress}%</p>
                                            </div>
                                            <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                                                <div
                                                    className={`h-full ${statusConfig.bg} transition-all duration-500 ease-out`}
                                                    style={{ width: `${progress}%` }}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Timeline */}
                                <div className="p-8">
                                    <div className="relative">
                                        {/* Timeline Line */}
                                        <div className="absolute left-8 top-0 bottom-0 w-1 bg-gradient-to-b from-gray-200 via-gray-200 to-gray-200 rounded-full"></div>

                                        {/* Timeline Items */}
                                        <div className="space-y-6">
                                            {jobTypeData.procedures.map((procedureData, index) => {
                                                const config = getStatusConfig(procedureData.status);
                                                const isLast = index === jobTypeData.procedures.length - 1;

                                                return (
                                                    <div key={procedureData.procedure.id} className="relative flex items-start group">
                                                        {/* Timeline Dot */}
                                                        <div className="relative z-10 flex-shrink-0">
                                                            <div
                                                                className={`w-16 h-16 rounded-2xl ${config.bg} flex items-center justify-center text-white font-bold text-lg shadow-lg ring-4 ${config.ring} transition-all duration-300 group-hover:scale-110`}
                                                            >
                                                                {procedureData.procedure.step}
                                                            </div>
                                                        </div>

                                                        {/* Timeline Content */}
                                                        <div className="ml-6 flex-1 bg-gradient-to-br from-white to-gray-50 rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-lg hover:border-gray-200 transition-all duration-300">
                                                            <div className="flex items-start justify-between">
                                                                <div className="flex-1">
                                                                    <div className="flex items-center gap-3">
                                                                        <h4 className="text-lg font-bold text-gray-900">
                                                                            {procedureData.procedure.name}
                                                                        </h4>
                                                                        <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${config.badge} flex items-center gap-1.5`}>
                                                                            {config.icon}
                                                                            {procedureData.status.replace('_', ' ').toUpperCase()}
                                                                        </span>
                                                                    </div>
                                                                    {procedureData.procedure.description && (
                                                                        <p className="text-gray-600 mt-2 leading-relaxed">
                                                                            {procedureData.procedure.description}
                                                                        </p>
                                                                    )}
                                                                </div>
                                                            </div>

                                                            {/* Progress Details */}
                                                            {procedureData.status !== 'pending' && (
                                                                <div className="mt-5 pt-5 border-t border-gray-200">
                                                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                                                        {procedureData.started_at && (
                                                                            <div className="flex items-center gap-3 bg-white rounded-xl p-4 border border-gray-100">
                                                                                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                                                                                    <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                                                    </svg>
                                                                                </div>
                                                                                <div>
                                                                                    <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">Started</p>
                                                                                    <p className="text-sm font-semibold text-gray-900 mt-0.5">
                                                                                        {formatDate(procedureData.started_at)}
                                                                                    </p>
                                                                                </div>
                                                                            </div>
                                                                        )}
                                                                        {procedureData.completed_at && (
                                                                            <div className="flex items-center gap-3 bg-white rounded-xl p-4 border border-gray-100">
                                                                                <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
                                                                                    <svg className="w-5 h-5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                                                                                    </svg>
                                                                                </div>
                                                                                <div>
                                                                                    <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">Completed</p>
                                                                                    <p className="text-sm font-semibold text-gray-900 mt-0.5">
                                                                                        {formatDate(procedureData.completed_at)}
                                                                                    </p>
                                                                                </div>
                                                                            </div>
                                                                        )}
                                                                        {procedureData.worker && (
                                                                            <div className="flex items-center gap-3 bg-white rounded-xl p-4 border border-gray-100">
                                                                                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                                                                                    <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                                                                    </svg>
                                                                                </div>
                                                                                <div>
                                                                                    <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">Worker</p>
                                                                                    <p className="text-sm font-semibold text-gray-900 mt-0.5">
                                                                                        {procedureData.worker.name}
                                                                                    </p>
                                                                                </div>
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                    {procedureData.notes && (
                                                                        <div className="mt-4 bg-amber-50 rounded-xl p-4 border border-amber-100">
                                                                            <div className="flex items-start gap-3">
                                                                                <svg className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                                                </svg>
                                                                                <div>
                                                                                    <p className="text-xs text-amber-700 uppercase tracking-wide font-medium">Notes</p>
                                                                                    <p className="text-gray-800 mt-1 leading-relaxed">{procedureData.notes}</p>
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}

                    {/* Empty State */}
                    {timelineData.length === 0 && (
                        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-16 text-center">
                            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                                <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                </svg>
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-2">No Procedures Defined</h3>
                            <p className="text-gray-500 max-w-md mx-auto">
                                This repair job doesn't have any procedures configured yet. Please add procedures to the job type to track progress.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
