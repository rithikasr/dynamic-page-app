import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import {
    Loader2,
    Search,
    Smartphone,
    Clock,
    CheckCircle,
    XCircle,
    Mail,
    Filter,
} from "lucide-react";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { API_BASE_URL, getAuthHeaders } from "@/constants/apiConstants";
import AdminNavbar from "@/components/admin/AdminNavbar";
import { useLanguage } from "@/contexts/LanguageContext";

interface ModelRequest {
    _id: string;
    brand: string;
    model: string;
    email: string;
    status: "pending" | "approved" | "rejected";
    createdAt: string;
}

const statusConfig = {
    pending: {
        label: "Pending",
        color: "bg-amber-100 text-amber-700 border-amber-200",
        icon: Clock,
    },
    approved: {
        label: "Approved",
        color: "bg-green-100 text-green-700 border-green-200",
        icon: CheckCircle,
    },
    rejected: {
        label: "Rejected",
        color: "bg-red-100 text-red-700 border-red-200",
        icon: XCircle,
    },
};

export default function AdminModelRequests() {
    const navigate = useNavigate();
    const { t } = useLanguage();
    const [requests, setRequests] = useState<ModelRequest[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [updatingId, setUpdatingId] = useState<string | null>(null);

    useEffect(() => {
        fetchRequests();
    }, []);

    const fetchRequests = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/api/phone-models/requests`, {
                headers: getAuthHeaders(),
            });
            const data = await res.json();
            if (data.success && data.requests) {
                setRequests(data.requests);
            }
        } catch (err) {
            console.error("Failed to fetch model requests:", err);
        } finally {
            setLoading(false);
        }
    };

    const updateStatus = async (id: string, status: "approved" | "rejected") => {
        setUpdatingId(id);
        try {
            const res = await fetch(`${API_BASE_URL}/api/phone-models/requests/${id}/status`, {
                method: "PATCH",
                headers: getAuthHeaders(),
                body: JSON.stringify({ status }),
            });
            const data = await res.json();
            if (data.success) {
                setRequests((prev) =>
                    prev.map((r) => (r._id === id ? { ...r, status } : r))
                );
            }
        } catch (err) {
            console.error("Failed to update status:", err);
        } finally {
            setUpdatingId(null);
        }
    };

    const filtered = requests.filter((r) => {
        const matchesSearch =
            r.brand.toLowerCase().includes(search.toLowerCase()) ||
            r.model.toLowerCase().includes(search.toLowerCase()) ||
            r.email.toLowerCase().includes(search.toLowerCase());

        const matchesStatus = statusFilter === "all" || r.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    const pendingCount = requests.filter((r) => r.status === "pending").length;

    if (loading) {
        return (
            <div className="h-screen flex items-center justify-center gap-2 text-indigo-600 bg-gray-50">
                <Loader2 className="animate-spin" /> {t('admin.requests.loading')}
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto p-4 md:p-8 bg-gradient-to-br from-[#EEF2FF] via-white to-[#F5F3FF] min-h-screen">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-2xl md:text-4xl font-extrabold text-gray-900 tracking-tight">
                        📱 {t('admin.requests.title')}
                    </h1>
                    <p className="text-gray-500 mt-2 font-medium">
                        {requests.length} {t('admin.messages.total')} · {pendingCount} {t('admin.requests.awaitingApproval')}
                    </p>
                </div>
            </div>

            <AdminNavbar />

            <Card className="rounded-3xl border-0 shadow-xl bg-white/80 backdrop-blur-md overflow-hidden">
                <CardContent className="p-0">
                    {/* Search & Filter Bar */}
                    <div className="p-4 md:p-6 border-b border-gray-100 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
                            <Input
                                placeholder={t('admin.requests.searchPlaceholder')}
                                className="pl-12 h-12 rounded-2xl border-gray-200 focus:ring-indigo-500 focus:border-indigo-500 bg-white"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                            <span className="text-sm font-medium text-gray-500 whitespace-nowrap">{t('admin.requests.filterByStatus')}</span>
                            <Select value={statusFilter} onValueChange={setStatusFilter}>
                                <SelectTrigger className="w-full sm:w-[180px] h-12 rounded-2xl border-gray-200 bg-white">
                                    <SelectValue placeholder="Status" />
                                </SelectTrigger>
                                <SelectContent className="rounded-2xl border-gray-100">
                                    <SelectItem value="all">{t('admin.requests.allStatuses')}</SelectItem>
                                    <SelectItem value="pending">{t('admin.requests.pending')}</SelectItem>
                                    <SelectItem value="approved">{t('admin.requests.approved')}</SelectItem>
                                    <SelectItem value="rejected">{t('admin.requests.rejected')}</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {requests.length === 0 ? (
                        <div className="p-20 text-center">
                            <Smartphone className="w-20 h-20 text-gray-200 mx-auto mb-6" />
                            <h2 className="text-2xl font-bold text-gray-400">{t('admin.requests.noRequests')}</h2>
                            <p className="text-gray-400 mt-2">{t('admin.requests.noRequestsDesc')}</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-gray-50/50 text-gray-500 text-sm uppercase tracking-wider font-semibold">
                                    <tr>
                                        <th className="px-8 py-4">{t('admin.requests.status')}</th>
                                        <th className="px-8 py-4">{t('admin.requests.phoneModel')}</th>
                                        <th className="px-8 py-4">{t('admin.requests.userContact')}</th>
                                        <th className="px-8 py-4">{t('admin.requests.requestedDate')}</th>
                                        <th className="px-8 py-4 text-right">{t('admin.requests.actions')}</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {filtered.map((r) => {
                                        const cfg = statusConfig[r.status];
                                        const StatusIcon = cfg.icon;
                                        return (
                                            <tr key={r._id} className="hover:bg-gray-50/80 transition-colors group">
                                                <th className="px-8 py-6">
                                                    <Badge className={`rounded-full px-3 py-1 flex items-center gap-1.5 w-fit font-semibold border ${cfg.color}`} variant="outline">
                                                        <StatusIcon className="w-3.5 h-3.5" />
                                                        {cfg.label}
                                                    </Badge>
                                                </th>
                                                <td className="px-8 py-6">
                                                    <div>
                                                        <p className="font-bold text-gray-900 group-hover:text-indigo-600 transition-colors uppercase text-sm tracking-wide">
                                                            {r.brand}
                                                        </p>
                                                        <p className="text-gray-600 font-medium">
                                                            {r.model}
                                                        </p>
                                                    </div>
                                                </td>
                                                <td className="px-8 py-6">
                                                    <div className="flex items-center gap-2 text-gray-600">
                                                        <Mail className="w-4 h-4 text-gray-400" />
                                                        <a href={`mailto:${r.email}`} className="hover:text-indigo-600 underline-offset-4 hover:underline">
                                                            {r.email || t('admin.requests.noEmail')}
                                                        </a>
                                                    </div>
                                                </td>
                                                <td className="px-8 py-6">
                                                    <div className="flex items-center gap-2 text-sm text-gray-500">
                                                        <Clock className="w-4 h-4" />
                                                        {new Date(r.createdAt).toLocaleDateString("en-IN", {
                                                            day: "2-digit",
                                                            month: "short",
                                                            year: "numeric"
                                                        })}
                                                    </div>
                                                </td>
                                                <td className="px-8 py-6 text-right">
                                                    {r.status === "pending" ? (
                                                        <div className="flex items-center justify-end gap-2">
                                                            <Button
                                                                size="sm"
                                                                className="rounded-xl bg-green-600 hover:bg-green-700 text-white shadow-md shadow-green-100"
                                                                onClick={() => navigate(`/admin/frame-builder?requestId=${r._id}&brand=${r.brand}&model=${r.model}`)}
                                                                disabled={updatingId === r._id}
                                                            >
                                                                {updatingId === r._id ? (
                                                                    <Loader2 className="animate-spin w-4 h-4" />
                                                                ) : (
                                                                    t('admin.requests.designFrame')
                                                                )}
                                                            </Button>
                                                            <Button
                                                                size="sm"
                                                                variant="outline"
                                                                className="rounded-xl border-red-200 text-red-600 hover:bg-red-50"
                                                                onClick={() => updateStatus(r._id, "rejected")}
                                                                disabled={updatingId === r._id}
                                                            >
                                                                {t('admin.requests.reject')}
                                                            </Button>
                                                        </div>
                                                    ) : (
                                                        <span className="text-xs text-gray-400 italic">
                                                            {t('admin.requests.processed')}
                                                        </span>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
