import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function AdminVehiclePage({ vehicles }) {
    const [isModalOpen, setIsModalOpen] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        brand: '',
        model: '',
        body_type: '',
        engine_type: '',
        transmission: '',
        chassis_number: '',
        status: 'available',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('vehicles.store'), {
            onSuccess: () => {
                reset();
                setIsModalOpen(false);
            },
        });
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-semibold text-gray-900 tracking-tight">Vehicles Management</h2>
                        <p className="text-sm text-gray-500 mt-1">Manage and track all vehicles in the system</p>
                    </div>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="px-5 py-2.5 bg-gradient-to-r from-indigo-500 to-indigo-600 text-white rounded-lg hover:shadow-xl transition-all duration-200 flex items-center gap-2 shadow-sm"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                        </svg>
                        Add Vehicle
                    </button>
                </div>
            }
        >
            <Head title="Vehicles" />

            <div className="py-6">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200/60 overflow-hidden">
                        <div className="px-8 py-6 border-b border-gray-100/80">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center">
                                    <svg className="w-5 h-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                                    </svg>
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900">Vehicles List</h3>
                                    <p className="text-sm text-gray-500">{vehicles.length} vehicle{vehicles.length !== 1 ? 's' : ''} in system</p>
                                </div>
                            </div>
                        </div>

                        <div className="px-8 py-6">
                            {vehicles.length === 0 ? (
                                <div className="text-center py-16">
                                    <div className="w-16 h-16 rounded-2xl bg-slate-50 flex items-center justify-center mx-auto mb-4">
                                        <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                                        </svg>
                                    </div>
                                    <p className="text-gray-500 font-medium">No vehicles found</p>
                                    <p className="text-sm text-gray-400 mt-1">Click "Add Vehicle" to create your first vehicle</p>
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead>
                                            <tr className="border-b border-gray-100">
                                                <th className="text-left py-4 px-4 font-semibold text-gray-600 text-sm uppercase tracking-wider">Brand</th>
                                                <th className="text-left py-4 px-4 font-semibold text-gray-600 text-sm uppercase tracking-wider">Model</th>
                                                <th className="text-left py-4 px-4 font-semibold text-gray-600 text-sm uppercase tracking-wider">Body Type</th>
                                                <th className="text-left py-4 px-4 font-semibold text-gray-600 text-sm uppercase tracking-wider">Engine Type</th>
                                                <th className="text-left py-4 px-4 font-semibold text-gray-600 text-sm uppercase tracking-wider">Transmission</th>
                                                <th className="text-left py-4 px-4 font-semibold text-gray-600 text-sm uppercase tracking-wider">Chassis Number</th>
                                                <th className="text-left py-4 px-4 font-semibold text-gray-600 text-sm uppercase tracking-wider">Status</th>
                                                <th className="text-left py-4 px-4 font-semibold text-gray-600 text-sm uppercase tracking-wider">Added By</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {vehicles.map((vehicle) => (
                                                <motion.tr key={vehicle.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors duration-150" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
                                                    <td className="py-4 px-4">
                                                        <span className="font-medium text-gray-900">{vehicle.brand}</span>
                                                    </td>
                                                    <td className="py-4 px-4 text-gray-600">{vehicle.model}</td>
                                                    <td className="py-4 px-4 text-gray-600">{vehicle.body_type}</td>
                                                    <td className="py-4 px-4 text-gray-600">{vehicle.engine_type}</td>
                                                    <td className="py-4 px-4 text-gray-600">{vehicle.transmission}</td>
                                                    <td className="py-4 px-4">
                                                        <code className="text-sm text-gray-600 bg-gray-100 px-2 py-1 rounded">{vehicle.chassis_number}</code>
                                                    </td>
                                                    <td className="py-4 px-4">
                                                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                                                            vehicle.status === 'available' 
                                                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                                                                : vehicle.status === 'in_use'
                                                                ? 'bg-blue-50 text-blue-700 border border-blue-200'
                                                                : vehicle.status === 'maintenance'
                                                                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                                                : 'bg-gray-100 text-gray-700 border border-gray-200'
                                                        }`}>
                                                            <span className={`w-1.5 h-1.5 rounded-full mr-2 ${
                                                                vehicle.status === 'available' 
                                                                    ? 'bg-emerald-500' 
                                                                    : vehicle.status === 'in_use'
                                                                    ? 'bg-blue-500'
                                                                    : vehicle.status === 'maintenance'
                                                                    ? 'bg-amber-500'
                                                                    : 'bg-gray-400'
                                                            }`}></span>
                                                            {vehicle.status.replace('_', ' ')}
                                                        </span>
                                                    </td>
                                                    <td className="py-4 px-4">
                                                        <div className="flex items-center gap-2">
                                                            <div className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center">
                                                                <span className="text-xs font-medium text-slate-600">
                                                                    {vehicle.user ? vehicle.user.name.charAt(0).toUpperCase() : 'N'}
                                                                </span>
                                                            </div>
                                                            <span className="text-gray-600 text-sm">{vehicle.user ? vehicle.user.name : 'N/A'}</span>
                                                        </div>
                                                    </td>
                                                </motion.tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal */}
            {isModalOpen && (
                <motion.div className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
                    <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-xl max-w-lg w-full mx-4 overflow-hidden p-6">
                        <div className="px-8 py-6 border-b border-gray-100 flex justify-between items-center bg-gradient-to-r from-slate-50 to-white">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center">
                                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                    </svg>
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900">Add New Vehicle</h3>
                                    <p className="text-sm text-gray-500">Fill in the vehicle details</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="w-8 h-8 rounded-lg hover:bg-gray-100 flex items-center justify-center transition-colors"
                            >
                                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-8 space-y-5">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Brand</label>
                                    <input
                                        type="text"
                                        value={data.brand}
                                        onChange={(e) => setData('brand', e.target.value)}
                                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-500/20 focus:border-slate-500 transition-all"
                                        placeholder="e.g., Toyota"
                                    />
                                    {errors.brand && <p className="text-red-500 text-sm mt-1.5">{errors.brand}</p>}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Model</label>
                                    <input
                                        type="text"
                                        value={data.model}
                                        onChange={(e) => setData('model', e.target.value)}
                                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-500/20 focus:border-slate-500 transition-all"
                                        placeholder="e.g., Camry"
                                    />
                                    {errors.model && <p className="text-red-500 text-sm mt-1.5">{errors.model}</p>}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Body Type</label>
                                    <input
                                        type="text"
                                        value={data.body_type}
                                        onChange={(e) => setData('body_type', e.target.value)}
                                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-500/20 focus:border-slate-500 transition-all"
                                        placeholder="e.g., SUV"
                                    />
                                    {errors.body_type && <p className="text-red-500 text-sm mt-1.5">{errors.body_type}</p>}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Engine Type</label>
                                    <input
                                        type="text"
                                        value={data.engine_type}
                                        onChange={(e) => setData('engine_type', e.target.value)}
                                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-500/20 focus:border-slate-500 transition-all"
                                        placeholder="e.g., Diesel"
                                    />
                                    {errors.engine_type && <p className="text-red-500 text-sm mt-1.5">{errors.engine_type}</p>}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Transmission</label>
                                    <input
                                        type="text"
                                        value={data.transmission}
                                        onChange={(e) => setData('transmission', e.target.value)}
                                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-500/20 focus:border-slate-500 transition-all"
                                        placeholder="e.g., Automatic"
                                    />
                                    {errors.transmission && <p className="text-red-500 text-sm mt-1.5">{errors.transmission}</p>}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                                    <select
                                        value={data.status}
                                        onChange={(e) => setData('status', e.target.value)}
                                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-500/20 focus:border-slate-500 transition-all bg-white"
                                    >
                                        <option value="available">Available</option>
                                        <option value="in_use">In Use</option>
                                        <option value="maintenance">Maintenance</option>
                                        <option value="retired">Retired</option>
                                    </select>
                                    {errors.status && <p className="text-red-500 text-sm mt-1.5">{errors.status}</p>}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Chassis Number</label>
                                <input
                                    type="text"
                                    value={data.chassis_number}
                                    onChange={(e) => setData('chassis_number', e.target.value)}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-500/20 focus:border-slate-500 transition-all"
                                    placeholder="Enter chassis number"
                                />
                                {errors.chassis_number && <p className="text-red-500 text-sm mt-1.5">{errors.chassis_number}</p>}
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="flex-1 px-4 py-2.5 border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-all font-medium"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="flex-1 px-4 py-2.5 bg-slate-800 text-white rounded-xl hover:bg-slate-700 transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed shadow-sm hover:shadow-md"
                                >
                                    {processing ? 'Adding...' : 'Add Vehicle'}
                                </button>
                            </div>
                        </form>
                    </div>
                </motion.div>
            )}
        </AuthenticatedLayout>
    );
}
