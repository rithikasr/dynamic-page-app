import { useState, useEffect } from "react";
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
} from "lucide-react";
import { API_ENDPOINTS, getAuthHeaders } from "@/constants/apiConstants";
import AdminNavbar from "@/components/admin/AdminNavbar";
import { useLocation, useNavigate } from "react-router-dom";
import { useToast } from "@/components/ui/use-toast";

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
    camera?: {
        type: string;
        x: number;
        y: number;
        width: number;
        height: number;
        borderRadius: string;
    };
}

export default function FrameBuilder() {
    const location = useLocation();
    const navigate = useNavigate();
    const { toast } = useToast();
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
        printArea: { x: 25, y: 125, width: 300, height: 500 },
        camera: {
            type: "triple-square",
            x: 30,
            y: 30,
            width: 90,
            height: 90,
            borderRadius: "20px",
        },
    });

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
                    title: "Success",
                    description: "Frame configuration published successfully!",
                });
                navigate("/admin/model-requests");
            } else {
                toast({
                    title: "Error",
                    description: data.message || "Failed to save configuration",
                    variant: "destructive",
                });
            }
        } catch (err) {
            console.error(err);
            toast({
                title: "Error",
                description: "Something went wrong",
                variant: "destructive",
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-7xl mx-auto p-8 bg-gradient-to-br from-slate-50 to-indigo-50 min-h-screen">
            <div className="flex items-center gap-4 mb-6">
                <Button variant="ghost" onClick={() => navigate(-1)} className="rounded-full">
                    <ArrowLeft className="w-5 h-5 mr-2" /> Back
                </Button>
                <div>
                    <h1 className="text-4xl font-extrabold text-gray-900">
                        🛠️ Frame Builder
                    </h1>
                    <p className="text-gray-500">
                        Design and publish product frames for the customizer
                    </p>
                </div>
            </div>

            <AdminNavbar />

            <div className="grid grid-cols-12 gap-8 mt-8">
                {/* SETTINGS PANEL */}
                <div className="col-span-12 lg:col-span-4 space-y-6">
                    <Card className="rounded-3xl border-0 shadow-xl overflow-hidden border-t-4 border-indigo-500">
                        <CardContent className="p-6">
                            <Tabs
                                defaultValue={config.type}
                                onValueChange={(val: any) =>
                                    setConfig({ ...config, type: val })
                                }
                            >
                                <TabsList className="grid w-full grid-cols-2 mb-6 p-1 bg-slate-100 rounded-xl">
                                    <TabsTrigger value="phone-case" className="rounded-lg">
                                        <Smartphone className="w-4 h-4 mr-2" /> Phone
                                    </TabsTrigger>
                                    <TabsTrigger value="t-shirt" className="rounded-lg">
                                        <Shirt className="w-4 h-4 mr-2" /> T-Shirt
                                    </TabsTrigger>
                                </TabsList>

                                <div className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label>Brand</Label>
                                            <Input
                                                value={config.brand}
                                                onChange={(e) =>
                                                    setConfig({ ...config, brand: e.target.value })
                                                }
                                                placeholder="e.g. Apple"
                                                className="rounded-xl border-slate-200"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Model Name</Label>
                                            <Input
                                                value={config.modelName}
                                                onChange={(e) =>
                                                    setConfig({ ...config, modelName: e.target.value })
                                                }
                                                placeholder="e.g. iPhone 16"
                                                className="rounded-xl border-slate-200"
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label>Frame Width (px)</Label>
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
                                            <Label>Frame Height (px)</Label>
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

                                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-4">
                                        <div className="flex items-center gap-2 text-indigo-700 font-semibold mb-2">
                                            <Maximize className="w-4 h-4" /> Print Area Setup
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-1">
                                                <Label className="text-xs">Left Offset (X)</Label>
                                                <Input
                                                    type="number"
                                                    value={config.printArea.x}
                                                    onChange={(e) =>
                                                        setConfig({
                                                            ...config,
                                                            printArea: {
                                                                ...config.printArea,
                                                                x: Number(e.target.value),
                                                            },
                                                        })
                                                    }
                                                    className="h-9 rounded-lg"
                                                />
                                            </div>
                                            <div className="space-y-1">
                                                <Label className="text-xs">Top Offset (Y)</Label>
                                                <Input
                                                    type="number"
                                                    value={config.printArea.y}
                                                    onChange={(e) =>
                                                        setConfig({
                                                            ...config,
                                                            printArea: {
                                                                ...config.printArea,
                                                                y: Number(e.target.value),
                                                            },
                                                        })
                                                    }
                                                    className="h-9 rounded-lg"
                                                />
                                            </div>
                                            <div className="space-y-1">
                                                <Label className="text-xs">Width</Label>
                                                <Input
                                                    type="number"
                                                    value={config.printArea.width}
                                                    onChange={(e) =>
                                                        setConfig({
                                                            ...config,
                                                            printArea: {
                                                                ...config.printArea,
                                                                width: Number(e.target.value),
                                                            },
                                                        })
                                                    }
                                                    className="h-9 rounded-lg"
                                                />
                                            </div>
                                            <div className="space-y-1">
                                                <Label className="text-xs">Height</Label>
                                                <Input
                                                    type="number"
                                                    value={config.printArea.height}
                                                    onChange={(e) =>
                                                        setConfig({
                                                            ...config,
                                                            printArea: {
                                                                ...config.printArea,
                                                                height: Number(e.target.value),
                                                            },
                                                        })
                                                    }
                                                    className="h-9 rounded-lg"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {config.type === "phone-case" && config.camera && (
                                        <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100 space-y-4">
                                            <div className="flex items-center gap-2 text-amber-700 font-semibold mb-2">
                                                <Camera className="w-4 h-4" /> Camera Cutout Setup
                                            </div>
                                            <div className="space-y-2">
                                                <Label className="text-xs">Cutout Type</Label>
                                                <select
                                                    className="w-full p-2 h-9 rounded-lg border-slate-200 text-sm"
                                                    value={config.camera.type}
                                                    onChange={(e) =>
                                                        setConfig({
                                                            ...config,
                                                            camera: { ...config.camera!, type: e.target.value },
                                                        })
                                                    }
                                                >
                                                    <option value="triple-square">Triple Square (iPhone Pro)</option>
                                                    <option value="dual-diagonal">Dual Diagonal (iPhone)</option>
                                                    <option value="triple-vertical">Triple Vertical (S24)</option>
                                                    <option value="quad-vertical">Quad Vertical (S24 Ultra)</option>
                                                    <option value="circular-module">Circular (OnePlus)</option>
                                                    <option value="horizontal-bar">Horizontal Bar (Pixel)</option>
                                                </select>
                                            </div>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="space-y-1">
                                                    <Label className="text-xs">X Pos</Label>
                                                    <Input
                                                        type="number"
                                                        value={config.camera.x}
                                                        onChange={(e) =>
                                                            setConfig({
                                                                ...config,
                                                                camera: {
                                                                    ...config.camera!,
                                                                    x: Number(e.target.value),
                                                                },
                                                            })
                                                        }
                                                        className="h-9 rounded-lg"
                                                    />
                                                </div>
                                                <div className="space-y-1">
                                                    <Label className="text-xs">Y Pos</Label>
                                                    <Input
                                                        type="number"
                                                        value={config.camera.y}
                                                        onChange={(e) =>
                                                            setConfig({
                                                                ...config,
                                                                camera: {
                                                                    ...config.camera!,
                                                                    y: Number(e.target.value),
                                                                },
                                                            })
                                                        }
                                                        className="h-9 rounded-lg"
                                                    />
                                                </div>
                                                <div className="space-y-1">
                                                    <Label className="text-xs">Width</Label>
                                                    <Input
                                                        type="number"
                                                        value={config.camera.width}
                                                        onChange={(e) =>
                                                            setConfig({
                                                                ...config,
                                                                camera: {
                                                                    ...config.camera!,
                                                                    width: Number(e.target.value),
                                                                },
                                                            })
                                                        }
                                                        className="h-9 rounded-lg"
                                                    />
                                                </div>
                                                <div className="space-y-1">
                                                    <Label className="text-xs">Height</Label>
                                                    <Input
                                                        type="number"
                                                        value={config.camera.height}
                                                        onChange={(e) =>
                                                            setConfig({
                                                                ...config,
                                                                camera: {
                                                                    ...config.camera!,
                                                                    height: Number(e.target.value),
                                                                },
                                                            })
                                                        }
                                                        className="h-9 rounded-lg"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    <Button
                                        onClick={handleSave}
                                        disabled={loading || !config.brand || !config.modelName}
                                        className="w-full h-12 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg flex items-center justify-center gap-2"
                                    >
                                        {loading ? (
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                        ) : (
                                            <Save className="w-4 h-4" />
                                        )}
                                        Publish Frame Template
                                    </Button>
                                </div>
                            </Tabs>
                        </CardContent>
                    </Card>
                </div>

                {/* PREVIEW PANEL */}
                <div className="col-span-12 lg:col-span-8 flex flex-col items-center">
                    <div className="w-full mb-4 flex justify-between items-center px-4">
                        <Label className="text-lg font-bold text-slate-700">Live Preview</Label>
                        <Badge variant="outline" className="bg-indigo-50 text-indigo-700 border-indigo-100">
                            Scale: 1:1
                        </Badge>
                    </div>

                    <Card className="w-full max-w-[800px] aspect-[4/5] flex items-center justify-center bg-white/50 backdrop-blur rounded-[3rem] border-0 shadow-2xl relative overflow-hidden">
                        <div className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:20px_20px] opacity-30" />

                        {config.type === "phone-case" ? (
                            <div
                                className="relative bg-white shadow-2xl transition-all duration-300 border-2 border-slate-200"
                                style={{
                                    width: config.frameWidth,
                                    height: config.frameHeight,
                                    borderRadius: "40px",
                                }}
                            >
                                {/* Frame Border (inner) */}
                                <div className="absolute inset-2 border-[6px] border-slate-900 rounded-[35px] pointer-events-none z-20">
                                    {/* Camera Cutout Placeholder */}
                                    {config.camera && (
                                        <div
                                            className="absolute bg-slate-800 border-2 border-slate-700 shadow-inner flex items-center justify-center"
                                            style={{
                                                left: config.camera.x,
                                                top: config.camera.y,
                                                width: config.camera.width,
                                                height: config.camera.height,
                                                borderRadius: config.camera.borderRadius,
                                            }}
                                        >
                                            <Camera className="w-1/2 h-1/2 text-slate-600 opacity-50" />
                                        </div>
                                    )}
                                </div>

                                {/* Print Area Overlay */}
                                <div
                                    className="absolute border-2 border-dashed border-indigo-400 bg-indigo-50/30 flex items-center justify-center overflow-hidden"
                                    style={{
                                        left: config.printArea.x,
                                        top: config.printArea.y,
                                        width: config.printArea.width,
                                        height: config.printArea.height,
                                    }}
                                >
                                    <span className="text-[10px] text-indigo-600 font-bold uppercase tracking-tighter opacity-70">
                                        Active Design Area
                                    </span>
                                </div>

                                {/* Branding Label */}
                                <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-[10px] font-bold text-slate-300 uppercase tracking-widest">
                                    {config.brand} {config.modelName}
                                </div>
                            </div>
                        ) : (
                            <div className="relative flex flex-col items-center">
                                {/* Simplified Shirt Template */}
                                <div className="relative w-[300px] h-[350px] bg-white border-2 border-slate-200 shadow-xl rounded-lg">
                                    {/* Collar */}
                                    <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-16 h-8 bg-slate-100 border-2 border-slate-200 rounded-b-full z-10" />

                                    {/* Print Area for T-Shirt */}
                                    <div
                                        className="absolute border-2 border-dashed border-indigo-400 bg-indigo-50/30 flex items-center justify-center"
                                        style={{
                                            left: config.printArea.x * 0.5,
                                            top: config.printArea.y * 0.5,
                                            width: config.printArea.width * 0.5,
                                            height: config.printArea.height * 0.5,
                                        }}
                                    >
                                        <span className="text-[8px] text-indigo-600 font-bold text-center p-2 opacity-50">
                                            Center Print Area
                                        </span>
                                    </div>
                                </div>
                                <div className="mt-4 text-center">
                                    <Badge className="bg-slate-800">Dynamic T-Shirt Template</Badge>
                                </div>
                            </div>
                        )}
                    </Card>

                    <div className="mt-8 grid grid-cols-2 gap-4 w-full px-4">
                        <div className="p-4 bg-white rounded-2xl shadow-sm space-y-1">
                            <p className="text-xs text-slate-400 font-medium">Aspect Ratio</p>
                            <p className="text-sm font-bold text-slate-700">
                                {(config.frameWidth / config.frameHeight).toFixed(2)}
                            </p>
                        </div>
                        <div className="p-4 bg-white rounded-2xl shadow-sm space-y-1">
                            <p className="text-xs text-slate-400 font-medium">Coverage</p>
                            <p className="text-sm font-bold text-slate-700">
                                {((config.printArea.width * config.printArea.height) /
                                    (config.frameWidth * config.frameHeight) * 100).toFixed(0)}% Area
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
