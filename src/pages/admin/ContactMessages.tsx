import { useEffect, useState, useCallback } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import {
    Loader2,
    Search,
    ArrowLeft,
    Mail,
    Clock,
    CheckCircle,
    MessageSquareReply,
    Eye,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL, getAuthHeaders } from "@/constants/apiConstants";
import { useLanguage } from "@/contexts/LanguageContext";

interface ContactMsg {
    _id: string;
    name: string;
    email: string;
    message: string;
    status: "new" | "read" | "replied";
    createdAt: string;
}

import AdminNavbar from "@/components/admin/AdminNavbar";

export default function AdminContactMessages() {
    const [messages, setMessages] = useState<ContactMsg[]>([]);
    const [active, setActive] = useState<ContactMsg | null>(null);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [updatingStatus, setUpdatingStatus] = useState(false);
    const navigate = useNavigate();
    const { t } = useLanguage();

    const statusConfig = {
        new: {
            label: t('admin.messages.new'),
            color: "bg-blue-100 text-blue-700 border-blue-200",
            icon: Mail,
            dot: "bg-blue-500",
        },
        read: {
            label: t('admin.messages.read'),
            color: "bg-yellow-100 text-yellow-700 border-yellow-200",
            icon: Eye,
            dot: "bg-yellow-500",
        },
        replied: {
            label: t('admin.messages.replied'),
            color: "bg-green-100 text-green-700 border-green-200",
            icon: CheckCircle,
            dot: "bg-green-500",
        },
    };

    const fetchMessages = useCallback(async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/admin/contact/messages`, {
                headers: getAuthHeaders(),
            });
            const data = await res.json();
            if (data.success && data.messages) {
                setMessages(data.messages);
                if (!active && data.messages.length > 0) setActive(data.messages[0]);
            }
        } catch (err) {
            console.error("Failed to fetch contact messages:", err);
        } finally {
            setLoading(false);
        }
    }, [active]);

    useEffect(() => {
        fetchMessages();
    }, [fetchMessages]);

    const updateStatus = async (id: string, status: "new" | "read" | "replied") => {
        setUpdatingStatus(true);
        try {
            const res = await fetch(`${API_BASE_URL}/admin/contact/messages/${id}/status`, {
                method: "PATCH",
                headers: getAuthHeaders(),
                body: JSON.stringify({ status }),
            });
            const data = await res.json();
            if (data.success) {
                setMessages((prev) =>
                    prev.map((m) => (m._id === id ? { ...m, status } : m))
                );
                if (active?._id === id) setActive({ ...active!, status });
            }
        } catch (err) {
            console.error("Failed to update status:", err);
        } finally {
            setUpdatingStatus(false);
        }
    };

    // Auto-mark as "read" when selecting a "new" message
    const selectMessage = (msg: ContactMsg) => {
        setActive(msg);
        if (msg.status === "new") {
            updateStatus(msg._id, "read");
        }
    };

    if (loading) {
        return (
            <div className="h-[70vh] flex items-center justify-center gap-2 text-purple-600">
                <Loader2 className="animate-spin" /> {t('admin.messages.loading')}
            </div>
        );
    }

    const filtered = messages.filter(
        (m) =>
            m.name.toLowerCase().includes(search.toLowerCase()) ||
            m.email.toLowerCase().includes(search.toLowerCase()) ||
            m.message.toLowerCase().includes(search.toLowerCase())
    );

    const newCount = messages.filter((m) => m.status === "new").length;

    return (
        <div className="max-w-7xl mx-auto p-4 md:p-8 bg-gradient-to-br from-[#F3E8FF] via-white to-[#EDE9FE] min-h-screen">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl md:text-4xl font-extrabold text-gray-900">
                        📩 {t('admin.messages.title')}
                    </h1>
                    <p className="text-gray-500 mt-1">
                        {messages.length} {t('admin.messages.total')} · {newCount} {t('admin.messages.new').toLowerCase()}
                    </p>
                </div>
            </div>

            <AdminNavbar />

            {messages.length === 0 ? (
                <Card className="rounded-3xl border-0 shadow-lg">
                    <CardContent className="p-16 text-center">
                        <Mail className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <h2 className="text-xl font-bold text-gray-600 mb-2">
                            {t('admin.messages.noMessages')}
                        </h2>
                        <p className="text-gray-400">
                            {t('admin.messages.noMessagesDesc')}
                        </p>
                    </CardContent>
                </Card>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* LEFT — Message List */}
                    <Card className="col-span-1 lg:col-span-4 rounded-3xl border-0 shadow-lg bg-white/80 backdrop-blur">
                        <CardContent className="p-4">
                            <div className="relative mb-4">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
                                <Input
                                    placeholder={t('admin.messages.searchPlaceholder')}
                                    className="pl-10 rounded-xl"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </div>

                            <ScrollArea className="h-[300px] lg:h-[calc(100vh-280px)]">
                                <div className="space-y-2 pr-2">
                                    {filtered.map((msg) => {
                                        const cfg = statusConfig[msg.status];
                                        return (
                                            <div
                                                key={msg._id}
                                                onClick={() => selectMessage(msg)}
                                                className={`p-4 rounded-2xl cursor-pointer transition-all duration-200 border ${active?._id === msg._id
                                                    ? "bg-purple-50 border-purple-200 shadow-md"
                                                    : "bg-white border-gray-100 hover:border-purple-100 hover:shadow-sm"
                                                    }`}
                                            >
                                                <div className="flex items-start justify-between mb-1">
                                                    <div className="flex items-center gap-2 min-w-0">
                                                        {msg.status === "new" && (
                                                            <span className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0 animate-pulse" />
                                                        )}
                                                        <p className="font-semibold text-gray-800 truncate text-sm">
                                                            {msg.name}
                                                        </p>
                                                    </div>
                                                    <Badge
                                                        variant="outline"
                                                        className={`text-[10px] px-1.5 py-0 ${cfg.color} flex-shrink-0`}
                                                    >
                                                        {cfg.label}
                                                    </Badge>
                                                </div>
                                                <p className="text-xs text-gray-500 truncate">
                                                    {msg.email}
                                                </p>
                                                <p className="text-xs text-gray-400 mt-1 line-clamp-2">
                                                    {msg.message}
                                                </p>
                                                <p className="text-[10px] text-gray-300 mt-2 flex items-center gap-1">
                                                    <Clock className="w-3 h-3" />
                                                    {new Date(msg.createdAt).toLocaleString()}
                                                </p>
                                            </div>
                                        );
                                    })}

                                    {filtered.length === 0 && (
                                        <p className="text-center text-gray-400 py-8 text-sm">
                                            {t('admin.messages.noMatch')}
                                        </p>
                                    )}
                                </div>
                            </ScrollArea>
                        </CardContent>
                    </Card>

                    {/* RIGHT — Message Detail */}
                    <div className="col-span-1 lg:col-span-8">
                        <Card className="rounded-3xl border-0 shadow-lg bg-white/80 backdrop-blur">
                            {active ? (
                                <CardContent className="p-4 md:p-8">
                                    {/* Header */}
                                    <div className="flex items-start justify-between mb-6">
                                        <div>
                                            <h2 className="text-2xl font-bold text-gray-900">
                                                {active.name}
                                            </h2>
                                            <a
                                                href={`mailto:${active.email}`}
                                                className="text-purple-600 hover:text-purple-800 text-sm underline underline-offset-4"
                                            >
                                                {active.email}
                                            </a>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Badge
                                                variant="outline"
                                                className={`${statusConfig[active.status].color} text-xs px-2 py-1`}
                                            >
                                                {statusConfig[active.status].label}
                                            </Badge>
                                        </div>
                                    </div>

                                    {/* Timestamp */}
                                    <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-6">
                                        <Clock className="w-3.5 h-3.5" />
                                        {t('admin.messages.receivedOn')}{" "}
                                        {new Date(active.createdAt).toLocaleDateString("en-IN", {
                                            weekday: "long",
                                            year: "numeric",
                                            month: "long",
                                            day: "numeric",
                                            hour: "2-digit",
                                            minute: "2-digit",
                                        })}
                                    </div>

                                    {/* Message body */}
                                    <div className="bg-gray-50 rounded-2xl p-6 mb-6 border border-gray-100">
                                        <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
                                            {active.message}
                                        </p>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex items-center gap-3 border-t border-gray-100 pt-6">
                                        <p className="text-xs text-gray-400 mr-2">
                                            {t('admin.messages.markAs')}
                                        </p>
                                        <Button
                                            size="sm"
                                            variant={active.status === "new" ? "default" : "outline"}
                                            className="rounded-xl text-xs"
                                            disabled={updatingStatus || active.status === "new"}
                                            onClick={() => updateStatus(active._id, "new")}
                                        >
                                            <Mail className="w-3.5 h-3.5 mr-1" />
                                            {t('admin.messages.new')}
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant={active.status === "read" ? "default" : "outline"}
                                            className="rounded-xl text-xs"
                                            disabled={updatingStatus || active.status === "read"}
                                            onClick={() => updateStatus(active._id, "read")}
                                        >
                                            <Eye className="w-3.5 h-3.5 mr-1" />
                                            {t('admin.messages.read')}
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant={active.status === "replied" ? "default" : "outline"}
                                            className="rounded-xl text-xs"
                                            disabled={updatingStatus || active.status === "replied"}
                                            onClick={() => updateStatus(active._id, "replied")}
                                        >
                                            <CheckCircle className="w-3.5 h-3.5 mr-1" />
                                            {t('admin.messages.replied')}
                                        </Button>

                                        {/* Quick reply via mailto */}
                                        <a
                                            href={`mailto:${active.email}?subject=Re: Your message to Printy Glory&body=%0A%0A--- Original Message ---%0AFrom: ${active.name}%0A${encodeURIComponent(active.message)}`}
                                            className="ml-auto"
                                        >
                                            <Button
                                                size="sm"
                                                className="rounded-xl text-xs bg-purple-600 hover:bg-purple-700"
                                            >
                                                <MessageSquareReply className="w-3.5 h-3.5 mr-1" />
                                                {t('admin.messages.replyViaEmail')}
                                            </Button>
                                        </a>
                                    </div>
                                </CardContent>
                            ) : (
                                <CardContent className="p-16 text-center">
                                    <Mail className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                                    <p className="text-gray-400">{t('admin.messages.selectMessage')}</p>
                                </CardContent>
                            )}
                        </Card>
                    </div>
                </div>
            )}
        </div>
    );
}
