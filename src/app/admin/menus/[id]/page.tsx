'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { getMenu, updateMenu } from '@/lib/firestore';
import { Menu, DayMenu, DishSnapshot, MenuScope } from '@/lib/types';
import DayMenuEditor from '@/components/admin/DayMenuEditor';
import {
    format,
    addDays,
    startOfMonth,
    endOfMonth,
    eachDayOfInterval,
} from 'date-fns';
import { ArrowLeft, Save, Send, Loader2, CalendarDays } from 'lucide-react';
import Link from 'next/link';

export default function EditMenuPage() {
    const params = useParams();
    const router = useRouter();
    const [menu, setMenu] = useState<Menu | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [dayMenus, setDayMenus] = useState<Record<string, DishSnapshot[]>>({});

    useEffect(() => {
        const fetchMenu = async () => {
            try {
                const data = await getMenu(params.id as string);
                if (data) {
                    setMenu(data);
                    // Initialize day menus from existing data
                    const dayMap: Record<string, DishSnapshot[]> = {};
                    data.items?.forEach((item) => {
                        dayMap[item.day] = item.dishes || [];
                    });
                    setDayMenus(dayMap);
                }
            } catch (error) {
                console.error('Menü yükleme hatası:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchMenu();
    }, [params.id]);

    const getDays = (): string[] => {
        if (!menu) return [];
        switch (menu.scope) {
            case 'daily':
                return menu.dateRange.date ? [menu.dateRange.date] : [];
            case 'weekly': {
                if (!menu.dateRange.weekStart) return [];
                const weekStart = new Date(menu.dateRange.weekStart + 'T00:00:00');
                return Array.from({ length: 7 }, (_, i) =>
                    format(addDays(weekStart, i), 'yyyy-MM-dd')
                );
            }
            case 'monthly': {
                if (!menu.dateRange.month) return [];
                const monthStart = startOfMonth(new Date(menu.dateRange.month + '-01T00:00:00'));
                const monthEnd = endOfMonth(monthStart);
                return eachDayOfInterval({ start: monthStart, end: monthEnd }).map((d) =>
                    format(d, 'yyyy-MM-dd')
                );
            }
            default:
                return [];
        }
    };

    const handleDayMenuChange = (day: string, dishes: DishSnapshot[]) => {
        setDayMenus((prev) => ({ ...prev, [day]: dishes }));
    };

    const handleSave = async (status: 'draft' | 'published') => {
        if (!menu) return;
        setSaving(true);
        try {
            const items: DayMenu[] = getDays()
                .filter((day) => dayMenus[day] && dayMenus[day].length > 0)
                .map((day) => ({
                    day,
                    dishes: dayMenus[day],
                }));

            await updateMenu(menu.id, { items, status });
            router.push('/admin/menus');
            router.refresh();
        } catch (error) {
            console.error('Menü güncelleme hatası:', error);
            alert('Güncelleme sırasında hata oluştu');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="space-y-4">
                <div className="skeleton h-8 w-48" />
                <div className="skeleton h-16 w-full rounded-xl" />
                {[...Array(3)].map((_, i) => (
                    <div key={i} className="skeleton h-32 w-full rounded-xl" />
                ))}
            </div>
        );
    }

    if (!menu) {
        return (
            <div className="text-center py-12">
                <h2 className="text-xl font-semibold text-gray-600">Menü bulunamadı</h2>
                <Link href="/admin/menus" className="btn-primary inline-block mt-4">
                    Listeye Dön
                </Link>
            </div>
        );
    }

    const scopeLabels: Record<MenuScope, string> = {
        daily: 'Günlük',
        weekly: 'Haftalık',
        monthly: 'Aylık',
    };

    const days = getDays();

    return (
        <div>
            <div className="mb-6">
                <Link
                    href="/admin/menus"
                    className="text-sm text-gray-500 hover:text-brand-600 flex items-center gap-1 mb-2"
                >
                    <ArrowLeft size={16} />
                    Menü Yönetimi
                </Link>
                <h1 className="text-2xl font-bold text-gray-900">
                    {scopeLabels[menu.scope]} Menü Düzenle
                </h1>
                <div className="flex items-center gap-2 mt-2">
                    <span
                        className={`text-xs font-medium px-2 py-0.5 rounded-full ${menu.status === 'published'
                                ? 'bg-green-100 text-green-700'
                                : 'bg-yellow-100 text-yellow-700'
                            }`}
                    >
                        {menu.status === 'published' ? 'Yayında' : 'Taslak'}
                    </span>
                </div>
            </div>

            {/* Day Editors */}
            <div className="space-y-4 mb-6">
                {days.map((day) => (
                    <DayMenuEditor
                        key={day}
                        day={day}
                        dishes={dayMenus[day] || []}
                        onChange={(dishes) => handleDayMenuChange(day, dishes)}
                    />
                ))}
            </div>

            {/* Save Actions */}
            <div className="card p-4 flex flex-col sm:flex-row items-center gap-3 sticky bottom-4">
                <button
                    onClick={() => handleSave('draft')}
                    disabled={saving}
                    className="btn-secondary flex items-center gap-2 w-full sm:w-auto"
                >
                    {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                    Taslak Kaydet
                </button>
                <button
                    onClick={() => handleSave('published')}
                    disabled={saving}
                    className="btn-primary flex items-center gap-2 w-full sm:w-auto"
                >
                    {saving ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                    Yayınla
                </button>
            </div>
        </div>
    );
}
