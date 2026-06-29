import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, usePage } from '@inertiajs/react';

export default function Movements({ movements }) {
    const { auth } = usePage().props;

    const totalIn = movements
        .filter((m) => m.type === 'in')
        .reduce((sum, m) => sum + Number(m.quantity), 0);

    const totalOut = movements
        .filter((m) => m.type === 'out')
        .reduce((sum, m) => sum + Number(m.quantity), 0);

    const adjustments = movements.filter(
        (m) => m.type === 'adjustment'
    ).length;

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">
                        Inventory Movement Report
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Monitor stock movement history, inventory adjustments,
                        and transaction activity.
                    </p>
                </div>
            }
        >
            <Head title="Inventory Movements" />

            <div className="py-8">
                <div className="mx-auto max-w-7xl space-y-6 sm:px-6 lg:px-8">

                    {/* Summary Cards */}
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-3">

                        {/* Total Stock In */}
                        <div className="rounded-2xl bg-white p-6 shadow-sm border border-gray-100">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-500">
                                        Total Stock In
                                    </p>

                                    <h3 className="mt-2 text-3xl font-bold text-green-600">
                                        {totalIn}
                                    </h3>
                                </div>

                                <div className="rounded-xl bg-green-100 p-3">
                                    <svg
                                        className="h-6 w-6 text-green-600"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth="2"
                                            d="M5 15l7-7 7 7"
                                        />
                                    </svg>
                                </div>
                            </div>
                        </div>

                        {/* Total Stock Out */}
                        <div className="rounded-2xl bg-white p-6 shadow-sm border border-gray-100">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-500">
                                        Total Stock Out
                                    </p>

                                    <h3 className="mt-2 text-3xl font-bold text-red-600">
                                        {totalOut}
                                    </h3>
                                </div>

                                <div className="rounded-xl bg-red-100 p-3">
                                    <svg
                                        className="h-6 w-6 text-red-600"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth="2"
                                            d="M19 9l-7 7-7-7"
                                        />
                                    </svg>
                                </div>
                            </div>
                        </div>

                        {/* Adjustments */}
                        <div className="rounded-2xl bg-white p-6 shadow-sm border border-gray-100">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-500">
                                        Adjustments
                                    </p>

                                    <h3 className="mt-2 text-3xl font-bold text-blue-600">
                                        {adjustments}
                                    </h3>
                                </div>

                                <div className="rounded-xl bg-blue-100 p-3">
                                    <svg
                                        className="h-6 w-6 text-blue-600"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth="2"
                                            d="M11 5h2m-1 0v14"
                                        />
                                    </svg>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Report Table */}
                    <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">

                        {/* Header */}
                        <div className="border-b border-gray-100 px-6 py-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-800">
                                        Movement History
                                    </h3>

                                    <p className="text-sm text-gray-500">
                                        Complete inventory transaction logs
                                    </p>
                                </div>

                                <div className="rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-600">
                                    {movements.length} Records
                                </div>
                            </div>
                        </div>

                        {/* Table */}
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                                            Date
                                        </th>

                                        <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                                            Item
                                        </th>

                                        <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                                            Type
                                        </th>

                                        <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                                            Quantity
                                        </th>

                                        <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                                            Unit
                                        </th>

                                        <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                                            User
                                        </th>

                                        <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                                            Note
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-gray-100 bg-white">
                                    {movements.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan={7}
                                                className="px-6 py-10 text-center text-gray-500"
                                            >
                                                No inventory movements found.
                                            </td>
                                        </tr>
                                    ) : (
                                        movements.map((m) => (
                                            <tr
                                                key={m.id}
                                                className="hover:bg-gray-50 transition"
                                            >
                                                <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">
                                                    {new Date(
                                                        m.created_at
                                                    ).toLocaleString()}
                                                </td>

                                                <td className="px-6 py-4 font-medium text-gray-800">
                                                    {m.inventory_item?.name ||
                                                        '—'}
                                                </td>

                                                <td className="px-6 py-4">
                                                    <span
                                                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                                                            m.type === 'in'
                                                                ? 'bg-green-100 text-green-700'
                                                                : m.type ===
                                                                  'out'
                                                                ? 'bg-red-100 text-red-700'
                                                                : 'bg-blue-100 text-blue-700'
                                                        }`}
                                                    >
                                                        {m.type}
                                                    </span>
                                                </td>

                                                <td className="px-6 py-4 font-semibold text-gray-900">
                                                    {m.quantity}
                                                </td>

                                                <td className="px-6 py-4 text-gray-600">
                                                    {m.unit_type}
                                                </td>

                                                <td className="px-6 py-4 text-gray-600">
                                                    {m.user?.name || 'System'}
                                                </td>

                                                <td className="max-w-xs truncate px-6 py-4 text-gray-500">
                                                    {m.note || '—'}
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}