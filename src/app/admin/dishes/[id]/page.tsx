'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { getDish } from '@/lib/firestore';
import { Dish } from '@/lib/types';
import DishForm from '@/components/admin/DishForm';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function EditDishPage() {
    const params = useParams();
    const [dish, setDish] = useState<Dish | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDish = async () => {
            try {
                const data = await getDish(params.id as string);
                setDish(data);
            } catch (error) {
                console.error('Yemek yükleme hatası:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchDish();
    }, [params.id]);

    if (loading) {
        return (
            <div className="max-w-2xl space-y-6">
                <div className="skeleton h-8 w-48" />
                <div className="skeleton h-48 w-full rounded-xl" />
                <div className="skeleton h-10 w-full rounded-lg" />
                <div className="skeleton h-24 w-full rounded-lg" />
            </div>
        );
    }

    if (!dish) {
        return (
            <div className="text-center py-12">
                <h2 className="text-xl font-semibold text-gray-600">Yemek bulunamadı</h2>
                <Link href="/admin/dishes" className="btn-primary inline-block mt-4">
                    Listeye Dön
                </Link>
            </div>
        );
    }

    return (
        <div>
            <div className="mb-6">
                <Link
                    href="/admin/dishes"
                    className="text-sm text-gray-500 hover:text-brand-600 flex items-center gap-1 mb-2"
                >
                    <ArrowLeft size={16} />
                    Yemek Kütüphanesi
                </Link>
                <h1 className="text-2xl font-bold text-gray-900">Yemek Düzenle</h1>
            </div>
            <DishForm dish={dish} />
        </div>
    );
}
