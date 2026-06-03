import { useState, useEffect, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    Smartphone,
    Shirt,
    Save,
    Trash2,
    Plus,
    Maximize,
    Move,
    Camera,
    CheckCircle,
    Loader2,
    ArrowLeft,
    MousePointer2,
    Zap,
} from "lucide-react";
import { API_ENDPOINTS, getAuthHeaders } from "@/constants/apiConstants";
import AdminNavbar from "@/components/admin/AdminNavbar";
import { useLanguage } from "@/contexts/LanguageContext";
import { useLocation, useNavigate } from "react-router-dom";
import { useToast } from "@/components/ui/use-toast";
import Moveable from "react-moveable";

interface FlashConfig {
    x: number;
    y: number;
    size: number;
}

interface CameraConfig {
    type: string;
    x: number;
    y: number;
    width: number;
    height: number;
    borderRadius: string;
    label?: string;
    flash?: FlashConfig;
}

interface FrameConfig {
    type: "phone-case" | "t-shirt";
    brand: string;
    modelName: string;
    frameWidth: number;
    frameHeight: number;
    printArea: {
        x: number;
        y: number;
        width: number;
        height: number;
    };
    cameras: CameraConfig[];
}

export default function FrameBuilder() {
    const location = useLocation();
    const navigate = useNavigate();
    const { toast } = useToast();
    const { t } = useLanguage();
    const queryParams = new URLSearchParams(location.search);
    const requestId = queryParams.get("requestId");
    const initialBrand = queryParams.get("brand") || "";
    const initialModel = queryParams.get("model") || "";

    const [loading, setLoading] = useState(false);
    const [config, setConfig] = useState<FrameConfig>({
        type: "phone-case",
        brand: initialBrand,
        modelName: initialModel,
        frameWidth: 350,
        frameHeight: 700,
        printArea: { x: 0, y: 0, width: 350, height: 700 },
        cameras: [
            {
                type: "triple-square",
                x: 30,
                y: 30,
                width: 90,
                height: 90,
                borderRadius: "20px",
                label: "Main Module"
            }
        ],
    });

    const [activeEditType, setActiveEditType] = useState<"camera" | "printArea" | null>(null);
    const [activeCameraIndex, setActiveCameraIndex] = useState<number>(0);

    const cameraRefs = useRef<(HTMLDivElement | null)[]>([]);
    const printAreaRef = useRef<HTMLDivElement>(null);
    const frameContainerRef = useRef<HTMLDivElement>(null);

    const addCamera = () => {
        const newCamera: CameraConfig = {
            type: "custom",
            x: 50,
            y: 50,
            width: 50,
            height: 50,
            borderRadius: "50%",
            label: `Camera ${config.cameras.length + 1}`
        };
        setConfig(prev => ({
            ...prev,
            cameras: [...prev.cameras, newCamera]
        }));
        setActiveCameraIndex(config.cameras.length);
        setActiveEditType('camera');
    };

    const removeCamera = (index: number) => {
        if (config.cameras.length <= 1) return;
        const newCameras = [...config.cameras];
        newCameras.splice(index, 1);
        setConfig(prev => ({ ...prev, cameras: newCameras }));
        setActiveCameraIndex(0);
    };

    const handleSave = async () => {
        setLoading(true);
        try {
            const res = await fetch(API_ENDPOINTS.DEVICE_MODELS.BASE, {
                method: "POST",
                headers: getAuthHeaders(),
                body: JSON.stringify({ ...config, requestId }),
            });
            const data = await res.json();
            if (data.success) {
                toast({
                    title: t('admin.builder.success'),
                    description: t('admin.builder.published'),
                });
                navigate("/admin/model-requests");
            } else {
                toast({
                    title: t('admin.builder.error'),
                    description: data.message || t('admin.builder.saveFailed'),
                    variant: "destructive",
                });
            }
        } catch (err) {
            console.error(err);
            toast({
                title: t('admin.builder.error'),
                description: t('admin.builder.somethingWrong'),
                variant: "destructive",
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-7xl mx-auto p-4 lg:p-8 bg-gradient-to-br from-slate-50 to-indigo-50 min-h-screen">
            <div className="flex items-center gap-4 mb-6">
                <Button variant="ghost" onClick={() => navigate(-1)} className="rounded-full">
                    <ArrowLeft className="w-5 h-5 mr-2" /> {t('admin.builder.back')}
                </Button>
                <div>
                    <h1 className="text-xl sm:text-3xl lg:text-4xl font-extrabold text-gray-900">
                        🛠️ {t('admin.builder.title')}
                    </h1>
                    <p className="text-gray-500">
                        {t('admin.builder.subtitle')}
                    </p>
                </div>
            </div>

            <AdminNavbar />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8">
                {/* SETTINGS PANEL */}
                <div className="col-span-1 lg:col-span-4 space-y-6">
                    <Card className="rounded-3xl border-0 shadow-xl overflow-hidden border-t-4 border-indigo-500 sticky top-8 max-h-[90vh] overflow-y-auto">
                        <CardContent className="p-6">
                            <Tabs
                                value={config.type}
                                onValueChange={(val: string) => {
                                    const type = val as "phone-case" | "t-shirt";
                                    if (type === "t-shirt") {
                                        setConfig({
                                            type,
                                            brand: "Generic",
                                            modelName: "T-Shirt",
                                            frameWidth: 600,
                                            frameHeight: 600,
                                            printArea: { x: 150, y: 150, width: 300, height: 300 },
                                            cameras: [],
                                        });
                                    } else {
                                        setConfig({
                                            type,
                                            brand: initialBrand,
                                            modelName: initialModel,
                                            frameWidth: 350,
                                            frameHeight: 700,
                                            printArea: { x: 0, y: 0, width: 350, height: 700 },
                                            cameras: [
                                                {
                                                    type: "triple-square",
                                                    x: 30,
                                                    y: 30,
                                                    width: 90,
                                                    height: 90,
                                                    borderRadius: "20px",
                                                    label: "Main Module"
                                                }
                                            ],
                                        });
                                    }
                                }}
                            >
                                <TabsList className="grid w-full grid-cols-2 mb-6 p-1 bg-slate-100 rounded-xl">
                                    <TabsTrigger value="phone-case" className="rounded-lg">
                                        <Smartphone className="w-4 h-4 mr-2" /> {t('admin.builder.phone')}
                                    </TabsTrigger>
                                    {/* <TabsTrigger value="t-shirt" className="rounded-lg">
                                        <Shirt className="w-4 h-4 mr-2" /> T-Shirt
                                    </TabsTrigger> */}
                                </TabsList>

                                <div className="space-y-4">
                                    {/* BASIC INFO */}
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label>{t('admin.builder.brand')}</Label>
                                            <Input
                                                value={config.brand}
                                                onChange={(e) =>
                                                    setConfig({ ...config, brand: e.target.value })
                                                }
                                                placeholder="e.g. Samsung"
                                                className="rounded-xl border-slate-200"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>{t('admin.builder.modelName')}</Label>
                                            <Input
                                                value={config.modelName}
                                                onChange={(e) =>
                                                    setConfig({ ...config, modelName: e.target.value })
                                                }
                                                placeholder="e.g. S24 Ultra"
                                                className="rounded-xl border-slate-200"
                                            />
                                        </div>
                                    </div>

                                    {/* DIMENSIONS */}
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label>{t('admin.builder.frameWidth')}</Label>
                                            <Input
                                                type="number"
                                                value={config.frameWidth}
                                                onChange={(e) =>
                                                    setConfig({
                                                        ...config,
                                                        frameWidth: Number(e.target.value),
                                                    })
                                                }
                                                className="rounded-xl border-slate-200"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>{t('admin.builder.frameHeight')}</Label>
                                            <Input
                                                type="number"
                                                value={config.frameHeight}
                                                onChange={(e) =>
                                                    setConfig({
                                                        ...config,
                                                        frameHeight: Number(e.target.value),
                                                    })
                                                }
                                                className="rounded-xl border-slate-200"
                                            />
                                        </div>
                                    </div>

                                    {/* PRINT AREA */}
                                    <div
                                        className={`p-4 rounded-2xl border transition-all cursor-pointer ${activeEditType === 'printArea' ? 'bg-indigo-100 border-indigo-400' : 'bg-slate-50 border-slate-100'}`}
                                        onClick={() => setActiveEditType('printArea')}
                                    >
                                        <div className="flex items-center justify-between mb-2">
                                            <div className="flex items-center gap-2 text-indigo-700 font-semibold ">
                                                <Maximize className="w-4 h-4" /> {t('admin.builder.printArea')}
                                            </div>
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                className="h-6 text-[10px] px-2 rounded-lg bg-white"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setConfig({ ...config, printArea: { x: 0, y: 0, width: config.frameWidth, height: config.frameHeight } });
                                                }}
                                            >
                                                {t('admin.builder.fullFrame')}
                                            </Button>
                                            {activeEditType === 'printArea' && <Badge className="bg-indigo-600">{t('admin.builder.active')}</Badge>}
                                        </div>
                                        <div className="grid grid-cols-4 gap-2">
                                            <div className="space-y-1">
                                                <Label className="text-[10px]">X</Label>
                                                <Input type="number" value={config.printArea.x} onChange={(e) => setConfig({ ...config, printArea: { ...config.printArea, x: Number(e.target.value) } })} className="h-8 text-xs" />
                                            </div>
                                            <div className="space-y-1">
                                                <Label className="text-[10px]">Y</Label>
                                                <Input type="number" value={config.printArea.y} onChange={(e) => setConfig({ ...config, printArea: { ...config.printArea, y: Number(e.target.value) } })} className="h-8 text-xs" />
                                            </div>
                                            <div className="space-y-1">
                                                <Label className="text-[10px]">W</Label>
                                                <Input type="number" value={config.printArea.width} onChange={(e) => setConfig({ ...config, printArea: { ...config.printArea, width: Number(e.target.value) } })} className="h-8 text-xs" />
                                            </div>
                                            <div className="space-y-1">
                                                <Label className="text-[10px]">H</Label>
                                                <Input type="number" value={config.printArea.height} onChange={(e) => setConfig({ ...config, printArea: { ...config.printArea, height: Number(e.target.value) } })} className="h-8 text-xs" />
                                            </div>
                                        </div>
                                    </div>

                                    {/* MULTIPLE CAMERAS - Only for phone cases */}
                                    {config.type === "phone-case" && (
                                        <div className="space-y-3">
                                            <div className="flex items-center justify-between">
                                                <Label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                                                    <Camera className="w-4 h-4" /> {t('admin.builder.cameraCutouts')} ({config.cameras.length})
                                                </Label>
                                                <Button size="sm" variant="outline" className="h-7 text-xs gap-1 rounded-lg border-indigo-200 text-indigo-700 hover:bg-indigo-50" onClick={addCamera}>
                                                    <Plus className="w-3 h-3" /> {t('admin.builder.addComponent')}
                                                </Button>
                                            </div>

                                            <div className="space-y-2">
                                                {config.cameras.map((cam, idx) => (
                                                    <div
                                                        key={idx}
                                                        className={`p-3 rounded-xl border transition-all cursor-pointer ${activeEditType === 'camera' && activeCameraIndex === idx ? 'bg-amber-100 border-amber-400' : 'bg-white border-slate-200'}`}
                                                        onClick={() => {
                                                            setActiveEditType('camera');
                                                            setActiveCameraIndex(idx);
                                                        }}
                                                    >
                                                        <div className="flex items-center justify-between mb-2">
                                                            <Input
                                                                value={cam.label || `Camera ${idx + 1}`}
                                                                onChange={(e) => {
                                                                    const newCams = [...config.cameras];
                                                                    newCams[idx].label = e.target.value;
                                                                    setConfig({ ...config, cameras: newCams });
                                                                }}
                                                                className="h-6 w-3/4 border-0 bg-transparent font-bold text-xs p-0 focus-visible:ring-0"
                                                            />
                                                            <Button
                                                                size="icon"
                                                                variant="ghost"
                                                                className="h-6 w-6 text-slate-400 hover:text-red-500"
                                                                onClick={(e) => { e.stopPropagation(); removeCamera(idx); }}
                                                            >
                                                                <Trash2 className="w-3 h-3" />
                                                            </Button>
                                                        </div>

                                                        {activeCameraIndex === idx && activeEditType === 'camera' && (
                                                            <div className="space-y-3 mt-2 animate-in fade-in slide-in-from-top-1">
                                                                <div className="grid grid-cols-2 gap-2">
                                                                    <div className="space-y-1">
                                                                        <Label className="text-[10px]">{t('admin.builder.type')}</Label>
                                                                        <select
                                                                            className="w-full h-8 text-xs rounded border border-slate-200 px-1 bg-white"
                                                                            value={cam.type}
                                                                            onChange={(e) => {
                                                                                const newCams = [...config.cameras];
                                                                                newCams[idx].type = e.target.value;
                                                                                setConfig({ ...config, cameras: newCams });
                                                                            }}
                                                                        >
                                                                            <option value="custom">{t('admin.builder.roundCircle')}</option>
                                                                            <option value="triple-square">{t('admin.builder.squareModule')}</option>
                                                                            <option value="dual-diagonal">{t('admin.builder.dualDiagonal')}</option>
                                                                            <option value="triple-vertical">{t('admin.builder.verticalArray')}</option>
                                                                            <option value="quad-vertical">{t('admin.builder.quadArray')}</option>
                                                                            <option value="horizontal-bar">{t('admin.builder.horizontalBar')}</option>
                                                                            <option value="circular-module">{t('admin.builder.circularModule')}</option>
                                                                        </select>
                                                                    </div>
                                                                    <div className="space-y-1">
                                                                        <Label className="text-[10px]">{t('admin.builder.cornerRadius')}</Label>
                                                                        <Input
                                                                            value={cam.borderRadius}
                                                                            onChange={(e) => {
                                                                                const newCams = [...config.cameras];
                                                                                newCams[idx].borderRadius = e.target.value;
                                                                                setConfig({ ...config, cameras: newCams });
                                                                            }}
                                                                            className="h-8 text-xs"
                                                                            placeholder="50% or 10px"
                                                                        />
                                                                    </div>
                                                                </div>
                                                                <div className="grid grid-cols-4 gap-2">
                                                                    <div className="space-y-1">
                                                                        <Label className="text-[10px]">X</Label>
                                                                        <Input type="number" value={cam.x} onChange={(e) => {
                                                                            const newCams = [...config.cameras];
                                                                            newCams[idx].x = Number(e.target.value);
                                                                            setConfig({ ...config, cameras: newCams });
                                                                        }} className="h-7 text-xs px-1" />
                                                                    </div>
                                                                    <div className="space-y-1">
                                                                        <Label className="text-[10px]">Y</Label>
                                                                        <Input type="number" value={cam.y} onChange={(e) => {
                                                                            const newCams = [...config.cameras];
                                                                            newCams[idx].y = Number(e.target.value);
                                                                            setConfig({ ...config, cameras: newCams });
                                                                        }} className="h-7 text-xs px-1" />
                                                                    </div>
                                                                    <div className="space-y-1">
                                                                        <Label className="text-[10px]">W</Label>
                                                                        <Input type="number" value={cam.width} onChange={(e) => {
                                                                            const newCams = [...config.cameras];
                                                                            newCams[idx].width = Number(e.target.value);
                                                                            setConfig({ ...config, cameras: newCams });
                                                                        }} className="h-7 text-xs px-1" />
                                                                    </div>
                                                                    <div className="space-y-1">
                                                                        <Label className="text-[10px]">H</Label>
                                                                        <Input type="number" value={cam.height} onChange={(e) => {
                                                                            const newCams = [...config.cameras];
                                                                            newCams[idx].height = Number(e.target.value);
                                                                            setConfig({ ...config, cameras: newCams });
                                                                        }} className="h-7 text-xs px-1" />
                                                                    </div>
                                                                </div>

                                                                {/* FLASH CONTROLS */}
                                                                <div className="border-t border-slate-200 pt-3 mt-2">
                                                                    <div className="flex items-center justify-between mb-2">
                                                                        <Label className="text-[10px] font-bold flex items-center gap-1 text-amber-700">
                                                                            <Zap className="w-3 h-3" /> {t('admin.builder.flashLed')}
                                                                        </Label>
                                                                        <Button
                                                                            size="sm"
                                                                            variant={cam.flash ? "default" : "outline"}
                                                                            className={`h-6 text-[10px] px-2 rounded-lg ${cam.flash ? 'bg-amber-500 hover:bg-amber-600 text-white' : 'border-amber-300 text-amber-700'}`}
                                                                            onClick={(e) => {
                                                                                e.stopPropagation();
                                                                                const newCams = [...config.cameras];
                                                                                if (cam.flash) {
                                                                                    delete newCams[idx].flash;
                                                                                } else {
                                                                                    newCams[idx].flash = {
                                                                                        x: cam.x + cam.width + 10,
                                                                                        y: cam.y + 10,
                                                                                        size: 16,
                                                                                    };
                                                                                }
                                                                                setConfig({ ...config, cameras: newCams });
                                                                            }}
                                                                        >
                                                                            {cam.flash ? t('admin.builder.flashEnabled') : t('admin.builder.addFlash')}
                                                                        </Button>
                                                                    </div>
                                                                    {cam.flash && (
                                                                        <div className="grid grid-cols-3 gap-2 animate-in fade-in slide-in-from-top-1">
                                                                            <div className="space-y-1">
                                                                                <Label className="text-[10px]">X</Label>
                                                                                <Input type="number" value={cam.flash.x} onChange={(e) => {
                                                                                    const newCams = [...config.cameras];
                                                                                    newCams[idx].flash = { ...newCams[idx].flash!, x: Number(e.target.value) };
                                                                                    setConfig({ ...config, cameras: newCams });
                                                                                }} className="h-7 text-xs px-1" />
                                                                            </div>
                                                                            <div className="space-y-1">
                                                                                <Label className="text-[10px]">Y</Label>
                                                                                <Input type="number" value={cam.flash.y} onChange={(e) => {
                                                                                    const newCams = [...config.cameras];
                                                                                    newCams[idx].flash = { ...newCams[idx].flash!, y: Number(e.target.value) };
                                                                                    setConfig({ ...config, cameras: newCams });
                                                                                }} className="h-7 text-xs px-1" />
                                                                            </div>
                                                                            <div className="space-y-1">
                                                                                <Label className="text-[10px]">{t('admin.builder.size')}</Label>
                                                                                <Input type="number" value={cam.flash.size} onChange={(e) => {
                                                                                    const newCams = [...config.cameras];
                                                                                    newCams[idx].flash = { ...newCams[idx].flash!, size: Number(e.target.value) };
                                                                                    setConfig({ ...config, cameras: newCams });
                                                                                }} className="h-7 text-xs px-1" />
                                                                            </div>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    <Button
                                        onClick={handleSave}
                                        disabled={loading || !config.brand || !config.modelName}
                                        className="w-full h-12 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg flex items-center justify-center gap-2 mt-6"
                                    >
                                        {loading ? (
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                        ) : (
                                            <Save className="w-4 h-4" />
                                        )}
                                        {t('admin.builder.publish')}
                                    </Button>
                                </div>
                            </Tabs>
                        </CardContent>
                    </Card>
                </div>

                {/* PREVIEW PANEL */}
                <div className="col-span-1 lg:col-span-8 flex flex-col items-center">
                    <div className="w-full mb-4 flex justify-between items-center px-4">
                        <div className="flex items-center gap-2">
                            <Label className="text-lg font-bold text-slate-700">{t('admin.builder.liveWorkspace')}</Label>
                            <Badge variant="secondary" className="bg-amber-100 text-amber-700">{t('admin.builder.visualMode')}</Badge>
                        </div>
                        <p className="text-[10px] text-slate-400 italic hidden md:flex items-center gap-1">
                            <MousePointer2 className="w-3 h-3" /> {t('admin.builder.dragHint')}
                        </p>
                    </div>

                    <Card className="w-full max-w-[800px] aspect-[4/5] flex items-center justify-center bg-white/50 backdrop-blur rounded-[3rem] border-0 shadow-2xl relative overflow-hidden group">
                        <div className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:20px_20px] opacity-30" />

                        <div
                            ref={frameContainerRef}
                            className={`relative bg-white shadow-2xl transition-all duration-300 ${config.type === 'phone-case' ? 'border-2 border-slate-200' : 'border border-slate-100'}`}
                            style={{
                                width: config.frameWidth,
                                height: config.frameHeight,
                                borderRadius: config.type === 'phone-case' ? "40px" : "8px",
                            }}
                        >
                            {/* Frame Border UI - Only for phones */}
                            {config.type === 'phone-case' && (
                                <div className="absolute inset-1 border-[4px] border-slate-900 rounded-[38px] pointer-events-none z-40 opacity-20" />
                            )}

                            {/* Multiple Camera Components */}
                            {config.cameras.map((cam, idx) => (
                                <div key={idx} className="relative">
                                    <div
                                        ref={el => cameraRefs.current[idx] = el}
                                        className={`absolute bg-slate-800 border-2 flex flex-col items-center justify-center transition-all ${activeEditType === 'camera' && activeCameraIndex === idx
                                            ? 'ring-4 ring-amber-400 z-30 border-white shadow-2xl scale-105'
                                            : 'border-slate-700 z-20'
                                            }`}
                                        style={{
                                            left: cam.x,
                                            top: cam.y,
                                            width: cam.width,
                                            height: cam.height,
                                            borderRadius: cam.borderRadius,
                                            cursor: 'move'
                                        }}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setActiveEditType('camera');
                                            setActiveCameraIndex(idx);
                                        }}
                                    >
                                        <Camera className={`text-slate-200 opacity-20 ${cam.width < 40 ? 'w-3 h-3' : 'w-1/2 h-1/2'}`} />
                                        {cam.label && cam.width > 60 && (
                                            <span className="text-[8px] text-white/40 mt-1 uppercase font-bold truncate px-1 w-full text-center">
                                                {cam.label}
                                            </span>
                                        )}
                                    </div>

                                    {/* Flash LED element on canvas - draggable */}
                                    {cam.flash && (
                                        <div
                                            className={`absolute rounded-full bg-gradient-to-br from-amber-300 to-amber-500 border-2 border-amber-600 shadow-lg cursor-move flex items-center justify-center transition-shadow ${activeEditType === 'camera' && activeCameraIndex === idx
                                                ? 'ring-4 ring-amber-400 ring-offset-2 shadow-amber-400/50 shadow-xl'
                                                : 'hover:ring-2 hover:ring-amber-300'
                                                }`}
                                            style={{
                                                left: cam.flash.x,
                                                top: cam.flash.y,
                                                width: Math.max(cam.flash.size, 20),
                                                height: Math.max(cam.flash.size, 20),
                                                zIndex: 35,
                                            }}
                                            title="⚡ Flash LED - Drag to reposition"
                                            onMouseDown={(e) => {
                                                e.stopPropagation();
                                                e.preventDefault();
                                                setActiveEditType('camera');
                                                setActiveCameraIndex(idx);
                                                const startX = e.clientX;
                                                const startY = e.clientY;
                                                const startLeft = cam.flash!.x;
                                                const startTop = cam.flash!.y;
                                                const onMouseMove = (ev: MouseEvent) => {
                                                    const dx = ev.clientX - startX;
                                                    const dy = ev.clientY - startY;
                                                    const newCams = [...config.cameras];
                                                    newCams[idx] = {
                                                        ...newCams[idx],
                                                        flash: {
                                                            ...newCams[idx].flash!,
                                                            x: Math.round(startLeft + dx),
                                                            y: Math.round(startTop + dy),
                                                        },
                                                    };
                                                    setConfig(prev => ({ ...prev, cameras: newCams }));
                                                };
                                                const onMouseUp = () => {
                                                    document.removeEventListener('mousemove', onMouseMove);
                                                    document.removeEventListener('mouseup', onMouseUp);
                                                };
                                                document.addEventListener('mousemove', onMouseMove);
                                                document.addEventListener('mouseup', onMouseUp);
                                            }}
                                        >
                                            <Zap className="w-3 h-3 text-white drop-shadow" />
                                            {activeEditType === 'camera' && activeCameraIndex === idx && (
                                                <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-[8px] font-bold text-amber-600 whitespace-nowrap bg-white/90 px-1 rounded shadow-sm">
                                                    FLASH
                                                </span>
                                            )}
                                        </div>
                                    )}

                                    {activeEditType === 'camera' && activeCameraIndex === idx && (
                                        <Moveable
                                            target={cameraRefs.current[idx]}
                                            draggable={true}
                                            resizable={true}
                                            snappable={true}
                                            elementGuidelines={[frameContainerRef.current!]}
                                            onDrag={({ target, left, top }) => {
                                                target.style.left = `${left}px`;
                                                target.style.top = `${top}px`;
                                                const newCams = [...config.cameras];
                                                newCams[idx].x = left;
                                                newCams[idx].y = top;
                                                setConfig(prev => ({ ...prev, cameras: newCams }));
                                            }}
                                            onResize={({ target, width, height, drag }) => {
                                                target.style.width = `${width}px`;
                                                target.style.height = `${height}px`;
                                                target.style.left = `${drag.left}px`;
                                                target.style.top = `${drag.top}px`;
                                                const newCams = [...config.cameras];
                                                newCams[idx].width = width;
                                                newCams[idx].height = height;
                                                newCams[idx].x = drag.left;
                                                newCams[idx].y = drag.top;
                                                setConfig(prev => ({ ...prev, cameras: newCams }));
                                            }}
                                        />
                                    )}
                                </div>
                            ))}

                            {/* Design Print Zone */}
                            <div
                                ref={printAreaRef}
                                className={`absolute border-2 border-dashed flex items-center justify-center overflow-hidden cursor-move transition-all ${activeEditType === 'printArea'
                                    ? 'border-indigo-600 bg-indigo-500/10 ring-4 ring-indigo-400 z-30'
                                    : 'border-indigo-400 bg-indigo-50/20 z-10'
                                    }`}
                                style={{
                                    left: config.printArea.x,
                                    top: config.printArea.y,
                                    width: config.printArea.width,
                                    height: config.printArea.height,
                                }}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setActiveEditType('printArea');
                                }}
                            >
                                <div className="text-center opacity-40">
                                    <Badge className="bg-indigo-600 pointer-events-none scale-75">{t('admin.builder.printArea')}</Badge>
                                </div>
                            </div>

                            {activeEditType === 'printArea' && (
                                <Moveable
                                    target={printAreaRef}
                                    draggable={true}
                                    resizable={true}
                                    snappable={true}
                                    elementGuidelines={[frameContainerRef.current!]}
                                    onDrag={({ target, left, top }) => {
                                        target.style.left = `${left}px`;
                                        target.style.top = `${top}px`;
                                        setConfig(prev => ({
                                            ...prev,
                                            printArea: { ...prev.printArea, x: left, y: top }
                                        }));
                                    }}
                                    onResize={({ target, width, height, drag }) => {
                                        target.style.width = `${width}px`;
                                        target.style.height = `${height}px`;
                                        target.style.left = `${drag.left}px`;
                                        target.style.top = `${drag.top}px`;
                                        setConfig(prev => ({
                                            ...prev,
                                            printArea: {
                                                ...prev.printArea,
                                                width,
                                                height,
                                                x: drag.left,
                                                y: drag.top
                                            }
                                        }));
                                    }}
                                />
                            )}

                            {/* Device Info (Bottom) */}
                            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-[10px] font-bold text-slate-300 uppercase tracking-widest pointer-events-none text-center">
                                {config.brand} <br /> {config.modelName}
                            </div>
                        </div>
                    </Card>

                    {/* STATS */}
                    <div className="mt-8 grid grid-cols-3 gap-2 sm:gap-4 w-full px-4" onClick={() => setActiveEditType(null)}>
                        <div className="p-4 bg-white rounded-2xl shadow-sm border border-slate-100">
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">{t('admin.builder.aspect')}</p>
                            <p className="text-lg font-black text-slate-800">
                                {(config.frameWidth / config.frameHeight).toFixed(2)}
                            </p>
                        </div>
                        <div className="p-4 bg-white rounded-2xl shadow-sm border border-slate-100">
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">{t('admin.builder.lenses')}</p>
                            <p className="text-lg font-black text-slate-800">
                                ×{config.cameras.length}
                            </p>
                        </div>
                        <div className="p-4 bg-white rounded-2xl shadow-sm border border-slate-100">
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">{t('admin.builder.printPercent')}</p>
                            <p className="text-lg font-black text-slate-800">
                                {((config.printArea.width * config.printArea.height) /
                                    (config.frameWidth * config.frameHeight) * 100).toFixed(0)}%
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
