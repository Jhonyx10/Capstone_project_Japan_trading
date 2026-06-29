import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router } from '@inertiajs/react';
import { useState } from 'react';

export default function JobPage({ categories }) {
    const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
    const [isTypeModalOpen, setIsTypeModalOpen] = useState(false);
    const [isProcedureModalOpen, setIsProcedureModalOpen] = useState(false);
    const [selectedJobType, setSelectedJobType] = useState(null);
    const [editingProcedure, setEditingProcedure] = useState(null);
    const [proceduresToAdd, setProceduresToAdd] = useState([
        { id: Date.now(), name: '', step: 1, description: '', status: 'active' }
    ]);

    const categoryForm = useForm({
        name: '',
        description: '',
        is_active: true,
    });

    const typeForm = useForm({
        category_id: '',
        name: '',
        labor_cost: 0,
        est_days: 1,
        status: 'active',
    });

    const procedureForm = useForm({
        job_type_id: '',
        name: '',
        step: 1,
        status: 'active',
        description: '',
    });

    const addProcedureField = () => {
        setProceduresToAdd(prev => [
            ...prev,
            { id: Date.now(), name: '', step: prev.length > 0 ? Math.max(...prev.map(p => p.step)) + 1 : 1, description: '', status: 'active' }
        ]);
    };

    const removeProcedureField = (id) => {
        setProceduresToAdd(prev => prev.filter(p => p.id !== id));
    };

    const updateProcedureField = (id, field, value) => {
        setProceduresToAdd(prev => prev.map(p => 
            p.id === id ? { ...p, [field]: value } : p
        ));
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-PH', {
            style: 'currency',
            currency: 'PHP',
            minimumFractionDigits: 2,
        }).format(amount);
    };

    const handleCategorySubmit = (e) => {
        e.preventDefault();
        categoryForm.post(route('jobs.categories.store'), {
            onSuccess: () => {
                categoryForm.reset();
                setIsCategoryModalOpen(false);
            },
        });
    };

    const handleTypeSubmit = (e) => {
        e.preventDefault();
        typeForm.post(route('jobs.types.store'), {
            onSuccess: () => {
                typeForm.reset();
                setIsTypeModalOpen(false);
            },
        });
    };

    const handleDeleteCategory = (id) => {
        if (confirm('Are you sure you want to delete this category?')) {
            router.delete(route('jobs.categories.destroy', id));
        }
    };

    const handleDeleteType = (id) => {
        if (confirm('Are you sure you want to delete this job type?')) {
            router.delete(route('jobs.types.destroy', id));
        }
    };

    const handleProcedureSubmit = (e) => {
        e.preventDefault();
        const validProcedures = proceduresToAdd.filter(p => p.name.trim() !== '');
        
        if (validProcedures.length === 0) {
            alert('Please add at least one procedure with a name');
            return;
        }

        const proceduresToSubmit = validProcedures.map(p => ({
            job_type_id: selectedJobType,
            name: p.name,
            step: p.step,
            description: p.description,
            status: p.status,
        }));

        router.post(route('jobs.procedures.bulk'), { procedures: proceduresToSubmit }, {
            onSuccess: () => {
                setProceduresToAdd([{ id: Date.now(), name: '', step: 1, description: '', status: 'active' }]);
                setIsProcedureModalOpen(false);
            },
        });
    };

    const handleDeleteProcedure = (id) => {
        if (confirm('Are you sure you want to delete this procedure?')) {
            router.delete(route('jobs.procedures.destroy', id));
        }
    };

    const openAddProcedureModal = (jobTypeId) => {
        setSelectedJobType(jobTypeId);
        setEditingProcedure(null);
        setProceduresToAdd([{ id: Date.now(), name: '', step: 1, description: '', status: 'active' }]);
        setIsProcedureModalOpen(true);
    };

    const openEditProcedureModal = (procedure) => {
        setSelectedJobType(procedure.job_type_id);
        setEditingProcedure(procedure);
        procedureForm.setData('job_type_id', procedure.job_type_id);
        procedureForm.setData('name', procedure.name);
        procedureForm.setData('step', procedure.step);
        procedureForm.setData('status', procedure.status);
        procedureForm.setData('description', procedure.description || '');
        setIsProcedureModalOpen(true);
    };

    const openAddTypeModal = () => {
        typeForm.reset();
        typeForm.setData('labor_cost', 0);
        typeForm.setData('est_days', 1);
        typeForm.setData('status', 'active');
        setIsTypeModalOpen(true);
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-semibold text-gray-900 tracking-tight">Job Management</h2>
                        <p className="text-sm text-gray-500 mt-1">Configure job categories, types, and procedures</p>
                    </div>
                </div>
            }
        >
            <Head title="Jobs" />

            <div className="py-6">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8 space-y-6">
                    {/* Job Categories Section */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200/60 overflow-hidden">
                        <div className="px-8 py-6 border-b border-gray-100/80 flex justify-between items-center">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center">
                                    <svg className="w-5 h-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                                    </svg>
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900">Job Categories</h3>
                                    <p className="text-sm text-gray-500">{categories.length} categor{categories.length !== 1 ? 'ies' : 'y'}</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setIsCategoryModalOpen(true)}
                                className="px-5 py-2.5 bg-slate-800 text-white rounded-lg hover:bg-slate-700 transition-all duration-200 flex items-center gap-2 shadow-sm hover:shadow-md"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                </svg>
                                Add Category
                            </button>
                        </div>

                        <div className="px-8 py-6">
                            {categories.length === 0 ? (
                                <div className="text-center py-16">
                                    <div className="w-16 h-16 rounded-2xl bg-slate-50 flex items-center justify-center mx-auto mb-4">
                                        <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                                        </svg>
                                    </div>
                                    <p className="text-gray-500 font-medium">No job categories found</p>
                                    <p className="text-sm text-gray-400 mt-1">Click "Add Category" to create your first category</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {categories.map((category) => (
                                        <div key={category.id} className="border border-gray-200 rounded-xl p-5 hover:shadow-md hover:border-gray-300 transition-all duration-200 group">
                                            <div className="flex justify-between items-start">
                                                <div className="flex-1">
                                                    <h4 className="font-semibold text-gray-900 group-hover:text-slate-700 transition-colors">{category.name}</h4>
                                                    {category.description && (
                                                        <p className="text-sm text-gray-600 mt-2 line-clamp-2">{category.description}</p>
                                                    )}
                                                    <div className="mt-3 flex items-center gap-2">
                                                        <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 text-slate-700">
                                                            {category.job_types?.length || 0} job type{category.job_types?.length !== 1 ? 's' : ''}
                                                        </span>
                                                    </div>
                                                </div>
                                                <button
                                                    onClick={() => handleDeleteCategory(category.id)}
                                                    className="ml-3 w-8 h-8 rounded-lg hover:bg-red-50 flex items-center justify-center text-gray-400 hover:text-red-600 transition-colors"
                                                >
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                    </svg>
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Job Types Section */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200/60 overflow-hidden">
                        <div className="px-8 py-6 border-b border-gray-100/80 flex justify-between items-center">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center">
                                    <svg className="w-5 h-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                    </svg>
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900">Job Types</h3>
                                    <p className="text-sm text-gray-500">Define job types with labor costs</p>
                                </div>
                            </div>
                            <button
                                onClick={openAddTypeModal}
                                className="px-5 py-2.5 bg-slate-800 text-white rounded-lg hover:bg-slate-700 transition-all duration-200 flex items-center gap-2 shadow-sm hover:shadow-md"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                </svg>
                                Add Job Type
                            </button>
                        </div>

                        <div className="px-8 py-6">
                            {categories.length === 0 || categories.every(c => !c.job_types || c.job_types.length === 0) ? (
                                <div className="text-center py-16">
                                    <div className="w-16 h-16 rounded-2xl bg-slate-50 flex items-center justify-center mx-auto mb-4">
                                        <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                        </svg>
                                    </div>
                                    <p className="text-gray-500 font-medium">No job types found</p>
                                    <p className="text-sm text-gray-400 mt-1">Click "Add Job Type" to create your first job type</p>
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead>
                                            <tr className="border-b border-gray-100">
                                                <th className="text-left py-4 px-4 font-semibold text-gray-600 text-sm uppercase tracking-wider">Name</th>
                                                <th className="text-left py-4 px-4 font-semibold text-gray-600 text-sm uppercase tracking-wider">Category</th>
                                                <th className="text-left py-4 px-4 font-semibold text-gray-600 text-sm uppercase tracking-wider">Labor Cost</th>
                                                <th className="text-left py-4 px-4 font-semibold text-gray-600 text-sm uppercase tracking-wider">Est. Days</th>
                                                <th className="text-left py-4 px-4 font-semibold text-gray-600 text-sm uppercase tracking-wider">Status</th>
                                                <th className="text-left py-4 px-4 font-semibold text-gray-600 text-sm uppercase tracking-wider">Procedures</th>
                                                <th className="text-left py-4 px-4 font-semibold text-gray-600 text-sm uppercase tracking-wider">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {categories.flatMap(category => 
                                                category.job_types?.map((type) => (
                                                    <tr key={type.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors duration-150">
                                                        <td className="py-4 px-4 font-medium text-gray-900">{type.name}</td>
                                                        <td className="py-4 px-4">
                                                            <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 text-slate-700">{category.name}</span>
                                                        </td>
                                                        <td className="py-4 px-4 text-gray-900 font-semibold">{formatCurrency(type.labor_cost)}</td>
                                                        <td className="py-4 px-4 text-gray-900 font-medium">{type.est_days} day{type.est_days !== 1 ? 's' : ''}</td>
                                                        <td className="py-4 px-4">
                                                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                                                                type.status === 'active'
                                                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                                                    : 'bg-gray-100 text-gray-700 border border-gray-200'
                                                            }`}>
                                                                <span className={`w-1.5 h-1.5 rounded-full mr-2 ${type.status === 'active' ? 'bg-emerald-500' : 'bg-gray-400'}`}></span>
                                                                {type.status}
                                                            </span>
                                                        </td>
                                                        <td className="py-4 px-4">
                                                            <div className="flex items-center gap-2">
                                                                <span className="text-sm text-gray-600">{type.procedures?.length || 0}</span>
                                                                <button
                                                                    onClick={() => openAddProcedureModal(type.id)}
                                                                    className="text-slate-600 hover:text-slate-800 text-sm font-medium hover:underline"
                                                                >
                                                                    Manage
                                                                </button>
                                                            </div>
                                                        </td>
                                                        <td className="py-4 px-4">
                                                            <button
                                                                onClick={() => handleDeleteType(type.id)}
                                                                className="w-8 h-8 rounded-lg hover:bg-red-50 flex items-center justify-center text-gray-400 hover:text-red-600 transition-colors"
                                                            >
                                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                                </svg>
                                                            </button>
                                                        </td>
                                                    </tr>
                                                )) || []
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Category Modal */}
            {isCategoryModalOpen && (
                <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-xl max-w-md w-full mx-4 overflow-hidden animate-in fade-in zoom-in duration-200">
                        <div className="px-8 py-6 border-b border-gray-100 flex justify-between items-center bg-gradient-to-r from-slate-50 to-white">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center">
                                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                                    </svg>
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900">Add New Job Category</h3>
                                    <p className="text-sm text-gray-500">Create a new job category</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setIsCategoryModalOpen(false)}
                                className="w-8 h-8 rounded-lg hover:bg-gray-100 flex items-center justify-center transition-colors"
                            >
                                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        <form onSubmit={handleCategorySubmit} className="p-8 space-y-5">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
                                <input
                                    type="text"
                                    value={categoryForm.data.name}
                                    onChange={(e) => categoryForm.setData('name', e.target.value)}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-500/20 focus:border-slate-500 transition-all"
                                    placeholder="e.g., Paint Jobs"
                                />
                                {categoryForm.errors.name && <p className="text-red-500 text-sm mt-1.5">{categoryForm.errors.name}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                                <textarea
                                    value={categoryForm.data.description}
                                    onChange={(e) => categoryForm.setData('description', e.target.value)}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-500/20 focus:border-slate-500 transition-all"
                                    placeholder="Describe this category (optional)"
                                    rows="3"
                                />
                                {categoryForm.errors.description && <p className="text-red-500 text-sm mt-1.5">{categoryForm.errors.description}</p>}
                            </div>

                            <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                                <input
                                    type="checkbox"
                                    id="is_active"
                                    checked={categoryForm.data.is_active}
                                    onChange={(e) => categoryForm.setData('is_active', e.target.checked)}
                                    className="w-4 h-4 text-slate-600 border-gray-300 rounded focus:ring-slate-500"
                                />
                                <label htmlFor="is_active" className="text-sm text-gray-700 font-medium">Active</label>
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setIsCategoryModalOpen(false)}
                                    className="flex-1 px-4 py-2.5 border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-all font-medium"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={categoryForm.processing}
                                    className="flex-1 px-4 py-2.5 bg-slate-800 text-white rounded-xl hover:bg-slate-700 transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed shadow-sm hover:shadow-md"
                                >
                                    {categoryForm.processing ? 'Adding...' : 'Add Category'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Job Type Modal */}
            {isTypeModalOpen && (
                <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-xl max-w-md w-full mx-4 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in duration-200">
                        <div className="px-8 py-6 border-b border-gray-100 flex justify-between items-center bg-gradient-to-r from-slate-50 to-white">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center">
                                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                    </svg>
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900">Add New Job Type</h3>
                                    <p className="text-sm text-gray-500">Define a job type with costs</p>
                                </div>
                            </div>
                            <button
                                onClick={() => {
                                    setIsTypeModalOpen(false);
                                    typeForm.reset();
                                }}
                                className="w-8 h-8 rounded-lg hover:bg-gray-100 flex items-center justify-center transition-colors"
                            >
                                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        <form onSubmit={handleTypeSubmit} className="p-8 space-y-5">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                                <select
                                    value={typeForm.data.category_id}
                                    onChange={(e) => typeForm.setData('category_id', e.target.value)}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-500/20 focus:border-slate-500 transition-all bg-white"
                                >
                                    <option value="">Select a category</option>
                                    {categories.map((category) => (
                                        <option key={category.id} value={category.id}>
                                            {category.name}
                                        </option>
                                    ))}
                                </select>
                                {typeForm.errors.category_id && <p className="text-red-500 text-sm mt-1.5">{typeForm.errors.category_id}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
                                <input
                                    type="text"
                                    value={typeForm.data.name}
                                    onChange={(e) => typeForm.setData('name', e.target.value)}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-500/20 focus:border-slate-500 transition-all"
                                    placeholder="e.g., Full Body Paint"
                                />
                                {typeForm.errors.name && <p className="text-red-500 text-sm mt-1.5">{typeForm.errors.name}</p>}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Labor Cost</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={typeForm.data.labor_cost}
                                        onChange={(e) => typeForm.setData('labor_cost', parseFloat(e.target.value) || 0)}
                                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-500/20 focus:border-slate-500 transition-all"
                                        placeholder="0.00"
                                    />
                                    {typeForm.errors.labor_cost && <p className="text-red-500 text-sm mt-1.5">{typeForm.errors.labor_cost}</p>}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Est. Days</label>
                                    <input
                                        type="number"
                                        min="1"
                                        value={typeForm.data.est_days}
                                        onChange={(e) => typeForm.setData('est_days', parseInt(e.target.value) || 1)}
                                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-500/20 focus:border-slate-500 transition-all"
                                        placeholder="1"
                                    />
                                    {typeForm.errors.est_days && <p className="text-red-500 text-sm mt-1.5">{typeForm.errors.est_days}</p>}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                                <select
                                    value={typeForm.data.status}
                                    onChange={(e) => typeForm.setData('status', e.target.value)}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-500/20 focus:border-slate-500 transition-all bg-white"
                                >
                                    <option value="active">Active</option>
                                    <option value="inactive">Inactive</option>
                                </select>
                                {typeForm.errors.status && <p className="text-red-500 text-sm mt-1.5">{typeForm.errors.status}</p>}
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsTypeModalOpen(false);
                                        typeForm.reset();
                                    }}
                                    className="flex-1 px-4 py-2.5 border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-all font-medium"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={typeForm.processing}
                                    className="flex-1 px-4 py-2.5 bg-slate-800 text-white rounded-xl hover:bg-slate-700 transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed shadow-sm hover:shadow-md"
                                >
                                    {typeForm.processing ? 'Adding...' : 'Add Job Type'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Procedure Modal */}
            {isProcedureModalOpen && (
                <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in duration-200">
                        <div className="px-8 py-6 border-b border-gray-100 flex justify-between items-center bg-gradient-to-r from-slate-50 to-white">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center">
                                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                                    </svg>
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900">
                                        {editingProcedure ? 'Edit Procedure' : 'Add Procedures'}
                                    </h3>
                                    <p className="text-sm text-gray-500">{editingProcedure ? 'Update procedure details' : 'Define workflow steps'}</p>
                                </div>
                            </div>
                            <button
                                onClick={() => {
                                    setIsProcedureModalOpen(false);
                                    setEditingProcedure(null);
                                    setProceduresToAdd([{ id: Date.now(), name: '', step: 1, description: '', status: 'active' }]);
                                }}
                                className="w-8 h-8 rounded-lg hover:bg-gray-100 flex items-center justify-center transition-colors"
                            >
                                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        <div className="px-8 py-6">
                            {/* Existing Procedures List */}
                            {!editingProcedure && selectedJobType && (
                                <div className="mb-8">
                                    <h4 className="text-md font-semibold text-gray-900 mb-4">Existing Procedures</h4>
                                    {categories.flatMap(category => category.job_types?.filter(type => type.id === selectedJobType)).map(type => (
                                        type.procedures && type.procedures.length > 0 ? (
                                            <div key={type.id} className="space-y-3">
                                                {type.procedures.sort((a, b) => a.step - b.step).map((procedure) => (
                                                    <div key={procedure.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100 hover:border-slate-200 transition-colors">
                                                        <div className="flex items-center gap-4">
                                                            <span className="w-9 h-9 bg-slate-200 text-slate-700 rounded-full flex items-center justify-center text-sm font-semibold">
                                                                {procedure.step}
                                                            </span>
                                                            <div>
                                                                <p className="font-medium text-gray-900">{procedure.name}</p>
                                                                {procedure.description && (
                                                                    <p className="text-sm text-gray-600 mt-1">{procedure.description}</p>
                                                                )}
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center gap-3">
                                                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                                                                procedure.status === 'active'
                                                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                                                    : 'bg-gray-100 text-gray-700 border border-gray-200'
                                                            }`}>
                                                                <span className={`w-1.5 h-1.5 rounded-full mr-2 ${procedure.status === 'active' ? 'bg-emerald-500' : 'bg-gray-400'}`}></span>
                                                                {procedure.status}
                                                            </span>
                                                            <button
                                                                onClick={() => openEditProcedureModal(procedure)}
                                                                className="w-8 h-8 rounded-lg hover:bg-blue-50 flex items-center justify-center text-gray-400 hover:text-blue-600 transition-colors"
                                                            >
                                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                                </svg>
                                                            </button>
                                                            <button
                                                                onClick={() => handleDeleteProcedure(procedure.id)}
                                                                className="w-8 h-8 rounded-lg hover:bg-red-50 flex items-center justify-center text-gray-400 hover:text-red-600 transition-colors"
                                                            >
                                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                                </svg>
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="text-center py-8">
                                                <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center mx-auto mb-3">
                                                    <svg className="w-6 h-6 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                                                    </svg>
                                                </div>
                                                <p className="text-gray-500 font-medium">No procedures added yet</p>
                                                <p className="text-sm text-gray-400 mt-1">Add your first procedure below</p>
                                            </div>
                                        )
                                    ))}
                                </div>
                            )}

                            {/* Bulk Add Procedures Form */}
                            {!editingProcedure && (
                                <div>
                                    <div className="flex justify-between items-center mb-5">
                                        <h4 className="text-md font-semibold text-gray-900">Add New Procedures</h4>
                                        <button
                                            type="button"
                                            onClick={addProcedureField}
                                            className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-all duration-200 text-sm flex items-center gap-2 shadow-sm hover:shadow-md"
                                        >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                            </svg>
                                            Add Another Step
                                        </button>
                                    </div>

                                    <form onSubmit={handleProcedureSubmit} className="space-y-5">
                                        {proceduresToAdd.map((procedure, index) => (
                                            <div key={procedure.id} className="p-5 border border-gray-200 rounded-xl bg-slate-50 relative hover:border-slate-300 transition-colors">
                                                {proceduresToAdd.length > 1 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => removeProcedureField(procedure.id)}
                                                        className="absolute top-3 right-3 w-8 h-8 rounded-lg hover:bg-red-50 flex items-center justify-center text-gray-400 hover:text-red-600 transition-colors"
                                                    >
                                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                                        </svg>
                                                    </button>
                                                )}
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                    <div>
                                                        <label className="block text-sm font-medium text-gray-700 mb-2">Procedure Name</label>
                                                        <input
                                                            type="text"
                                                            value={procedure.name}
                                                            onChange={(e) => updateProcedureField(procedure.id, 'name', e.target.value)}
                                                            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-500/20 focus:border-slate-500 transition-all"
                                                            placeholder="e.g., Surface Preparation"
                                                        />
                                                    </div>

                                                    <div>
                                                        <label className="block text-sm font-medium text-gray-700 mb-2">Step Number</label>
                                                        <input
                                                            type="number"
                                                            min="1"
                                                            value={procedure.step}
                                                            onChange={(e) => updateProcedureField(procedure.id, 'step', parseInt(e.target.value) || 1)}
                                                            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-500/20 focus:border-slate-500 transition-all"
                                                            placeholder="1"
                                                        />
                                                    </div>

                                                    <div className="md:col-span-2">
                                                        <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                                                        <textarea
                                                            value={procedure.description}
                                                            onChange={(e) => updateProcedureField(procedure.id, 'description', e.target.value)}
                                                            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-500/20 focus:border-slate-500 transition-all"
                                                            placeholder="Describe this step (optional)"
                                                            rows="2"
                                                        />
                                                    </div>

                                                    <div>
                                                        <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                                                        <select
                                                            value={procedure.status}
                                                            onChange={(e) => updateProcedureField(procedure.id, 'status', e.target.value)}
                                                            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-500/20 focus:border-slate-500 transition-all bg-white"
                                                        >
                                                            <option value="active">Active</option>
                                                            <option value="inactive">Inactive</option>
                                                        </select>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}

                                        <div className="flex gap-3 pt-4">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setIsProcedureModalOpen(false);
                                                    setEditingProcedure(null);
                                                    setProceduresToAdd([{ id: Date.now(), name: '', step: 1, description: '', status: 'active' }]);
                                                }}
                                                className="flex-1 px-4 py-2.5 border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-all font-medium"
                                            >
                                                Cancel
                                            </button>
                                            <button
                                                type="submit"
                                                className="flex-1 px-4 py-2.5 bg-slate-800 text-white rounded-xl hover:bg-slate-700 transition-all font-medium shadow-sm hover:shadow-md"
                                            >
                                                Add All Procedures
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            )}

                            {/* Edit Procedure Form */}
                            {editingProcedure && (
                                <form onSubmit={(e) => {
                                    e.preventDefault();
                                    procedureForm.put(route('jobs.procedures.update', editingProcedure.id), {
                                        onSuccess: () => {
                                            setEditingProcedure(null);
                                            setIsProcedureModalOpen(false);
                                        },
                                    });
                                }} className="space-y-5">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Procedure Name</label>
                                        <input
                                            type="text"
                                            value={procedureForm.data.name}
                                            onChange={(e) => procedureForm.setData('name', e.target.value)}
                                            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-500/20 focus:border-slate-500 transition-all"
                                            placeholder="e.g., Surface Preparation"
                                        />
                                        {procedureForm.errors.name && <p className="text-red-500 text-sm mt-1.5">{procedureForm.errors.name}</p>}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Step Number</label>
                                        <input
                                            type="number"
                                            min="1"
                                            value={procedureForm.data.step}
                                            onChange={(e) => procedureForm.setData('step', parseInt(e.target.value) || 1)}
                                            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-500/20 focus:border-slate-500 transition-all"
                                            placeholder="1"
                                        />
                                        {procedureForm.errors.step && <p className="text-red-500 text-sm mt-1.5">{procedureForm.errors.step}</p>}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                                        <textarea
                                            value={procedureForm.data.description}
                                            onChange={(e) => procedureForm.setData('description', e.target.value)}
                                            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-500/20 focus:border-slate-500 transition-all"
                                            placeholder="Describe this step (optional)"
                                            rows="3"
                                        />
                                        {procedureForm.errors.description && <p className="text-red-500 text-sm mt-1.5">{procedureForm.errors.description}</p>}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                                        <select
                                            value={procedureForm.data.status}
                                            onChange={(e) => procedureForm.setData('status', e.target.value)}
                                            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-500/20 focus:border-slate-500 transition-all bg-white"
                                        >
                                            <option value="active">Active</option>
                                            <option value="inactive">Inactive</option>
                                        </select>
                                        {procedureForm.errors.status && <p className="text-red-500 text-sm mt-1.5">{procedureForm.errors.status}</p>}
                                    </div>

                                    <div className="flex gap-3 pt-4">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setEditingProcedure(null);
                                                setIsProcedureModalOpen(false);
                                            }}
                                            className="flex-1 px-4 py-2.5 border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-all font-medium"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={procedureForm.processing}
                                            className="flex-1 px-4 py-2.5 bg-slate-800 text-white rounded-xl hover:bg-slate-700 transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed shadow-sm hover:shadow-md"
                                        >
                                            {procedureForm.processing ? 'Updating...' : 'Update Procedure'}
                                        </button>
                                    </div>
                                </form>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
