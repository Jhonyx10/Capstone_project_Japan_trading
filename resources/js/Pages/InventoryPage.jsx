import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router } from '@inertiajs/react';
import { useState } from 'react';

export default function InventoryPage({ categories, items }) {
    const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
    const [isItemModalOpen, setIsItemModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);

    const categoryForm = useForm({
        name: '',
        description: '',
    });

    const itemForm = useForm({
        category_id: '',
        name: '',
        description: '',
        unit_type: 'qty',
        quantity: 0,
        price: 0,
        type: 'consumable',
        status: 'available',
    });

    const handleCategorySubmit = (e) => {
        e.preventDefault();
        categoryForm.post(route('inventory.categories.store'), {
            onSuccess: () => {
                categoryForm.reset();
                setIsCategoryModalOpen(false);
            },
        });
    };

    const handleItemSubmit = (e) => {
        e.preventDefault();
        if (editingItem) {
            itemForm.put(route('inventory.items.update', editingItem.id), {
                onSuccess: () => {
                    itemForm.reset();
                    setEditingItem(null);
                    setIsItemModalOpen(false);
                },
            });
        } else {
            itemForm.post(route('inventory.items.store'), {
                onSuccess: () => {
                    itemForm.reset();
                    setIsItemModalOpen(false);
                },
            });
        }
    };

    const handleEditItem = (item) => {
        setEditingItem(item);
        itemForm.setData({
            category_id: item.category_id || '',
            name: item.name,
            description: item.description || '',
            unit_type: item.unit_type,
            quantity: item.quantity,
            price: item.price,
            type: item.type,
            status: item.status,
        });
        setIsItemModalOpen(true);
    };

    const handleDeleteItem = (id) => {
        if (confirm('Are you sure you want to delete this item?')) {
            router.delete(route('inventory.items.destroy', id));
        }
    };

    const handleDeleteCategory = (id) => {
        if (confirm('Are you sure you want to delete this category?')) {
            router.delete(route('inventory.categories.destroy', id));
        }
    };

    const openAddItemModal = () => {
        setEditingItem(null);
        itemForm.reset();
        itemForm.setData('unit_type', 'qty');
        itemForm.setData('quantity', 0);
        itemForm.setData('price', 0);
        itemForm.setData('type', 'consumable');
        itemForm.setData('status', 'available');
        setIsItemModalOpen(true);
    };

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800">
                    Inventory Management
                </h2>
            }
        >
            <Head title="Inventory" />

            <div className="py-8">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8 space-y-6">
                    {/* Categories Section */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100">
                        <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                            <h3 className="text-lg font-semibold text-gray-900">Categories</h3>
                            <button
                                onClick={() => setIsCategoryModalOpen(true)}
                                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                </svg>
                                Add Category
                            </button>
                        </div>

                        <div className="p-6">
                            {categories.length === 0 ? (
                                <div className="text-center py-12">
                                    <p className="text-gray-500">No categories found. Click "Add Category" to create one.</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {categories.map((category) => (
                                        <div key={category.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <h4 className="font-semibold text-gray-900">{category.name}</h4>
                                                    {category.description && (
                                                        <p className="text-sm text-gray-600 mt-1">{category.description}</p>
                                                    )}
                                                    <p className="text-xs text-gray-500 mt-2">{category.items?.length || 0} items</p>
                                                </div>
                                                <button
                                                    onClick={() => handleDeleteCategory(category.id)}
                                                    className="text-red-500 hover:text-red-700"
                                                >
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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

                    {/* Inventory Items Section */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100">
                        <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                            <h3 className="text-lg font-semibold text-gray-900">Inventory Items</h3>
                            <button
                                onClick={openAddItemModal}
                                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                </svg>
                                Add Item
                            </button>
                        </div>

                        <div className="p-6">
                            {items.length === 0 ? (
                                <div className="text-center py-12">
                                    <p className="text-gray-500">No inventory items found. Click "Add Item" to create one.</p>
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead>
                                            <tr className="border-b border-gray-200">
                                                <th className="text-left py-3 px-4 font-semibold text-gray-700">Name</th>
                                                <th className="text-left py-3 px-4 font-semibold text-gray-700">Category</th>
                                                <th className="text-left py-3 px-4 font-semibold text-gray-700">Unit Type</th>
                                                <th className="text-left py-3 px-4 font-semibold text-gray-700">Quantity</th>
                                                <th className="text-left py-3 px-4 font-semibold text-gray-700">Price</th>
                                                <th className="text-left py-3 px-4 font-semibold text-gray-700">Type</th>
                                                <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                                                <th className="text-left py-3 px-4 font-semibold text-gray-700">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {items.map((item) => (
                                                <tr key={item.id} className="border-b border-gray-100 hover:bg-gray-50">
                                                    <td className="py-3 px-4">
                                                        <div>
                                                            <p className="font-medium text-gray-900">{item.name}</p>
                                                            {item.description && (
                                                                <p className="text-sm text-gray-500">{item.description}</p>
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td className="py-3 px-4 text-gray-600">
                                                        {item.category ? item.category.name : 'N/A'}
                                                    </td>
                                                    <td className="py-3 px-4 text-gray-600 capitalize">{item.unit_type}</td>
                                                    <td className="py-3 px-4 text-gray-900 font-medium">
                                                        {item.quantity} {item.unit_type === 'liters' ? 'L' : ''}
                                                    </td>
                                                    <td className="py-3 px-4 text-gray-900 font-medium">
                                                        ₱{parseFloat(item.price).toFixed(2)}
                                                    </td>
                                                    <td className="py-3 px-4">
                                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                            item.type === 'consumable'
                                                                ? 'bg-blue-100 text-blue-800'
                                                                : 'bg-purple-100 text-purple-800'
                                                        }`}>
                                                            {item.type}
                                                        </span>
                                                    </td>
                                                    <td className="py-3 px-4">
                                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                            parseFloat(item.quantity) === 0
                                                                ? 'bg-red-100 text-red-800'
                                                                : parseFloat(item.quantity) <= 5
                                                                    ? 'bg-yellow-100 text-yellow-800'
                                                                    : item.status === 'in_use'
                                                                        ? 'bg-blue-100 text-blue-800'
                                                                        : 'bg-green-100 text-green-800'
                                                        }`}>
                                                            {parseFloat(item.quantity) === 0 ? 'Not Available' : parseFloat(item.quantity) <= 5 ? 'Low Stock' : (item.status === 'in_use' ? 'In Use' : 'Available')}
                                                        </span>
                                                    </td>
                                                    <td className="py-3 px-4">
                                                        <div className="flex gap-2">
                                                            <button
                                                                onClick={() => handleEditItem(item)}
                                                                className="text-indigo-600 hover:text-indigo-800"
                                                            >
                                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                                </svg>
                                                            </button>
                                                            <button
                                                                onClick={() => handleDeleteItem(item.id)}
                                                                className="text-red-500 hover:text-red-700"
                                                            >
                                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                                </svg>
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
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
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl shadow-xl max-w-md w-full mx-4">
                        <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                            <h3 className="text-lg font-semibold text-gray-900">Add New Category</h3>
                            <button
                                onClick={() => setIsCategoryModalOpen(false)}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        <form onSubmit={handleCategorySubmit} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                                <input
                                    type="text"
                                    value={categoryForm.data.name}
                                    onChange={(e) => categoryForm.setData('name', e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    placeholder="Enter category name"
                                />
                                {categoryForm.errors.name && <p className="text-red-500 text-sm mt-1">{categoryForm.errors.name}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                                <textarea
                                    value={categoryForm.data.description}
                                    onChange={(e) => categoryForm.setData('description', e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    placeholder="Enter category description (optional)"
                                    rows="3"
                                />
                                {categoryForm.errors.description && <p className="text-red-500 text-sm mt-1">{categoryForm.errors.description}</p>}
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setIsCategoryModalOpen(false)}
                                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={categoryForm.processing}
                                    className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50"
                                >
                                    {categoryForm.processing ? 'Adding...' : 'Add Category'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Item Modal */}
            {isItemModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl shadow-xl max-w-md w-full mx-4 max-h-[90vh] overflow-y-auto">
                        <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                            <h3 className="text-lg font-semibold text-gray-900">
                                {editingItem ? 'Edit Inventory Item' : 'Add New Inventory Item'}
                            </h3>
                            <button
                                onClick={() => {
                                    setIsItemModalOpen(false);
                                    setEditingItem(null);
                                    itemForm.reset();
                                }}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        <form onSubmit={handleItemSubmit} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                                <select
                                    value={itemForm.data.category_id}
                                    onChange={(e) => itemForm.setData('category_id', e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                >
                                    <option value="">Select a category (optional)</option>
                                    {categories.map((category) => (
                                        <option key={category.id} value={category.id}>
                                            {category.name}
                                        </option>
                                    ))}
                                </select>
                                {itemForm.errors.category_id && <p className="text-red-500 text-sm mt-1">{itemForm.errors.category_id}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                                <input
                                    type="text"
                                    value={itemForm.data.name}
                                    onChange={(e) => itemForm.setData('name', e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    placeholder="Enter item name"
                                />
                                {itemForm.errors.name && <p className="text-red-500 text-sm mt-1">{itemForm.errors.name}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                                <textarea
                                    value={itemForm.data.description}
                                    onChange={(e) => itemForm.setData('description', e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    placeholder="Enter item description (optional)"
                                    rows="2"
                                />
                                {itemForm.errors.description && <p className="text-red-500 text-sm mt-1">{itemForm.errors.description}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Unit Type</label>
                                <select
                                    value={itemForm.data.unit_type}
                                    onChange={(e) => itemForm.setData('unit_type', e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                >
                                    <option value="qty">Quantity (pieces)</option>
                                    <option value="liters">Liters</option>
                                </select>
                                {itemForm.errors.unit_type && <p className="text-red-500 text-sm mt-1">{itemForm.errors.unit_type}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={itemForm.data.quantity}
                                    onChange={(e) => {
                                        const qty = parseFloat(e.target.value) || 0;
                                        let newStatus = itemForm.data.status;
                                        if (qty === 0) {
                                            newStatus = 'out_of_stock';
                                        } else if (qty > 0 && qty <= 5) {
                                            newStatus = 'low_stock';
                                        } else if (newStatus === 'out_of_stock' || newStatus === 'low_stock') {
                                            newStatus = 'available';
                                        }
                                        itemForm.setData({
                                            ...itemForm.data,
                                            quantity: qty,
                                            status: newStatus
                                        });
                                    }}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    placeholder="Enter quantity"
                                />
                                {itemForm.errors.quantity && <p className="text-red-500 text-sm mt-1">{itemForm.errors.quantity}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Price</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={itemForm.data.price}
                                    onChange={(e) => itemForm.setData('price', parseFloat(e.target.value) || 0)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    placeholder="Enter price"
                                />
                                {itemForm.errors.price && <p className="text-red-500 text-sm mt-1">{itemForm.errors.price}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                                <select
                                    value={itemForm.data.type}
                                    onChange={(e) => itemForm.setData('type', e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                >
                                    <option value="consumable">Consumable</option>
                                    <option value="borrowable">Borrowable</option>
                                </select>
                                {itemForm.errors.type && <p className="text-red-500 text-sm mt-1">{itemForm.errors.type}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                                <select
                                    value={itemForm.data.status}
                                    onChange={(e) => itemForm.setData('status', e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                >
                                    <option value="available">Available</option>
                                    <option value="in_use">In Use</option>
                                    <option value="low_stock">Low Stock</option>
                                    <option value="out_of_stock">Not Available</option>
                                </select>
                                {itemForm.errors.status && <p className="text-red-500 text-sm mt-1">{itemForm.errors.status}</p>}
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsItemModalOpen(false);
                                        setEditingItem(null);
                                        itemForm.reset();
                                    }}
                                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={itemForm.processing}
                                    className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50"
                                >
                                    {itemForm.processing ? 'Saving...' : (editingItem ? 'Update Item' : 'Add Item')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
