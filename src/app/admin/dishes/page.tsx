'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getDishes, deleteDish } from '@/lib/firestore';
import { Dish } from '@/lib/types';
import DishCard from '@/components/admin/DishCard';
import { Plus, Search, UtensilsCrossed } from 'lucide-react';
import Link from 'next/link';

export default function DishesPage() {
    const router = useRouter();
    const [dishes, setDishes] = useState<Dish[]>([]);
    const [filteredDishes, setFilteredDishes] = useState<Dish[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    useEffect(() => {
        fetchDishes();
    }, []);

    useEffect(() => {
        if (search) {
            const q = search.toLowerCase();
            setFilteredDishes(
                dishes.filter(
                    (d) =>
                        d.title.toLowerCase().includes(q) ||
                        d.description.toLowerCase().includes(q) ||
                        d.tags?.some((t) => t.toLowerCase().includes(q))
                )
            );
        } else {
            setFilteredDishes(dishes);
        }
    }, [search, dishes]);

    async function fetchDishes() {
        try {
            const { dishes: data } = await getDishes(100);
            setDishes(data);
            setFilteredDishes(data);
        } catch (error) {
            console.error('Yemek listesi hatası:', error);
        } finally {
            setLoading(false);
        }
    }

    async function handleDelete(id: string) {
        if (!confirm('Bu yemeği silmek istediğinizden emin misiniz?')) return;
        try {
            await deleteDish(id);
            setDishes((prev) => prev.filter((d) => d.id !== id));
        } catch (error) {
            console.error('Silme hatası:', error);
            alert('Silme sırasında hata oluştu');
        }
    }

    return (
        <div>
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                        <UtensilsCrossed className="text-brand-600" size={24} />
                        Yemek Kütüphanesi
                    </h1>
                    <p className="text-gray-500 text-sm mt-1">{dishes.length} yemek kayıtlı</p>
                </div>
                <Link href="/admin/dishes/new" className="btn-primary flex items-center gap-2 w-fit">
                    <Plus size={18} />
                    Yeni Yemek
                </Link>
            </div>

            {/* Search */}
            <div className="relative mb-6">
                <Search
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Yemek ara..."
                    className="input-field pl-10"
                />
            </div>

            {/* Grid */}
            {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {[...Array(8)].map((_, i) => (
                        <div key={i} className="card overflow-hidden">
                            <div className="skeleton h-40 w-full" />
                            <div className="p-3 space-y-2">
                                <div className="skeleton h-4 w-3/4" />
                                <div className="skeleton h-3 w-full" />
                            </div>
                        </div>
                    ))}
                </div>
            ) : filteredDishes.length === 0 ? (
                <div className="text-center py-12">
                    <UtensilsCrossed size={48} className="mx-auto text-gray-300 mb-4" />
                    <h3 className="text-lg font-medium text-gray-600">
                        {search ? 'Aramanızla eşleşen yemek bulunamadı' : 'Henüz yemek eklenmemiş'}
                    </h3>
                    <p className="text-gray-400 text-sm mt-1">
                        {search
                            ? 'Farklı bir arama terimi deneyin'
                            : 'İlk yemeğinizi ekleyerek başlayın'}
                    </p>
                    {!search && (
                        <Link
                            href="/admin/dishes/new"
                            className="btn-primary inline-flex items-center gap-2 mt-4"
                        >
                            <Plus size={18} />
                            Yemek Ekle
                        </Link>
                    )}
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {filteredDishes.map((dish) => (
                        <DishCard
                            key={dish.id}
                            dish={dish}
                            onEdit={() => router.push(`/admin/dishes/${dish.id}`)}
                            onDelete={() => handleDelete(dish.id)}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}
