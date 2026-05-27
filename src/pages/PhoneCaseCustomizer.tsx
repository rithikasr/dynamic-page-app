import { useState, useRef, useEffect } from 'react';
import html2canvas from 'html2canvas';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import { API_ENDPOINTS, getAuthHeaders, STORAGE_KEYS } from '@/constants/apiConstants';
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
    Smartphone,
    Search,
    AlertCircle,
    Plus,
    Bookmark,
    Loader2
} from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { ToastAction } from '@/components/ui/toast';
import { useLanguage } from '@/contexts/LanguageContext';
import { useCurrency } from '@/contexts/CurrencyContext';
import Moveable from 'react-moveable';

import { PHONE_MODELS, PhoneModel } from '@/data/phones';
import { fetchProducts } from '@/api/products';
import { STICKER_CATEGORIES } from '@/data/stickers';
import { FONT_CATEGORIES, ALL_FONTS, loadGoogleFont, loadCustomFontFile } from '@/data/fonts';
import { SHAPE_OPTIONS, getShapeStyles, getShapeDimensions, ShapeId } from '@/data/shapes';

interface AnimeCharacter {
    id: string | number;
    name: string;
    image: string;
}

// Generic/Universal phone template for unavailable models
const GENERIC_PHONE_TEMPLATE: PhoneModel = {
    id: 'generic',
    name: 'Universal Phone',
    brand: 'Generic',
    frameWidth: 350,
    frameHeight: 710,
    printArea: { x: 25, y: 125, width: 300, height: 500 },
    cameras: [
        {
            type: 'triple-vertical',
            x: 30,
            y: 30,
            width: 70,
            height: 100,
            borderRadius: '30px'
        }
    ],
    available: true
};

// Case colors
const CASE_COLORS = [
    { name: 'Clear', value: 'transparent', border: '#e5e7eb' },
    { name: 'Black', value: '#000000', border: '#000000' },
    { name: 'White', value: '#ffffff', border: '#e5e7eb' },
    { name: 'Navy', value: '#1e3a8a', border: '#1e3a8a' },
    { name: 'Rose', value: '#fda4af', border: '#fda4af' },
    { name: 'Mint', value: '#6ee7b7', border: '#6ee7b7' },
    { name: 'Lavender', value: '#c4b5fd', border: '#c4b5fd' },
    { name: 'Coral', value: '#fb7185', border: '#fb7185' }
];

// (Stickers and fonts are now imported from @/data/stickers and @/data/fonts)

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

export default function PhoneCaseCustomizer() {
    const { t } = useLanguage();
    const navigate = useNavigate();
    const { currency, formatPrice } = useCurrency();

    // Phone models state
    // Convert array to record for easier lookup
    const initialModels = PHONE_MODELS.reduce((acc, model) => {
        acc[model.id] = model;
        return acc;
    }, {} as Record<string, PhoneModel>);

    const [phoneModels, setPhoneModels] = useState<Record<string, PhoneModel>>(initialModels);
    const [loadingModels, setLoadingModels] = useState(false);

    // Fetch dynamic models from backend
    useEffect(() => {
        const fetchDynamicModels = async () => {
            setLoadingModels(true);
            try {
                const res = await fetch(`${API_ENDPOINTS.DEVICE_MODELS.BASE}?type=phone-case`);
                const data = await res.json();
                if (data.success && data.models) {
                    const dynamicMapped = data.models.reduce((acc: Record<string, PhoneModel>, m: {
                        _id: string;
                        modelName: string;
                        brand: string;
                        frameWidth: number;
                        frameHeight: number;
                        printArea: { x: number; y: number; width: number; height: number };
                        cameras?: { type: string, x: number, y: number, width: number, height: number, borderRadius: string }[];
                        camera?: { type: string, x: number, y: number, width: number, height: number, borderRadius: string };
                        available: boolean;
                    }) => {
                        acc[m._id] = {
                            id: m._id,
                            name: m.modelName,
                            brand: m.brand,
                            frameWidth: m.frameWidth,
                            frameHeight: m.frameHeight,
                            printArea: m.printArea,
                            cameras: m.cameras,
                            camera: m.camera, // keep for safety
                            available: m.available
                        };
                        return acc;
                    }, {});
                    setPhoneModels(prev => ({ ...prev, ...dynamicMapped }));
                }
            } catch (err) {
                console.error("Failed to fetch dynamic models:", err);
            } finally {
                setLoadingModels(false);
            }
        };
        fetchDynamicModels();
    }, []);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedModel, setSelectedModel] = useState<string>('iphone-15-pro-max');

    // Model request state
    const [showRequestForm, setShowRequestForm] = useState(false);
    const [requestBrand, setRequestBrand] = useState('');
    const [requestModel, setRequestModel] = useState('');
    const [requestEmail, setRequestEmail] = useState('');

    const [caseColor, setCaseColor] = useState('#ffffff');
    const [designElements, setDesignElements] = useState<DesignElement[]>([]);
    const [selectedElement, setSelectedElement] = useState<string | null>(null);
    const [moveableTarget, setMoveableTarget] = useState<HTMLElement | null>(null);
    const [showPreview, setShowPreview] = useState(false);

    // Shape picker state
    const [pendingImage, setPendingImage] = useState<string | null>(null);
    const [showShapePicker, setShowShapePicker] = useState(false);
    const [targetProduct, setTargetProduct] = useState<any>(null); // eslint-disable-line @typescript-eslint/no-explicit-any
    const [phoneCasePrice, setPhoneCasePrice] = useState(499); // Base price from backend
    const [perElementPrice, setPerElementPrice] = useState(0);
    const [maxElementsForBasePrice, setMaxElementsForBasePrice] = useState(0);

    // Calculate dynamic price based on elements
    const elementCount = designElements.length;
    const extraElements = Math.max(0, elementCount - maxElementsForBasePrice);
    const totalPrice = phoneCasePrice + (extraElements * perElementPrice);

    // Text editor state
    const [textInput, setTextInput] = useState('');
    const [textColor, setTextColor] = useState('#000000');
    const [fontSize, setFontSize] = useState(24);
    const [fontFamily, setFontFamily] = useState('Arial');

    // Sticker category state
    const [stickerCategory, setStickerCategory] = useState(STICKER_CATEGORIES[0].name);

    // Font category state
    const [fontCategory, setFontCategory] = useState(FONT_CATEGORIES[0].name);
    const [customFontName, setCustomFontName] = useState('');
    const [customFontFile, setCustomFontFile] = useState<File | null>(null);
    const [customFonts, setCustomFonts] = useState<string[]>([]);
    const [fontLoading, setFontLoading] = useState(false);

    // Anime search state
    const [animeSearchQuery, setAnimeSearchQuery] = useState('');
    const [animeResults, setAnimeResults] = useState<AnimeCharacter[]>([]);
    const [animeLoading, setAnimeLoading] = useState(false);

    const canvasRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const elementRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});

    const model = phoneModels[selectedModel] || GENERIC_PHONE_TEMPLATE;

    // Filter models based on search
    const filteredModels = Object.values(phoneModels).filter(model =>
        model.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        model.brand.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // Group models by brand
    const modelsByBrand = filteredModels.reduce((acc, model) => {
        if (!acc[model.brand]) {
            acc[model.brand] = [];
        }
        acc[model.brand].push(model);
        return acc;
    }, {} as Record<string, PhoneModel[]>);

    // Handle model request submission
    const handleRequestModel = async () => {
        if (!requestBrand || !requestModel) {
            alert('Please fill in brand and model name');
            return;
        }

        try {
            const response = await fetch(API_ENDPOINTS.PHONE_MODELS.REQUEST, {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify({
                    brand: requestBrand,
                    model: requestModel,
                    email: requestEmail
                })
            });

            if (response.ok) {
                alert('✅ Thank you! We\'ll add this model soon and notify you.');
                setShowRequestForm(false);
                setRequestBrand('');
                setRequestModel('');
                setRequestEmail('');
            } else {
                alert('Failed to submit request. Please try again.');
            }
        } catch (error) {
            console.error('Failed to submit model request:', error);
            alert('Failed to submit request. Please try again.');
        }
    };

    // Handle image upload
    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            // Store the image and show shape picker instead of placing immediately
            setPendingImage(event.target?.result as string);
            setShowShapePicker(true);
        };
        reader.readAsDataURL(file);
        // Reset file input so the same file can be re-uploaded
        e.target.value = '';
    };

    // Handle shape selection for pending image
    const handleShapeSelected = (shapeId: ShapeId) => {
        if (!pendingImage) return;

        const dims = getShapeDimensions(shapeId);
        const newElement: DesignElement = {
            id: `img-${Date.now()}`,
            type: 'image',
            content: pendingImage,
            x: 50,
            y: 150,
            width: dims.width,
            height: dims.height,
            rotation: 0,
            scale: 1,
            clipShape: shapeId
        };
        setDesignElements([...designElements, newElement]);
        setSelectedElement(newElement.id);
        setPendingImage(null);
        setShowShapePicker(false);
    };

    // Anime Search Handlers
    const handleAnimeSearch = async () => {
        if (!animeSearchQuery.trim()) return;
        setAnimeLoading(true);
        try {
            const response = await fetch(API_ENDPOINTS.ANIME.SEARCH(animeSearchQuery));
            const data = await response.json();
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
        // We reuse the image element type
        // Optional: show shape picker for anime characters too? 
        // User request says "search and import", shapes might be nice.
        if (showShapePicker !== undefined) {
             setPendingImage(imageUrl);
             setShowShapePicker(true);
        } else {
            const newElement: DesignElement = {
                id: `anime-${Date.now()}`,
                type: 'image',
                content: imageUrl,
                x: 50,
                y: 150,
                width: 200,
                height: 200,
                rotation: 0,
                scale: 1
            };
            setDesignElements([...designElements, newElement]);
            setSelectedElement(newElement.id);
        }
    };

    // Add text
    const handleAddText = () => {
        if (!textInput.trim()) return;

        const newElement: DesignElement = {
            id: `text-${Date.now()}`,
            type: 'text',
            content: textInput,
            x: 50,
            y: 200,
            width: 150,
            height: 50,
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

    // Add sticker
    const handleAddSticker = (sticker: string) => {
        const newElement: DesignElement = {
            id: `sticker-${Date.now()}`,
            type: 'sticker',
            content: sticker,
            x: 100,
            y: 250,
            width: 60,
            height: 60,
            rotation: 0,
            scale: 1
        };
        setDesignElements([...designElements, newElement]);
        setSelectedElement(newElement.id);
    };

    // Delete selected element
    const handleDeleteElement = () => {
        if (!selectedElement) return;
        setDesignElements(designElements.filter(el => el.id !== selectedElement));
        setSelectedElement(null);
    };

    // Update element position/transform
    const updateElement = (id: string, updates: Partial<DesignElement>) => {
        setDesignElements(designElements.map(el =>
            el.id === id ? { ...el, ...updates } : el
        ));
    };

    // Download design
    const handleDownload = async () => {
        alert('Download functionality will export your design as PNG');
    };

    // Reset design when model changes
    useEffect(() => {
        setDesignElements([]);
        setSelectedElement(null);
    }, [selectedModel]);

    // Update moveable target
    useEffect(() => {
        if (selectedElement && elementRefs.current[selectedElement]) {
            setMoveableTarget(elementRefs.current[selectedElement]);
        } else {
            setMoveableTarget(null);
        }
    }, [selectedElement, designElements]);

    const location = useLocation();

    const { productId } = useParams();

    // Fetch dynamic pricing from backend
    useEffect(() => {
        const fetchPricing = async () => {
            try {
                const res = await fetch(API_ENDPOINTS.PRICING.PHONE_CASE);
                const data = await res.json();
                if (data.success && data.pricing) {
                    setPhoneCasePrice(data.pricing.basePrice);
                    setPerElementPrice(data.pricing.perElementPrice || 0);
                    setMaxElementsForBasePrice(data.pricing.maxElementsForBasePrice || 0);
                }
            } catch (err) {
                console.error('Failed to fetch phone case pricing:', err);
                // Keep default price of 499
            }
        };
        fetchPricing();
    }, []);

    // Fetch product for checkout
    useEffect(() => {
        const loadProduct = async () => {
            // 0. Check for saved design (restore strategy)
            const savedDesignJSON = localStorage.getItem('TEMP_PHONE_CASE_DESIGN');
            if (savedDesignJSON) {
                try {
                    const parsed = JSON.parse(savedDesignJSON);

                    // Restore all state
                    if (parsed.selectedModel) setSelectedModel(parsed.selectedModel);
                    if (parsed.caseColor) setCaseColor(parsed.caseColor);
                    if (parsed.designElements) setDesignElements(parsed.designElements);
                    if (parsed.targetProduct) setTargetProduct(parsed.targetProduct);
                    if (parsed.phoneCasePrice) setPhoneCasePrice(parsed.phoneCasePrice);

                    // Clear the temporary state
                    localStorage.removeItem('TEMP_PHONE_CASE_DESIGN');
                    return; // Stop here, use restored data
                } catch (e) {
                    console.error("Error parsing saved design", e);
                    // continue to normal load if error
                }
            }

            // 1. Check if product was passed via navigation state
            if (location.state?.product) {
                setTargetProduct(location.state.product);
                return;
            }

            // 2. Check if productId is in URL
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
                // Find the phone case product
                const found = products.find((p: any) => // eslint-disable-line @typescript-eslint/no-explicit-any
                    p.name.toLowerCase().includes('phone case') ||
                    p.category === 'phone-case'
                );

                if (found) {
                    setTargetProduct(found);
                } else {
                    // Fallback mock product if not found in API
                    setTargetProduct({
                        id: 'phone-case',
                        name: 'Custom Phone Case',
                        price: 499,
                        _id: '698b2d200fa312ca8c1f88a3a' // Matches actual DB product
                    });
                }
            } catch (err) {
                console.error("Failed to load product for checkout", err);
                // Fallback on error
                setTargetProduct({
                    id: 'phone-case',
                    name: 'Custom Phone Case',
                    price: 499,
                    _id: '698b2d200fa312ca8c1f88a3a'
                });
            }
        };
        loadProduct();
    }, [location.state, productId]);

    const handleBuy = async () => {
        // Check if user is logged in
        const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
        if (!token) {
            // Save state before redirecting
            const designState = {
                selectedModel,
                caseColor,
                designElements,
                targetProduct,
                phoneCasePrice
            };
            localStorage.setItem('TEMP_PHONE_CASE_DESIGN', JSON.stringify(designState));
            navigate('/login', { state: { from: location } });
            return;
        }
        if (!targetProduct) {
            alert("Product info is loading...");
            return;
        }

        // 1. Capture and upload design image
        setCartLoading(true);
        let designImageUrl = '';
        try {
            designImageUrl = await captureAndUploadDesign();
            if (!designImageUrl) {
                const proceed = confirm("Could not capture your design preview accurately. Do you want to proceed anyway?");
                if (!proceed) {
                    setCartLoading(false);
                    return;
                }
            }
        } catch (err) {
            console.error("Capture failed in handleBuy:", err);
        }

        console.log("Proceeding to checkout with design URL:", designImageUrl);

        // 3. Proceed to Checkout
        const selectedPhoneModel = phoneModels[selectedModel] || GENERIC_PHONE_TEMPLATE;
        const finalPrice = totalPrice;

        try {
            const res = await fetch(API_ENDPOINTS.PAYMENT.CREATE_CHECKOUT_SESSION, {
                method: "POST",
                headers: getAuthHeaders(),
                body: JSON.stringify({
                    productId: targetProduct._id || targetProduct.id,
                    price: finalPrice,
                    currency: currency,
                    designElements: designElements, // sent separately — too large for Stripe metadata
                    metadata: {
                        phoneModel: selectedPhoneModel.name,
                        caseColor: caseColor,
                        customDesign: "true",
                        design_image: designImageUrl,
                    }
                }),
            });
            const data = await res.json();
            if (!res.ok) {
                alert(`Checkout failed: ${data.message || data.error || 'Unknown error'}`);
                return;
            }
            if (data.url) window.location.href = data.url;
        } catch (error) {
            console.error("Checkout error:", error);
            alert(`Something went wrong: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    };

    const { toast } = useToast();
    const [cartLoading, setCartLoading] = useState(false);

    /** Capture the phone case canvas and upload the design preview. Returns upload URL or ''. */
    const captureAndUploadDesign = async (): Promise<string> => {
        if (!canvasRef.current) return '';
        try {
            // 1. Deselect to hide handles
            setSelectedElement(null);
            setMoveableTarget(null);

            // 2. Scroll to top (html2canvas uses getBoundingClientRect which is viewport-relative)
            const savedScrollX = window.scrollX;
            const savedScrollY = window.scrollY;
            window.scrollTo(0, 0);

            // 3. Wait for React re-render, font loading, scroll settle
            await Promise.all([
                new Promise(r => setTimeout(r, 500)),
                document.fonts.ready
            ]);

            // 4. Directly modify the REAL DOM to flatten CSS transforms.
            //    html2canvas cannot render transform: scale() accurately, so we
            //    convert scale into explicit width/height/left/top/fontSize values.
            const savedStyles: Array<{ el: HTMLElement; css: string }> = [];

            designElements.forEach(element => {
                const el = elementRefs.current[element.id];
                if (!el) return;

                // Save original inline style
                savedStyles.push({ el, css: el.style.cssText });

                const s = element.scale;
                const newW = element.width * s;
                const newH = element.height * s;
                const newX = element.x + (element.width - newW) / 2;
                const newY = element.y + (element.height - newH) / 2;

                el.style.left = `${newX}px`;
                el.style.top = `${newY}px`;
                el.style.width = `${newW}px`;
                el.style.height = `${newH}px`;
                el.style.transform = element.rotation ? `rotate(${element.rotation}deg)` : 'none';
                el.style.transformOrigin = 'center';

                // Also fix text child
                if (element.type === 'text') {
                    const textDiv = el.querySelector('div') as HTMLElement | null;
                    if (textDiv) {
                        savedStyles.push({ el: textDiv, css: textDiv.style.cssText });
                        if (element.fontSize) {
                            textDiv.style.fontSize = `${element.fontSize * s}px`;
                        }
                        textDiv.style.lineHeight = '1';
                        textDiv.style.margin = '0';
                        textDiv.style.padding = '0';
                    }
                }
                if (element.type === 'sticker') {
                    const stickerDiv = el.querySelector('div') as HTMLElement | null;
                    if (stickerDiv) {
                        savedStyles.push({ el: stickerDiv, css: stickerDiv.style.cssText });
                        stickerDiv.style.fontSize = `${3.75 * s}rem`;
                    }
                }
            });

            // Hide Moveable control overlays
            const moveableBoxes = canvasRef.current.querySelectorAll('.moveable-control-box');
            moveableBoxes.forEach(m => {
                const mEl = m as HTMLElement;
                savedStyles.push({ el: mEl, css: mEl.style.cssText });
                mEl.style.display = 'none';
            });

            // Force browser to recalculate layout with our changes
            void canvasRef.current.offsetHeight;

            // 5. Capture — html2canvas now sees a flat DOM with no CSS scale()
            const canvas = await html2canvas(canvasRef.current, {
                useCORS: true,
                scale: 2,
                backgroundColor: null,
            });

            // 6. Restore everything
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
            const designState = { selectedModel, caseColor, designElements, targetProduct, phoneCasePrice };
            localStorage.setItem('TEMP_PHONE_CASE_DESIGN', JSON.stringify(designState));
            navigate('/login', { state: { from: location } });
            return;
        }
        if (!targetProduct) return;

        setCartLoading(true);
        try {
            // Capture design preview
            const designImageUrl = await captureAndUploadDesign();

            const res = await fetch(API_ENDPOINTS.CART.ADD, {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify({
                    productId: targetProduct._id || targetProduct.id,
                    quantity: 1,
                    customization: {
                        designImageUrl: designImageUrl || null,
                        designElements: designElements, // individual text/image/sticker elements
                        phoneModel: phoneModels[selectedModel]?.name || selectedModel,
                        caseColor,
                        hasCustomDesign: true,
                        price: totalPrice
                    }

                })
            });
            const data = await res.json();
            if (res.ok) {
                toast({
                    title: '🛒 Added to Cart!',
                    description: 'Your custom phone case has been saved to cart.',
                    action: (
                        <ToastAction altText="Go to cart" onClick={() => navigate('/cart')}>
                            Go to Cart
                        </ToastAction>
                    ),
                });
                setShowPreview(false);
            } else {
                toast({ title: 'Error', description: data.message || 'Failed to add to cart', variant: 'destructive' });
            }
        } catch (error) {
            console.error(error);
            toast({ title: 'Error', description: 'Something went wrong', variant: 'destructive' });
        } finally {
            setCartLoading(false);
        }
    };

    const handleSaveForLater = async () => {
        const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
        if (!token) {
            const designState = { selectedModel, caseColor, designElements, targetProduct, phoneCasePrice };
            localStorage.setItem('TEMP_PHONE_CASE_DESIGN', JSON.stringify(designState));
            navigate('/login', { state: { from: location } });
            return;
        }
        if (!targetProduct) return;

        // First add to cart then save-for-later so customization is preserved
        setCartLoading(true);
        try {
            const designImageUrl = await captureAndUploadDesign();

            // Add to cart with customization
            const addRes = await fetch(API_ENDPOINTS.CART.ADD, {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify({
                    productId: targetProduct._id || targetProduct.id,
                    quantity: 1,
                    customization: {
                        designImageUrl: designImageUrl || null,
                        designElements: designElements,
                        productType: 'phone-case',
                        phoneModel: phoneModels[selectedModel]?.name || selectedModel,
                        caseColor,
                        hasCustomDesign: true,
                        price: totalPrice
                    }
                })
            });
            if (!addRes.ok) {
                const d = await addRes.json();
                toast({ title: 'Error', description: d.message || 'Failed to save item', variant: 'destructive' });
                return;
            }

            // Move last added item to savedForLater by moving the last cart item
            const cartData = await addRes.json();
            const lastIdx = (cartData.cart?.cartItems?.length ?? 1) - 1;
            await fetch(API_ENDPOINTS.CART.SAVE_FOR_LATER, {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify({ productId: targetProduct._id || targetProduct.id, itemIndex: lastIdx })
            });

            toast({ title: '🔖 Saved for Later', description: 'Your design has been saved for later.' });
            setShowPreview(false);
        } catch (error) {
            console.error(error);
            const err = error as Error;
            toast({ title: 'Error', description: err.message || 'Something went wrong', variant: 'destructive' });
        } finally {
            setCartLoading(false);
        }
    };

    const selectedElementData = designElements.find(el => el.id === selectedElement);

    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50">
            <div className="max-w-7xl mx-auto px-4 py-8">
                {/* Header */}
                <div className="text-center mb-8">
                    <h1 className="text-5xl font-bold bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 bg-clip-text text-transparent mb-3">
                        🎨 Design Your Phone Case
                    </h1>
                    <p className="text-gray-600 text-lg">Create a unique phone case that's truly yours</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Panel - Design Tools */}
                    <div className="lg:col-span-1 space-y-4">
                        <Card className="p-6 bg-white/90 backdrop-blur-sm shadow-xl border-2 border-purple-100">
                            <Tabs defaultValue="phone" className="w-full">
                                <TabsList className="grid w-full grid-cols-5 bg-purple-100">
                                    <TabsTrigger value="phone" className="data-[state=active]:bg-white">
                                        <Smartphone className="h-4 w-4" />
                                    </TabsTrigger>
                                    <TabsTrigger value="image" className="data-[state=active]:bg-white">
                                        <Upload className="h-4 w-4" />
                                    </TabsTrigger>
                                    <TabsTrigger value="text" className="data-[state=active]:bg-white">
                                        <Type className="h-4 w-4" />
                                    </TabsTrigger>
                                    <TabsTrigger value="decor" className="data-[state=active]:bg-white">
                                        ✨
                                    </TabsTrigger>
                                    <TabsTrigger value="anime" className="data-[state=active]:bg-white" title="Anime Characters">
                                        🎨
                                    </TabsTrigger>
                                </TabsList>

                                {/* Phone Model Selection */}
                                <TabsContent value="phone" className="space-y-4 mt-4">
                                    <div>
                                        <Label className="text-sm font-semibold mb-2 block text-gray-700">
                                            📱 Select Phone Model
                                        </Label>

                                        {/* Search Bar */}
                                        <div className="relative mb-3">
                                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                            <Input
                                                value={searchQuery}
                                                onChange={(e) => setSearchQuery(e.target.value)}
                                                placeholder="Search phone model..."
                                                className="pl-10 border-2 border-purple-200"
                                            />
                                        </div>

                                        {/* Model Dropdown */}
                                        <select
                                            value={selectedModel}
                                            onChange={(e) => setSelectedModel(e.target.value)}
                                            className="w-full p-3 border-2 border-purple-200 rounded-lg bg-white focus:ring-2 focus:ring-purple-500 outline-none transition-all max-h-48 overflow-y-auto"
                                            disabled={loadingModels}
                                        >
                                            {loadingModels ? (
                                                <option>Loading models...</option>
                                            ) : Object.keys(modelsByBrand).length === 0 ? (
                                                <option>No models found</option>
                                            ) : (
                                                Object.entries(modelsByBrand).map(([brand, models]) => (
                                                    <optgroup key={brand} label={brand}>
                                                        {models.map((model) => (
                                                            <option key={model.id} value={model.id}>
                                                                {model.name} {!model.available && '(Coming Soon)'}
                                                            </option>
                                                        ))}
                                                    </optgroup>
                                                ))
                                            )}
                                        </select>

                                        {/* Model Not Found Message */}
                                        {filteredModels.length === 0 && searchQuery && (
                                            <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                                                <div className="flex items-start gap-2">
                                                    <AlertCircle className="h-5 w-5 text-amber-600 mt-0.5" />
                                                    <div className="flex-1">
                                                        <p className="text-sm font-semibold text-amber-900">Model not found</p>
                                                        <p className="text-xs text-amber-700 mt-1">
                                                            Can't find "{searchQuery}"? Request it below!
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        {/* Request New Model Button */}
                                        <Button
                                            onClick={() => setShowRequestForm(true)}
                                            variant="outline"
                                            className="w-full mt-3 border-2 border-purple-300 hover:bg-purple-50"
                                        >
                                            <Plus className="mr-2 h-4 w-4" />
                                            Request New Model
                                        </Button>
                                    </div>

                                    <div>
                                        <Label className="text-sm font-semibold mb-2 block text-gray-700">
                                            🎨 Case Color
                                        </Label>
                                        <div className="grid grid-cols-4 gap-2">
                                            {CASE_COLORS.map((color) => (
                                                <button
                                                    key={color.value}
                                                    onClick={() => setCaseColor(color.value)}
                                                    className={`h-14 rounded-xl border-2 transition-all hover:scale-105 ${caseColor === color.value
                                                        ? 'ring-4 ring-purple-500 scale-110 shadow-lg'
                                                        : 'hover:border-purple-300'
                                                        }`}
                                                    style={{
                                                        backgroundColor: color.value,
                                                        borderColor: color.border
                                                    }}
                                                    title={color.name}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                </TabsContent>

                                {/* Image Upload */}
                                <TabsContent value="image" className="space-y-4 mt-4">
                                    <div>
                                        <Label className="text-sm font-semibold mb-2 block text-gray-700">
                                            🖼️ Upload Your Image
                                        </Label>
                                        <input
                                            ref={fileInputRef}
                                            type="file"
                                            accept="image/*"
                                            onChange={handleImageUpload}
                                            className="hidden"
                                        />
                                        <div
                                            onClick={() => fileInputRef.current?.click()}
                                            className="border-2 border-dashed border-purple-300 rounded-xl p-8 text-center cursor-pointer hover:border-purple-500 hover:bg-purple-50 transition-all"
                                        >
                                            <Upload className="mx-auto h-12 w-12 text-purple-400 mb-2" />
                                            <p className="text-sm font-medium text-gray-700">Click to upload</p>
                                            <p className="text-xs text-gray-500 mt-1">JPG, PNG, GIF (Max 5MB)</p>
                                        </div>
                                    </div>
                                </TabsContent>

                                {/* Text Editor */}
                                <TabsContent value="text" className="space-y-4 mt-4">
                                    <div>
                                        <Label className="text-sm font-semibold mb-2 block text-gray-700">
                                            ✍️ Add Text
                                        </Label>
                                        <Input
                                            value={textInput}
                                            onChange={(e) => setTextInput(e.target.value)}
                                            placeholder="Enter your text..."
                                            className="mb-2 border-2 border-purple-200 focus:border-purple-500"
                                        />
                                    </div>

                                    <div>
                                        <Label className="text-sm font-semibold mb-2 block text-gray-700">Font Category</Label>
                                        <div className="flex flex-wrap gap-1 mb-2">
                                            {FONT_CATEGORIES.map((cat) => (
                                                <button
                                                    key={cat.name}
                                                    onClick={() => setFontCategory(cat.name)}
                                                    className={`text-xs px-2 py-1 rounded-full border transition-all ${
                                                        fontCategory === cat.name
                                                            ? 'bg-purple-600 text-white border-purple-600'
                                                            : 'bg-white text-gray-600 border-purple-200 hover:border-purple-400'
                                                    }`}
                                                >
                                                    {cat.icon} {cat.name}
                                                </button>
                                            ))}
                                        </div>
                                        <Label className="text-sm font-semibold mb-2 block text-gray-700">Font Style</Label>
                                        <select
                                            value={fontFamily}
                                            onChange={async (e) => {
                                                const selectedFont = ALL_FONTS.find(f => f.family === e.target.value);
                                                if (selectedFont?.isGoogle) {
                                                    await loadGoogleFont(selectedFont);
                                                }
                                                setFontFamily(e.target.value);
                                            }}
                                            className="w-full p-2 border-2 border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
                                        >
                                            {(FONT_CATEGORIES.find(c => c.name === fontCategory)?.fonts || []).map((font) => (
                                                <option key={font.family} value={font.family} style={{ fontFamily: font.isGoogle ? undefined : font.family }}>
                                                    {font.name} {font.isGoogle ? '☁️' : ''}
                                                </option>
                                            ))}
                                            {customFonts.map((cf) => (
                                                <option key={cf} value={cf} style={{ fontFamily: cf }}>
                                                    {cf} (Custom)
                                                </option>
                                            ))}
                                        </select>
                                        {fontFamily && ALL_FONTS.find(f => f.family === fontFamily)?.isGoogle && (
                                            <p className="text-[10px] text-purple-500 mt-1">☁️ Google Font — will be loaded automatically</p>
                                        )}
                                    </div>

                                    {/* Custom Font Import */}
                                    <div className="p-3 bg-purple-50 rounded-lg border border-purple-200">
                                        <Label className="text-xs font-semibold mb-1 block text-purple-700">📥 Import Custom Font File</Label>
                                        <Input
                                            value={customFontName}
                                            onChange={(e) => setCustomFontName(e.target.value)}
                                            placeholder="Font name (e.g., My Custom Font)"
                                            className="mb-1 text-xs h-8 border-purple-200"
                                        />
                                        <Input
                                            type="file"
                                            accept=".ttf,.otf,.woff,.woff2"
                                            onChange={(e) => {
                                                const file = e.target.files?.[0];
                                                if (file) {
                                                    setCustomFontFile(file);
                                                    if (!customFontName) setCustomFontName(file.name.split('.')[0]);
                                                }
                                            }}
                                            className="mb-1 text-xs h-8 border-purple-200 pt-1"
                                        />
                                        <Button
                                            onClick={async () => {
                                                if (!customFontName || !customFontFile) return;
                                                setFontLoading(true);
                                                const ok = await loadCustomFontFile(customFontName, customFontFile);
                                                setFontLoading(false);
                                                if (ok) {
                                                    setCustomFonts(prev => [...prev, customFontName]);
                                                    setFontFamily(customFontName);
                                                    setCustomFontName('');
                                                    setCustomFontFile(null);
                                                } else {
                                                    alert('Failed to load font. Check the file format.');
                                                }
                                            }}
                                            disabled={fontLoading || !customFontName || !customFontFile}
                                            size="sm"
                                            className="w-full text-xs h-7 bg-purple-600 hover:bg-purple-700"
                                        >
                                            {fontLoading ? 'Loading...' : 'Import Font File'}
                                        </Button>
                                    </div>

                                    <div>
                                        <Label className="text-sm font-semibold mb-2 block text-gray-700">
                                            Size: {fontSize}px
                                        </Label>
                                        <input
                                            type="range"
                                            min="12"
                                            max="72"
                                            value={fontSize}
                                            onChange={(e) => setFontSize(Number(e.target.value))}
                                            className="w-full accent-purple-600"
                                        />
                                    </div>

                                    <div>
                                        <Label className="text-sm font-semibold mb-2 block text-gray-700">Text Color</Label>
                                        <div className="flex gap-2">
                                            <input
                                                type="color"
                                                value={textColor}
                                                onChange={(e) => setTextColor(e.target.value)}
                                                className="w-14 h-14 rounded-lg cursor-pointer border-2 border-purple-200"
                                            />
                                            <Input
                                                value={textColor}
                                                onChange={(e) => setTextColor(e.target.value)}
                                                className="flex-1 border-2 border-purple-200"
                                            />
                                        </div>
                                    </div>

                                    <Button
                                        onClick={handleAddText}
                                        className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg"
                                    >
                                        <Type className="mr-2 h-4 w-4" />
                                        Add Text to Design
                                    </Button>
                                </TabsContent>

                                {/* Decorations */}
                                <TabsContent value="decor" className="space-y-4 mt-4">
                                    <div>
                                        <Label className="text-sm font-semibold mb-2 block text-gray-700">
                                            ✨ Stickers & Characters
                                        </Label>

                                        {/* Category Tabs */}
                                        <div className="flex flex-wrap gap-1 mb-2">
                                            {STICKER_CATEGORIES.map((cat) => (
                                                <button
                                                    key={cat.name}
                                                    onClick={() => setStickerCategory(cat.name)}
                                                    className={`text-xs px-2 py-1 rounded-full border transition-all ${
                                                        stickerCategory === cat.name
                                                            ? 'bg-purple-600 text-white border-purple-600 shadow-md'
                                                            : 'bg-white text-gray-600 border-purple-200 hover:border-purple-400'
                                                    }`}
                                                >
                                                    {cat.icon} {cat.name}
                                                </button>
                                            ))}
                                        </div>

                                        {/* Sticker Grid */}
                                        <div className="grid grid-cols-6 gap-2 max-h-72 overflow-y-auto p-2 bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg">
                                            {(STICKER_CATEGORIES.find(c => c.name === stickerCategory)?.stickers || []).map((sticker, idx) => (
                                                <button
                                                    key={idx}
                                                    onClick={() => handleAddSticker(sticker)}
                                                    className="text-3xl hover:scale-125 transition-transform p-2 hover:bg-white rounded-lg shadow-sm"
                                                >
                                                    {sticker}
                                                </button>
                                            ))}
                                        </div>

                                        {/* Tip for anime characters */}
                                        <div className="mt-3 p-2 bg-blue-50 rounded-lg border border-blue-200">
                                            <p className="text-[11px] text-blue-700">
                                                💡 <strong>Pro Tip:</strong> Upload your own anime / comic character images
                                                via the <strong>Upload</strong> tab (📤) for fully custom designs!
                                            </p>
                                        </div>
                                    </div>
                                </TabsContent>

                                {/* Anime Character Search */}
                                <TabsContent value="anime" className="space-y-4 mt-4">
                                    <div className="space-y-3">
                                        <Label className="text-sm font-semibold block text-gray-700">
                                            🔍 Search Anime Characters
                                        </Label>
                                        <div className="flex gap-2">
                                            <div className="relative flex-1">
                                                <Search className="absolute left-2.5 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                                <Input
                                                    value={animeSearchQuery}
                                                    onChange={(e) => setAnimeSearchQuery(e.target.value)}
                                                    onKeyDown={(e) => e.key === 'Enter' && handleAnimeSearch()}
                                                    placeholder="Luffy, Goku, Naruto..."
                                                    className="pl-9 border-2 border-purple-200"
                                                />
                                            </div>
                                            <Button 
                                                onClick={handleAnimeSearch} 
                                                disabled={animeLoading}
                                                className="bg-purple-600 hover:bg-purple-700"
                                            >
                                                {animeLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Search"}
                                            </Button>
                                        </div>

                                        <div className="grid grid-cols-3 gap-2 max-h-96 overflow-y-auto p-2 bg-purple-50 rounded-lg">
                                            {animeResults.length > 0 ? (
                                                animeResults.map((char) => (
                                                    <div
                                                        key={char.id}
                                                        onClick={() => handleAddAnimeCharacter(char.image)}
                                                        className="group relative cursor-pointer bg-white rounded-lg overflow-hidden border-2 border-transparent hover:border-purple-500 transition-all shadow-sm hover:shadow-md"
                                                    >
                                                        <div className="aspect-square">
                                                            <img
                                                                src={char.image}
                                                                alt={char.name}
                                                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                                                                loading="lazy"
                                                            />
                                                        </div>
                                                        <div className="p-1.5 bg-white/90 backdrop-blur-sm">
                                                            <p className="text-[10px] font-bold text-gray-800 truncate" title={char.name}>
                                                                {char.name}
                                                            </p>
                                                        </div>
                                                    </div>
                                                ))
                                            ) : (
                                                <div className="col-span-3 py-10 text-center">
                                                    <p className="text-gray-400 text-xs">
                                                        {animeLoading ? "Searching..." : "Type a character name and search!"}
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                        
                                        <div className="p-2 bg-blue-50 rounded-lg border border-blue-100">
                                            <p className="text-[10px] text-blue-600">
                                                💡 Characters are imported from public databases. Best for unique stickers!
                                            </p>
                                        </div>
                                    </div>
                                </TabsContent>
                            </Tabs>
                        </Card>

                        {/* Element Controls */}
                        {selectedElement && selectedElementData && (
                            <Card className="p-4 bg-white/90 backdrop-blur-sm shadow-xl border-2 border-purple-100">
                                <h3 className="font-semibold mb-3 text-gray-700">
                                    Selected: {selectedElementData.type === 'image' ? '🖼️ Image' :
                                        selectedElementData.type === 'text' ? '📝 Text' : '✨ Sticker'}
                                </h3>
                                <div className="space-y-3">
                                    {/* Shape controls for image elements */}
                                    {selectedElementData.type === 'image' && (
                                        <div>
                                            <Label className="text-xs font-semibold mb-1.5 block text-gray-600">
                                                🔷 Image Shape: {SHAPE_OPTIONS.find(s => s.id === (selectedElementData.clipShape || 'none'))?.name || 'Freestyle'}
                                            </Label>
                                            <div className="grid grid-cols-4 gap-1.5">
                                                {SHAPE_OPTIONS.map((shape) => (
                                                    <button
                                                        key={shape.id}
                                                        onClick={() => updateElement(selectedElement, { clipShape: shape.id })}
                                                        className={`flex flex-col items-center p-1.5 rounded-lg border-2 transition-all text-xs hover:scale-105 ${
                                                            (selectedElementData.clipShape || 'none') === shape.id
                                                                ? 'border-purple-500 bg-purple-50 shadow-md ring-1 ring-purple-300'
                                                                : 'border-gray-200 hover:border-purple-300 bg-white'
                                                        }`}
                                                        title={shape.name}
                                                    >
                                                        <span className="text-lg leading-none">{shape.icon}</span>
                                                        <span className="mt-0.5 text-[9px] text-gray-500 truncate w-full text-center">{shape.name}</span>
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
                                        <Trash2 className="mr-2 h-4 w-4" />
                                        Delete Element
                                    </Button>
                                </div>
                            </Card>
                        )}

                        {/* Action Buttons */}
                        <Card className="p-4 bg-white/90 backdrop-blur-sm shadow-xl border-2 border-purple-100 space-y-2">
                            <Button
                                onClick={() => setShowPreview(true)}
                                className="w-full bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-700 hover:to-teal-700 text-white shadow-lg"
                            >
                                <Eye className="mr-2 h-4 w-4" />
                                Preview Design
                            </Button>
                            <Button
                                onClick={handleDownload}
                                variant="outline"
                                className="w-full border-2 border-purple-300 hover:bg-purple-50"
                            >
                                <Download className="mr-2 h-4 w-4" />
                                Download Design
                            </Button>
                        </Card>
                    </div>

                    {/* Center - Canvas Preview */}
                    <div className="lg:col-span-2">
                        <Card className="p-8 bg-white/90 backdrop-blur-sm shadow-2xl border-2 border-purple-100">
                            <div className="flex justify-center items-center">
                                <div
                                    ref={canvasRef}
                                    data-capture-root
                                    className="relative rounded-[2.5rem] shadow-2xl overflow-hidden"
                                    style={{
                                        width: model.frameWidth,
                                        height: model.frameHeight,
                                        backgroundColor: caseColor,
                                        border: caseColor === 'transparent' ? '3px solid #e5e7eb' : 'none'
                                    }}
                                >
                                    {/* Phone Frame Outline */}
                                    <div
                                        className="absolute border-[6px] border-gray-900 rounded-[2.5rem] pointer-events-none z-40"
                                        style={{ top: 0, left: 0, width: '100%', height: '100%' }}
                                    />

                                    {/* Camera Cutouts Mask */}
                                    <div className="absolute inset-0 pointer-events-none z-30">
                                        {(model.cameras || (model.camera ? [model.camera] : [])).map((cam: any, idx: number) => ( // eslint-disable-line @typescript-eslint/no-explicit-any
                                            <div
                                                key={idx}
                                                className="absolute bg-gradient-to-br from-gray-900 to-gray-950 border-2 border-gray-700 shadow-inner overflow-hidden"
                                                style={{
                                                    left: cam.x,
                                                    top: cam.y,
                                                    width: cam.width,
                                                    height: cam.height,
                                                    borderRadius: cam.borderRadius,
                                                }}
                                            >
                                                {/* Type-specific camera lens layouts */}
                                                {cam.type === 'triple-square' && (
                                                    <div className="relative w-full h-full">
                                                        {/* Top-left lens */}
                                                        <div className="absolute top-[12%] left-[12%] w-[35%] h-[35%] bg-gray-950 rounded-full border-2 border-gray-600 shadow-lg">
                                                            <div className="absolute inset-[20%] bg-gradient-to-br from-gray-800 to-gray-900 rounded-full border border-gray-500" />
                                                            <div className="absolute top-[15%] left-[15%] w-[25%] h-[25%] bg-blue-400/30 rounded-full" />
                                                        </div>
                                                        {/* Top-right lens */}
                                                        <div className="absolute top-[12%] right-[12%] w-[35%] h-[35%] bg-gray-950 rounded-full border-2 border-gray-600 shadow-lg">
                                                            <div className="absolute inset-[20%] bg-gradient-to-br from-gray-800 to-gray-900 rounded-full border border-gray-500" />
                                                            <div className="absolute top-[15%] left-[15%] w-[25%] h-[25%] bg-blue-400/30 rounded-full" />
                                                        </div>
                                                        {/* Bottom-left lens */}
                                                        <div className="absolute bottom-[12%] left-[12%] w-[35%] h-[35%] bg-gray-950 rounded-full border-2 border-gray-600 shadow-lg">
                                                            <div className="absolute inset-[20%] bg-gradient-to-br from-gray-800 to-gray-900 rounded-full border border-gray-500" />
                                                            <div className="absolute top-[15%] left-[15%] w-[25%] h-[25%] bg-blue-400/30 rounded-full" />
                                                        </div>
                                                        {/* Bottom-right flash - only for default models */}
                                                        {!cam.flash && <div className="absolute bottom-[18%] right-[18%] w-[20%] h-[20%] bg-gradient-to-br from-amber-200 to-amber-400 rounded-full border border-amber-500 opacity-80" />}
                                                    </div>
                                                )}

                                                {cam.type === 'dual-diagonal' && (
                                                    <div className="relative w-full h-full">
                                                        {/* Top-left lens */}
                                                        <div className="absolute top-[10%] left-[10%] w-[40%] h-[40%] bg-gray-950 rounded-full border-2 border-gray-600 shadow-lg">
                                                            <div className="absolute inset-[20%] bg-gradient-to-br from-gray-800 to-gray-900 rounded-full border border-gray-500" />
                                                            <div className="absolute top-[15%] left-[15%] w-[25%] h-[25%] bg-blue-400/30 rounded-full" />
                                                        </div>
                                                        {/* Bottom-right lens */}
                                                        <div className="absolute bottom-[10%] right-[10%] w-[40%] h-[40%] bg-gray-950 rounded-full border-2 border-gray-600 shadow-lg">
                                                            <div className="absolute inset-[20%] bg-gradient-to-br from-gray-800 to-gray-900 rounded-full border border-gray-500" />
                                                            <div className="absolute top-[15%] left-[15%] w-[25%] h-[25%] bg-blue-400/30 rounded-full" />
                                                        </div>
                                                        {/* Top-right flash - only for default models */}
                                                        {!cam.flash && <div className="absolute top-[15%] right-[15%] w-[18%] h-[18%] bg-gradient-to-br from-amber-200 to-amber-400 rounded-full border border-amber-500 opacity-80" />}
                                                        {/* Bottom-left mic hole */}
                                                        <div className="absolute bottom-[18%] left-[18%] w-[10%] h-[10%] bg-gray-800 rounded-full border border-gray-600" />
                                                    </div>
                                                )}

                                                {cam.type === 'triple-vertical' && (
                                                    <div className="relative w-full h-full flex flex-col items-center justify-evenly py-[8%]">
                                                        {[0, 1, 2].map(i => (
                                                            <div key={i} className="w-[55%] aspect-square bg-gray-950 rounded-full border-2 border-gray-600 shadow-lg relative">
                                                                <div className="absolute inset-[20%] bg-gradient-to-br from-gray-800 to-gray-900 rounded-full border border-gray-500" />
                                                                <div className="absolute top-[15%] left-[15%] w-[25%] h-[25%] bg-blue-400/30 rounded-full" />
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}

                                                {cam.type === 'quad-vertical' && (
                                                    <div className="relative w-full h-full flex flex-col items-center justify-evenly py-[5%]">
                                                        {[0, 1, 2, 3].map(i => (
                                                            <div key={i} className="w-[50%] aspect-square bg-gray-950 rounded-full border-2 border-gray-600 shadow-lg relative">
                                                                <div className="absolute inset-[20%] bg-gradient-to-br from-gray-800 to-gray-900 rounded-full border border-gray-500" />
                                                                <div className="absolute top-[15%] left-[15%] w-[25%] h-[25%] bg-blue-400/30 rounded-full" />
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}

                                                {cam.type === 'horizontal-bar' && (
                                                    <div className="relative w-full h-full flex items-center justify-evenly px-[8%]">
                                                        <div className="w-[28%] aspect-square bg-gray-950 rounded-full border-2 border-gray-600 shadow-lg relative">
                                                            <div className="absolute inset-[20%] bg-gradient-to-br from-gray-800 to-gray-900 rounded-full border border-gray-500" />
                                                        </div>
                                                        <div className="w-[28%] aspect-square bg-gray-950 rounded-full border-2 border-gray-600 shadow-lg relative">
                                                            <div className="absolute inset-[20%] bg-gradient-to-br from-gray-800 to-gray-900 rounded-full border border-gray-500" />
                                                        </div>
                                                        {!cam.flash && <div className="w-[15%] aspect-square bg-gradient-to-br from-amber-200 to-amber-400 rounded-full border border-amber-500 opacity-80" />}
                                                    </div>
                                                )}

                                                {cam.type === 'circular-module' && (
                                                    <div className="relative w-full h-full">
                                                        {/* Large center lens */}
                                                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[55%] h-[55%] bg-gray-950 rounded-full border-2 border-gray-600 shadow-lg">
                                                            <div className="absolute inset-[18%] bg-gradient-to-br from-gray-800 to-gray-900 rounded-full border border-gray-500" />
                                                            <div className="absolute top-[12%] left-[12%] w-[25%] h-[25%] bg-blue-400/30 rounded-full" />
                                                        </div>
                                                        {/* Top-right secondary lens */}
                                                        <div className="absolute top-[8%] right-[8%] w-[28%] h-[28%] bg-gray-950 rounded-full border-2 border-gray-600 shadow-lg">
                                                            <div className="absolute inset-[22%] bg-gradient-to-br from-gray-800 to-gray-900 rounded-full border border-gray-500" />
                                                        </div>
                                                        {/* Bottom-left flash - only for default models */}
                                                        {!cam.flash && <div className="absolute bottom-[12%] left-[12%] w-[18%] h-[18%] bg-gradient-to-br from-amber-200 to-amber-400 rounded-full border border-amber-500 opacity-80" />}
                                                    </div>
                                                )}

                                                {/* Fallback for unknown/custom camera types */}
                                                {!['triple-square', 'dual-diagonal', 'triple-vertical', 'quad-vertical', 'horizontal-bar', 'circular-module'].includes(cam.type) && (
                                                    <div className="relative w-full h-full">
                                                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3/4 h-3/4 bg-slate-900 rounded-full border border-slate-700 opacity-50" />
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>


                                    {/* Admin-configured Flash LEDs (for custom models only) */}
                                    {(model.cameras || (model.camera ? [model.camera] : [])).map((cam: { flash?: { x: number, y: number, size: number }, x: number, y: number, width: number, height: number, borderRadius: string, type: string }, idx: number) => (
                                        cam.flash && (
                                            <div
                                                key={`flash-${idx}`}
                                                className="absolute rounded-full bg-gradient-to-br from-amber-200 to-amber-400 border border-amber-500 pointer-events-none z-30"
                                                style={{
                                                    left: cam.flash.x,
                                                    top: cam.flash.y,
                                                    width: cam.flash.size,
                                                    height: cam.flash.size,
                                                }}
                                            />
                                        )
                                    ))}

                                    {/* Print Area Guide */}
                                    <div
                                        className="absolute border-2 border-dashed border-gray-400 opacity-20 pointer-events-none z-10"
                                        style={{
                                            left: model.printArea.x,
                                            top: model.printArea.y,
                                            width: model.printArea.width,
                                            height: model.printArea.height
                                        }}
                                    />

                                    {/* Design Elements Container */}
                                    <div className="absolute inset-0 overflow-hidden rounded-[2.5rem] z-20">
                                        {designElements.map((element) => (
                                            <div key={element.id}>
                                                <div
                                                    data-element-id={element.id}
                                                    ref={(el) => (elementRefs.current[element.id] = el)}
                                                    onClick={() => setSelectedElement(element.id)}
                                                    className={`absolute cursor-move select-none ${selectedElement === element.id ? 'ring-2 ring-purple-500 ring-offset-2' : ''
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
                                                            className="w-full h-full object-cover shadow-lg"
                                                            draggable={false}
                                                            style={getShapeStyles(element.clipShape)}
                                                        />
                                                    )}
                                                    {element.type === 'text' && (
                                                        <div
                                                            className="font-bold select-none"
                                                            style={{
                                                                fontSize: element.fontSize,
                                                                fontFamily: element.fontFamily,
                                                                color: element.color,
                                                                whiteSpace: 'nowrap',
                                                                lineHeight: '1',
                                                                textShadow: '1px 1px 2px rgba(0,0,0,0.1)'
                                                            }}
                                                        >
                                                            {element.content}
                                                        </div>
                                                    )}
                                                    {element.type === 'sticker' && (
                                                        <div className="text-6xl select-none">{element.content}</div>
                                                    )}
                                                </div>
                                            </div>
                                        ))}

                                        {/* Moveable controls */}
                                        <Moveable
                                            target={moveableTarget}
                                            draggable={true}
                                            resizable={true}
                                            rotatable={true}
                                            keepRatio={false}
                                            throttleDrag={0}
                                            throttleRotate={0}
                                            throttleResize={0}
                                            snappable={true}
                                            bounds={{ left: 0, top: 0, right: model.frameWidth, bottom: model.frameHeight }}
                                            onDrag={({ target, left, top }) => {
                                                target.style.left = `${left}px`;
                                                target.style.top = `${top}px`;
                                            }}
                                            onDragEnd={({ target }) => {
                                                if (!selectedElement) return;
                                                const left = parseFloat(target.style.left);
                                                const top = parseFloat(target.style.top);
                                                updateElement(selectedElement, { x: left, y: top });
                                            }}
                                            onResize={({ target, width, height, drag }) => {
                                                target.style.width = `${width}px`;
                                                target.style.height = `${height}px`;
                                                target.style.left = `${drag.left}px`;
                                                target.style.top = `${drag.top}px`;
                                            }}
                                            onResizeEnd={({ target }) => {
                                                if (!selectedElement) return;
                                                const width = parseFloat(target.style.width);
                                                const height = parseFloat(target.style.height);
                                                const left = parseFloat(target.style.left);
                                                const top = parseFloat(target.style.top);
                                                updateElement(selectedElement, { width, height, x: left, y: top, scale: 1 });
                                            }}
                                            onRotate={({ target, transform }) => {
                                                target.style.transform = transform;
                                            }}
                                            onRotateEnd={({ target }) => {
                                                if (!selectedElement) return;
                                                const transform = target.style.transform;
                                                const rotateMatch = transform.match(/rotate\(([^)]+)deg\)/);
                                                if (rotateMatch) {
                                                    const rotation = parseFloat(rotateMatch[1]);
                                                    updateElement(selectedElement, { rotation });
                                                }
                                            }}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="mt-6 text-center">
                                <p className="text-sm text-gray-600 mb-2">
                                    💡 <strong>Tip:</strong> Click elements to select • Drag to move • Use handles to resize & rotate
                                </p>
                                <div className="flex justify-center gap-4 text-xs text-gray-500">
                                    <span>📱 Model: {model.brand} {model.name}</span>
                                    <span>•</span>
                                    <span>🎨 Elements: {designElements.length}</span>
                                </div>
                            </div>
                        </Card>
                    </div>
                </div>
            </div>

            {/* Request New Model Dialog */}
            <Dialog open={showRequestForm} onClose={() => setShowRequestForm(false)} maxWidth="sm" fullWidth>
                <DialogTitle className="text-center font-bold text-2xl">
                    📱 Request New Phone Model
                </DialogTitle>
                <DialogContent>
                    <div className="space-y-4 p-4">
                        <p className="text-sm text-gray-600 text-center">
                            Can't find your phone model? Let us know and we'll add it!
                        </p>

                        <div>
                            <Label className="text-sm font-semibold mb-2 block">Brand *</Label>
                            <Input
                                value={requestBrand}
                                onChange={(e) => setRequestBrand(e.target.value)}
                                placeholder="e.g., Samsung, Apple, OnePlus"
                                className="border-2 border-purple-200"
                            />
                        </div>

                        <div>
                            <Label className="text-sm font-semibold mb-2 block">Model Name *</Label>
                            <Input
                                value={requestModel}
                                onChange={(e) => setRequestModel(e.target.value)}
                                placeholder="e.g., Galaxy S24, iPhone 15 Pro"
                                className="border-2 border-purple-200"
                            />
                        </div>

                        <div>
                            <Label className="text-sm font-semibold mb-2 block">Email (Optional)</Label>
                            <Input
                                type="email"
                                value={requestEmail}
                                onChange={(e) => setRequestEmail(e.target.value)}
                                placeholder="We'll notify you when it's added"
                                className="border-2 border-purple-200"
                            />
                        </div>

                        <div className="flex gap-3 pt-4">
                            <Button
                                onClick={() => setShowRequestForm(false)}
                                variant="outline"
                                className="flex-1"
                            >
                                Cancel
                            </Button>
                            <Button
                                onClick={handleRequestModel}
                                className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600"
                            >
                                Submit Request
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog >

            {/* Preview Modal - (keeping existing preview code) */}
            < Dialog open={showPreview} onClose={() => setShowPreview(false)} maxWidth="md" fullWidth >
                <DialogTitle className="text-center font-bold text-2xl bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                    🎉 Your Custom Phone Case
                </DialogTitle>
                <DialogContent>
                    <div className="flex flex-col items-center space-y-6 p-4">
                        {/*
                              Instead of manually scaling each element by 0.8,
                              we render at FULL SIZE (identical to the main canvas)
                              and use CSS transform: scale(0.8) on the wrapper.
                              This guarantees the preview matches the captured image exactly.
                            */}
                        <div
                            style={{
                                width: model.frameWidth * 0.8,
                                height: model.frameHeight * 0.8,
                                overflow: 'hidden',
                                borderRadius: '2rem',
                            }}
                        >
                            <div
                                className="relative shadow-2xl overflow-hidden"
                                style={{
                                    width: model.frameWidth,
                                    height: model.frameHeight,
                                    backgroundColor: caseColor,
                                    border: caseColor === 'transparent' ? '3px solid #e5e7eb' : 'none',
                                    borderRadius: '2.5rem',
                                    transform: 'scale(0.8)',
                                    transformOrigin: 'top left',
                                }}
                            >
                                {/* Phone Frame Outline */}
                                <div
                                    className="absolute border-[6px] border-gray-900 rounded-[2.5rem] pointer-events-none z-40"
                                    style={{ top: 0, left: 0, width: '100%', height: '100%' }}
                                />

                                {/* Camera Cutouts */}
                                <div className="absolute inset-0 pointer-events-none z-30">
                                    {(model.cameras || (model.camera ? [model.camera] : [])).map((cam: { flash?: { x: number, y: number, size: number }, x: number, y: number, width: number, height: number, borderRadius: string, type: string }, idx: number) => (
                                        <div
                                            key={idx}
                                            className="absolute bg-gradient-to-br from-gray-900 to-gray-950 border-2 border-gray-700 shadow-inner overflow-hidden"
                                            style={{
                                                left: cam.x,
                                                top: cam.y,
                                                width: cam.width,
                                                height: cam.height,
                                                borderRadius: cam.borderRadius,
                                            }}
                                        >
                                            {cam.type === 'triple-square' && (
                                                <div className="relative w-full h-full">
                                                    <div className="absolute top-[12%] left-[12%] w-[35%] h-[35%] bg-gray-950 rounded-full border-2 border-gray-600 shadow-lg">
                                                        <div className="absolute inset-[20%] bg-gradient-to-br from-gray-800 to-gray-900 rounded-full border border-gray-500" />
                                                        <div className="absolute top-[15%] left-[15%] w-[25%] h-[25%] bg-blue-400/30 rounded-full" />
                                                    </div>
                                                    <div className="absolute top-[12%] right-[12%] w-[35%] h-[35%] bg-gray-950 rounded-full border-2 border-gray-600 shadow-lg">
                                                        <div className="absolute inset-[20%] bg-gradient-to-br from-gray-800 to-gray-900 rounded-full border border-gray-500" />
                                                        <div className="absolute top-[15%] left-[15%] w-[25%] h-[25%] bg-blue-400/30 rounded-full" />
                                                    </div>
                                                    <div className="absolute bottom-[12%] left-[12%] w-[35%] h-[35%] bg-gray-950 rounded-full border-2 border-gray-600 shadow-lg">
                                                        <div className="absolute inset-[20%] bg-gradient-to-br from-gray-800 to-gray-900 rounded-full border border-gray-500" />
                                                        <div className="absolute top-[15%] left-[15%] w-[25%] h-[25%] bg-blue-400/30 rounded-full" />
                                                    </div>
                                                    {!cam.flash && <div className="absolute bottom-[18%] right-[18%] w-[20%] h-[20%] bg-gradient-to-br from-amber-200 to-amber-400 rounded-full border border-amber-500 opacity-80" />}
                                                </div>
                                            )}
                                            {cam.type === 'dual-diagonal' && (
                                                <div className="relative w-full h-full">
                                                    <div className="absolute top-[10%] left-[10%] w-[40%] h-[40%] bg-gray-950 rounded-full border-2 border-gray-600 shadow-lg">
                                                        <div className="absolute inset-[20%] bg-gradient-to-br from-gray-800 to-gray-900 rounded-full border border-gray-500" />
                                                        <div className="absolute top-[15%] left-[15%] w-[25%] h-[25%] bg-blue-400/30 rounded-full" />
                                                    </div>
                                                    <div className="absolute bottom-[10%] right-[10%] w-[40%] h-[40%] bg-gray-950 rounded-full border-2 border-gray-600 shadow-lg">
                                                        <div className="absolute inset-[20%] bg-gradient-to-br from-gray-800 to-gray-900 rounded-full border border-gray-500" />
                                                        <div className="absolute top-[15%] left-[15%] w-[25%] h-[25%] bg-blue-400/30 rounded-full" />
                                                    </div>
                                                    {!cam.flash && <div className="absolute top-[15%] right-[15%] w-[18%] h-[18%] bg-gradient-to-br from-amber-200 to-amber-400 rounded-full border border-amber-500 opacity-80" />}
                                                    <div className="absolute bottom-[18%] left-[18%] w-[10%] h-[10%] bg-gray-800 rounded-full border border-gray-600" />
                                                </div>
                                            )}
                                            {cam.type === 'triple-vertical' && (
                                                <div className="relative w-full h-full flex flex-col items-center justify-evenly py-[8%]">
                                                    {[0, 1, 2].map(i => (
                                                        <div key={i} className="w-[55%] aspect-square bg-gray-950 rounded-full border-2 border-gray-600 shadow-lg relative">
                                                            <div className="absolute inset-[20%] bg-gradient-to-br from-gray-800 to-gray-900 rounded-full border border-gray-500" />
                                                            <div className="absolute top-[15%] left-[15%] w-[25%] h-[25%] bg-blue-400/30 rounded-full" />
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                            {cam.type === 'quad-vertical' && (
                                                <div className="relative w-full h-full flex flex-col items-center justify-evenly py-[5%]">
                                                    {[0, 1, 2, 3].map(i => (
                                                        <div key={i} className="w-[50%] aspect-square bg-gray-950 rounded-full border-2 border-gray-600 shadow-lg relative">
                                                            <div className="absolute inset-[20%] bg-gradient-to-br from-gray-800 to-gray-900 rounded-full border border-gray-500" />
                                                            <div className="absolute top-[15%] left-[15%] w-[25%] h-[25%] bg-blue-400/30 rounded-full" />
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                            {cam.type === 'horizontal-bar' && (
                                                <div className="relative w-full h-full flex items-center justify-evenly px-[8%]">
                                                    <div className="w-[28%] aspect-square bg-gray-950 rounded-full border-2 border-gray-600 shadow-lg relative">
                                                        <div className="absolute inset-[20%] bg-gradient-to-br from-gray-800 to-gray-900 rounded-full border border-gray-500" />
                                                    </div>
                                                    <div className="w-[28%] aspect-square bg-gray-950 rounded-full border-2 border-gray-600 shadow-lg relative">
                                                        <div className="absolute inset-[20%] bg-gradient-to-br from-gray-800 to-gray-900 rounded-full border border-gray-500" />
                                                    </div>
                                                    {!cam.flash && <div className="w-[15%] aspect-square bg-gradient-to-br from-amber-200 to-amber-400 rounded-full border border-amber-500 opacity-80" />}
                                                </div>
                                            )}
                                            {cam.type === 'circular-module' && (
                                                <div className="relative w-full h-full">
                                                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[55%] h-[55%] bg-gray-950 rounded-full border-2 border-gray-600 shadow-lg">
                                                        <div className="absolute inset-[18%] bg-gradient-to-br from-gray-800 to-gray-900 rounded-full border border-gray-500" />
                                                        <div className="absolute top-[12%] left-[12%] w-[25%] h-[25%] bg-blue-400/30 rounded-full" />
                                                    </div>
                                                    <div className="absolute top-[8%] right-[8%] w-[28%] h-[28%] bg-gray-950 rounded-full border-2 border-gray-600 shadow-lg">
                                                        <div className="absolute inset-[22%] bg-gradient-to-br from-gray-800 to-gray-900 rounded-full border border-gray-500" />
                                                    </div>
                                                    {!cam.flash && <div className="absolute bottom-[12%] left-[12%] w-[18%] h-[18%] bg-gradient-to-br from-amber-200 to-amber-400 rounded-full border border-amber-500 opacity-80" />}
                                                </div>
                                            )}
                                            {!['triple-square', 'dual-diagonal', 'triple-vertical', 'quad-vertical', 'horizontal-bar', 'circular-module'].includes(cam.type) && (
                                                <div className="relative w-full h-full">
                                                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3/4 h-3/4 bg-slate-900 rounded-full border border-slate-700 opacity-50" />
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>

                                {/* Admin-configured Flash LEDs (for custom models only) */}
                                {(model.cameras || (model.camera ? [model.camera] : [])).map((cam: { flash?: { x: number, y: number, size: number } }, idx: number) => (
                                    cam.flash && (
                                        <div
                                            key={`flash-${idx}`}
                                            className="absolute rounded-full bg-gradient-to-br from-amber-200 to-amber-400 border border-amber-500 pointer-events-none z-30"
                                            style={{
                                                left: cam.flash.x,
                                                top: cam.flash.y,
                                                width: cam.flash.size,
                                                height: cam.flash.size,
                                            }}
                                        />
                                    )
                                ))}

                                {/* Design Elements - EXACT same rendering as main canvas */}
                                <div className="absolute inset-0 overflow-hidden rounded-[2.5rem] z-20">
                                    {designElements.map((element) => (
                                        <div
                                            key={element.id}
                                            className="absolute"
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
                                                <img src={element.content} alt="Design" className="w-full h-full object-cover shadow-lg" style={getShapeStyles(element.clipShape)} />
                                            )}
                                            {element.type === 'text' && (
                                                <div
                                                    className="font-bold"
                                                    style={{
                                                        fontSize: element.fontSize,
                                                        fontFamily: element.fontFamily,
                                                        color: element.color,
                                                        whiteSpace: 'nowrap',
                                                        lineHeight: '1',
                                                        textShadow: '1px 1px 2px rgba(0,0,0,0.1)'
                                                    }}
                                                >
                                                    {element.content}
                                                </div>
                                            )}
                                            {element.type === 'sticker' && (
                                                <div className="text-6xl">{element.content}</div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="space-y-3 w-full bg-gradient-to-br from-purple-50 to-pink-50 p-4 rounded-xl">
                            <div className="flex justify-between text-sm">
                                <span className="font-semibold text-gray-700">Model:</span>
                                <span className="text-gray-900">{model.brand} {model.name}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="font-semibold text-gray-700">Custom Elements:</span>
                                <span className="text-gray-900">{designElements.length} elements ({maxElementsForBasePrice} included)</span>
                            </div>
                            {extraElements > 0 && (
                                <div className="flex justify-between text-xs text-amber-600 font-medium">
                                    <span>Extra elements (+{extraElements}):</span>
                                    <span>{formatPrice(extraElements * perElementPrice)}</span>
                                </div>
                            )}
                            <div className="flex justify-between items-center border-t pt-3">
                                <span className="font-semibold text-gray-700 text-lg">Total Price:</span>
                                <div className="text-right">
                                    <span className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">{formatPrice(totalPrice)}</span>
                                    {extraElements === 0 && <p className="text-[10px] text-gray-500">Perfect! No extra cost.</p>}
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-3 w-full">
                            <Button
                                onClick={() => setShowPreview(false)}
                                variant="outline"
                                className="flex-1 border-2 border-purple-300"
                            >
                                Edit More
                            </Button>
                            <Button
                                onClick={handleBuy}
                                className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white shadow-lg"
                            >
                                <ShoppingCart className="mr-2 h-4 w-4" />
                                Buy Now
                            </Button>
                        </div>

                        <div className="flex gap-3 w-full">
                            {/* <Button
                                id="save-for-later-btn"
                                onClick={handleSaveForLater}
                                disabled={cartLoading} 
                                variant="outline"
                                className="flex-1 border-2 border-purple-300 text-purple-700 hover:bg-purple-50"
                            >
                                {cartLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Bookmark className="mr-2 h-4 w-4" />}
                                Save for Later
                            </Button> */}
                            <Button
                                id="add-to-cart-btn"
                                onClick={handleAddToCart}
                                disabled={cartLoading}
                                className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg"
                            >
                                {cartLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ShoppingCart className="mr-2 h-4 w-4" />}
                                {cartLoading ? 'Adding...' : 'Add to Cart'}
                            </Button>
                        </div>
                    </div>
                </DialogContent >
            </Dialog >
            {/* Shape Picker Dialog */}
            <Dialog open={showShapePicker} onClose={() => { setShowShapePicker(false); setPendingImage(null); }} maxWidth="sm" fullWidth>
                <DialogTitle className="text-center font-bold text-2xl">
                    🔷 Choose Image Shape
                </DialogTitle>
                <DialogContent>
                    <div className="space-y-4 p-2">
                        <p className="text-sm text-gray-600 text-center">
                            Select how your image should be shaped on the design
                        </p>

                        {/* Image Preview */}
                        {pendingImage && (
                            <div className="flex justify-center mb-2">
                                <div className="w-20 h-20 rounded-lg overflow-hidden border-2 border-purple-200 shadow-md">
                                    <img src={pendingImage} alt="Preview" className="w-full h-full object-cover" />
                                </div>
                            </div>
                        )}

                        {/* Shape Grid */}
                        <div className="grid grid-cols-3 gap-3">
                            {SHAPE_OPTIONS.map((shape) => (
                                <button
                                    key={shape.id}
                                    onClick={() => handleShapeSelected(shape.id)}
                                    className="group flex flex-col items-center p-4 rounded-xl border-2 border-gray-200 hover:border-purple-400 hover:bg-purple-50 transition-all hover:scale-105 hover:shadow-lg"
                                >
                                    {/* Shape preview with the uploaded image */}
                                    <div
                                        className="w-16 h-16 mb-2 overflow-hidden shadow-md bg-gradient-to-br from-purple-200 to-pink-200 flex items-center justify-center"
                                        style={{
                                            ...getShapeStyles(shape.id),
                                            ...(shape.id === 'none' || shape.id === 'rectangle' || shape.id === 'square'
                                                ? { borderRadius: shape.id === 'square' ? '4px' : shape.id === 'rectangle' ? '4px' : '0px' }
                                                : {})
                                        }}
                                    >
                                        {pendingImage ? (
                                            <img src={pendingImage} alt={shape.name} className="w-full h-full object-cover" />
                                        ) : (
                                            <span className="text-3xl">{shape.icon}</span>
                                        )}
                                    </div>
                                    <span className="text-sm font-medium text-gray-700 group-hover:text-purple-700">{shape.name}</span>
                                </button>
                            ))}
                        </div>

                        <div className="flex gap-3 pt-2">
                            <Button
                                onClick={() => { setShowShapePicker(false); setPendingImage(null); }}
                                variant="outline"
                                className="flex-1 border-2 border-gray-300"
                            >
                                Cancel
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </div >
    );
}
