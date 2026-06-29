import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { motion } from 'framer-motion';

export default function WorkerProfileView({ worker }) {
    const profile = worker.worker_profile || {};
    const containerVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0, transition: { staggerChildren: 0.1 } }
    };

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800">
                    View Worker Profile - {worker.name}
                </h2>
            }
        >
            <Head title="View Worker Profile" />

            <motion.div className="py-8" variants={containerVariants} initial="hidden" animate="visible">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8 space-y-6">
                    {/* Header actions */}
                    <div className="flex justify-between items-center p-4 bg-white rounded-xl shadow-sm border border-gray-100">
                        <h3 className="text-lg font-semibold text-gray-900">Worker Profile Information</h3>
                        <div className="flex gap-2">
                            <Link
                                href={route('workers.profile.edit', worker.id)}
                                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                            >
                                Edit Profile
                            </Link>
                            <Link
                                href={route('workers.index')}
                                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                            >
                                Back to Workers
                            </Link>
                        </div>
                    </div>

                    {/* Main content cards */}
                    <div className="grid gap-6 md:grid-cols-2">
                        {/* Basic Information Card */}
                        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                            <h4 className="text-lg font-medium text-gray-800 mb-4">Basic Information</h4>
                            <dl className="grid gap-2">
                                <div className="flex justify-between">
                                    <dt className="text-gray-600">Name</dt>
                                    <dd className="font-medium text-gray-900">{worker.name}</dd>
                                </div>
                                <div className="flex justify-between">
                                    <dt className="text-gray-600">Email</dt>
                                    <dd className="font-medium text-gray-900">{worker.email}</dd>
                                </div>
                                <div className="flex justify-between">
                                    <dt className="text-gray-600">Role</dt>
                                    <dd>
                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${worker.role === 'body_builder' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'}`}>
                                            {worker.role === 'body_builder' ? 'Body Builder' : 'Painter'}
                                        </span>
                                    </dd>
                                </div>
                            </dl>
                        </div>

                        {/* Contact Information Card */}
                        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                            <h4 className="text-lg font-medium text-gray-800 mb-4">Contact Information</h4>
                            <dl className="grid gap-2">
                                <div className="flex justify-between">
                                    <dt className="text-gray-600">Phone</dt>
                                    <dd className="font-medium text-gray-900">{profile.phone || 'Not provided'}</dd>
                                </div>
                                <div className="flex justify-between">
                                    <dt className="text-gray-600">Date of Birth</dt>
                                    <dd className="font-medium text-gray-900">{new Date(profile.date_of_birth).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) || 'Not provided'}</dd>
                                </div>
                            </dl>
                        </div>

                        {/* Location Card (full width) */}
                        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 md:col-span-2">
                            <h4 className="text-lg font-medium text-gray-800 mb-4">Location</h4>
                            <dl className="grid gap-2">
                                <div className="flex justify-between">
                                    <dt className="text-gray-600">Address</dt>
                                    <dd className="font-medium text-gray-900">{profile.address || 'Not provided'}</dd>
                                </div>
                                <div className="flex justify-between">
                                    <dt className="text-gray-600">City</dt>
                                    <dd className="font-medium text-gray-900">{profile.city || 'Not provided'}</dd>
                                </div>
                                <div className="flex justify-between">
                                    <dt className="text-gray-600">Country</dt>
                                    <dd className="font-medium text-gray-900">{profile.country || 'Not provided'}</dd>
                                </div>
                                <div className="flex justify-between">
                                    <dt className="text-gray-600">Postal Code</dt>
                                    <dd className="font-medium text-gray-900">{profile.postal_code || 'Not provided'}</dd>
                                </div>
                            </dl>
                        </div>

                        {/* Emergency Contact Card */}
                        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 md:col-span-2">
                            <h4 className="text-lg font-medium text-gray-800 mb-4">Emergency Contact</h4>
                            <dl className="grid gap-2">
                                <div className="flex justify-between">
                                    <dt className="text-gray-600">Name</dt>
                                    <dd className="font-medium text-gray-900">{profile.emergency_contact_name || 'Not provided'}</dd>
                                </div>
                                <div className="flex justify-between">
                                    <dt className="text-gray-600">Phone</dt>
                                    <dd className="font-medium text-gray-900">{profile.emergency_contact_phone || 'Not provided'}</dd>
                                </div>
                            </dl>
                        </div>

                        {/* Professional Information Card */}
                        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 md:col-span-2">
                            <h4 className="text-lg font-medium text-gray-800 mb-4">Professional Information</h4>
                            <dl className="grid gap-2">
                                <div className="flex justify-between">
                                    <dt className="text-gray-600">Skills</dt>
                                    <dd className="font-medium text-gray-900 whitespace-pre-wrap">{profile.skills || 'Not provided'}</dd>
                                </div>
                                <div className="flex justify-between">
                                    <dt className="text-gray-600">Experience</dt>
                                    <dd className="font-medium text-gray-900 whitespace-pre-wrap">{profile.experience || 'Not provided'}</dd>
                                </div>
                                <div className="flex justify-between">
                                    <dt className="text-gray-600">Notes</dt>
                                    <dd className="font-medium text-gray-900 whitespace-pre-wrap">{profile.notes || 'Not provided'}</dd>
                                </div>
                            </dl>
                        </div>
                    </div>
                </div>
            </motion.div>
        </AuthenticatedLayout>
    );
}
