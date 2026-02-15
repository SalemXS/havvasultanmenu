'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth } from 'date-fns';
import { tr } from 'date-fns/locale';
import { getMenuByDateRange } from '@/lib/firestore';
import { Menu } from '@/lib/types';
import {
    CalendarDays,
    CalendarRange,
    Calendar,
    UtensilsCrossed,
    Plus,
    ArrowRight,
    ChefHat,
} from 'lucide-react';

export default function AdminDashboard() {
    const [todayMenu, setTodayMenu] = useState<Menu | null>(null);
    const [weekMenu, setWeekMenu] = useState<Menu | null>(null);
    const [monthMenu, setMonthMenu] = useState<Menu | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchMenus = async () => {
            try {
                const today = new Date();
                const todayStr = format(today, 'yyyy-MM-dd');
                const weekStartStr = format(startOfWeek(today, { weekStartsOn: 1 }), 'yyyy-MM-dd');
                const monthStr = format(today, 'yyyy-MM');

                const [daily, weekly, monthly] = await Promise.all([
                    getMenuByDateRange('daily', todayStr),
                    getMenuByDateRange('weekly', weekStartStr),
                    getMenuByDateRange('monthly', monthStr),
                ]);

                setTodayMenu(daily);
                setWeekMenu(weekly);
                setMonthMenu(monthly);
            } catch (error) {
                console.error('Dashboard veri hatası:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchMenus();
    }, []);

    const today = new Date();

    const menuCards = [
        {
            title: 'Bugünün Menüsü',
            subtitle: format(today, 'd MMMM yyyy, EEEE', { locale: tr }),
            menu: todayMenu,
            icon: CalendarDays,
            color: 'from-emerald-500 to-emerald-600',
            bgLight: 'bg-emerald-50',
            textColor: 'text-emerald-700',
        },
        {
            title: 'Bu Haftanın Menüsü',
            subtitle: `${format(startOfWeek(today, { weekStartsOn: 1 }), 'd MMM', { locale: tr })} - ${format(endOfWeek(today, { weekStartsOn: 1 }), 'd MMM', { locale: tr })}`,
            menu: weekMenu,
            icon: CalendarRange,
            color: 'from-blue-500 to-blue-600',
            bgLight: 'bg-blue-50',
            textColor: 'text-blue-700',
        },
        {
            title: 'Bu Ayın Menüsü',
            subtitle: format(today, 'MMMM yyyy', { locale: tr }),
            menu: monthMenu,
            icon: Calendar,
            color: 'from-purple-500 to-purple-600',
            bgLight: 'bg-purple-50',
            textColor: 'text-purple-700',
        },
    ];

    const quickActions = [
        {
            title: 'Günlük Menü Gir',
            href: '/admin/menus/new?scope=daily',
            icon: CalendarDays,
            color: 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100',
        },
        {
            title: 'Haftalık Menü Gir',
            href: '/admin/menus/new?scope=weekly',
            icon: CalendarRange,
            color: 'bg-blue-50 text-blue-700 hover:bg-blue-100',
        },
        {
            title: 'Aylık Menü Gir',
            href: '/admin/menus/new?scope=monthly',
            icon: Calendar,
            color: 'bg-purple-50 text-purple-700 hover:bg-purple-100',
        },
        {
            title: 'Yemek Kütüphanesi',
            href: '/admin/dishes',
            icon: UtensilsCrossed,
            color: 'bg-brand-50 text-brand-700 hover:bg-brand-100',
        },
    ];

    return (
        <div>
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                    <ChefHat className="text-brand-600" size={28} />
                    Dashboard
                </h1>
                <p className="text-gray-500 mt-1">
                    {format(today, 'd MMMM yyyy, EEEE', { locale: tr })}
                </p>
            </div>

            {/* Menu Status Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                {menuCards.map((card) => {
                    const Icon = card.icon;
                    return (
                        <div key={card.title} className="card p-5">
                            <div className="flex items-start justify-between mb-3">
                                <div className={`p-2 rounded-lg ${card.bgLight}`}>
                                    <Icon size={20} className={card.textColor} />
                                </div>
                                {card.menu ? (
                                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${card.menu.status === 'published'
                                            ? 'bg-green-100 text-green-700'
                                            : 'bg-yellow-100 text-yellow-700'
                                        }`}>
                                        {card.menu.status === 'published' ? 'Yayında' : 'Taslak'}
                                    </span>
                                ) : (
                                    <span className="text-xs font-medium px-2 py-1 rounded-full bg-gray-100 text-gray-500">
                                        Girilmedi
                                    </span>
                                )}
                            </div>
                            <h3 className="font-semibold text-gray-900">{card.title}</h3>
                            <p className="text-sm text-gray-500 mt-1">{card.subtitle}</p>
                            {loading ? (
                                <div className="mt-3 skeleton h-4 w-24" />
                            ) : card.menu ? (
                                <p className="text-sm text-gray-600 mt-3">
                                    {card.menu.items?.reduce((acc, item) => acc + (item.dishes?.length || 0), 0) || 0} yemek kayıtlı
                                </p>
                            ) : (
                                <p className="text-sm text-gray-400 mt-3">Henüz menü oluşturulmadı</p>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* Quick Actions */}
            <div className="mb-8">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Hızlı İşlemler</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {quickActions.map((action) => {
                        const Icon = action.icon;
                        return (
                            <Link
                                key={action.title}
                                href={action.href}
                                className={`flex items-center gap-3 p-4 rounded-xl font-medium text-sm transition-all duration-200 ${action.color}`}
                            >
                                <Icon size={20} />
                                <span className="flex-1">{action.title}</span>
                                <ArrowRight size={16} className="opacity-50" />
                            </Link>
                        );
                    })}
                </div>
            </div>

            {/* New Dish Quick Add */}
            <div className="card p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-lg font-semibold text-gray-900">Yeni Yemek Ekle</h2>
                        <p className="text-sm text-gray-500 mt-1">
                            Yemek kütüphanesine yeni bir yemek ekleyin
                        </p>
                    </div>
                    <Link href="/admin/dishes/new" className="btn-primary flex items-center gap-2">
                        <Plus size={18} />
                        Yemek Ekle
                    </Link>
                </div>
            </div>
        </div>
    );
}
