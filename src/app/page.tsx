'use client';

import { useEffect, useState, useCallback, useMemo } from 'react';
import {
    format,
    startOfWeek,
    addDays,
    addWeeks,
    subWeeks,
    isToday,
    isSameDay,
    parseISO,
} from 'date-fns';
import { tr } from 'date-fns/locale';
import { getPublishedMenuForWeek } from '@/lib/firestore';
import { Menu, DishSnapshot } from '@/lib/types';
import MenuCard from '@/components/public/MenuCard';
import LoadingSkeleton from '@/components/public/LoadingSkeleton';
import { ChevronLeft, ChevronRight, UtensilsCrossed } from 'lucide-react';

export default function PublicMenuPage() {
    const [currentWeekStart, setCurrentWeekStart] = useState(() =>
        startOfWeek(new Date(), { weekStartsOn: 1 })
    );
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [menu, setMenu] = useState<Menu | null>(null);
    const [loading, setLoading] = useState(true);
    const [menuCache, setMenuCache] = useState<Record<string, Menu | null>>({});

    const weekDays = useMemo(() => {
        return Array.from({ length: 7 }, (_, i) => addDays(currentWeekStart, i));
    }, [currentWeekStart]);

    const selectedDayStr = format(selectedDate, 'yyyy-MM-dd');

    const fetchMenu = useCallback(
        async (weekStart: Date) => {
            const weekStartStr = format(weekStart, 'yyyy-MM-dd');

            // Check cache
            if (menuCache[weekStartStr] !== undefined) {
                setMenu(menuCache[weekStartStr]);
                setLoading(false);
                return;
            }

            setLoading(true);
            try {
                const data = await getPublishedMenuForWeek(weekStartStr);
                setMenuCache((prev) => ({ ...prev, [weekStartStr]: data }));
                setMenu(data);
            } catch (error) {
                console.error('Menü yükleme hatası:', error);
                setMenu(null);
            } finally {
                setLoading(false);
            }
        },
        [menuCache]
    );

    useEffect(() => {
        fetchMenu(currentWeekStart);
    }, [currentWeekStart, fetchMenu]);

    const getDishesForDay = (): DishSnapshot[] => {
        if (!menu?.items) return [];
        const dayMenu = menu.items.find((item) => item.day === selectedDayStr);
        return dayMenu?.dishes || [];
    };

    const hasDishesForDay = (date: Date): boolean => {
        if (!menu?.items) return false;
        const dayStr = format(date, 'yyyy-MM-dd');
        const dayMenu = menu.items.find((item) => item.day === dayStr);
        return dayMenu ? dayMenu.dishes.length > 0 : false;
    };

    const goToPrevDay = () => {
        const prevDay = addDays(selectedDate, -1);
        const prevDayWeekStart = startOfWeek(prevDay, { weekStartsOn: 1 });
        if (format(prevDayWeekStart, 'yyyy-MM-dd') !== format(currentWeekStart, 'yyyy-MM-dd')) {
            setCurrentWeekStart(prevDayWeekStart);
        }
        setSelectedDate(prevDay);
    };

    const goToNextDay = () => {
        const nextDay = addDays(selectedDate, 1);
        const nextDayWeekStart = startOfWeek(nextDay, { weekStartsOn: 1 });
        if (format(nextDayWeekStart, 'yyyy-MM-dd') !== format(currentWeekStart, 'yyyy-MM-dd')) {
            setCurrentWeekStart(nextDayWeekStart);
        }
        setSelectedDate(nextDay);
    };

    const dishes = getDishesForDay();
    const dayHasMenu = dishes.length > 0;

    const dayNameFull = format(selectedDate, 'EEEE', { locale: tr });
    const dateFormatted = format(selectedDate, 'd MMMM yyyy', { locale: tr });

    return (
        <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
            {/* Header */}
            <header className="bg-white border-b border-gray-100 sticky top-0 z-30">
                <div className="max-w-5xl mx-auto px-4 py-4">
                    <div className="text-center">
                        <h1 className="text-lg font-bold text-brand-700 tracking-tight">
                            🍽️ Günün Menüsü
                        </h1>
                    </div>
                </div>
            </header>

            <main className="max-w-5xl mx-auto px-4 py-6">
                {/* Day Navigation */}
                <div className="flex items-center justify-center gap-3 sm:gap-6 mb-4">
                    <button
                        onClick={goToPrevDay}
                        className="p-2.5 rounded-full bg-white border border-gray-200 shadow-sm hover:bg-brand-50 hover:border-brand-300 transition-all active:scale-95"
                        aria-label="Önceki gün"
                    >
                        <ChevronLeft size={22} className="text-gray-600" />
                    </button>

                    <div className="text-center min-w-[180px]">
                        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 capitalize">
                            {dayNameFull}
                        </h2>
                        <p className="text-sm text-gray-500 mt-0.5">{dateFormatted}</p>
                    </div>

                    <button
                        onClick={goToNextDay}
                        className="p-2.5 rounded-full bg-white border border-gray-200 shadow-sm hover:bg-brand-50 hover:border-brand-300 transition-all active:scale-95"
                        aria-label="Sonraki gün"
                    >
                        <ChevronRight size={22} className="text-gray-600" />
                    </button>
                </div>

                {/* Week Bar */}
                <div className="flex justify-center gap-1.5 sm:gap-2 mb-8 overflow-x-auto pb-1">
                    {weekDays.map((day) => {
                        const isSelected = isSameDay(day, selectedDate);
                        const isCurrentDay = isToday(day);
                        const hasMenu = hasDishesForDay(day);
                        const dayShort = format(day, 'EEEEE', { locale: tr });
                        const dayNum = format(day, 'd');

                        return (
                            <button
                                key={day.toISOString()}
                                onClick={() => setSelectedDate(day)}
                                className={`flex flex-col items-center justify-center w-11 h-14 sm:w-12 sm:h-16 rounded-xl text-xs font-medium transition-all duration-200 ${isSelected
                                        ? 'bg-brand-600 text-white shadow-md shadow-brand-200 scale-105'
                                        : isCurrentDay
                                            ? 'bg-brand-50 text-brand-700 border border-brand-200'
                                            : hasMenu
                                                ? 'bg-white text-gray-700 border border-gray-200 hover:border-brand-300'
                                                : 'bg-gray-50 text-gray-400 border border-gray-100'
                                    }`}
                            >
                                <span className="uppercase text-[10px] sm:text-xs">{dayShort}</span>
                                <span className="text-sm sm:text-base font-semibold">{dayNum}</span>
                                {hasMenu && !isSelected && (
                                    <div className="w-1 h-1 rounded-full bg-brand-400 mt-0.5" />
                                )}
                            </button>
                        );
                    })}
                </div>

                {/* Menu Content */}
                {loading ? (
                    <LoadingSkeleton />
                ) : !dayHasMenu ? (
                    <div className="text-center py-16 sm:py-20">
                        <div className="inline-flex items-center justify-center w-20 h-20 bg-gray-100 rounded-3xl mb-4">
                            <UtensilsCrossed size={36} className="text-gray-300" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-400">
                            Bu gün için menü girilmedi
                        </h3>
                        <p className="text-sm text-gray-300 mt-2">
                            Ok butonlarıyla diğer günlere göz atabilirsiniz
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                        {dishes
                            .sort((a, b) => a.order - b.order)
                            .map((dish, index) => (
                                <MenuCard key={`${dish.dishId}-${index}`} dish={dish} />
                            ))}
                    </div>
                )}
            </main>

            {/* Footer */}
            <footer className="mt-12 py-6 text-center text-xs text-gray-300 border-t border-gray-50">
                Menü Yönetim Sistemi
            </footer>
        </div>
    );
}
