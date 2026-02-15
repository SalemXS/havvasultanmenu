'use client';

import Image from 'next/image';
import { Dish } from '@/lib/types';
import { Pencil, Trash2, UtensilsCrossed } from 'lucide-react';

interface DishCardProps {
    dish: Dish;
    onEdit?: () => void;
    onDelete?: () => void;
    onSelect?: () => void;
    selected?: boolean;
    compact?: boolean;
}

export default function DishCard({
    dish,
    onEdit,
    onDelete,
    onSelect,
    selected,
    compact,
}: DishCardProps) {
    return (
        <div
            className={`card overflow-hidden ${onSelect ? 'cursor-pointer' : ''
                } ${selected ? 'ring-2 ring-brand-500 border-brand-500' : ''}`}
            onClick={onSelect}
        >
            {/* Image */}
            <div className={`relative w-full ${compact ? 'h-32' : 'h-40'} bg-gray-100`}>
                {dish.imageUrl ? (
                    <Image
                        src={dish.imageUrl}
                        alt={dish.title}
                        fill
                        className="object-cover"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-300">
                        <UtensilsCrossed size={40} />
                    </div>
                )}
                {selected && (
                    <div className="absolute inset-0 bg-brand-500/20 flex items-center justify-center">
                        <div className="bg-brand-500 text-white rounded-full p-1">
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                            </svg>
                        </div>
                    </div>
                )}
            </div>

            {/* Content */}
            <div className="p-3">
                <h3 className={`font-semibold text-gray-900 ${compact ? 'text-sm' : 'text-base'}`}>
                    {dish.title}
                </h3>
                <p className={`text-gray-500 mt-1 line-clamp-2 ${compact ? 'text-xs' : 'text-sm'}`}>
                    {dish.description}
                </p>
                {dish.tags && dish.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                        {dish.tags.map((tag) => (
                            <span
                                key={tag}
                                className="text-xs px-2 py-0.5 bg-brand-50 text-brand-700 rounded-full"
                            >
                                {tag}
                            </span>
                        ))}
                    </div>
                )}

                {/* Actions */}
                {(onEdit || onDelete) && (
                    <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-100">
                        {onEdit && (
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onEdit();
                                }}
                                className="flex items-center gap-1 text-xs text-gray-500 hover:text-brand-600 transition-colors"
                            >
                                <Pencil size={14} />
                                Düzenle
                            </button>
                        )}
                        {onDelete && (
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onDelete();
                                }}
                                className="flex items-center gap-1 text-xs text-gray-500 hover:text-red-600 transition-colors"
                            >
                                <Trash2 size={14} />
                                Sil
                            </button>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
