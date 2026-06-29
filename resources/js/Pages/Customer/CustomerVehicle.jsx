import CustomerLayout from '@/Layouts/CustomerLayout';
import { Head, useForm } from '@inertiajs/react';
import { useState } from 'react';

export default function CustomerVehicle({ vehicles }) {
    const [isModalOpen, setIsModalOpen] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        brand: '',
        model: '',
        body_type: '',
        engine_type: '',
        transmission: '',
        chassis_number: '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('customer.vehicles.store'), {
            onSuccess: () => {
                reset();
                setIsModalOpen(false);
            },
        });
    };

    return (
        <CustomerLayout
            header={
                <h2 className="text-2xl font-bold text-gray-900">
                    My Vehicles
                </h2>
            }
        >
            <Head title="My Vehicles" />

            <div className="min-h-screen bg-gray-50 py-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                    {/* HEADER */}
                    <div className="flex justify-between items-center mb-8">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900">
                                My Vehicles
                            </h1>
                            <p className="text-sm text-gray-500 mt-1">
                                Manage your registered vehicles
                            </p>
                        </div>

                        <button
                            onClick={() => setIsModalOpen(true)}
                            className="px-5 py-3 bg-indigo-600 text-white rounded-xl
                                       hover:bg-indigo-700 active:scale-95 transition
                                       shadow-sm"
                        >
                            + Add Vehicle
                        </button>
                    </div>

                    {/* EMPTY STATE */}
                    {vehicles.length === 0 ? (
                        <div className="bg-white rounded-2xl border shadow-sm p-10 text-center">
                            <div className="text-gray-400 mb-3">
                                <svg className="mx-auto h-12 w-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                                        d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                                </svg>
                            </div>
                            <h3 className="text-lg font-semibold text-gray-900">
                                No vehicles found
                            </h3>
                            <p className="text-sm text-gray-500 mt-1">
                                Start by adding your first vehicle
                            </p>
                        </div>
                    ) : (
                        <>

                            {/* ================= DESKTOP GRID ================= */}
                            <div className="hidden md:grid grid-cols-2 lg:grid-cols-3 gap-6">

                                {vehicles.map((vehicle) => (
                                    <div
                                        key={vehicle.id}
                                        className="bg-white rounded-2xl border shadow-sm p-6
                                                   hover:shadow-md transition"
                                    >

                                        {/* HEADER */}
                                        <div className="flex justify-between items-center mb-4">

                                            <div className="p-2 bg-indigo-50 rounded-xl">
                                                <svg className="w-5 h-5 text-indigo-600"
                                                    fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                                                        d="M19 9l-7 7-7-7" />
                                                </svg>
                                            </div>

                                            <span className={`px-3 py-1 text-xs rounded-full font-medium
                                                ${vehicle.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                                  vehicle.status === 'approved' ? 'bg-green-100 text-green-800' :
                                                  'bg-gray-100 text-gray-700'}`}>
                                                {vehicle.status}
                                            </span>
                                        </div>

                                        {/* TITLE */}
                                        <h3 className="text-lg font-semibold text-gray-900">
                                            {vehicle.brand} {vehicle.model}
                                        </h3>

                                        {/* DETAILS */}
                                        <div className="mt-4 space-y-2 text-sm text-gray-600">

                                            <div className="flex justify-between">
                                                <span className="text-gray-500">Body Type</span>
                                                <span className="font-medium">{vehicle.body_type}</span>
                                            </div>

                                            <div className="flex justify-between">
                                                <span className="text-gray-500">Engine</span>
                                                <span className="font-medium">{vehicle.engine_type}</span>
                                            </div>

                                            <div className="flex justify-between">
                                                <span className="text-gray-500">Transmission</span>
                                                <span className="font-medium">{vehicle.transmission}</span>
                                            </div>

                                            <div className="flex justify-between">
                                                <span className="text-gray-500">Chassis</span>
                                                <span className="font-medium text-xs">
                                                    {vehicle.chassis_number}
                                                </span>
                                            </div>

                                        </div>
                                    </div>
                                ))}

                            </div>

                            {/* ================= MOBILE CARDS ================= */}
                            <div className="md:hidden space-y-4">

                                {vehicles.map((vehicle) => (
                                    <div
                                        key={vehicle.id}
                                        className="bg-white border rounded-2xl p-4 shadow-sm"
                                    >

                                        {/* HEADER */}
                                        <div className="flex justify-between items-start">

                                            <div>
                                                <div className="font-semibold text-gray-900">
                                                    {vehicle.brand} {vehicle.model}
                                                </div>

                                                <div className="text-xs text-gray-500">
                                                    {vehicle.chassis_number}
                                                </div>
                                            </div>

                                            {/* STATUS (FIXED VISIBILITY) */}
                                            <span className={`px-3 py-1 text-xs rounded-full font-medium
                                                ${vehicle.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                                  vehicle.status === 'approved' ? 'bg-green-100 text-green-800' :
                                                  'bg-gray-100 text-gray-700'}`}>
                                                {vehicle.status}
                                            </span>

                                        </div>

                                        {/* DETAILS */}
                                        <div className="mt-3 space-y-1 text-sm text-gray-600">

                                            <div className="flex justify-between">
                                                <span className="text-gray-500">Body</span>
                                                <span>{vehicle.body_type}</span>
                                            </div>

                                            <div className="flex justify-between">
                                                <span className="text-gray-500">Engine</span>
                                                <span>{vehicle.engine_type}</span>
                                            </div>

                                            <div className="flex justify-between">
                                                <span className="text-gray-500">Trans</span>
                                                <span>{vehicle.transmission}</span>
                                            </div>

                                        </div>

                                    </div>
                                ))}

                            </div>

                        </>
                    )}
                </div>
            </div>

            {/* ================= MODAL (ENHANCED UX ONLY) ================= */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">

                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">

                        {/* HEADER */}
                        <div className="p-6 border-b flex justify-between items-center">
                            <h3 className="text-xl font-semibold text-gray-900">
                                Add New Vehicle
                            </h3>

                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="p-2 rounded-lg hover:bg-gray-100"
                            >
                                ✕
                            </button>
                        </div>

                        {/* FORM */}
                        <form onSubmit={handleSubmit} className="p-6 space-y-5">

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                                <input
                                    className="p-3 border rounded-xl"
                                    placeholder="Brand"
                                    value={data.brand}
                                    onChange={(e) => setData('brand', e.target.value)}
                                />

                                <input
                                    className="p-3 border rounded-xl"
                                    placeholder="Model"
                                    value={data.model}
                                    onChange={(e) => setData('model', e.target.value)}
                                />

                                <select
                                    className="p-3 border rounded-xl"
                                    value={data.body_type}
                                    onChange={(e) => setData('body_type', e.target.value)}
                                >
                                    <option value="">Body Type</option>
                                    <option>sedan</option>
                                    <option>suv</option>
                                    <option>hatchback</option>
                                    <option>truck</option>
                                </select>

                                <select
                                    className="p-3 border rounded-xl"
                                    value={data.engine_type}
                                    onChange={(e) => setData('engine_type', e.target.value)}
                                >
                                    <option value="">Engine Type</option>
                                    <option>gasoline</option>
                                    <option>diesel</option>
                                    <option>hybrid</option>
                                    <option>electric</option>
                                </select>

                                <select
                                    className="p-3 border rounded-xl"
                                    value={data.transmission}
                                    onChange={(e) => setData('transmission', e.target.value)}
                                >
                                    <option value="">Transmission</option>
                                    <option>automatic</option>
                                    <option>manual</option>
                                </select>

                                <input
                                    className="p-3 border rounded-xl"
                                    placeholder="Chassis Number"
                                    value={data.chassis_number}
                                    onChange={(e) => setData('chassis_number', e.target.value)}
                                />

                            </div>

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
                                    {processing ? 'Saving...' : 'Save Vehicle'}
                                </button>

                            </div>

                        </form>

                    </div>
                </div>
            )}

        </CustomerLayout>
    );
}