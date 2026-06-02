import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Package, ArrowLeft } from "lucide-react";
import { API_ENDPOINTS, getAuthHeaders, getAuthToken } from "@/constants/apiConstants";
import Header from "@/components/Layout/Header";
import Footer from "@/components/Layout/Footer";
import { useLanguage } from "@/contexts/LanguageContext";

type OrderItem = {
  product_name: string;
  quantity: number;
  unit_price: number;
  design_image?: string;
};

type Order = {
  _id: string;
  stripe_session_id: string;
  customer_email: string;
  total_amount: number;
  currency: string;
  payment_status: "paid" | "pending";
  order_items: OrderItem[];
  createdAt: string;
  approvalStatus?: "none" | "pending" | "approved" | "rejected";
  approvalImage?: string;
  status?: string;
  rejectionReason?: string;
};

export default function MyOrders() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filter state
  const [searchOrderId, setSearchOrderId] = useState("");
  const [searchDate, setSearchDate] = useState("");

  // Rejection state
  const [rejectingOrder, setRejectingOrder] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");

  useEffect(() => {
    const token = getAuthToken();

    if (!token) {
      setError("User not authenticated");
      setLoading(false);
      return;
    }

    fetch(API_ENDPOINTS.ORDERS.MY_ORDERS, {
      headers: getAuthHeaders(),
    })
      .then(async (res) => {
        if (!res.ok) throw new Error("Failed to fetch orders");
        const data = await res.json();
        setOrders(data.orders || []);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleApprove = async (orderId: string) => {
    try {
      const res = await fetch(`${API_ENDPOINTS.ORDERS.BASE}/${orderId}/approve`, {
        method: "POST",
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error("Failed to approve");
      
      // Update local state
      setOrders(prev => prev.map(o => o._id === orderId ? { ...o, approvalStatus: "approved" as const } : o));
    } catch (err) {
      console.error(err);
    }
  };

  const handleReject = async (orderId: string) => {
    if (!rejectionReason.trim()) return;
    try {
      const res = await fetch(`${API_ENDPOINTS.ORDERS.BASE}/${orderId}/reject`, {
        method: "POST",
        headers: { ...getAuthHeaders(), "Content-Type": "application/json" },
        body: JSON.stringify({ reason: rejectionReason }),
      });
      if (!res.ok) throw new Error("Failed to reject");
      
      // Update local state
      setOrders(prev => prev.map(o => o._id === orderId ? { ...o, approvalStatus: "rejected" as const, rejectionReason } : o));
      setRejectingOrder(null);
      setRejectionReason("");
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <div className="flex-grow flex items-center justify-center gap-2 text-pink-600">
          <Loader2 className="animate-spin" />
          {t('orders.loading')}
        </div>
        <Footer />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <div className="flex-grow flex items-center justify-center text-red-500">
          {error}
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-[#FDF2F8] via-white to-[#FCE7F3]">
      <Header />

      <main className="flex-grow max-w-5xl mx-auto w-full p-6 md:p-8">
        <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate(-1)}
              className="rounded-full hover:bg-pink-100 text-pink-600"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <h1 className="text-3xl md:text-4xl font-extrabold text-[#111827] flex items-center gap-3">
              <Package className="text-pink-500" />
              {t('orders.title')}
            </h1>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3">
            <div className="relative w-full sm:w-64">
              <input
                type="text"
                placeholder={t('orders.searchById')}
                value={searchOrderId}
                onChange={(e) => setSearchOrderId(e.target.value)}
                className="w-full pl-4 pr-4 py-2 rounded-2xl border border-pink-100 focus:outline-none focus:ring-2 focus:ring-pink-400 bg-white/80 backdrop-blur-sm text-sm"
              />
            </div>
            <div className="relative w-full sm:w-48">
              <input
                type="date"
                value={searchDate}
                onChange={(e) => setSearchDate(e.target.value)}
                className="w-full px-4 py-2 rounded-2xl border border-pink-100 focus:outline-none focus:ring-2 focus:ring-pink-400 bg-white/80 backdrop-blur-sm text-sm"
              />
            </div>
            {(searchOrderId || searchDate) && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSearchOrderId("");
                  setSearchDate("");
                }}
                className="text-pink-500 hover:text-pink-600 font-medium"
              >
                {t('orders.clear')}
              </Button>
            )}
          </div>
        </div>

        <div className="space-y-6">
          {(() => {
            const filteredOrders = orders.filter((order) => {
              const matchesId = order._id.toLowerCase().includes(searchOrderId.toLowerCase());
              if (!searchDate) return matchesId;
              const orderDate = new Date(order.createdAt).toISOString().split('T')[0];
              const matchesDate = orderDate === searchDate;
              return matchesId && matchesDate;
            });

            if (orders.length === 0) {
              return (
                <p className="text-center text-gray-500 mt-10">
                  {t('orders.noOrders')}
                </p>
              );
            }

            if (filteredOrders.length === 0) {
              return (
                <div className="text-center py-12 bg-white/50 backdrop-blur-sm rounded-3xl border border-pink-100 mt-10">
                  <Package className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500 font-medium">{t('orders.noMatch')}</p>
                  <p className="text-sm text-gray-400 mt-1">{t('orders.noMatchHint')}</p>
                </div>
              );
            }

            return filteredOrders.map((order) => (
              <Card
                key={order._id}
                className="rounded-3xl shadow-lg border-0 bg-white"
              >
                <CardContent className="p-6">
                  {/* Header */}
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <p className="font-bold text-pink-600">
                        {t('orders.order')} #{order._id.slice(-6)}
                      </p>
                      <p className="text-sm text-gray-500 mt-1">
                        {new Date(order.createdAt).toLocaleString()}
                      </p>
                    </div>

                    <Badge
                      className={
                        order.payment_status === "paid"
                          ? "bg-gradient-to-r from-pink-500 to-purple-500 text-white"
                          : "bg-amber-500 text-white"
                      }
                    >
                      {order.payment_status.toUpperCase()}
                    </Badge>
                  </div>

                  {/* Summary */}
                  <div className="grid grid-cols-2 gap-6 mb-6">
                    <div className="p-4 rounded-2xl bg-[#FDF2F8]">
                      <p className="text-sm text-pink-500">{t('orders.email')}</p>
                      <p className="font-semibold text-gray-900">
                        {order.customer_email}
                      </p>
                    </div>

                    <div className="p-4 rounded-2xl bg-[#FCE7F3]">
                      <p className="text-sm text-pink-500">{t('orders.total')}</p>
                      <p className="font-semibold text-pink-600">
                        {order.currency?.toLowerCase() === 'usd' ? '$' : order.currency?.toLowerCase() === 'jpy' ? '¥' : '₹'}{order.total_amount} {order.currency?.toUpperCase()}
                      </p>
                    </div>
                  </div>

                  {/* Design Approval Section */}
                  {order.approvalStatus && order.approvalStatus !== 'none' && (
                    <div className="mb-6 p-6 rounded-3xl bg-white border-2 border-pink-100 shadow-inner">
                      <div className="flex flex-col md:flex-row gap-6">
                        {order.approvalImage && (
                          <div className="flex-1 max-w-sm">
                            <p className="text-xs font-bold text-pink-500 mb-2 uppercase tracking-wider">Design Mockup for Approval</p>
                            <div className="rounded-2xl overflow-hidden border-2 border-pink-50 bg-gray-50 shadow-sm hover:shadow-md transition-shadow">
                              <img src={order.approvalImage} alt="Design Mockup" className="w-full h-auto max-h-64 object-contain" />
                            </div>
                          </div>
                        )}
                        
                        <div className="flex-1 flex flex-col justify-center space-y-4">
                          <div>
                            <h4 className="text-xl font-bold text-gray-800">Review Your Design</h4>
                            <p className="text-sm text-gray-500 mt-1">
                              {order.approvalStatus === 'pending' ? "The admin has sent a mockup for your approval. Please review it carefully." : 
                               order.approvalStatus === 'approved' ? "You have approved this design. We are now processing your order." : 
                               "You have requested changes to this design. Our team will contact you soon."}
                            </p>
                          </div>

                          {order.approvalStatus === 'pending' && rejectingOrder !== order._id && (
                            <div className="flex gap-3 pt-2">
                              <Button 
                                onClick={() => handleApprove(order._id)}
                                className="flex-1 bg-green-600 hover:bg-green-700 h-12 rounded-xl font-bold shadow-lg shadow-green-100"
                              >
                                Approve Design
                              </Button>
                              <Button 
                                variant="outline"
                                onClick={() => {
                                  setRejectingOrder(order._id);
                                  setRejectionReason("");
                                }}
                                className="flex-1 border-red-200 text-red-600 hover:bg-red-50 h-12 rounded-xl font-bold"
                              >
                                Request Changes
                              </Button>
                            </div>
                          )}

                          {rejectingOrder === order._id && (
                            <div className="mt-4 p-4 border border-red-200 bg-red-50 rounded-xl space-y-3">
                               <p className="text-sm font-semibold text-red-700">What changes would you like?</p>
                               <textarea 
                                 className="w-full p-2 border border-red-200 rounded-lg text-sm" 
                                 rows={3} 
                                 placeholder="e.g., Make the logo bigger, change the color..."
                                 value={rejectionReason}
                                 onChange={e => setRejectionReason(e.target.value)}
                               />
                               <div className="flex gap-2">
                                 <Button 
                                   onClick={() => handleReject(order._id)}
                                   disabled={!rejectionReason.trim()}
                                   className="bg-red-600 hover:bg-red-700 text-white flex-1"
                                 >
                                   Submit Changes
                                 </Button>
                                 <Button 
                                   variant="ghost" 
                                   onClick={() => setRejectingOrder(null)}
                                   className="text-gray-500 hover:text-gray-700"
                                 >
                                   Cancel
                                 </Button>
                               </div>
                            </div>
                          )}


                          {order.approvalStatus === 'approved' && (
                            <div className="flex items-center gap-2 text-green-600 bg-green-50 p-3 rounded-xl border border-green-100">
                              <div className="bg-green-600 text-white p-1 rounded-full"><Package size={12} /></div>
                              <span className="font-semibold">Design Approved</span>
                            </div>
                          )}

                          {order.approvalStatus === 'rejected' && (
                            <div className="flex items-center gap-2 text-red-600 bg-red-50 p-3 rounded-xl border border-red-100">
                              <div className="bg-red-600 text-white p-1 rounded-full"><ArrowLeft size={12} /></div>
                              <span className="font-semibold">Revision Requested</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Items */}
                  <h3 className="font-bold mb-3 text-gray-800">{t('orders.items')}</h3>
                  <div className="space-y-3">
                    {order.order_items.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-4 p-4 rounded-2xl bg-gradient-to-r from-[#FDF2F8] to-white"
                      >
                        {/* Image Preview */}
                        <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-xl border border-gray-100 bg-gray-50 flex items-center justify-center">
                          {item.design_image ? (
                            <img
                              src={item.design_image}
                              alt={item.product_name}
                              className="h-full w-full object-contain"
                            />
                          ) : (
                            <Package className="h-8 w-8 text-gray-300" />
                          )}
                        </div>

                        <div className="flex-grow">
                          <p className="font-semibold text-gray-800">
                            {item.product_name}
                          </p>
                          <p className="text-sm text-gray-500">
                            {t('cart.qty')}: {item.quantity}
                          </p>
                        </div>

                        <p className="font-bold text-pink-600">
                          {order.currency?.toLowerCase() === 'usd' ? '$' : order.currency?.toLowerCase() === 'jpy' ? '¥' : '₹'}{item.unit_price}
                        </p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ));
          })()}
        </div>
      </main>
      <Footer />
    </div>
  );
}
