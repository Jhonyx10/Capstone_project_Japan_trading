import React from 'react';
import { Head, usePage } from '@inertiajs/react';
import CustomerLayout from '@/Layouts/CustomerLayout';

export default function InvoicePage() {
  const { invoices = [], repairRequests = [], auth = {} } = usePage().props;
  const userId = auth?.user?.id;

  const requestUserMap = React.useMemo(() => {
    const map = new Map();

    repairRequests.forEach((req) => {
      const vehicleUserId =
        req?.vehicle?.user_id ?? req?.customer_vehicle?.user_id;

      if (vehicleUserId) {
        map.set(req.id, vehicleUserId);
      }
    });

    return map;
  }, [repairRequests]);

  const userInvoices = React.useMemo(() => {
    return invoices.filter((inv) => {
      const reqUserId = requestUserMap.get(inv.repair_request_id);
      return reqUserId === userId;
    });
  }, [invoices, requestUserMap, userId]);

  const formatMoney = (value) =>
    `₱${parseFloat(value || 0).toFixed(2)}`;

  const statusColor = (status) => {
    const map = {
      paid: 'bg-emerald-100 text-emerald-700 border-emerald-200',
      partial: 'bg-blue-100 text-blue-700 border-blue-200',
      pending: 'bg-amber-100 text-amber-700 border-amber-200',
      overdue: 'bg-red-100 text-red-700 border-red-200',
    };
    return map[status] || 'bg-gray-100 text-gray-700 border-gray-200';
  };

  return (
    <CustomerLayout
      header={
        <h2 className="text-2xl font-bold text-gray-900">
          My Invoices
        </h2>
      }
    >
      <Head title="Invoices" />

      {/* 🌈 PAGE BACKGROUND (fix boring white page) */}
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-indigo-50 to-white py-10">

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* 🌟 HERO / DESCRIPTION SECTION */}
          <div className="mb-8 bg-white border rounded-2xl p-6 shadow-sm">

            <h1 className="text-2xl font-bold text-gray-900">
              Billing & Invoices
            </h1>

            <p className="text-gray-600 mt-2">
              View and track all your repair invoices. Monitor payments,
              remaining balances, and transaction history in one place.
            </p>

            {/* subtle highlight strip */}
            <div className="mt-4 h-1 w-32 bg-gradient-to-r from-indigo-500 to-blue-500 rounded-full" />
          </div>

          {/* EMPTY STATE */}
          {userInvoices.length === 0 ? (
            <div className="bg-white rounded-2xl border p-10 text-center shadow-sm">
              <p className="text-gray-500">
                No invoices found for your account.
              </p>
            </div>
          ) : (
            <>
              {/* ================= DESKTOP TABLE ================= */}
              <div className="hidden md:block bg-white rounded-2xl border shadow-sm overflow-hidden">

                {/* TABLE HEADER BAR */}
                <div className="bg-gradient-to-r from-indigo-500 to-blue-500 px-6 py-3">
                  <p className="text-white font-semibold">
                    Invoice Records
                  </p>
                </div>

                <table className="w-full">

                  <thead className="bg-gray-50">
                    <tr>
                      <th className="p-4 text-left text-xs">Invoice</th>
                      <th className="p-4 text-left text-xs">Request</th>
                      
                      <th className="p-4 text-right text-xs">Total</th>
                      <th className="p-4 text-right text-xs">Paid</th>
                      <th className="p-4 text-right text-xs">Remaining</th>
                      <th className="p-4 text-left text-xs">Status</th>
                      <th className="p-4 text-left text-xs">Paid At</th>
                    </tr>
                  </thead>

                  <tbody>
                    {userInvoices.map((inv) => (
                      <tr key={inv.id} className="border-t hover:bg-indigo-50 transition">

                        <td className="p-4 font-semibold text-indigo-600">
                          #{inv.id}
                        </td>

                        <td className="p-4 text-sm">
                          {inv.repairRequest?.request_number ??
                            inv.repair_request?.request_number ??
                            '-'}
                        </td>

                        

                        <td className="p-4 text-right font-medium">
                          {formatMoney(inv.total_amount)}
                        </td>

                        <td className="p-4 text-right text-emerald-600 font-medium">
                          {formatMoney(inv.paid_amount)}
                        </td>

                        <td className="p-4 text-right text-amber-600 font-medium">
                          {formatMoney(
                            inv.remaining_amount ??
                              inv.total_amount - inv.paid_amount
                          )}
                        </td>

                        <td className="p-4">
                          <span className={`px-3 py-1 text-xs rounded-full border font-medium ${statusColor(inv.payment_status)}`}>
                            {inv.payment_status
                              ? inv.payment_status.charAt(0).toUpperCase() +
                                inv.payment_status.slice(1)
                              : '-'}
                          </span>
                        </td>

                        <td className="p-4 text-sm text-gray-500">
                          {inv.paid_at
                            ? new Date(inv.paid_at).toLocaleDateString()
                            : '-'}
                        </td>

                      </tr>
                    ))}
                  </tbody>

                </table>
              </div>

              {/* ================= MOBILE CARDS ================= */}
              <div className="md:hidden space-y-4">

                {userInvoices.map((inv) => (
                  <div
                    key={inv.id}
                    className="bg-white border rounded-2xl p-4 shadow-sm"
                  >

                    {/* HEADER */}
                    <div className="flex justify-between items-start">

                      <div>
                        <div className="text-indigo-600 font-semibold">
                          Invoice #{inv.id}
                        </div>

                        <div className="text-sm text-gray-500">
                          {inv.repairRequest?.request_number ??
                            inv.repair_request?.request_number ??
                            '-'}
                        </div>
                      </div>

                      <span className={`px-3 py-1 text-xs rounded-full border font-medium ${statusColor(inv.payment_status)}`}>
                        {inv.payment_status
                          ? inv.payment_status.charAt(0).toUpperCase() +
                            inv.payment_status.slice(1)
                          : '-'}
                      </span>

                    </div>

                  

                    {/* AMOUNTS */}
                    <div className="mt-4 space-y-2 text-sm">

                      <div className="flex justify-between">
                        <span className="text-gray-500">Total</span>
                        <span>{formatMoney(inv.total_amount)}</span>
                      </div>

                      <div className="flex justify-between">
                        <span className="text-gray-500">Paid</span>
                        <span className="text-emerald-600">
                          {formatMoney(inv.paid_amount)}
                        </span>
                      </div>

                      <div className="flex justify-between font-medium">
                        <span className="text-gray-500">Remaining</span>
                        <span className="text-amber-600">
                          {formatMoney(
                            inv.remaining_amount ??
                              inv.total_amount - inv.paid_amount
                          )}
                        </span>
                      </div>

                    </div>

                    <div className="mt-3 text-xs text-gray-500">
                      Paid At:{' '}
                      {inv.paid_at
                        ? new Date(inv.paid_at).toLocaleDateString()
                        : '-'}
                    </div>

                  </div>
                ))}

              </div>
            </>
          )}

        </div>
      </div>

    </CustomerLayout>
  );
}