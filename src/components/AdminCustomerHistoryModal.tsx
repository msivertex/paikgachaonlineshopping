import React, { useEffect } from 'react';
import {
  X,
  ArrowLeft,
  Phone,
  Mail,
  MapPin,
  ShoppingBag,
  Calendar,
  ExternalLink,
  Inbox,
} from 'lucide-react';
import { OrderDetails } from '../types';
import { CustomerSummary } from '../utils/adminMetrics';
import { getStatusColorClasses } from './AdminOrderPreviewModal';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';

interface AdminCustomerHistoryModalProps {
  customer: CustomerSummary | null;
  onClose: () => void;
  onSelectOrder: (order: OrderDetails) => void;
}

export const AdminCustomerHistoryModal: React.FC<AdminCustomerHistoryModalProps> = ({
  customer,
  onClose,
  onSelectOrder,
}) => {
  useBodyScrollLock(Boolean(customer));

  useEffect(() => {
    if (!customer) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [customer, onClose]);

  if (!customer) return null;

  const formatBDT = (amount: number) => `৳${amount.toLocaleString('en-BD')}`;

  return (
    <div
      id="admin-customer-history-modal"
      className="fixed inset-0 z-50 overflow-hidden bg-slate-950/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-2 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-customer-history-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden max-h-[calc(100dvh-1rem)] sm:max-h-[90dvh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Header */}
        <div className="sticky top-0 z-20 shrink-0 bg-slate-950 text-white px-3.5 sm:px-6 py-3 sm:py-4 flex items-center justify-between gap-2.5 border-b border-slate-800">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <button
              type="button"
              onClick={onClose}
              className="min-w-[44px] min-h-[44px] w-11 h-11 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
              aria-label="Back to Customers"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="min-w-0 flex-1">
              <h2
                id="admin-customer-history-title"
                className="text-sm sm:text-base font-extrabold tracking-tight break-words line-clamp-1"
              >
                {customer.name}
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5 truncate">
                Customer Profile &amp; Order History · {customer.source}
              </p>
            </div>
          </div>

          <button
            id="close-customer-history-modal-btn"
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] w-11 h-11 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
            aria-label="Close Customer History"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-6 space-y-5">
          {/* Customer Contact & KPI Summary */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 text-xs">
            <div className="md:col-span-7 p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <p className="flex items-center gap-2 text-slate-800">
                <Phone className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                <strong className="font-mono break-all">{customer.phone}</strong>
              </p>
              {customer.email && (
                <p className="flex items-center gap-2 text-slate-600">
                  <Mail className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                  <span className="break-all">{customer.email}</span>
                </p>
              )}
              <p className="flex items-start gap-2 text-slate-700">
                <MapPin className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0 mt-0.5" />
                <span>
                  <strong>{customer.unionArea}</strong>
                  {customer.address ? ` — ${customer.address}` : ''}
                </span>
              </p>
            </div>

            <div className="md:col-span-5 grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-white border border-slate-200 flex flex-col justify-between">
                <span className="text-[11px] font-semibold text-slate-500">Total Orders</span>
                <span className="text-xl font-black font-mono tabular-nums text-slate-900">
                  {customer.ordersCount}
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-white border border-slate-200 flex flex-col justify-between">
                <span className="text-[11px] font-semibold text-slate-500">Total Spent</span>
                <span className="text-xl font-black font-mono tabular-nums text-emerald-800">
                  {formatBDT(customer.totalSpent)}
                </span>
              </div>
              <div className="col-span-2 p-3 rounded-xl bg-white border border-slate-200 flex items-center justify-between">
                <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  Last Order Date
                </span>
                <span className="font-bold text-slate-900">
                  {customer.lastOrderAt || 'No orders yet'}
                </span>
              </div>
            </div>
          </div>

          {/* Order History List */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-extrabold text-slate-900 flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-emerald-700" />
              <span>Order History ({customer.orders.length})</span>
            </h3>

            {customer.orders.length === 0 ? (
              <div className="py-10 px-4 text-center space-y-2 border border-dashed border-slate-200 rounded-xl bg-slate-50/60">
                <Inbox className="w-6 h-6 text-slate-400 mx-auto" />
                <p className="text-xs font-bold text-slate-800">No orders placed by this account yet</p>
                <p className="text-[11px] text-slate-500">
                  Orders submitted by this shopper will automatically appear here.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                      <th className="py-2.5 px-4">Order ID</th>
                      <th className="py-2.5 px-4">Date</th>
                      <th className="py-2.5 px-4">Items</th>
                      <th className="py-2.5 px-4">Status</th>
                      <th className="py-2.5 px-4 text-right">Total</th>
                      <th className="py-2.5 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {customer.orders.map((order) => (
                      <tr
                        key={order.orderId}
                        onClick={() => onSelectOrder(order)}
                        className="hover:bg-slate-50 cursor-pointer transition-colors"
                      >
                        <td className="py-3 px-4 font-mono font-bold text-emerald-700 whitespace-nowrap">
                          {order.orderId}
                        </td>
                        <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                          {order.createdAt}
                        </td>
                        <td className="py-3 px-4 text-slate-700">
                          {order.items.length} item{order.items.length === 1 ? '' : 's'}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-flex px-2 py-0.5 rounded-md text-[11px] font-bold border ${getStatusColorClasses(
                              order.status
                            )}`}
                          >
                            {order.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-extrabold tabular-nums text-slate-900 whitespace-nowrap">
                          {formatBDT(order.total)}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectOrder(order);
                            }}
                            className="inline-flex items-center gap-1 text-emerald-700 hover:text-emerald-900 font-bold cursor-pointer"
                          >
                            <span>Preview</span>
                            <ExternalLink className="w-3 h-3" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-4 sm:px-6 py-3 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
          <span className="text-[11px] sm:text-xs text-slate-500 break-words">
            Click any order above to open full order preview, change status, or print/download invoice.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer shrink-0"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
