import { useEffect, useState, useCallback } from "react";
import { fetchOrders, requestOrderApproval } from "@/api/admin";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Loader2, Search, Download, Mail } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import AdminNavbar from "@/components/admin/AdminNavbar";
import { useLanguage } from "@/contexts/LanguageContext";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/use-toast";
import { CheckCircle2, XCircle, Clock, Send } from "lucide-react";

/** Trigger a browser download from a data URL or object URL. */
const triggerDownload = (url: string, filename: string) => {
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
};

/** Download the combined design preview image (Cloudinary URL). */
const downloadDesignPreview = async (url: string, filename: string) => {
  try {
    const res = await fetch(url);
    const blob = await res.blob();
    const blobUrl = URL.createObjectURL(blob);
    triggerDownload(blobUrl, filename);
    URL.revokeObjectURL(blobUrl);
  } catch {
    // Fallback: open in new tab
    window.open(url, '_blank');
  }
};

/** Download a single design element as PNG without background. */
const downloadElement = async (el: any, index: number) => { // eslint-disable-line @typescript-eslint/no-explicit-any
  const filename = `element_${index + 1}_${el.type}.png`;

  if (el.type === 'image' && el.content) {
    if (el.content.startsWith('data:')) {
      // Base64 data URL → download directly
      triggerDownload(el.content, filename);
    } else {
      // URL → fetch as blob to ensure cross-origin download and transparency preservation
      try {
        const res = await fetch(el.content);
        const blob = await res.blob();
        const blobUrl = URL.createObjectURL(blob);
        triggerDownload(blobUrl, filename);
        setTimeout(() => URL.revokeObjectURL(blobUrl), 100);
      } catch (err) {
        console.error("Failed to download image element:", err);
        window.open(el.content, '_blank');
      }
    }
    return;
  }

  // For text & sticker: render onto a transparent canvas and export
  const canvas = document.createElement('canvas');
  const padding = 40; // Increased padding for safer rendering

  // Calculate approximate dimensions
  const baseW = Math.max(el.width || 400, 200);
  const baseH = Math.max(el.height || 200, 100);

  const w = baseW + padding * 2;
  const h = baseH + padding * 2;

  canvas.width = w * 2;   // 2× for high quality
  canvas.height = h * 2;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.scale(2, 2);
  // Note: We DO NOT fill background, keeping it transparent

  if (el.type === 'text') {
    ctx.fillStyle = el.color || '#000000';
    const fontSize = el.fontSize || 48;
    ctx.font = `bold ${fontSize}px ${el.fontFamily || 'Arial'}`;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';

    // Draw text centered
    ctx.fillText(el.content || '', w / 2, h / 2);
  } else if (el.type === 'sticker') {
    const stickerSize = Math.max(el.width || 120, 80);
    ctx.font = `${stickerSize}px serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(el.content || '', w / 2, h / 2);
  }

  const dataUrl = canvas.toDataURL('image/png');
  triggerDownload(dataUrl, filename);
};

/** Download all elements of an order item sequentially. */
const downloadAllElements = async (elements: any[], designImg: string | null, productName: string) => { // eslint-disable-line @typescript-eslint/no-explicit-any
  // Download combined preview first if available
  if (designImg) {
    await downloadDesignPreview(designImg, `${productName.replace(/\s+/g, '_')}_combined.png`);
  }

  // Download each element with slight delay to avoid browser blocking multiple downloads
  for (let i = 0; i < elements.length; i++) {
    await new Promise(resolve => setTimeout(resolve, 400));
    await downloadElement(elements[i], i);
  }
};


export default function AdminOrders() {
  const [orders, setOrders] = useState<any[]>([]); // eslint-disable-line @typescript-eslint/no-explicit-any
  const [active, setActive] = useState<any | null>(null); // eslint-disable-line @typescript-eslint/no-explicit-any
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const navigate = useNavigate();
  const { t } = useLanguage();

  const [approvalDialogOpen, setApprovalDialogOpen] = useState(false);
  const [mockupFile, setMockupFile] = useState<File | null>(null);
  const [mockupPreview, setMockupPreview] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);


  const loadOrders = useCallback(() => {
    setLoading(true);
    fetchOrders()
      .then((data) => {
        setOrders(data);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        setActive((prevActive: any) => {
          if (prevActive) {
            const updatedActive = data.find((o: { _id: string }) => o._id === prevActive._id);
            return updatedActive || prevActive;
          } else {
            return data[0] || null;
          }
        });
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleRequestApproval = async () => {
    if (!mockupFile) return;
    setIsSubmitting(true);
    try {
      await requestOrderApproval(active._id, mockupFile);
      toast({ title: "Success", description: "Approval request sent to customer." });
      setApprovalDialogOpen(false);
      setMockupFile(null);
      setMockupPreview("");
      loadOrders();
    } catch (err: any) {
      toast({ title: "Error", description: err.message || "Failed to send approval request.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="h-[70vh] flex items-center justify-center gap-2 text-pink-600">
        <Loader2 className="animate-spin" /> {t('admin.orders.loading')}
      </div>
    );
  }

  const filtered = orders.filter((o) =>
    o.customer_email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8 bg-gradient-to-br from-[#FDF2F8] via-white to-[#FCE7F3]">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl md:text-4xl font-extrabold text-[#111827]">
          {t('admin.orders.title')}
        </h1>
      </div>

      <AdminNavbar />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT */}
        <Card className="col-span-1 lg:col-span-4 rounded-3xl border-0 shadow-lg bg-white/80 backdrop-blur">
          <CardContent className="p-4">
            <div className="relative mb-4">
              <Search className="absolute left-3 top-3 w-4 h-4 text-pink-400" />
              <Input
                placeholder={t('admin.orders.searchEmail')}
                className="pl-9 border-pink-200 focus:border-pink-400"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <ScrollArea className="h-[300px] lg:h-[520px] pr-2">
              <div className="space-y-3">
                {filtered.map((order) => (
                  <div
                    key={order._id}
                    onClick={() => setActive(order)}
                    className={`p-4 rounded-2xl cursor-pointer transition border-2 ${active?._id === order._id
                      ? "border-pink-500 bg-[#FDF2F8]"
                      : "border-transparent hover:bg-pink-50"
                      }`}
                  >
                    <p className="font-bold text-pink-600">
                      #{order._id.slice(-6)}
                    </p>
                    <p className="text-sm text-gray-500">
                      {order.customer_email}
                    </p>
                    <div className="flex justify-between items-center mt-2">
                      <span className="text-sm font-semibold text-gray-700">
                        {order.currency?.toLowerCase() === 'usd' ? '$' : order.currency?.toLowerCase() === 'jpy' ? '¥' : '₹'}{order.total_amount}
                      </span>
                      <div className="flex gap-1">
                        <Badge
                          className={
                            order.payment_status === "paid"
                              ? "bg-pink-100 text-pink-600"
                              : "bg-amber-100 text-amber-700"
                          }
                        >
                          {order.payment_status}
                        </Badge>
                        {order.approvalStatus && order.approvalStatus !== 'none' && (
                          <Badge variant="outline" className={`
                            ${order.approvalStatus === 'approved' ? 'border-green-500 text-green-600' : 
                              order.approvalStatus === 'rejected' ? 'border-red-500 text-red-600' : 
                              'border-blue-500 text-blue-600'}
                          `}>
                            {order.approvalStatus}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* RIGHT */}
        <Card className="col-span-1 lg:col-span-8 rounded-3xl border-0 shadow-xl bg-white">
          {active && (
            <CardContent className="p-4 md:p-8">
              <div className="flex justify-between items-start mb-8">
                <div>
                  <h2 className="text-lg md:text-2xl font-bold text-pink-600 break-all">
                    {t('admin.orders.order')} #{active._id}
                  </h2>
                  <p className="text-sm text-gray-500 mt-1">
                    {new Date(active.createdAt).toLocaleString()}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge
                    className={
                      active.payment_status === "paid"
                        ? "bg-gradient-to-r from-pink-500 to-purple-500 text-white"
                        : "bg-amber-500 text-white"
                    }
                  >
                    {active.payment_status}
                  </Badge>
                  <Badge variant="outline" className="border-pink-300 text-pink-600">
                    {active.status?.replace('_', ' ') || 'processing'}
                  </Badge>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6 mb-8">
                <div className="p-4 rounded-2xl bg-[#FDF2F8]">
                  <p className="text-sm text-pink-500">{t('admin.orders.customer')}</p>
                  <p className="font-semibold text-gray-900">
                    {active.customer_email}
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-[#FCE7F3]">
                  <p className="text-sm text-pink-500">{t('admin.orders.total')}</p>
                  <p className="font-semibold text-pink-600">
                    {active.currency?.toLowerCase() === 'usd' ? '$' : active.currency?.toLowerCase() === 'jpy' ? '¥' : '₹'}{active.total_amount}
                  </p>
                </div>
              </div>

              {/* Design Approval Section */}
              <div className="mb-8 p-6 rounded-3xl bg-white border-2 border-pink-100 shadow-sm">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-bold text-lg text-gray-800 flex items-center gap-2">
                    🛡️ Design Approval Status
                  </h3>
                  {(!active.approvalStatus || active.approvalStatus === 'none' || active.approvalStatus === 'rejected') && (
                    <Button 
                      onClick={() => setApprovalDialogOpen(true)} 
                      size="sm" 
                      className="bg-pink-600 hover:bg-pink-700 gap-2"
                    >
                      <Send size={14} />
                      {active.approvalStatus === 'rejected' ? 'Send New Design for Approval' : 'Request Customer Approval'}
                    </Button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center gap-3">
                    <div className={`p-3 rounded-full ${
                      active.approvalStatus === 'approved' ? 'bg-green-100 text-green-600' :
                      active.approvalStatus === 'rejected' ? 'bg-red-100 text-red-600' :
                      active.approvalStatus === 'pending' ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-400'
                    }`}>
                      {active.approvalStatus === 'approved' ? <CheckCircle2 /> :
                       active.approvalStatus === 'rejected' ? <XCircle /> :
                       active.approvalStatus === 'pending' ? <Clock /> : <Clock />}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-700 capitalize">
                        {active.approvalStatus || 'Not Started'}
                      </p>
                      <p className="text-xs text-gray-500">
                        {active.approvalStatus === 'pending' ? 'Sent to customer for review' :
                         active.approvalStatus === 'approved' ? 'Customer has approved this design' :
                         active.approvalStatus === 'rejected' ? 'Customer rejected this design' : 'No approval requested yet'}
                      </p>
                      {active.approvalStatus === 'rejected' && active.rejectionReason && (
                        <div className="mt-2 p-3 bg-red-50 border border-red-100 rounded-lg max-w-xs break-words">
                          <p className="text-[10px] font-bold text-red-600 uppercase mb-1">Customer Comments / Changes</p>
                          <p className="text-xs text-red-800 italic">"{active.rejectionReason}"</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {active.approvalImage && (
                    <div className="border rounded-xl overflow-hidden bg-gray-50">
                      <p className="text-[10px] px-2 py-1 bg-gray-200 font-bold text-gray-600 uppercase">Current Mockup sent</p>
                      <img src={active.approvalImage} alt="Mockup" className="w-full h-24 object-contain" />
                    </div>
                  )}
                </div>
              </div>

              {/* Order source badge */}
              <div className="flex items-center gap-2 mb-4">
                <h3 className="font-bold text-lg text-gray-800">{t('admin.orders.items')}</h3>
                {active.order_items?.some((i: any) => i.customization_details?.productId) ? ( // eslint-disable-line @typescript-eslint/no-explicit-any
                  <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-600 font-medium">🛒 {t('admin.orders.cartOrder')}</span>
                ) : active.order_items?.some((i: any) => i.customization_details?.isCustomDesign) ? ( // eslint-disable-line @typescript-eslint/no-explicit-any
                  <span className="text-xs px-2 py-0.5 rounded-full bg-purple-100 text-purple-600 font-medium">🎨 {t('admin.orders.customDesignOrder')}</span>
                ) : null}
              </div>

              <div className="space-y-4">
                {active.order_items.map((item: any, idx: number) => { // eslint-disable-line @typescript-eslint/no-explicit-any
                  // Guard against empty-string — treat "" same as null/undefined
                  const rawDesign = item.design_image || item.designImage;
                  const designImg = rawDesign && rawDesign.startsWith("http") ? rawDesign : null;
                  const hasCustomization = !!item.customization_details && Object.keys(item.customization_details).length > 0;
                  const isCustomItem = hasCustomization || !!item.customization_details?.isCustomDesign;

                  return (
                    <div
                      key={idx}
                      className="flex flex-col p-4 rounded-2xl bg-gradient-to-r from-[#FDF2F8] to-white space-y-3"
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <p className="font-semibold text-gray-800">
                            {item.product_name}
                          </p>
                          <p className="text-sm text-gray-500">
                            {t('admin.orders.qty')}: {item.quantity}
                          </p>

                          {/* Show all available customization details */}
                          {hasCustomization && (
                            <div className="mt-1 text-xs text-gray-600 space-y-0.5">
                              {item.customization_details.phoneModel && (
                                <p>📱 {t('admin.orders.model')}: {item.customization_details.phoneModel}</p>
                              )}
                              {item.customization_details.caseColor && (
                                <p className="flex items-center gap-1">
                                  🎨 {t('admin.orders.caseColour')}:
                                  <span
                                    className="w-3 h-3 rounded-full border border-gray-300 block"
                                    style={{ backgroundColor: item.customization_details.caseColor }}
                                  />
                                  <span>{item.customization_details.caseColor}</span>
                                </p>
                              )}
                              {item.customization_details.shirtType && (
                                <p>👕 {t('admin.orders.style')}: {item.customization_details.shirtType}</p>
                              )}
                              {item.customization_details.shirtSize && (
                                <p>📐 {t('admin.orders.size')}: {item.customization_details.shirtSize}</p>
                              )}
                              {item.customization_details.shirtColor && (
                                <p className="flex items-center gap-1">
                                  🎨 {t('admin.orders.shirtColour')}:
                                  <span
                                    className="w-3 h-3 rounded-full border border-gray-300 block"
                                    style={{ backgroundColor: item.customization_details.shirtColor }}
                                  />
                                </p>
                              )}
                              {/* size field from older Buy Now orders */}
                              {item.customization_details.size && !item.customization_details.shirtSize && (
                                <p>📐 {t('admin.orders.size')}: {item.customization_details.size}</p>
                              )}
                            </div>
                          )}
                        </div>
                        <p className="font-bold text-pink-600 ml-4">
                          {active.currency?.toLowerCase() === 'usd' ? '$' : active.currency?.toLowerCase() === 'jpy' ? '¥' : '₹'}{item.unit_price}
                        </p>
                      </div>

                      {/* Display Design Image — only valid http URLs */}
                      {designImg ? (
                        <div className="mt-2">
                          <div className="flex items-center justify-between mb-1">
                            <p className="text-xs text-gray-400">🖼️ {t('admin.orders.combinedPreview')}</p>
                            <button
                              onClick={() => downloadDesignPreview(designImg, `${item.product_name?.replace(/\s+/g, '_') || 'design'}_combined.png`)}
                              className="flex items-center gap-1 text-[10px] text-purple-500 hover:text-purple-700 bg-purple-50 hover:bg-purple-100 px-2 py-0.5 rounded-full transition-colors"
                              title="Download combined preview"
                            >
                              <Download className="w-3 h-3" />
                              {t('admin.orders.download')}
                            </button>
                          </div>
                          <a href={designImg} target="_blank" rel="noopener noreferrer" title="Open full size">
                            <img
                              src={designImg}
                              alt="Custom Design"
                              className="w-full h-auto max-h-64 object-contain rounded-lg border-2 border-pink-100 bg-white hover:border-pink-300 transition-colors"
                            />
                          </a>
                        </div>
                      ) : isCustomItem ? (
                        <p className="text-xs text-gray-400 italic">
                          ⚠️ {t('admin.orders.noDesignImage')}
                        </p>
                      ) : null}

                      {/* Display Individual Design Elements */}
                      {item.design_elements && item.design_elements.length > 0 && (
                        <div className="mt-3 border-t border-pink-100 pt-3">
                          <div className="flex items-center justify-between mb-2">
                            <p className="text-xs font-semibold text-gray-500">
                              🧩 Individual Design Elements ({item.design_elements.length}):
                            </p>
                            <button
                              onClick={() => downloadAllElements(item.design_elements, designImg, item.product_name || 'design')}
                              className="flex items-center gap-1 text-[10px] text-green-600 hover:text-green-800 bg-green-50 hover:bg-green-100 px-2 py-0.5 rounded-full transition-colors font-medium"
                              title="Download all elements + combined preview"
                            >
                              <Download className="w-3 h-3" />
                              {t('admin.orders.downloadAll')}
                            </button>
                          </div>
                          <div className="grid grid-cols-1 gap-2">
                            {item.design_elements.map((el: any, elIdx: number) => ( // eslint-disable-line @typescript-eslint/no-explicit-any
                              <div
                                key={elIdx}
                                className="flex items-start gap-3 p-2 rounded-xl bg-white border border-gray-100 hover:border-purple-200 transition-colors"
                              >
                                {/* Icon/preview by type */}
                                {el.type === 'image' && el.content ? (
                                  <img
                                    src={el.content}
                                    alt={`Element ${elIdx + 1}`}
                                    className="w-16 h-16 object-contain rounded-lg border border-gray-200 bg-gray-50 flex-shrink-0"
                                  />
                                ) : el.type === 'sticker' ? (
                                  <span className="text-3xl flex-shrink-0 w-16 h-16 flex items-center justify-center bg-gray-50 rounded-lg">
                                    {el.content}
                                  </span>
                                ) : el.type === 'text' ? (
                                  <span
                                    className="flex-shrink-0 w-16 h-16 flex items-center justify-center bg-gray-50 rounded-lg text-lg font-bold overflow-hidden"
                                    style={{
                                      color: el.color || '#000',
                                      fontFamily: el.fontFamily || 'Arial',
                                      fontSize: Math.min(el.fontSize || 16, 20),
                                    }}
                                    title={el.content}
                                  >
                                    Aa
                                  </span>
                                ) : null}

                                {/* Details */}
                                <div className="flex-1 min-w-0">
                                  <p className="text-xs font-medium text-gray-700">
                                    {el.type === 'image' ? `🖼️ ${t('admin.orders.image')}` :
                                      el.type === 'text' ? `✏️ ${t('admin.orders.text')}` :
                                        el.type === 'sticker' ? `😀 ${t('admin.orders.sticker')}` : `❓ ${t('admin.orders.unknown')}`}
                                    <span className="text-gray-400 ml-2">#{elIdx + 1}</span>
                                  </p>

                                  {el.type === 'text' && (
                                    <p className="text-sm text-gray-800 font-medium truncate mt-0.5" title={el.content}>
                                      "{el.content}"
                                    </p>
                                  )}

                                  <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-1 text-[10px] text-gray-400">
                                    <span>Pos: ({Math.round(el.x)}, {Math.round(el.y)})</span>
                                    <span>Size: {Math.round(el.width)}×{Math.round(el.height)}</span>
                                    {el.rotation ? <span>Rotate: {Math.round(el.rotation)}°</span> : null}
                                    {el.scale && el.scale !== 1 ? <span>Scale: {el.scale.toFixed(2)}×</span> : null}
                                    {el.fontSize ? <span>Font: {el.fontSize}px</span> : null}
                                    {el.fontFamily ? <span>{el.fontFamily}</span> : null}
                                    {el.color && (
                                      <span className="flex items-center gap-0.5">
                                        <span
                                          className="w-2 h-2 rounded-full border border-gray-300 inline-block"
                                          style={{ backgroundColor: el.color }}
                                        />
                                        {el.color}
                                      </span>
                                    )}
                                  </div>
                                </div>

                                {/* Download button for individual element */}
                                <button
                                  onClick={() => downloadElement(el, elIdx)}
                                  className="flex-shrink-0 p-1.5 rounded-lg text-gray-400 hover:text-purple-600 hover:bg-purple-50 transition-colors"
                                  title={`Download ${el.type} element`}
                                >
                                  <Download className="w-4 h-4" />
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          )}
        </Card>
      </div>

      {/* Approval Request Dialog */}
      <Dialog open={approvalDialogOpen} onOpenChange={setApprovalDialogOpen}>
        <DialogContent className="rounded-3xl">
          <DialogHeader>
            <DialogTitle>Request Design Approval</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <p className="text-sm text-gray-500">
              Upload the design mockup you want the customer to approve. They will see this image in their order details.
            </p>
            <div className="space-y-2">
              <Label htmlFor="mockup">Mockup Image</Label>
              <Input 
                id="mockup"
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setMockupFile(file);
                    setMockupPreview(URL.createObjectURL(file));
                  } else {
                    setMockupFile(null);
                    setMockupPreview("");
                  }
                }}
                className="border-pink-200 file:mr-4 file:py-1 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-pink-50 file:text-pink-700 hover:file:bg-pink-100 cursor-pointer pt-2"
              />
            </div>
            {mockupPreview && (
              <div className="border-2 border-dashed border-pink-100 rounded-2xl p-2 bg-pink-50">
                <p className="text-[10px] text-pink-400 font-bold mb-1 uppercase">Preview</p>
                <img src={mockupPreview} alt="Mockup Preview" className="w-full h-40 object-contain rounded-lg" />
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setApprovalDialogOpen(false); setMockupFile(null); setMockupPreview(""); }} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button 
              onClick={handleRequestApproval} 
              disabled={!mockupFile || isSubmitting}
              className="bg-pink-600 hover:bg-pink-700"
            >
              {isSubmitting ? <Loader2 className="animate-spin mr-2" /> : <Send className="mr-2 h-4 w-4" />}
              Send to Customer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}



// import { useEffect, useState } from "react";
// import { fetchOrders } from "@/api/admin";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import { Badge } from "@/components/ui/badge";
// import { Input } from "@/components/ui/input";
// import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
// import { Loader2, Package, Search } from "lucide-react";
// import { motion } from "framer-motion";

// const AdminOrders = () => {
//   const [orders, setOrders] = useState<any[]>([]);
//   const [filtered, setFiltered] = useState<any[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [statusFilter, setStatusFilter] = useState("all");
//   const [search, setSearch] = useState("");

//   useEffect(() => {
//     fetchOrders()
//       .then((data) => {
//         setOrders(data);
//         setFiltered(data);
//       })
//       .finally(() => setLoading(false));
//   }, []);

//   useEffect(() => {
//     let updated = [...orders];

//     if (statusFilter !== "all") {
//       updated = updated.filter((order) => order.payment_status === statusFilter);
//     }

//     if (search.trim() !== "") {
//       updated = updated.filter((order) =>
//         order.customer_email.toLowerCase().includes(search.toLowerCase())
//       );
//     }

//     setFiltered(updated);
//   }, [statusFilter, search, orders]);

//   if (loading) {
//     return (
//       <div className="flex h-[70vh] items-center justify-center gap-2">
//         <Loader2 className="animate-spin w-6 h-6" />
//         <p className="text-lg">Loading orders...</p>
//       </div>
//     );
//   }

//   return (
//     <div className="p-10 max-w-6xl mx-auto">
//       <h1 className="text-4xl font-bold mb-10 flex items-center gap-3">
//         <Package className="w-10 h-10" /> Order Management
//       </h1>

//       {/* Filters */}
//       <div className="flex flex-col md:flex-row items-center gap-4 mb-8 bg-white p-5 rounded-xl shadow-sm">
//         <div className="relative w-full md:w-1/2">
//           <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
//           <Input
//             placeholder="Search by customer email..."
//             className="pl-10"
//             value={search}
//             onChange={(e) => setSearch(e.target.value)}
//           />
//         </div>

//         <Select onValueChange={setStatusFilter} defaultValue="all">
//           <SelectTrigger className="w-full md:w-40">
//             <SelectValue placeholder="Filter Status" />
//           </SelectTrigger>
//           <SelectContent>
//             <SelectItem value="all">All</SelectItem>
//             <SelectItem value="paid">Paid</SelectItem>
//             <SelectItem value="pending">Pending</SelectItem>
//           </SelectContent>
//         </Select>
//       </div>

//       {/* Orders Grid */}
//       <div className="grid gap-6">
//         {filtered.map((order) => (
//           <motion.div
//             key={order._id}
//             initial={{ opacity: 0, y: 15 }}
//             animate={{ opacity: 1, y: 0 }}
//             transition={{ duration: 0.25 }}
//           >
//             <Card className="shadow-md hover:shadow-xl transition-all rounded-2xl">
//               <CardHeader className="flex flex-row justify-between items-center">
//                 <div>
//                   <CardTitle className="text-xl">{order.customer_email}</CardTitle>
//                   <p className="text-gray-500 text-sm mt-1">
//                     {new Date(order.createdAt).toLocaleString()}
//                   </p>
//                 </div>

//                 <Badge
//                   className={
//                     order.payment_status === "paid"
//                       ? "bg-green-100 text-green-700"
//                       : "bg-yellow-100 text-yellow-700"
//                   }
//                 >
//                   {order.payment_status.toUpperCase()}
//                 </Badge>
//               </CardHeader>

//               <CardContent className="space-y-3">
//                 <p>
//                   <b>Total Amount:</b> ₹{order.total_amount}
//                 </p>
//                 <p>
//                   <b>Currency:</b> {order.currency.toUpperCase()}
//                 </p>
//                 <p>
//                   <b>Stripe Session:</b> {order.stripe_session_id}
//                 </p>

//                 <div className="mt-6">
//                   <h3 className="font-semibold mb-3 text-lg">Items</h3>

//                   <div className="space-y-3">
//                     {order.order_items.map((item, index) => (
//                       <div
//                         key={index}
//                         className="flex justify-between bg-gray-50 p-3 rounded-lg border hover:bg-gray-100"
//                       >
//                         <span className="font-medium">{item.product_name}</span>
//                         <span>
//                           {item.quantity} × ₹{item.unit_price}
//                         </span>
//                       </div>
//                     ))}
//                   </div>
//                 </div>
//               </CardContent>
//             </Card>
//           </motion.div>
//         ))}
//       </div>

//       {filtered.length === 0 && (
//         <p className="text-center text-gray-500 mt-10 text-lg">No orders found.</p>
//       )}
//     </div>
//   );
// };

// export default AdminOrders;

// // import { useEffect, useState } from "react";
// // import { fetchOrders } from "@/api/admin";

// // const AdminOrders = () => {
// //   const [orders, setOrders] = useState<any[]>([]);
// //   const [loading, setLoading] = useState(true);

// //   useEffect(() => {
// //   fetchOrders()
// //     .then((orders) => {
// //       console.log("Orders received in component:", orders);
// //       setOrders(orders);
// //     })
// //     .finally(() => setLoading(false));
// // }, []);

// //   if (loading) {
// //     return (
// //       <div className="flex items-center justify-center h-[70vh]">
// //         <p className="text-lg animate-pulse">Loading orders...</p>
// //       </div>
// //     );
// //   }

// //   return (
// //     <div className="p-8 max-w-5xl mx-auto">
// //       <h1 className="text-4xl font-bold mb-8">📦 Order Management</h1>

// //       <div className="grid gap-6">
// //         {orders.map((order) => (
// //           <div
// //             key={order._id}
// //             className="
// //               border rounded-2xl p-6 bg-white shadow-lg hover:shadow-2xl
// //               transition-all duration-300
// //             "
// //           >
// //             {/* Header Row */}
// //             <div className="flex justify-between mb-4">
// //               <div>
// //                 <p className="text-lg font-semibold text-gray-800">
// //                   {order.customer_email}
// //                 </p>

// //                 <p className="text-sm text-gray-500 mt-1">
// //                   {new Date(order.createdAt).toLocaleString()}
// //                 </p>
// //               </div>

// //               {/* Status Badge */}
// //               <span
// //                 className={`
// //                   px-3 py-1 rounded-full text-sm font-semibold
// //                   ${
// //                     order.payment_status === "paid"
// //                       ? "bg-green-100 text-green-700"
// //                       : "bg-yellow-100 text-yellow-700"
// //                   }
// //                 `}
// //               >
// //                 {order.payment_status.toUpperCase()}
// //               </span>
// //             </div>

// //             {/* Order Summary */}
// //             <div className="border-t pt-4">
// //               <p className="text-gray-700">
// //                 <b>Total Amount:</b> ₹{order.total_amount}
// //               </p>
// //               <p className="text-gray-700">
// //                 <b>Currency:</b> {order.currency.toUpperCase()}
// //               </p>
// //               <p className="text-gray-700">
// //                 <b>Stripe Session:</b> {order.stripe_session_id}
// //               </p>
// //             </div>

// //             {/* Order Items */}
// //             <div className="mt-6">
// //               <h3 className="font-semibold mb-2 text-lg">Items</h3>

// //               <ul className="space-y-3">
// //                 {order.order_items.map((item, index) => (
// //                   <li
// //                     key={index}
// //                     className="
// //                       flex justify-between bg-gray-50 p-3 rounded-lg
// //                       hover:bg-gray-100 transition
// //                     "
// //                   >
// //                     <span className="font-medium">{item.product_name}</span>
// //                     <span>
// //                       {item.quantity} × ₹{item.unit_price}
// //                     </span>
// //                   </li>
// //                 ))}
// //               </ul>
// //             </div>
// //           </div>
// //         ))}
// //       </div>

// //       {orders.length === 0 && (
// //         <p className="text-center text-gray-500 mt-10">
// //           No orders found.
// //         </p>
// //       )}
// //     </div>
// //   );
// // };

// // export default AdminOrders;


// // import { useEffect, useState } from "react";
// // import { fetchOrders } from "@/api/admin";

// // const AdminOrders = () => {
// //   const [orders, setOrders] = useState<any[]>([]);
// //   const [loading, setLoading] = useState(true);

// //   useEffect(() => {
// //     fetchOrders()
// //       .then(setOrders)
// //       .finally(() => setLoading(false));
// //   }, []);

// //   if (loading) return <p>Loading orders...</p>;

// //   return (
// //     <div className="p-8">
// //       <h1 className="text-3xl font-bold mb-6">Order Management</h1>

// //       <div className="space-y-6">
// //         {orders.map((order) => (
// //           <div
// //             key={order.id}
// //             className="border rounded-xl p-6 bg-white shadow"
// //           >
// //             <div className="flex justify-between mb-3">
// //               <p className="font-semibold">{order.customer_email}</p>
// //               <p className="text-sm text-gray-500">
// //                 {new Date(order.created_at).toLocaleString()}
// //               </p>
// //             </div>

// //             <p>Status: <b>{order.payment_status}</b></p>
// //             <p>
// //               Total: <b>${order.total_amount}</b> {order.currency}
// //             </p>

// //             <div className="mt-4">
// //               <h3 className="font-semibold mb-2">Items</h3>
// //               <ul className="list-disc pl-5">
// //                 {order.order_items.map((item: any) => (
// //                   <li key={item.id}>
// //                     {item.product_name} × {item.quantity} — $
// //                     {item.unit_price}
// //                   </li>
// //                 ))}
// //               </ul>
// //             </div>
// //           </div>
// //         ))}
// //       </div>
// //     </div>
// //   );
// // };

// // export default AdminOrders;
