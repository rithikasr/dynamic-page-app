import { useState, useRef, useEffect } from 'react';
import html2canvas from 'html2canvas';
import { useLocation, useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogTitle } from '@mui/material';
import {
    Upload,
    Type,
    Eye,
    Download,
    Trash2,
    ShoppingCart,
    Search,
    AlertCircle,
    Plus,
    Check,
    Loader2,
    ArrowLeft
} from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { ToastAction } from '@/components/ui/toast';
import { useLanguage } from '@/contexts/LanguageContext';
import { useCurrency } from '@/contexts/CurrencyContext';
import Moveable from 'react-moveable';
import { fetchProducts } from '@/api/products';
import { API_ENDPOINTS, getAuthHeaders, STORAGE_KEYS } from '@/constants/apiConstants';
import { STICKER_CATEGORIES } from '@/data/stickers';
import { FONT_CATEGORIES, ALL_FONTS, loadGoogleFont, loadCustomFontFile } from '@/data/fonts';
import { SHAPE_OPTIONS, getShapeStyles, getShapeDimensions, ShapeId } from '@/data/shapes';
import Header from '@/components/Layout/Header';
import Footer from '@/components/Layout/Footer';

interface AnimeCharacter {
    id: string | number;
    name: string;
    image: string;
}

// Bottle types
const BOTTLE_TYPES = [
    { id: 'sport-750', name: 'Standard Sport Bottle (750ml)', price: 499 },
    { id: 'thermos-500', name: 'Thermos Flask (500ml)', price: 699 },
    { id: 'steel-1000', name: 'Stainless Steel Bottle (1000ml)', price: 599 },
    { id: 'glass-600', name: 'Glass Bottle with Sleeve (600ml)', price: 399 },
];

// Bottle colors
const BOTTLE_COLORS = [
    { name: 'Silver', value: '#e5e7eb', border: '#cbd5e1' },
    { name: 'Black', value: '#1a1a1a', border: '#1a1a1a' },
    { name: 'White', value: '#ffffff', border: '#cbd5e1' },
    { name: 'Navy', value: '#1e3a8a', border: '#1e3a8a' },
    { name: 'Copper/Rose Gold', value: '#b45309', border: '#b45309' },
    { name: 'Forest Green', value: '#064e3b', border: '#064e3b' },
];

interface DesignElement {
    id: string;
    type: 'image' | 'text' | 'sticker';
    content: string;
    x: number;
    y: number;
    width: number;
    height: number;
    rotation: number;
    scale: number;
    fontSize?: number;
    fontFamily?: string;
    color?: string;
    clipShape?: string;
}

export default function WaterBottleCustomizer() {
    const { t } = useLanguage();
    const navigate = useNavigate();
    const location = useLocation();
    const { currency, formatPrice } = useCurrency();
    const { toast } = useToast();

    // Customizer state
    const [bottleType, setBottleType] = useState<string>('sport-750');
    const [color, setColor] = useState('#e5e7eb');
    const [designElements, setDesignElements] = useState<DesignElement[]>([]);
    const [selectedElement, setSelectedElement] = useState<string | null>(null);
    const [moveableTarget, setMoveableTarget] = useState<HTMLElement | null>(null);
    const [showPreview, setShowPreview] = useState(false);

    // Shape picker state
    const [pendingImage, setPendingImage] = useState<string | null>(null);
    const [showShapePicker, setShowShapePicker] = useState(false);
    const [targetProduct, setTargetProduct] = useState<any>(null); // eslint-disable-line @typescript-eslint/no-explicit-any

    // Anime search state
    const [animeSearchQuery, setAnimeSearchQuery] = useState('');
    const [animeResults, setAnimeResults] = useState<AnimeCharacter[]>([]);
    const [animeLoading, setAnimeLoading] = useState(false);

    // Dynamic pricing state (fetched from backend, fallback to BOTTLE_TYPES defaults)
    const [bottlePricing, setBottlePricing] = useState<Record<string, number>>({
        'sport-750': 499,
        'thermos-500': 699,
        'steel-1000': 599,
        'glass-600': 399
    });

    // Text editor state
    const [textInput, setTextInput] = useState('');
    const [textColor, setTextColor] = useState('#000000');
    const [fontSize, setFontSize] = useState(28);
    const [fontFamily, setFontFamily] = useState('Arial');

    // Sticker and font state
    const [stickerCategory, setStickerCategory] = useState(STICKER_CATEGORIES[0].name);
    const [fontCategory, setFontCategory] = useState(FONT_CATEGORIES[0].name);
    const [customFontName, setCustomFontName] = useState('');
    const [customFontFile, setCustomFontFile] = useState<File | null>(null);
    const [customFonts, setCustomFonts] = useState<string[]>([]);
    const [fontLoading, setFontLoading] = useState(false);

    const canvasRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const elementRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});

    // Checkout/Cart loading state
    const [cartLoading, setCartLoading] = useState(false);
    const [checkoutLoading, setCheckoutLoading] = useState(false);

    const BOTTLE_WIDTH = 500;
    const BOTTLE_HEIGHT = 600;

    // SVG paths based on type
    const getBottlePath = (type: string) => {
        switch (type) {
            case 'thermos-500':
                // Straight thermos cylinder
                return "M220,100 L280,100 L280,120 C280,120 290,130 300,140 C330,170 340,200 340,240 L340,550 C340,565 328,570 310,570 L190,570 C172,570 160,565 160,550 L160,240 C160,200 170,170 200,140 C210,130 220,120 220,120 Z";
            case 'steel-1000':
                // Large steel flask
                return "M230,100 L270,100 L270,150 C270,150 280,160 295,175 C320,200 350,220 350,260 L350,560 C350,570 340,575 320,575 L180,575 C160,575 150,570 150,560 L150,260 C150,220 180,200 205,175 C220,160 230,150 230,150 Z";
            case 'glass-600':
                // Glass bottle silhouette
                return "M220,100 L280,100 L280,150 C280,150 300,160 310,185 L310,560 C310,570 300,575 285,575 L215,575 C200,575 190,570 190,560 L190,185 C200,160 220,150 220,150 Z";
            case 'sport-750':
            default:
                // Standard sport flask with grip ridge
                return "M210,100 L290,100 L290,140 C290,140 310,160 320,180 L320,300 C310,310 310,320 320,330 L320,550 C320,565 305,570 290,570 L210,570 C195,570 180,565 180,550 L180,330 C190,320 190,310 180,300 L180,180 C190,160 210,140 210,140 Z";
        }
    };

    // Render Lid / Cap graphic
    const renderLid = () => {
        if (bottleType === 'thermos-500') {
            return (
                <g className="pointer-events-none">
                    <rect x="215" y="40" width="70" height="60" rx="5" fill="#9ca3af" stroke="#4b5563" strokeWidth="1" />
                    <rect x="220" y="45" width="60" height="10" rx="2" fill="#4b5563" />
                </g>
            );
        }
        if (bottleType === 'steel-1000') {
            return (
                <g className="pointer-events-none">
                    <path d="M225,50 L275,50 C280,50 285,55 285,60 L275,100 L225,100 L215,60 C215,55 220,50 225,50 Z" fill="#4b5563" />
                    <path d="M240,50 C240,30 260,30 260,50" stroke="#9ca3af" strokeWidth="6" fill="none" strokeLinecap="round" />
                </g>
            );
        }
        if (bottleType === 'glass-600') {
            return (
                <g className="pointer-events-none">
                    <path d="M225,60 L275,60 L270,100 L230,100 Z" fill="#d97706" />
                    <path d="M240,60 L240,35 C240,30 260,30 260,35 L260,60" stroke="#b45309" strokeWidth="3" fill="none" />
                </g>
            );
        }
        // sport-750 default
        return (
            <g className="pointer-events-none">
                <path d="M210,50 L290,50 C295,50 300,55 300,60 L290,100 L210,100 L200,60 C200,55 205,50 210,50 Z" fill="#374151" />
                <path d="M240,50 L240,30 C240,25 245,20 250,20 C255,20 260,25 260,30 L260,50 Z" fill="#1f2937" />
                <circle cx="250" cy="30" r="5" fill="#4b5563" />
            </g>
        );
    };

    // Calculate current item price
    const getPrice = () => {
        return bottlePricing[bottleType] || 499;
    };

    // Handle image upload from filesystem
    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            const dataUrl = event.target?.result as string;
            setPendingImage(dataUrl);
            setShowShapePicker(true);
        };
        reader.readAsDataURL(file);
    };

    const handleApplyShape = (shapeId: ShapeId) => {
        if (!pendingImage) return;

        const newElement: DesignElement = {
            id: `image-${Date.now()}`,
            type: 'image',
            content: pendingImage,
            x: 180,
            y: 220,
            width: 140,
            height: 140,
            rotation: 0,
            scale: 1,
            clipShape: shapeId
        };

        setDesignElements([...designElements, newElement]);
        setSelectedElement(newElement.id);
        setShowShapePicker(false);
        setPendingImage(null);
    };

    // Anime DB search
    const handleAnimeSearch = async () => {
        if (!animeSearchQuery.trim()) return;

        setAnimeLoading(true);
        try {
            const res = await fetch(API_ENDPOINTS.ANIME.SEARCH(encodeURIComponent(animeSearchQuery)));
            const data = await res.json();
            setAnimeResults(data.characters || []);
            if (data.characters?.length === 0) {
                toast({
                    title: "No characters found",
                    description: "Try a different name.",
                });
            }
        } catch (error) {
            console.error("Anime search failed", error);
            toast({
                title: "Search Error",
                description: "Failed to connect to the anime database.",
                variant: "destructive"
            });
        } finally {
            setAnimeLoading(false);
        }
    };

    const handleAddAnimeCharacter = (imageUrl: string) => {
        setPendingImage(imageUrl);
        setShowShapePicker(true);
    };

    // Add text element
    const handleAddText = () => {
        if (!textInput.trim()) return;

        const newElement: DesignElement = {
            id: `text-${Date.now()}`,
            type: 'text',
            content: textInput,
            x: 180,
            y: 250,
            width: 140,
            height: 40,
            rotation: 0,
            scale: 1,
            fontSize,
            fontFamily,
            color: textColor
        };
        setDesignElements([...designElements, newElement]);
        setSelectedElement(newElement.id);
        setTextInput('');
    };

    // Add sticker element
    const handleAddSticker = (sticker: string) => {
        const newElement: DesignElement = {
            id: `sticker-${Date.now()}`,
            type: 'sticker',
            content: sticker,
            x: 210,
            y: 260,
            width: 80,
            height: 80,
            rotation: 0,
            scale: 1
        };
        setDesignElements([...designElements, newElement]);
        setSelectedElement(newElement.id);
    };

    // Delete selected design element
    const handleDeleteElement = () => {
        if (!selectedElement) return;
        setDesignElements(designElements.filter(el => el.id !== selectedElement));
        setSelectedElement(null);
    };

    const updateElement = (id: string, updates: Partial<DesignElement>) => {
        setDesignElements(designElements.map(el =>
            el.id === id ? { ...el, ...updates } : el
        ));
    };

    // Custom Font Upload
    const handleCustomFontUpload = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!customFontFile || !customFontName.trim()) return;

        setFontLoading(true);
        try {
            const ok = await loadCustomFontFile(customFontName, customFontFile);
            if (ok) {
                setCustomFonts([...customFonts, customFontName]);
                setFontFamily(customFontName);
                toast({ title: 'Font Loaded', description: `Loaded custom font: ${customFontName}` });
                setCustomFontFile(null);
                setCustomFontName('');
            } else {
                toast({ title: 'Font Load Failed', description: 'Failed to load custom font.', variant: 'destructive' });
            }
        } catch (error) {
            console.error('Custom font upload failed:', error);
            toast({ title: 'Font Load Failed', description: 'Make sure it is a valid TTF/OTF/WOFF/WOFF2 file.', variant: 'destructive' });
        } finally {
            setFontLoading(false);
        }
    };

    // Update Moveable selection target
    useEffect(() => {
        if (selectedElement && elementRefs.current[selectedElement]) {
            setMoveableTarget(elementRefs.current[selectedElement]);
        } else {
            setMoveableTarget(null);
        }
    }, [selectedElement, designElements]);

    const { productId } = useParams();

    // Fetch dynamic pricing
    useEffect(() => {
        const fetchPricing = async () => {
            try {
                const res = await fetch(API_ENDPOINTS.PRICING.WATER_BOTTLE);
                const data = await res.json();
                if (data.success && data.pricing && data.pricing.bottleTypes) {
                    const priceMap: Record<string, number> = data.pricing.bottleTypes.reduce((acc: Record<string, number>, t: any) => {
                        acc[t.id] = t.price;
                        return acc;
                    }, {});
                    setBottlePricing(priceMap);
                }
            } catch (err) {
                console.error('Failed to fetch bottle pricing:', err);
            }
        };
        fetchPricing();
    }, []);

    // Load product for checkout or restore design
    useEffect(() => {
        const loadProduct = async () => {
            // Restore Strategy
            const savedDesignJSON = localStorage.getItem('TEMP_BOTTLE_DESIGN');
            if (savedDesignJSON) {
                try {
                    const parsed = JSON.parse(savedDesignJSON);
                    if (parsed.bottleType) setBottleType(parsed.bottleType);
                    if (parsed.color) setColor(parsed.color);
                    if (parsed.designElements) setDesignElements(parsed.designElements);
                    if (parsed.targetProduct) setTargetProduct(parsed.targetProduct);

                    localStorage.removeItem('TEMP_BOTTLE_DESIGN');
                    return;
                } catch (e) {
                    console.error("Error parsing saved design", e);
                }
            }

            if (location.state?.product) {
                setTargetProduct(location.state.product);
                return;
            }

            if (productId) {
                try {
                    const res = await fetch(API_ENDPOINTS.PRODUCTS.BY_ID(productId), {
                        headers: getAuthHeaders(),
                    });
                    const data = await res.json();
                    if (data.product) {
                        setTargetProduct(data.product);
                        return;
                    }
                } catch (err) {
                    console.error("Failed to load product by ID", err);
                }
            }

            try {
                const products = await fetchProducts();
                const found = products.find((p: any) =>
                    p.name.toLowerCase().includes('bottle') ||
                    p.category === 'water-bottle'
                );

                if (found) {
                    setTargetProduct(found);
                } else {
                    // Fallback mock product
                    setTargetProduct({
                        id: 'water-bottle',
                        name: 'Custom Water Bottle',
                        price: 499,
                        _id: '698b2d200fa312ca8cc75eb99'
                    });
                }
            } catch (err) {
                console.error("Error loading products", err);
            }
        };

        loadProduct();
    }, [productId, location.state]);

    // Handle design canvas capturing & uploading
    const captureAndUploadDesign = async () => {
        if (!canvasRef.current) return '';

        try {
            const savedScrollX = window.scrollX;
            const savedScrollY = window.scrollY;

            setSelectedElement(null);
            setMoveableTarget(null);

            const savedStyles: { el: HTMLElement, css: string }[] = [];
            const moveableBoxes = canvasRef.current.querySelectorAll('.moveable-control-box');
            moveableBoxes.forEach(m => {
                const mEl = m as HTMLElement;
                savedStyles.push({ el: mEl, css: mEl.style.cssText });
                mEl.style.display = 'none';
            });

            void canvasRef.current.offsetHeight;

            const canvas = await html2canvas(canvasRef.current, {
                useCORS: true,
                scale: 2,
                backgroundColor: null,
            });

            savedStyles.forEach(({ el, css }) => {
                el.style.cssText = css;
            });
            window.scrollTo(savedScrollX, savedScrollY);

            const blob = await new Promise<Blob | null>(r => canvas.toBlob(r, 'image/png'));
            if (!blob) return '';

            const formData = new FormData();
            formData.append('image', blob, 'design.png');
            const uploadUrl = `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000'}/api/upload/design`;
            const uploadRes = await fetch(uploadUrl, { method: 'POST', body: formData });
            if (!uploadRes.ok) return '';
            const uploadData = await uploadRes.json();
            return uploadData.url || '';
        } catch (err) {
            console.error('Design capture/upload failed:', err);
            return '';
        }
    };

    const handleAddToCart = async () => {
        const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
        if (!token) {
            const designState = { bottleType, color, designElements, targetProduct };
            localStorage.setItem('TEMP_BOTTLE_DESIGN', JSON.stringify(designState));
            navigate('/login', { state: { from: location } });
            return;
        }
        if (!targetProduct) return;

        setCartLoading(true);
        try {
            const designImageUrl = await captureAndUploadDesign();
            const res = await fetch(API_ENDPOINTS.CART.ADD, {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify({
                    productId: targetProduct._id || targetProduct.id,
                    quantity: 1,
                    customization: {
                        designImageUrl: designImageUrl || null,
                        designElements: designElements,
                        productType: 'water-bottle',
                        bottleType: BOTTLE_TYPES.find(t => t.id === bottleType)?.name || bottleType,
                        bottleSize: bottleType === 'sport-750' ? '750ml' : (bottleType === 'thermos-500' ? '500ml' : (bottleType === 'steel-1000' ? '1000ml' : '600ml')),
                        bottleColor: color,
                        hasCustomDesign: true,
                        price: getPrice()
                    }
                })
            });

            if (!res.ok) throw new Error("Add to cart failed");

            toast({
                title: "🛒 Added to Cart!",
                description: "Your customized bottle has been added to your shopping bag.",
                action: <ToastAction altText="Go to Cart" onClick={() => navigate('/cart')}>View Cart</ToastAction>
            });
        } catch (err) {
            console.error(err);
            toast({
                title: "Error",
                description: "Failed to add design to cart. Please try again.",
                variant: "destructive"
            });
        } finally {
            setCartLoading(false);
        }
    };

    const handleBuyNow = async () => {
        if (!targetProduct) return;
        setCheckoutLoading(true);

        try {
            const designImageUrl = await captureAndUploadDesign();

            // Create temporary pending design elements
            let designSessionId = null;
            if (designElements.length > 0) {
                const pendingRes = await fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000'}/api/payment/pending-design`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ design_elements: designElements })
                });
                if (pendingRes.ok) {
                    const pendingData = await pendingRes.json();
                    designSessionId = pendingData.designSessionId;
                }
            }

            const checkoutBody = {
                productId: targetProduct._id || targetProduct.id,
                currency: currency,
                designImage: designImageUrl || null,
                bottleType: BOTTLE_TYPES.find(t => t.id === bottleType)?.name || bottleType,
                bottleSize: bottleType === 'sport-750' ? '750ml' : (bottleType === 'thermos-500' ? '500ml' : (bottleType === 'steel-1000' ? '1000ml' : '600ml')),
                bottleColor: color,
                customDesign: designElements.length > 0,
                price: getPrice(),
                designSessionId
            };

            const res = await fetch(API_ENDPOINTS.PAYMENT.CREATE_CHECKOUT_SESSION, {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify(checkoutBody)
            });

            const data = await res.json();
            if (data.url) {
                window.location.href = data.url;
            } else {
                throw new Error("Checkout URL not returned");
            }
        } catch (err) {
            console.error("Checkout failed:", err);
            toast({
                title: "Checkout Error",
                description: "Failed to redirect to checkout. Please try again.",
                variant: "destructive"
            });
        } finally {
            setCheckoutLoading(false);
        }
    };

    const handleDownload = async () => {
        if (!canvasRef.current) return;
        try {
            setSelectedElement(null);
            setMoveableTarget(null);

            const savedStyles: { el: HTMLElement, css: string }[] = [];
            const moveableBoxes = canvasRef.current.querySelectorAll('.moveable-control-box');
            moveableBoxes.forEach(m => {
                const mEl = m as HTMLElement;
                savedStyles.push({ el: mEl, css: mEl.style.cssText });
                mEl.style.display = 'none';
            });

            void canvasRef.current.offsetHeight;

            const canvas = await html2canvas(canvasRef.current, {
                useCORS: true,
                scale: 2,
                backgroundColor: null,
            });

            savedStyles.forEach(({ el, css }) => {
                el.style.cssText = css;
            });

            const link = document.createElement('a');
            link.download = `water-bottle-custom-${bottleType}.png`;
            link.href = canvas.toDataURL('image/png');
            link.click();
        } catch (err) {
            console.error('Failed to download design:', err);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
            <Header />

            <div className="flex-1 max-w-7xl w-full mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-4 gap-8">
                {/* Left Panel: Options */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="flex items-center gap-3">
                        <Button variant="ghost" onClick={() => navigate(-1)} className="hover:bg-slate-100">
                            <ArrowLeft className="h-4 w-4 mr-1" /> Back
                        </Button>
                        <h2 className="text-xl font-bold tracking-tight text-slate-800">Customize Bottle</h2>
                    </div>

                    <Card className="p-5 shadow-md border border-slate-100 bg-white">
                        <Tabs defaultValue="style" className="w-full">
                            <TabsList className="grid grid-cols-2 bg-slate-100 p-1 rounded-lg">
                                <TabsTrigger value="style" className="rounded-md">Style & Color</TabsTrigger>
                                <TabsTrigger value="design" className="rounded-md">Add Design</TabsTrigger>
                            </TabsList>

                            {/* Style Content */}
                            <TabsContent value="style" className="space-y-5 mt-4">
                                <div>
                                    <Label className="text-sm font-semibold mb-2 block text-slate-700">🍾 Choose Style</Label>
                                    <div className="grid grid-cols-1 gap-2 max-h-56 overflow-y-auto">
                                        {BOTTLE_TYPES.map((type) => (
                                            <div
                                                key={type.id}
                                                onClick={() => setBottleType(type.id)}
                                                className={`cursor-pointer border-2 rounded-xl p-3 text-sm transition-all flex flex-col justify-between ${
                                                    bottleType === type.id
                                                        ? 'border-indigo-600 bg-indigo-50/50 text-indigo-800'
                                                        : 'border-slate-100 hover:border-slate-300'
                                                }`}
                                            >
                                                <span className="font-semibold">{type.name}</span>
                                                <span className="text-xs text-indigo-600 mt-1 font-bold">
                                                    {formatPrice(bottlePricing[type.id] || type.price)}
                                                </span>
                                                {bottleType === type.id && <Check className="h-4 w-4 text-indigo-600 self-end mt-1" />}
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <Label className="text-sm font-semibold mb-2 block text-slate-700">🎨 Choose Color</Label>
                                    <div className="grid grid-cols-6 gap-2">
                                        {BOTTLE_COLORS.map((c) => (
                                            <button
                                                key={c.value}
                                                onClick={() => setColor(c.value)}
                                                className={`h-9 w-9 rounded-full border-2 transition-all hover:scale-110 shadow-sm ${
                                                    color === c.value
                                                        ? 'ring-2 ring-indigo-500 ring-offset-2 scale-105'
                                                        : 'hover:border-slate-400'
                                                }`}
                                                style={{
                                                    backgroundColor: c.value,
                                                    borderColor: c.border
                                                }}
                                                title={c.name}
                                            />
                                        ))}
                                    </div>
                                </div>
                            </TabsContent>

                            {/* Design Content */}
                            <TabsContent value="design" className="space-y-5 mt-4">
                                <div className="space-y-2">
                                    <Label className="text-sm font-semibold text-slate-700">Upload Image</Label>
                                    <input
                                        type="file"
                                        ref={fileInputRef}
                                        onChange={handleFileUpload}
                                        accept="image/*"
                                        className="hidden"
                                    />
                                    <Button
                                        onClick={() => fileInputRef.current?.click()}
                                        variant="outline"
                                        className="w-full border-2 border-dashed border-indigo-200 hover:border-indigo-400 bg-indigo-50/20"
                                    >
                                        <Upload className="h-4 w-4 mr-2 text-indigo-600" /> Upload Image File
                                    </Button>
                                </div>

                                {/* Text Addition */}
                                <div className="space-y-2">
                                    <Label className="text-sm font-semibold text-slate-700">Add Text</Label>
                                    <div className="flex gap-2">
                                        <Input
                                            type="text"
                                            placeholder="Type message..."
                                            value={textInput}
                                            onChange={(e) => setTextInput(e.target.value)}
                                            onKeyDown={(e) => e.key === 'Enter' && handleAddText()}
                                            className="border-slate-200"
                                        />
                                        <Button onClick={handleAddText} className="bg-indigo-600 hover:bg-indigo-700 text-white">Add</Button>
                                    </div>
                                </div>

                                {/* Sticker categories */}
                                <div>
                                    <Label className="text-sm font-semibold mb-2 block text-slate-700">Add Stickers</Label>
                                    <div className="flex gap-1 overflow-x-auto pb-2 scrollbar-thin">
                                        {STICKER_CATEGORIES.map((cat) => (
                                            <button
                                                key={cat.name}
                                                onClick={() => setStickerCategory(cat.name)}
                                                className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                                                    stickerCategory === cat.name
                                                        ? 'bg-indigo-600 text-white'
                                                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                                }`}
                                            >
                                                {cat.icon} {cat.name}
                                            </button>
                                        ))}
                                    </div>

                                    <div className="grid grid-cols-4 gap-2 max-h-40 overflow-y-auto mt-2 p-1 bg-slate-50 rounded-lg">
                                        {STICKER_CATEGORIES.find(c => c.name === stickerCategory)?.stickers.map((sticker, idx) => (
                                            <button
                                                key={idx}
                                                onClick={() => handleAddSticker(sticker)}
                                                className="text-3xl p-2 hover:bg-white hover:shadow-sm rounded-lg transition-all"
                                            >
                                                {sticker}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Anime DB Character Search */}
                                <div className="space-y-2">
                                    <Label className="text-sm font-semibold text-slate-700">Search Anime Databases</Label>
                                    <div className="flex gap-2">
                                        <Input
                                            type="text"
                                            placeholder="Naruto, Luffy..."
                                            value={animeSearchQuery}
                                            onChange={(e) => setAnimeSearchQuery(e.target.value)}
                                            onKeyDown={(e) => e.key === 'Enter' && handleAnimeSearch()}
                                        />
                                        <Button onClick={handleAnimeSearch} className="bg-indigo-600 hover:bg-indigo-700 text-white">
                                            {animeLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                                        </Button>
                                    </div>

                                    {animeResults.length > 0 && (
                                        <div className="grid grid-cols-3 gap-2 max-h-36 overflow-y-auto mt-2 bg-slate-50 p-2 rounded-lg">
                                            {animeResults.map((char) => (
                                                <div
                                                    key={char.id}
                                                    onClick={() => handleAddAnimeCharacter(char.image)}
                                                    className="cursor-pointer border border-slate-200 bg-white p-1 rounded-lg hover:border-indigo-400 group relative transition-all"
                                                >
                                                    <img
                                                        src={char.image}
                                                        alt={char.name}
                                                        className="w-full h-16 object-cover rounded"
                                                        crossOrigin="anonymous"
                                                    />
                                                    <div className="text-[9px] text-center mt-1 truncate group-hover:text-indigo-600">{char.name}</div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </TabsContent>
                        </Tabs>
                    </Card>
                </div>

                {/* Center Canvas */}
                <div className="lg:col-span-2 flex items-center justify-center">
                    <Card className="p-8 w-full bg-white shadow-lg border border-slate-100 min-h-[640px] flex items-center justify-center relative overflow-hidden">
                        <div ref={canvasRef} data-capture-root className="relative" style={{ width: BOTTLE_WIDTH, height: BOTTLE_HEIGHT }}>
                            {/* Bottle Outline */}
                            <svg
                                viewBox="0 0 500 600"
                                className="absolute inset-0 w-full h-full drop-shadow-xl transition-all duration-500 ease-in-out"
                            >
                                <path
                                    d={getBottlePath(bottleType)}
                                    fill={color}
                                    stroke={color === '#ffffff' ? '#cbd5e1' : 'none'}
                                    strokeWidth="2"
                                    className="transition-all duration-500"
                                />
                                {renderLid()}
                            </svg>

                            {/* Print Zone Overlay Area */}
                            <div className="absolute inset-0 overflow-hidden">
                                <div className="relative w-full h-full z-10">
                                    {designElements.map((element) => (
                                        <div key={element.id}>
                                            <div
                                                data-element-id={element.id}
                                                ref={(el) => (elementRefs.current[element.id] = el)}
                                                onClick={() => setSelectedElement(element.id)}
                                                className={`absolute cursor-move select-none ${
                                                    selectedElement === element.id ? 'ring-2 ring-indigo-500 ring-offset-1' : ''
                                                }`}
                                                style={{
                                                    left: element.x,
                                                    top: element.y,
                                                    width: element.width,
                                                    height: element.height,
                                                    transform: `rotate(${element.rotation}deg) scale(${element.scale})`,
                                                    transformOrigin: 'center'
                                                }}
                                            >
                                                {element.type === 'image' && (
                                                    <img
                                                        src={element.content}
                                                        alt="Design"
                                                        className="w-full h-full object-cover"
                                                        draggable={false}
                                                        style={getShapeStyles(element.clipShape)}
                                                    />
                                                )}
                                                {element.type === 'text' && (
                                                    <div
                                                        className="font-bold select-none leading-none w-full h-full flex items-center justify-center text-center"
                                                        style={{
                                                            fontSize: element.fontSize,
                                                            fontFamily: element.fontFamily,
                                                            color: element.color,
                                                            whiteSpace: 'normal',
                                                            wordBreak: 'break-word',
                                                            lineHeight: '1.2'
                                                        }}
                                                    >
                                                        {element.content}
                                                    </div>
                                                )}
                                                {element.type === 'sticker' && (
                                                    <div className="text-6xl select-none flex items-center justify-center w-full h-full">
                                                        {element.content}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    ))}

                                    <Moveable
                                        target={moveableTarget}
                                        draggable={true}
                                        resizable={true}
                                        rotatable={true}
                                        keepRatio={false}
                                        snappable={true}
                                        bounds={{ left: 160, top: 150, right: 340, bottom: 550 }}
                                        onDrag={({ target, left, top }) => {
                                            target.style.left = `${left}px`;
                                            target.style.top = `${top}px`;
                                        }}
                                        onDragEnd={({ target }) => {
                                            if (!selectedElement) return;
                                            updateElement(selectedElement, {
                                                x: parseFloat(target.style.left),
                                                y: parseFloat(target.style.top)
                                            });
                                        }}
                                        onResize={({ target, width, height, drag }) => {
                                            target.style.width = `${width}px`;
                                            target.style.height = `${height}px`;
                                            target.style.left = `${drag.left}px`;
                                            target.style.top = `${drag.top}px`;
                                        }}
                                        onResizeEnd={({ target }) => {
                                            if (!selectedElement) return;
                                            updateElement(selectedElement, {
                                                width: parseFloat(target.style.width),
                                                height: parseFloat(target.style.height),
                                                x: parseFloat(target.style.left),
                                                y: parseFloat(target.style.top)
                                            });
                                        }}
                                        onRotate={({ target, transform }) => {
                                            target.style.transform = transform;
                                        }}
                                        onRotateEnd={({ target }) => {
                                            if (!selectedElement) return;
                                            const match = target.style.transform.match(/rotate\((.*?)\)/);
                                            const rotation = match ? parseFloat(match[1]) : 0;
                                            updateElement(selectedElement, { rotation });
                                        }}
                                    />
                                </div>
                            </div>
                        </div>
                    </Card>
                </div>

                {/* Right Panel: Editing & Call-to-actions */}
                <div className="lg:col-span-1 space-y-6">
                    {/* Element editor */}
                    {selectedElement && (
                        <Card className="p-5 border border-slate-100 shadow-md bg-white">
                            <h3 className="text-sm font-bold text-slate-800 mb-3">Modify Selected Element</h3>
                            <div className="space-y-4">
                                {designElements.find(el => el.id === selectedElement)?.type === 'text' && (
                                    <>
                                        <div>
                                            <Label className="text-xs text-slate-500 mb-1 block">Text Content</Label>
                                            <Input
                                                type="text"
                                                value={designElements.find(el => el.id === selectedElement)?.content || ''}
                                                onChange={(e) => updateElement(selectedElement, { content: e.target.value })}
                                            />
                                        </div>

                                        <div>
                                            <Label className="text-xs text-slate-500 mb-1 block">Font Size</Label>
                                            <Input
                                                type="number"
                                                value={designElements.find(el => el.id === selectedElement)?.fontSize || fontSize}
                                                onChange={(e) => updateElement(selectedElement, { fontSize: parseInt(e.target.value) })}
                                            />
                                        </div>

                                        <div>
                                            <Label className="text-xs text-slate-500 mb-1 block">Text Color</Label>
                                            <div className="flex gap-2">
                                                <input
                                                    type="color"
                                                    value={designElements.find(el => el.id === selectedElement)?.color || '#000000'}
                                                    onChange={(e) => updateElement(selectedElement, { color: e.target.value })}
                                                    className="w-8 h-8 rounded border"
                                                />
                                                <Input
                                                    type="text"
                                                    value={designElements.find(el => el.id === selectedElement)?.color || ''}
                                                    onChange={(e) => updateElement(selectedElement, { color: e.target.value })}
                                                />
                                            </div>
                                        </div>

                                        <div>
                                            <Label className="text-xs text-slate-500 mb-1 block">Font Style</Label>
                                            <select
                                                value={designElements.find(el => el.id === selectedElement)?.fontFamily || 'Arial'}
                                                onChange={async (e) => {
                                                    const fontName = e.target.value;
                                                    const selectedFont = ALL_FONTS.find(f => f.family === fontName);
                                                    if (selectedFont?.isGoogle) {
                                                        await loadGoogleFont(selectedFont);
                                                    }
                                                    updateElement(selectedElement, { fontFamily: fontName });
                                                }}
                                                className="w-full border rounded p-2 text-sm"
                                            >
                                                {ALL_FONTS.map(f => (
                                                    <option key={f.family} value={f.family}>{f.name}</option>
                                                ))}
                                                {customFonts.map(cf => (
                                                    <option key={cf} value={cf}>{cf} (custom)</option>
                                                ))}
                                            </select>
                                        </div>
                                    </>
                                )}

                                {designElements.find(el => el.id === selectedElement)?.type === 'image' && (
                                    <div>
                                        <Label className="text-xs text-slate-500 mb-2 block">Crop Mask Shape</Label>
                                        <div className="grid grid-cols-4 gap-2">
                                            {SHAPE_OPTIONS.map((shape) => (
                                                <button
                                                    key={shape.id}
                                                    onClick={() => updateElement(selectedElement, { clipShape: shape.id })}
                                                    className={`p-2 border rounded-lg hover:border-indigo-500 flex flex-col items-center gap-1 bg-white ${
                                                        designElements.find(el => el.id === selectedElement)?.clipShape === shape.id
                                                            ? 'border-indigo-600 bg-indigo-50/50'
                                                            : 'border-slate-200'
                                                    }`}
                                                >
                                                    <span className="text-lg">{shape.icon}</span>
                                                    <span className="text-[9px] text-slate-500 truncate w-full text-center">{shape.name}</span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                <Button
                                    onClick={handleDeleteElement}
                                    variant="destructive"
                                    className="w-full"
                                >
                                    <Trash2 className="h-4 w-4 mr-2" /> Delete Element
                                </Button>
                            </div>
                        </Card>
                    )}

                    {/* Action Cards */}
                    <Card className="p-5 border border-slate-100 shadow-md bg-white space-y-4">
                        <div className="flex justify-between items-center pb-2 border-b">
                            <span className="text-sm font-semibold text-slate-500">Subtotal:</span>
                            <span className="text-xl font-bold text-slate-900">{formatPrice(getPrice())}</span>
                        </div>

                        <div className="space-y-2">
                            <Button
                                onClick={handleAddToCart}
                                disabled={cartLoading}
                                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold"
                            >
                                {cartLoading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <ShoppingCart className="h-4 w-4 mr-2" />}
                                Add to Cart
                            </Button>

                            <Button
                                onClick={handleDownload}
                                variant="outline"
                                className="w-full border-slate-200 text-slate-700 hover:bg-slate-50 font-bold"
                            >
                                <Download className="h-4 w-4 mr-2" /> Download Canvas Preview
                            </Button>

                            <Button
                                onClick={() => setShowPreview(true)}
                                variant="outline"
                                className="w-full border-slate-200 text-slate-700 hover:bg-slate-50 font-bold"
                            >
                                <Eye className="h-4 w-4 mr-2" /> Full Screen Preview
                            </Button>
                        </div>
                    </Card>
                </div>
            </div>

            {/* Shape cropper dialog */}
            <Dialog open={showShapePicker} onClose={() => setShowShapePicker(false)} maxWidth="sm" fullWidth>
                <DialogTitle className="font-bold">Select Image Frame Shape</DialogTitle>
                <DialogContent className="space-y-4">
                    <div className="grid grid-cols-4 gap-4 py-4">
                        {SHAPE_OPTIONS.map((shape) => (
                            <button
                                key={shape.id}
                                onClick={() => handleApplyShape(shape.id)}
                                className="p-4 border-2 border-slate-100 hover:border-indigo-600 hover:bg-indigo-50/50 rounded-xl flex flex-col items-center justify-center gap-2 group transition-all"
                            >
                                <span className="text-3xl group-hover:scale-110 transition-transform">{shape.icon}</span>
                                <span className="text-xs font-semibold text-slate-600">{shape.name}</span>
                            </button>
                        ))}
                    </div>
                </DialogContent>
            </Dialog>

            {/* Fullscreen lightbox preview */}
            {showPreview && (
                <div
                    className="fixed inset-0 bg-black/90 z-50 flex flex-col items-center justify-center p-4 cursor-zoom-out"
                    onClick={() => setShowPreview(false)}
                >
                    <div className="relative max-w-full max-h-full flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
                        <div className="bg-white rounded-2xl p-8 relative max-w-md w-full flex flex-col items-center">
                            <button
                                onClick={() => setShowPreview(false)}
                                className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 font-bold text-xl"
                            >
                                ✕
                            </button>
                            <h3 className="font-bold text-slate-800 text-lg mb-4">Design Preview</h3>
                            <div className="relative border border-slate-100 rounded-xl p-4 bg-slate-50/50 shadow-inner" style={{ width: BOTTLE_WIDTH, height: BOTTLE_HEIGHT, transform: 'scale(0.8)', transformOrigin: 'center' }}>
                                {/* Replica Render */}
                                <svg viewBox="0 0 500 600" className="absolute inset-0 w-full h-full drop-shadow-xl">
                                    <path d={getBottlePath(bottleType)} fill={color} stroke={color === '#ffffff' ? '#cbd5e1' : 'none'} strokeWidth="2" />
                                    {renderLid()}
                                </svg>
                                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                                    {designElements.map((el) => (
                                        <div
                                            key={el.id}
                                            className="absolute select-none"
                                            style={{
                                                left: el.x,
                                                top: el.y,
                                                width: el.width,
                                                height: el.height,
                                                transform: `rotate(${el.rotation}deg) scale(${el.scale})`,
                                                transformOrigin: 'center'
                                            }}
                                        >
                                            {el.type === 'image' && <img src={el.content} className="w-full h-full object-cover" style={getShapeStyles(el.clipShape)} />}
                                            {el.type === 'text' && (
                                                <div
                                                    className="font-bold text-center leading-none w-full h-full flex items-center justify-center"
                                                    style={{ fontSize: el.fontSize, fontFamily: el.fontFamily, color: el.color, whiteSpace: 'normal', wordBreak: 'break-word', lineHeight: '1.2' }}
                                                >
                                                    {el.content}
                                                </div>
                                            )}
                                            {el.type === 'sticker' && <div className="text-6xl flex items-center justify-center w-full h-full">{el.content}</div>}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <Footer />
        </div>
    );
}
