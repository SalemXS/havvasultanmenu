'use client';

import Image from 'next/image';
import { DishSnapshot } from '@/lib/types';
import { UtensilsCrossed } from 'lucide-react';

interface MenuCardProps {
    dish: DishSnapshot;
}

export default function MenuCard({ dish }: MenuCardProps) {
    return (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-all duration-300 group">
            {/* Image */}
            <div className="relative w-full h-48 sm:h-56 bg-gray-50">
                {dish.imageUrlSnapshot ? (
                    <Image
                        src={dish.imageUrlSnapshot}
                        alt={dish.titleSnapshot}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-200">
                        <UtensilsCrossed size={48} />
                    </div>
                )}
            </div>

            {/* Content */}
            <div className="p-4 sm:p-5">
                <h3 className="text-lg font-semibold text-gray-900">{dish.titleSnapshot}</h3>
                {dish.descriptionSnapshot && (
                    <p className="text-sm text-gray-500 mt-1.5 leading-relaxed">
                        {dish.descriptionSnapshot}
                    </p>
                )}
            </div>
        </div>
    );
}
