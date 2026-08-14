'use client';

import { useEffect, useState, use } from 'react';
import { api } from '@/lib/api';
import { Send, Bot, Check, X, Loader2, Save, History, Edit2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function POCOrdersPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const projectId = resolvedParams.id;

  const [message, setMessage] = useState('');
  const [extracting, setExtracting] = useState(false);
  const [extractedOrder, setExtractedOrder] = useState<any>(null);

  const [orders, setOrders] = useState<any[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  const [saving, setSaving] = useState(false);

  const fetchOrders = async () => {
    try {
      const res = await api.getPOCOrders(parseInt(projectId));
      setOrders(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingOrders(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [projectId]);

  const handleExtract = async () => {
    if (!message.trim()) return;
    setExtracting(true);
    try {
      const res = await api.extractPOCOrder(message);
      setExtractedOrder({ ...res, project_id: parseInt(projectId) });
      toast.success("Order extracted successfully");
    } catch (err: any) {
      toast.error(`Extraction failed: ${err.message}`);
    } finally {
      setExtracting(false);
    }
  };

  const handleApprove = async () => {
    setSaving(true);
    try {
      const payload = {
        ...extractedOrder,
        status: 'Approved'
      };
      await api.createPOCOrder(payload);
      setExtractedOrder(null);
      setMessage('');
      toast.success("Order saved successfully");
      fetchOrders();
    } catch (err: any) {
      toast.error(`Save failed: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  const updateStatus = async (orderId: number, status: string) => {
    try {
      await api.updatePOCOrder(orderId, { status });
      toast.success(`Status updated to ${status}`);
      fetchOrders();
    } catch (err: any) {
      toast.error(`Update failed: ${err.message}`);
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-8 pb-20">

      {/* Header */}
      <div className="bg-white/70 backdrop-blur-md border border-gray-100 rounded-2xl p-8 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-br from-indigo-50 to-transparent rounded-full -mr-16 -mt-16 blur-2xl z-0"></div>
        <div className="relative z-10">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Order Management POC</h1>
          <p className="text-gray-600 font-medium">
            Simulate incoming customer messages and let the AI extract structured orders automatically.
          </p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Left Column: Input Simulator */}
        <div className="space-y-6">
          <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden flex flex-col h-full">
            <div className="p-4 border-b border-gray-100 bg-gray-50 flex items-center gap-2">
              <Bot className="w-5 h-5 text-indigo-500" />
              <h2 className="font-semibold text-gray-800">New Message Simulator</h2>
            </div>

            <div className="p-6 flex-1 flex flex-col">
              <p className="text-sm text-gray-500 mb-3">Paste a customer message (WhatsApp/Email) below:</p>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Hi, I need 5 laptops and 2 wireless mice delivered by Friday. Thanks!"
                className="flex-1 w-full p-4 border border-gray-200 rounded-xl resize-none focus:ring-2 focus:ring-indigo-500 outline-none text-sm min-h-[150px]"
              />

              <div className="mt-4 flex justify-end">
                <button
                  onClick={handleExtract}
                  disabled={!message.trim() || extracting}
                  className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 text-white px-5 py-2.5 rounded-lg font-medium transition-colors flex items-center gap-2"
                >
                  {extracting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  Extract Order
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: AI Extraction Review */}
        <div className="space-y-6">
          <div className="bg-white border border-indigo-200 rounded-2xl shadow-sm overflow-hidden h-full flex flex-col relative">
            <div className="p-4 border-b border-indigo-100 bg-indigo-50 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Check className="w-5 h-5 text-indigo-600" />
                <h2 className="font-semibold text-indigo-900">AI Extraction Review</h2>
              </div>
            </div>

            <div className="p-6 flex-1 bg-gradient-to-b from-white to-indigo-50/30 overflow-y-auto">
              {!extractedOrder ? (
                <div className="h-full flex flex-col items-center justify-center text-gray-400 space-y-3 py-12">
                  <Bot className="w-12 h-12 text-gray-200" />
                  <p>Awaiting extraction...</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold text-gray-500 uppercase">Customer Name</label>
                      <input
                        type="text"
                        value={extractedOrder.customer?.name || ''}
                        onChange={(e) => setExtractedOrder({ ...extractedOrder, customer: { ...extractedOrder.customer, name: e.target.value } })}
                        className="w-full mt-1 p-2 border border-gray-200 rounded-md text-sm font-medium focus:ring-1 focus:ring-indigo-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-gray-500 uppercase">Request Type</label>
                      <input
                        type="text"
                        value={extractedOrder.request?.type || ''}
                        onChange={(e) => setExtractedOrder({ ...extractedOrder, request: { ...extractedOrder.request, type: e.target.value } })}
                        className="w-full mt-1 p-2 border border-gray-200 rounded-md text-sm focus:ring-1 focus:ring-indigo-500 outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-gray-500 uppercase mb-2 block">Service Details</label>
                    <div className="bg-white p-3 rounded-lg border border-gray-200 shadow-sm text-sm space-y-2">
                      <p><span className="font-medium text-gray-700">Service:</span> {extractedOrder.request?.service || '-'}</p>
                      <p><span className="font-medium text-gray-700">Date:</span> {extractedOrder.request?.date || '-'}</p>
                      <p><span className="font-medium text-gray-700">Payment:</span> {extractedOrder.payment?.amount || '-'}</p>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-gray-500 uppercase mb-2 block">Instructions</label>
                    <div className="bg-gray-50 p-3 rounded-lg border border-gray-200 text-sm">
                      <ul className="list-disc pl-4 space-y-1 text-gray-700">
                        {extractedOrder.details?.instructions?.map((inst: string, i: number) => <li key={i}>{inst}</li>)}
                        {!extractedOrder.details?.instructions?.length && <li>No special instructions.</li>}
                      </ul>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Actions Footer */}
            {extractedOrder && (
              <div className="p-4 bg-white border-t border-gray-100 flex justify-end gap-3">
                <button
                  onClick={() => setExtractedOrder(null)}
                  className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  Discard
                </button>
                <button
                  onClick={handleApprove}
                  disabled={saving}
                  className="px-5 py-2 text-sm font-medium text-white bg-green-600 hover:bg-green-700 rounded-lg transition-colors flex items-center gap-2 shadow-sm"
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Approve & Save
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Processed Orders Table */}
      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex items-center gap-2">
          <History className="w-5 h-5 text-gray-500" />
          <h2 className="text-xl font-bold text-gray-900">Saved Orders</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                <th className="p-4 font-semibold">Date</th>
                <th className="p-4 font-semibold">Customer</th>
                <th className="p-4 font-semibold">Items</th>
                <th className="p-4 font-semibold">Delivery By</th>
                <th className="p-4 font-semibold">Status</th>
                <th className="p-4 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loadingOrders ? (
                <tr><td colSpan={6} className="p-8 text-center text-gray-500"><Loader2 className="w-6 h-6 animate-spin mx-auto" /></td></tr>
              ) : orders.length === 0 ? (
                <tr><td colSpan={6} className="p-8 text-center text-gray-500">No orders saved yet. Extract an order above to get started.</td></tr>
              ) : (
                orders.map((order: any, i: number) => (
                  <tr key={i} className="hover:bg-gray-50/50">
                    <td className="p-4 text-sm text-gray-500">
                      {new Date(order.created_at).toLocaleDateString()}
                    </td>
                    <td className="p-4 text-sm font-medium text-gray-900">{order.data?.customer?.name || '-'}</td>
                    <td className="p-4 text-sm text-gray-600">
                      {order.data?.request?.type || '-'}
                    </td>
                    <td className="p-4 text-sm text-gray-500">{order.data?.request?.date || '-'}</td>
                    <td className="p-4">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${order.status === 'Approved' ? 'bg-green-50 text-green-700 border-green-200' :
                          order.status === 'Rejected' ? 'bg-red-50 text-red-700 border-red-200' :
                            order.status === 'Needs Review' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                              'bg-blue-50 text-blue-700 border-blue-200'
                        }`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="p-4 text-sm flex gap-2">
                      {order.status !== 'Approved' && (
                        <button onClick={() => updateStatus(order.id, 'Approved')} className="text-green-600 hover:text-green-800 font-medium">Approve</button>
                      )}
                      {order.status !== 'Rejected' && (
                        <button onClick={() => updateStatus(order.id, 'Rejected')} className="text-red-600 hover:text-red-800 font-medium">Reject</button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
