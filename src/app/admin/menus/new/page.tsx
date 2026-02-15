'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { addMenu } from '@/lib/firestore';
import { DayMenu, MenuScope, DishSnapshot } from '@/lib/types';
import DayMenuEditor from '@/components/admin/DayMenuEditor';
import {
    format,
    startOfWeek,
    addDays,
    startOfMonth,
    endOfMonth,
    eachDayOfInterval,
} from 'date-fns';
import { tr } from 'date-fns/locale';
import { ArrowLeft, Save, Send, Loader2, CalendarDays } from 'lucide-react';
import Link from 'next/link';

function NewMenuContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const scope = (searchParams.get('scope') as MenuScope) || 'weekly';

    const [saving, setSaving] = useState(false);
    const [dateInput, setDateInput] = useState(() => {
        const today = new Date();
        switch (scope) {
            case 'daily':
                return format(today, 'yyyy-MM-dd');
            case 'weekly':
                return format(startOfWeek(today, { weekStartsOn: 1 }), 'yyyy-MM-dd');
            case 'monthly':
                return format(today, 'yyyy-MM');
            default:
                return format(today, 'yyyy-MM-dd');
        }
    });

    const [dayMenus, setDayMenus] = useState<Record<string, DishSnapshot[]>>({});

    const getDays = (): string[] => {
        switch (scope) {
            case 'daily':
                return [dateInput];
            case 'weekly': {
                const weekStart = new Date(dateInput + 'T00:00:00');
                return Array.from({ length: 7 }, (_, i) =>
                    format(addDays(weekStart, i), 'yyyy-MM-dd')
                );
            }
            case 'monthly': {
                const monthStart = startOfMonth(new Date(dateInput + '-01T00:00:00'));
                const monthEnd = endOfMonth(monthStart);
                return eachDayOfInterval({ start: monthStart, end: monthEnd }).map((d) =>
                    format(d, 'yyyy-MM-dd')
                );
            }
            default:
                return [];
        }
    };

    const days = getDays();

    const handleDayMenuChange = (day: string, dishes: DishSnapshot[]) => {
        setDayMenus((prev) => ({ ...prev, [day]: dishes }));
    };

    const handleSave = async (status: 'draft' | 'published') => {
        setSaving(true);
        try {
            const items: DayMenu[] = days
                .filter((day) => dayMenus[day] && dayMenus[day].length > 0)
                .map((day) => ({
                    day,
                    dishes: dayMenus[day],
                }));

            const dateRange = (() => {
                switch (scope) {
                    case 'daily':
                        return { date: dateInput };
                    case 'weekly':
                        return { weekStart: dateInput };
                    case 'monthly':
                        return { month: dateInput };
                    default:
                        return {};
                }
            })();

            await addMenu({
                scope,
                dateRange,
                items,
                status,
            });

            router.push('/admin/menus');
            router.refresh();
        } catch (error) {
            console.error('Menü kaydetme hatası:', error);
            alert('Kaydetme sırasında bir hata oluştu');
        } finally {
            setSaving(false);
        }
    };

    const scopeLabels = {
        daily: 'Günlük',
        weekly: 'Haftalık',
        monthly: 'Aylık',
    };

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
                    Yeni {scopeLabels[scope]} Menü
                </h1>
            </div>

            {/* Date Selection */}
            <div className="card p-4 mb-6">
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    <div className="flex items-center gap-2">
                        <CalendarDays size={18} className="text-brand-500" />
                        <label className="text-sm font-medium text-gray-700">
                            {scope === 'daily' && 'Tarih Seçin:'}
                            {scope === 'weekly' && 'Hafta Başlangıcı (Pazartesi):'}
                            {scope === 'monthly' && 'Ay Seçin:'}
                        </label>
                    </div>
                    <input
                        type={scope === 'monthly' ? 'month' : 'date'}
                        value={dateInput}
                        onChange={(e) => {
                            setDateInput(e.target.value);
                            setDayMenus({}); // Reset when date changes
                        }}
                        className="input-field w-auto"
                    />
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

export default function NewMenuPage() {
    return (
        <Suspense fallback={
            <div className="flex items-center justify-center py-20">
                <Loader2 className="animate-spin text-brand-500" size={32} />
            </div>
        }>
            <NewMenuContent />
        </Suspense>
    );
}
