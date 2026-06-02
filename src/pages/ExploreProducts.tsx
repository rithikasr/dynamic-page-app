import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Header from '@/components/Layout/Header';
import Footer from '@/components/Layout/Footer';
import { useLanguage } from '@/contexts/LanguageContext';
import { useCurrency } from '@/contexts/CurrencyContext';
import { useState, useEffect } from 'react';
import { API_ENDPOINTS } from '@/constants/apiConstants';
import { Loader2 } from 'lucide-react';

interface Product {
  id: string;
  name: string;
  price: number;
  image?: string;
  stock: number;
  description?: string;
}

const ExploreProducts = () => {
  const { t } = useLanguage();
  const { formatPrice } = useCurrency();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const res = await fetch(API_ENDPOINTS.PRODUCTS.BASE);
        const data = await res.json();

        if (data.success && data.products) {
          const mapped = data.products.map((p: any) => ({ // eslint-disable-line @typescript-eslint/no-explicit-any
            id: p._id,
            name: p.name,
            price: p.price,
            image: p.image,
            stock: p.stock,
            description: p.description || 'Customizable high-quality product.'
          }));
          setProducts(mapped);
        }
      } catch (err) {
        console.error("Error fetching products", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-white to-pink-50">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
            {t('explore.title')}
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            {t('explore.subtitle')}
          </p>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="w-12 h-12 text-primary animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {products.map((product) => (
              <Card key={product.id} className="group hover:shadow-xl transition-all duration-300 border-0 bg-white/80 backdrop-blur-sm overflow-hidden flex flex-col">
                <CardContent className="p-0 flex-grow">
                  {/* Product Image */}
                  <div className="aspect-square relative overflow-hidden bg-gray-100">
                    <img
                      src={product.image || "/placeholder.png"}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    {product.stock <= 0 && (
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                        <span className="bg-red-600 text-white px-3 py-1 rounded-full text-sm font-bold">
                          {t('explore.outOfStock')}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Product Info */}
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-2">{product.name}</h3>
                    <p className="text-gray-600 text-sm mb-4 line-clamp-2 leading-relaxed h-10">
                      {product.description}
                    </p>

                    <div className="flex flex-col space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-lg font-bold text-primary">
                          From {formatPrice(product.price)}
                        </span>
                        <span className={`text-xs font-medium ${product.stock > 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {product.stock > 0 ? `${product.stock} ${t('explore.inStock')}` : t('home.outOfStock')}
                        </span>
                      </div>

                      <Button
                        asChild
                        className="w-full"
                        disabled={product.stock <= 0}
                      >
                        <Link
                          to={
                            product.name.toLowerCase().includes('phone case')
                              ? `/customize-phone-case/${product.id}`
                              : (product.name.toLowerCase().includes('t-shirt') || product.name.toLowerCase().includes('tshirt')
                                ? `/customize-t-shirt/${product.id}`
                                : (product.name.toLowerCase().includes('bottle')
                                  ? `/customize-water-bottle/${product.id}`
                                  : `/product/${product.id}`))
                          }
                          state={{ product }}
                        >
                          {product.stock > 0 ? t('common.startDesigning') : t('explore.unavailable')}
                        </Link>
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Gift Ideas Section */}
        <div className="mt-20 text-center bg-gradient-to-r from-primary/10 to-primary-glow/10 rounded-3xl p-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
            {t('explore.giftTitle')}
          </h2>
          <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
            {t('explore.giftDesc')}
          </p>
          <Button size="lg" asChild>
            <Link to="/customize-phone-case">
              {t('common.beginDesigning')}
            </Link>
          </Button>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ExploreProducts;