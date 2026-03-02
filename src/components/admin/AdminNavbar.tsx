import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import {
    ShoppingBag,
    Package,
    IndianRupee,
    Mail,
    Smartphone,
    Maximize,
    ChevronLeft
} from "lucide-react";

const AdminNavbar = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { t } = useLanguage();

    const navItems = [
        {
            label: t('admin.nav.orders'),
            path: "/admin/orders",
            icon: ShoppingBag,
            color: "text-pink-600",
            bgColor: "bg-pink-100",
            activeColor: "bg-pink-600 text-white"
        },
        {
            label: t('admin.nav.products'),
            path: "/admin/products",
            icon: Package,
            color: "text-blue-600",
            bgColor: "bg-blue-100",
            activeColor: "bg-blue-600 text-white"
        },
        {
            label: t('admin.nav.pricing'),
            path: "/admin/pricing",
            icon: IndianRupee,
            color: "text-green-600",
            bgColor: "bg-green-100",
            activeColor: "bg-green-600 text-white"
        },
        {
            label: t('admin.nav.messages'),
            path: "/admin/contact-messages",
            icon: Mail,
            color: "text-purple-600",
            bgColor: "bg-purple-100",
            activeColor: "bg-purple-600 text-white"
        },
        {
            label: t('admin.nav.requests'),
            path: "/admin/model-requests",
            icon: Smartphone,
            color: "text-indigo-600",
            bgColor: "bg-indigo-100",
            activeColor: "bg-indigo-600 text-white"
        },
        {
            label: t('admin.nav.builder'),
            path: "/admin/frame-builder",
            icon: Maximize,
            color: "text-slate-600",
            bgColor: "bg-slate-100",
            activeColor: "bg-slate-600 text-white"
        }
    ];

    return (
        <div className="flex flex-wrap items-center gap-3 mb-8">
            <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate("/")}
                className="mr-2 text-gray-500 hover:text-gray-900"
            >
                <ChevronLeft className="w-4 h-4 mr-1" />
                {t('admin.nav.store')}
            </Button>

            {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;

                return (
                    <Button
                        key={item.path}
                        onClick={() => navigate(item.path)}
                        variant={isActive ? "default" : "outline"}
                        className={`rounded-xl px-6 py-2 flex items-center gap-2 transition-all ${isActive
                            ? item.activeColor
                            : `border-${item.color.split('-')[1]}-200 text-${item.color.split('-')[1]}-600 hover:bg-${item.color.split('-')[1]}-50`
                            }`}
                    >
                        <Icon className="w-4 h-4" />
                        {item.label}
                    </Button>
                );
            })}
        </div>
    );
};

export default AdminNavbar;
