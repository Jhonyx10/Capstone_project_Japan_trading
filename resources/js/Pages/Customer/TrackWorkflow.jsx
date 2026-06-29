import CustomerLayout from '@/Layouts/CustomerLayout';
import { Head, usePage } from '@inertiajs/react';

export default function TrackWorkflow() {

    const { repairRequests } = usePage().props;

    const getStatusConfig = (status) => {
        const configs = {
            completed: 'bg-emerald-100 text-emerald-700 border-emerald-200',
            in_progress: 'bg-blue-100 text-blue-700 border-blue-200',
            skipped: 'bg-gray-200 text-gray-700 border-gray-300',
            pending: 'bg-yellow-100 text-yellow-700 border-yellow-200',
        };

        return configs[status] || configs.pending;
    };

    const formatDate = (date) => {
        if (!date) return null;
        return new Date(date).toLocaleString();
    };

    const calculateProgress = (procedures = []) => {
        if (!procedures.length) return 0;

        const done = procedures.filter(p => p.status === 'completed').length;
        return Math.round((done / procedures.length) * 100);
    };

    return (
        <CustomerLayout
            header={
                <h2 className="text-2xl font-bold text-gray-900">
                    Track Repair Progress
                </h2>
            }
        >
            <Head title="Track Workflow" />

            <div className="min-h-screen bg-gray-50 py-10">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">

                    {/* EMPTY STATE */}
                    {!repairRequests?.length ? (
                        <div className="bg-white rounded-2xl border p-10 text-center">
                            <p className="text-gray-500">
                                No repair requests found.
                            </p>
                        </div>
                    ) : (

                        repairRequests.map((request) => (

                            <div
                                key={request.id}
                                className="bg-white rounded-2xl border shadow-sm p-6 space-y-6"
                            >

                                {/* REQUEST HEADER */}
                                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">

                                    <div>
                                        <h2 className="text-xl font-bold text-gray-900">
                                            Request #{request.request_number}
                                        </h2>

                                        <p className="text-sm text-gray-500">
                                            Repair workflow progress
                                        </p>
                                    </div>

                                </div>

                                {/* JOBS */}
                                {request.repair_jobs?.map((job) => (

                                    <div
                                        key={job.id}
                                        className="border rounded-2xl p-5 bg-gray-50 space-y-6"
                                    >

                                        {/* JOB HEADER */}
                                        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">

                                            <div>
                                                <p className="text-lg font-semibold text-gray-900">
                                                    {job.vehicle?.brand} {job.vehicle?.model}
                                                </p>

                                                <p className="text-sm text-gray-500">
                                                    Assigned to: {job.user?.name || 'Unassigned'}
                                                </p>
                                            </div>

                                        </div>

                                        {/* TIMELINE */}
                                        {job.timelineData?.length > 0 ? (

                                            job.timelineData.map((jobTypeData) => {

                                                const progress = calculateProgress(jobTypeData.procedures);

                                                return (
                                                    <div
                                                        key={jobTypeData.job_type.id}
                                                        className="border-t pt-5"
                                                    >

                                                        {/* JOB TYPE HEADER */}
                                                        <div className="flex justify-between items-center mb-4">

                                                            <h3 className="font-semibold text-gray-800">
                                                                {jobTypeData.job_type.name}
                                                            </h3>

                                                            <span className="text-sm font-bold text-gray-700">
                                                                {progress}%
                                                            </span>

                                                        </div>

                                                        {/* PROGRESS BAR */}
                                                        <div className="w-full bg-gray-200 h-2 rounded-full mb-5 overflow-hidden">
                                                            <div
                                                                className="h-full bg-blue-500 transition-all"
                                                                style={{ width: `${progress}%` }}
                                                            />
                                                        </div>

                                                        {/* PROCEDURES */}
                                                        <div className="space-y-3">

                                                            {jobTypeData.procedures.map((proc) => (

                                                                <div
                                                                    key={proc.procedure.id}
                                                                    className="bg-white border rounded-xl p-4 hover:shadow-sm transition"
                                                                >

                                                                    {/* STEP HEADER */}
                                                                    <div className="flex justify-between items-start gap-3">

                                                                        <div>
                                                                            <p className="font-medium text-gray-900">
                                                                                {proc.procedure.step}. {proc.procedure.name}
                                                                            </p>

                                                                            {proc.procedure.description && (
                                                                                <p className="text-xs text-gray-500 mt-1">
                                                                                    {proc.procedure.description}
                                                                                </p>
                                                                            )}
                                                                        </div>

                                                                        {/* STATUS BADGE (FIXED VISIBILITY) */}
                                                                        <span className={`px-3 py-1 text-xs rounded-full border font-medium
                                                                            ${getStatusConfig(proc.status)}`}>
                                                                            {proc.status}
                                                                        </span>

                                                                    </div>

                                                                    {/* TIMING */}
                                                                    <div className="text-xs text-gray-500 mt-3 space-y-1">

                                                                        {proc.started_at && (
                                                                            <div>
                                                                                <span className="font-medium">Started:</span>{' '}
                                                                                {formatDate(proc.started_at)}
                                                                            </div>
                                                                        )}

                                                                        {proc.completed_at && (
                                                                            <div>
                                                                                <span className="font-medium">Completed:</span>{' '}
                                                                                {formatDate(proc.completed_at)}
                                                                            </div>
                                                                        )}

                                                                    </div>

                                                                    {/* NOTES */}
                                                                    {proc.notes && (
                                                                        <div className="mt-3 text-xs text-amber-600 bg-amber-50 p-2 rounded-lg">
                                                                            Note: {proc.notes}
                                                                        </div>
                                                                    )}

                                                                </div>

                                                            ))}

                                                        </div>

                                                    </div>
                                                );
                                            })

                                        ) : (
                                            <p className="text-gray-400 text-sm">
                                                No procedures available.
                                            </p>
                                        )}

                                    </div>

                                ))}

                            </div>

                        ))

                    )}

                </div>
            </div>

        </CustomerLayout>
    );
}