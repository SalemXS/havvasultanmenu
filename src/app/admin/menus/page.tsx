'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getMenus, deleteMenu } from '@/lib/firestore';
import { createDemoMenu } from '@/lib/demo-data';
import { Menu } from '@/lib/types';
import { format, parseISO } from 'date-fns';
import { tr } from 'date-fns/locale';
import {
    CalendarDays,
    CalendarRange,
    Calendar,
    Plus,
    Pencil,
    Trash2,
    Sparkles,
} from 'lucide-react';

export default function MenusPage() {
    const router = useRouter();
    const [menus, setMenus] = useState<Menu[]>([]);
    const [loading, setLoading] = useState(true);
    const [demoLoading, setDemoLoading] = useState(false);

    useEffect(() => {
        fetchMenus();
    }, []);

    async function fetchMenus() {
        try {
            const data = await getMenus();
            setMenus(data);
        } catch (error) {
            console.error('Menü listesi hatası:', error);
        } finally {
            setLoading(false);
        }
    }

    async function handleCreateDemo() {
        if (demoLoading) return;
        setDemoLoading(true);
        try {
            const result = await createDemoMenu();
            alert(`✅ Demo menü oluşturuldu!\n\n🍽️ ${result.dishCount} yemek eklendi\n📅 Haftalık menü yayınlandı`);
            await fetchMenus();
        } catch (error: any) {
            console.error('Demo oluşturma hatası:', error);
            const code = error?.code || '';
            const msg = error?.message || 'Bilinmeyen hata';
            if (code === 'permission-denied' || msg.includes('Missing or insufficient permissions')) {
                alert('❌ Firestore izin hatası!\n\nFirebase Console → Firestore Database → Rules sekmesine gidin ve şu kuralları yapıştırın:\n\nallow read: if true;\nallow write: if true;');
            } else if (code === 'not-found' || msg.includes('NOT_FOUND') || msg.includes('Cloud Firestore API')) {
                alert('❌ Firestore veritabanı bulunamadı!\n\nFirebase Console → Build → Firestore Database → Create database butonuna tıklayın.');
            } else {
                alert(`❌ Demo menü oluşturulurken hata oluştu.\n\nHata: ${msg}\nKod: ${code}\n\nFirebase Console\'da Firestore Database ve Storage\'ın oluşturulduğundan emin olun.`);
            }
        } finally {
            setDemoLoading(false);
        }
    }

    async function handleDelete(id: string) {
        if (!confirm('Bu menüyü silmek istediğinizden emin misiniz?')) return;
        try {
            await deleteMenu(id);
            setMenus((prev) => prev.filter((m) => m.id !== id));
        } catch (error) {
            console.error('Menü silme hatası:', error);
            alert('Silme sırasında hata oluştu');
        }
    }

    const getScopeIcon = (scope: string) => {
        switch (scope) {
            case 'daily': return CalendarDays;
            case 'weekly': return CalendarRange;
            case 'monthly': return Calendar;
            default: return CalendarDays;
        }
    };

    const getScopeLabel = (scope: string) => {
        switch (scope) {
            case 'daily': return 'Günlük';
            case 'weekly': return 'Haftalık';
            case 'monthly': return 'Aylık';
            default: return scope;
        }
    };

    const getDateLabel = (menu: Menu) => {
        try {
            if (menu.scope === 'daily' && menu.dateRange.date) {
                return format(parseISO(menu.dateRange.date), 'd MMMM yyyy, EEEE', { locale: tr });
            }
            if (menu.scope === 'weekly' && menu.dateRange.weekStart) {
                const start = parseISO(menu.dateRange.weekStart);
                const end = new Date(start);
                end.setDate(end.getDate() + 6);
                return `${format(start, 'd MMM', { locale: tr })} - ${format(end, 'd MMM yyyy', { locale: tr })}`;
            }
            if (menu.scope === 'monthly' && menu.dateRange.month) {
                return format(parseISO(menu.dateRange.month + '-01'), 'MMMM yyyy', { locale: tr });
            }
        } catch {
            // fallback
        }
        return 'Tarih belirtilmemiş';
    };

    const getDishCount = (menu: Menu) => {
        return menu.items?.reduce((acc, item) => acc + (item.dishes?.length || 0), 0) || 0;
    };

    return (
        <div>
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                        <CalendarRange className="text-brand-600" size={24} />
                        Menü Yönetimi
                    </h1>
                    <p className="text-gray-500 text-sm mt-1">{menus.length} menü kayıtlı</p>
                </div>
                <div className="flex flex-wrap gap-2">
                    <button
                        onClick={handleCreateDemo}
                        disabled={demoLoading}
                        className="text-sm flex items-center gap-1.5 px-3 py-2 rounded-lg font-medium bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:from-purple-600 hover:to-pink-600 transition-all duration-200 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {demoLoading ? (
                            <>
                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                Oluşturuluyor...
                            </>
                        ) : (
                            <>
                                <Sparkles size={16} />
                                Demo Menü Oluştur
                            </>
                        )}
                    </button>
                    <Link
                        href="/admin/menus/new?scope=daily"
                        className="btn-secondary text-sm flex items-center gap-1"
                    >
                        <CalendarDays size={16} />
                        Günlük
                    </Link>
                    <Link
                        href="/admin/menus/new?scope=weekly"
                        className="btn-secondary text-sm flex items-center gap-1"
                    >
                        <CalendarRange size={16} />
                        Haftalık
                    </Link>
                    <Link
                        href="/admin/menus/new?scope=monthly"
                        className="btn-secondary text-sm flex items-center gap-1"
                    >
                        <Calendar size={16} />
                        Aylık
                    </Link>
                </div>
            </div>

            {/* Menu List */}
            {loading ? (
                <div className="space-y-3">
                    {[...Array(5)].map((_, i) => (
                        <div key={i} className="card p-4 flex items-center gap-4">
                            <div className="skeleton h-10 w-10 rounded-lg" />
                            <div className="flex-1 space-y-2">
                                <div className="skeleton h-4 w-1/3" />
                                <div className="skeleton h-3 w-1/2" />
                            </div>
                        </div>
                    ))}
                </div>
            ) : menus.length === 0 ? (
                <div className="text-center py-12">
                    <CalendarRange size={48} className="mx-auto text-gray-300 mb-4" />
                    <h3 className="text-lg font-medium text-gray-600">Henüz menü oluşturulmadı</h3>
                    <p className="text-gray-400 text-sm mt-1">İlk menünüzü oluşturarak başlayın</p>
                    <div className="flex flex-col sm:flex-row gap-3 justify-center mt-4">
                        <button
                            onClick={handleCreateDemo}
                            disabled={demoLoading}
                            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-medium bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:from-purple-600 hover:to-pink-600 transition-all duration-200 shadow-sm disabled:opacity-50"
                        >
                            {demoLoading ? (
                                <>
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    Oluşturuluyor...
                                </>
                            ) : (
                                <>
                                    <Sparkles size={18} />
                                    Demo Menü Oluştur
                                </>
                            )}
                        </button>
                        <Link
                            href="/admin/menus/new?scope=weekly"
                            className="btn-primary inline-flex items-center gap-2"
                        >
                            <Plus size={18} />
                            Haftalık Menü Oluştur
                        </Link>
                    </div>
                </div>
            ) : (
                <div className="space-y-3">
                    {menus.map((menu) => {
                        const ScopeIcon = getScopeIcon(menu.scope);
                        return (
                            <div
                                key={menu.id}
                                className="card p-4 flex flex-col sm:flex-row sm:items-center gap-3"
                            >
                                <div className="flex items-center gap-3 flex-1">
                                    <div className="p-2 rounded-lg bg-brand-50">
                                        <ScopeIcon size={20} className="text-brand-600" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
                                                {getScopeLabel(menu.scope)}
                                            </span>
                                            <span
                                                className={`text-xs font-medium px-2 py-0.5 rounded-full ${menu.status === 'published'
                                                    ? 'bg-green-100 text-green-700'
                                                    : 'bg-yellow-100 text-yellow-700'
                                                    }`}
                                            >
                                                {menu.status === 'published' ? 'Yayında' : 'Taslak'}
                                            </span>
                                        </div>
                                        <p className="font-medium text-gray-900 mt-1">{getDateLabel(menu)}</p>
                                        <p className="text-xs text-gray-500">
                                            {getDishCount(menu)} yemek · {menu.items?.length || 0} gün
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => router.push(`/admin/menus/${menu.id}`)}
                                        className="p-2 text-gray-400 hover:text-brand-600 transition-colors"
                                        title="Düzenle"
                                    >
                                        <Pencil size={16} />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(menu.id)}
                                        className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                                        title="Sil"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
