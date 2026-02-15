'use client';

import DishForm from '@/components/admin/DishForm';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function NewDishPage() {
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
                <h1 className="text-2xl font-bold text-gray-900">Yeni Yemek Ekle</h1>
            </div>
            <DishForm />
        </div>
    );
}
