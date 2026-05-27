import { useEffect, useState } from "react";
import {
  fetchProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  toggleProductActive,
  fetchAdminProducts,
} from "@/api/products";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Loader2, Trash2, Pencil, PlusCircle, CheckCircle2, XCircle, Eye, EyeOff } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

import AdminNavbar from "@/components/admin/AdminNavbar";
import { useLanguage } from "@/contexts/LanguageContext";

export default function AdminProducts() {
  const { t } = useLanguage();
  const [products, setProducts] = useState<any[]>([]); // eslint-disable-line @typescript-eslint/no-explicit-any
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [activeTab, setActiveTab] = useState("active");

  const [form, setForm] = useState<{
    name: string;
    description: string;
    price: string;
    currency: string;
    image: string | File;
    stock: string;
  }>({
    name: "",
    description: "",
    price: "",
    currency: "inr",
    image: "",
    stock: "",
  });

  const [selectedId, setSelectedId] = useState("");

  const loadProducts = () => {
    setLoading(true);
    fetchAdminProducts()
      .then((data) => setProducts(data))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const openCreate = () => {
    setEditMode(false);
    setSelectedId("");
    setForm({
      name: "",
      description: "",
      price: "",
      currency: "inr",
      image: "",
      stock: "",
    });
    setOpen(true);
  };

  const openEdit = (p: any) => { // eslint-disable-line @typescript-eslint/no-explicit-any
    setEditMode(true);
    setSelectedId(p._id);
    setForm({
      name: p.name,
      description: p.description,
      price: p.price,
      currency: p.currency || "inr",
      image: p.image,
      stock: p.stock,
    });
    setOpen(true);
  };

  const handleSubmit = async () => {
    const formData = new FormData();
    formData.append('name', form.name);
    formData.append('description', form.description);
    formData.append('price', form.price);
    formData.append('stock', form.stock);
    formData.append('currency', form.currency);

    // Check if image is a File object (new upload)
    if (form.image instanceof File) {
      formData.append('image', form.image);
    } else if (typeof form.image === 'string' && form.image) {
      // If it's a string, we might want to send it too if backend supports URL updates
      // formData.append('image', form.image);
    }

    if (editMode) {
      await updateProduct(selectedId, formData);
    } else {
      await createProduct(formData);
    }

    setOpen(false);
    loadProducts();
  };

  const handleDelete = async (id: string) => {
    if (confirm(t('admin.products.deleteConfirm'))) {
      await deleteProduct(id);
      loadProducts();
    }
  };

  const handleToggleActive = async (id: string) => {
    await toggleProductActive(id);
    loadProducts();
  };

  const filteredProducts = products.filter(p =>
    activeTab === "all" ? true :
      activeTab === "active" ? p.isActive : !p.isActive
  );

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8 bg-gradient-to-br from-pink-50 via-white to-purple-50">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <h1 className="text-2xl md:text-4xl font-extrabold text-gray-800">{t('admin.products.title')}</h1>

        <Button onClick={openCreate} className="gap-2 bg-pink-600">
          <PlusCircle />
          {t('admin.products.addProduct')}
        </Button>
      </div>

      <AdminNavbar />

      <div className="mt-8 mb-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3 max-w-md bg-purple-100">
            <TabsTrigger value="active" className="data-[state=active]:bg-white data-[state=active]:text-purple-600">
              {t('admin.products.active')} ({products.filter(p => p.isActive).length})
            </TabsTrigger>
            <TabsTrigger value="inactive" className="data-[state=active]:bg-white data-[state=active]:text-purple-600">
              {t('admin.products.inactive')} ({products.filter(p => !p.isActive).length})
            </TabsTrigger>
            <TabsTrigger value="all" className="data-[state=active]:bg-white data-[state=active]:text-purple-600">
              {t('admin.products.all')} ({products.length})
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {loading ? (
        <div className="h-[50vh] flex items-center justify-center text-pink-600 gap-2">
          <Loader2 className="animate-spin" />
          {t('admin.products.loading')}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {products.map((p) => (
            <Card
              key={p._id}
              className={`rounded-3xl border-2 shadow-xl bg-white p-4 transition-all hover:scale-[1.02] ${!p.isActive ? 'border-gray-200 opacity-80' : 'border-purple-100'}`}
            >
              <div className="relative">
                <img
                  src={p.image}
                  alt={p.name}
                  className="w-full h-40 object-cover rounded-2xl mb-4"
                />
                <div className={`absolute top-2 right-2 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 shadow-md ${p.isActive ? 'bg-green-500 text-white' : 'bg-gray-500 text-white'}`}>
                  {p.isActive ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
                  {p.isActive ? t('admin.products.statusActive') : t('admin.products.statusInactive')}
                </div>
              </div>

              <h2 className="font-bold text-lg text-gray-800">{p.name}</h2>
              <p className="text-sm text-gray-500">{p.description}</p>

              <p className="mt-2 font-semibold text-pink-600">
                ₹{p.price} — {t('admin.products.stock')}: {p.stock}
              </p>

              <div className="grid grid-cols-2 gap-2 mt-4">
                <Button
                  variant="outline"
                  onClick={() => openEdit(p)}
                  className="gap-2 border-purple-200 hover:bg-purple-50"
                  size="sm"
                >
                  <Pencil size={14} />
                  {t('admin.products.edit')}
                </Button>

                <Button
                  variant={p.isActive ? "secondary" : "default"}
                  onClick={() => handleToggleActive(p._id)}
                  className={`gap-2 ${!p.isActive ? 'bg-green-600 hover:bg-green-700' : ''}`}
                  size="sm"
                >
                  {p.isActive ? <EyeOff size={14} /> : <Eye size={14} />}
                  {p.isActive ? t('admin.products.disable') : t('admin.products.enable')}
                </Button>

                <Button
                  variant="destructive"
                  onClick={() => handleDelete(p._id)}
                  className="gap-2 col-span-2"
                  size="sm"
                >
                  <Trash2 size={14} />
                  {t('admin.products.delete')}
                </Button>
              </div>
            </Card>
          ))}
          {filteredProducts.length === 0 && (
            <div className="col-span-full py-20 text-center bg-white rounded-3xl border-2 border-dashed border-gray-200">
              <p className="text-gray-500">{t('admin.products.noProducts')}</p>
            </div>
          )}
        </div>
      )}

      {/* CREATE/EDIT DIALOG */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="rounded-3xl">
          <DialogHeader>
            <DialogTitle>
              {editMode ? t('admin.products.editProduct') : t('admin.products.addProduct')}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {["name", "description"].map((field) => (
              <div key={field}>
                <Label className="capitalize">{field}</Label>
                <Input
                  value={form[field as keyof typeof form] as string}
                  onChange={(e) =>
                    setForm({ ...form, [field]: e.target.value })
                  }
                />
              </div>
            ))}

            <div>
              <Label>{t('admin.products.image')}</Label>
              <div className="flex flex-col gap-2">
                {/* Preview existing image or selected file */}
                {typeof form.image === 'string' && form.image && (
                  <img
                    src={form.image}
                    alt="Product Preview"
                    className="w-full h-32 object-contain bg-gray-50 rounded-lg border"
                  />
                )}

                <Input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setForm({ ...form, image: file });
                    }
                  }}
                  className="cursor-pointer"
                />
                {form.image instanceof File && (
                  <p className="text-xs text-gray-500">
                    Selected: {form.image.name}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>{t('admin.products.price')}</Label>
                <Input
                  type="number"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                />
              </div>

              <div>
                <Label>{t('admin.products.stock')}</Label>
                <Input
                  type="number"
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button onClick={handleSubmit} className="bg-pink-600">
              {editMode ? t('admin.products.update') : t('admin.products.create')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
