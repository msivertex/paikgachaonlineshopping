import React, { useMemo, useState } from 'react';
import {
  Package,
  Search,
  Eye,
  FileText,
  Download,
  Radio,
  Clock,
  ShoppingBag,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { OrderDetails, UserProfile } from '../types';
import { downloadInvoicePdf } from '../utils/pdfGenerator';
import {
  getCustomerOrderStatusBadgeClass,
  getDisplayStatusLabel,
  getTrackingStageIndex,
  ORDER_TRACKING_STAGES,
} from './CustomerOrderDetailModal';

interface CustomerOrdersPanelProps {
  orders: OrderDetails[];
  user: UserProfile;
  syncState: 'connecting' | 'live' | 'local' | 'error';
  onSelectOrder: (orderId: string) => void;
  onViewInvoice: (order: OrderDetails) => void;
  onContinueShopping: () => void;
}

export const CustomerOrdersPanel: React.FC<CustomerOrdersPanelProps> = ({
  orders,
  user,
  syncState,
  onSelectOrder,
  onViewInvoice,
  onContinueShopping,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [downloadingOrderId, setDownloadingOrderId] = useState<string | null>(null);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return orders;
    return orders.filter(
      (order) =>
        order.orderId.toLowerCase().includes(q) ||
        order.status.toLowerCase().includes(q) ||
        getDisplayStatusLabel(order.status).toLowerCase().includes(q) ||
        order.items.some((item) => item.product.title.toLowerCase().includes(q))
    );
  }, [orders, searchQuery]);

  const handleQuickPdfDownload = async (order: OrderDetails) => {
    if (downloadingOrderId) return;
    setDownloadingOrderId(order.orderId);
    try {
      await downloadInvoicePdf(order);
    } catch (err) {
      console.error('PDF download error:', err);
    } finally {
      setTimeout(() => setDownloadingOrderId(null), 300);
    }
  };

  return (
    <div id="customer-my-orders-panel" className="space-y-3">
      {/* Header + Real-Time Sync Status */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <h4 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
            <Package className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
            <span>Placed Orders (আমার অর্ডার — {orders.length})</span>
          </h4>
          <p className="text-[10px] text-slate-500 mt-0.5 flex items-center gap-1 min-w-0">
            <ShieldCheck className="w-3 h-3 text-emerald-600 flex-shrink-0" />
            <span className="truncate">Private to {user.name}</span>
          </p>
        </div>

        {user.authProvider === 'google' && (
          <span
            id="my-orders-realtime-badge"
            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${
              syncState === 'live'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : syncState === 'connecting'
                ? 'bg-slate-50 border-slate-200 text-slate-600'
                : 'bg-amber-50 border-amber-200 text-amber-800'
            }`}
          >
            <Radio
              className={`w-3 h-3 ${
                syncState === 'live' ? 'text-emerald-600 animate-pulse' : 'text-slate-400'
              }`}
            />
            <span>
              {syncState === 'live'
                ? 'Live Tracking'
                : syncState === 'connecting'
                ? 'Syncing...'
                : 'Saved Orders'}
            </span>
          </span>
        )}
      </div>

      {/* Search within own POS- orders */}
      {orders.length > 0 && (
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            id="my-orders-search-input"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by POS- order ID, item, or status..."
            className="w-full pl-8 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-emerald-500"
          />
        </div>
      )}

      {/* Orders List or Clean Empty State */}
      {orders.length === 0 ? (
        <div
          id="my-orders-empty-state"
          className="text-center py-7 px-4 bg-slate-50 rounded-2xl border border-dashed border-slate-200 space-y-2.5"
        >
          <div className="w-11 h-11 rounded-2xl bg-white border border-slate-200 flex items-center justify-center mx-auto text-slate-400">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <p className="text-xs font-extrabold text-slate-800">
              No orders placed under your account yet
            </p>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              এই অ্যাকাউন্ট থেকে এখনো কোনো অর্ডার করা হয়নি। Once you place an order while signed in,
              your <span className="font-mono font-semibold text-emerald-700">POS-</span> order ID,
              live delivery tracking, and PDF voucher will appear here automatically.
            </p>
          </div>
          <button
            type="button"
            onClick={onContinueShopping}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-colors cursor-pointer"
          >
            <span>Browse Paikgacha Specialties</span>
          </button>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="text-center py-5 px-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs text-slate-500">
          No matching orders found for &ldquo;{searchQuery}&rdquo;.
        </div>
      ) : (
        <div className="space-y-3">
          {filteredOrders.map((order) => {
            const stageIdx = getTrackingStageIndex(order.status);
            const displayStatus = getDisplayStatusLabel(order.status);
            const totalQty = order.items.reduce((sum, item) => sum + item.quantity, 0);
            const isTerminalNegative =
              order.status === 'Cancelled' || order.status === 'Returned';
            const isDownloading = downloadingOrderId === order.orderId;

            return (
              <div
                key={order.orderId}
                data-order-id={order.orderId}
                className="p-3.5 bg-white hover:bg-slate-50/80 rounded-2xl border border-slate-200 shadow-2xs space-y-2.5 transition-colors"
              >
                {/* Tappable Order Summary Header */}
                <button
                  type="button"
                  onClick={() => onSelectOrder(order.orderId)}
                  className="w-full text-left space-y-2 cursor-pointer"
                >
                  {/* Row 1: POS- Order ID + Status + Total */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono font-extrabold text-emerald-800 text-xs sm:text-sm break-all">
                          {order.orderId}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${getCustomerOrderStatusBadgeClass(
                            order.status
                          )}`}
                        >
                          {displayStatus}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500 flex flex-wrap items-center gap-1 mt-0.5">
                        <Clock className="w-3 h-3 text-slate-400 shrink-0" />
                        <span>{order.createdAt}</span>
                        <span>·</span>
                        <span>
                          {totalQty} item{totalQty === 1 ? '' : 's'}
                        </span>
                      </p>
                    </div>

                    <div className="text-right flex-shrink-0">
                      <span className="text-emerald-700 font-black text-sm">৳{order.total}</span>
                      <span className="block text-[10px] text-slate-400 uppercase font-bold">
                        {order.paymentMethod === 'cod' ? 'COD' : order.paymentMethod}
                      </span>
                    </div>
                  </div>

                  {/* Row 2: 6-Stage Mini Live Progress Bar */}
                  {!isTerminalNegative && (
                    <div className="space-y-1">
                      <div className="grid grid-cols-6 gap-1">
                        {ORDER_TRACKING_STAGES.map((stage, idx) => (
                          <div
                            key={stage.key}
                            className={`h-1.5 rounded-full transition-colors ${
                              stageIdx >= idx ? 'bg-emerald-600' : 'bg-slate-200'
                            }`}
                            title={stage.label}
                          />
                        ))}
                      </div>
                      <div className="flex items-center justify-between text-[9px] font-semibold text-slate-500">
                        <span>Pending</span>
                        <span className="text-emerald-700 font-bold">{displayStatus}</span>
                        <span>Delivered</span>
                      </div>
                    </div>
                  )}

                  {/* Row 3: Items Summary */}
                  <p className="text-[11px] text-slate-600 truncate pt-1 border-t border-slate-100">
                    {order.items
                      .map((item) => `${item.product.title} (${item.quantity}x)`)
                      .join(', ')}
                  </p>
                </button>

                {/* Row 4: Action Buttons (Track & Details, View Invoice, Download PDF Voucher) */}
                <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                  <button
                    type="button"
                    onClick={() => onSelectOrder(order.orderId)}
                    className="flex-1 min-w-[120px] py-2 px-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Track &amp; Details</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onViewInvoice(order)}
                    className="py-2 px-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer"
                    title="View or Print Invoice"
                  >
                    <FileText className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Invoice</span>
                  </button>

                  <button
                    type="button"
                    disabled={isDownloading}
                    onClick={() => void handleQuickPdfDownload(order)}
                    className="py-2 px-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 text-[11px] font-bold flex items-center gap-1 transition-colors disabled:opacity-60 cursor-pointer"
                    title="Download PDF Voucher / Invoice"
                  >
                    {isDownloading ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Download className="w-3.5 h-3.5 text-slate-700" />
                    )}
                    <span>PDF</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
