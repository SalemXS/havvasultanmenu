'use client';

import { useState } from 'react';
import { DishSnapshot, DayMenu } from '@/lib/types';
import { format, parseISO } from 'date-fns';
import { tr } from 'date-fns/locale';
import DishPicker from './DishPicker';
import Image from 'next/image';
import {
    GripVertical,
    Trash2,
    Plus,
    ChevronDown,
    ChevronUp,
    UtensilsCrossed,
    CalendarDays,
} from 'lucide-react';

interface DayMenuEditorProps {
    day: string; // YYYY-MM-DD
    dishes: DishSnapshot[];
    onChange: (dishes: DishSnapshot[]) => void;
}

export default function DayMenuEditor({ day, dishes, onChange }: DayMenuEditorProps) {
    const [showPicker, setShowPicker] = useState(false);
    const [expanded, setExpanded] = useState(true);

    const dayDate = parseISO(day);
    const dayName = format(dayDate, 'EEEE', { locale: tr });
    const dayFormatted = format(dayDate, 'd MMMM', { locale: tr });

    const handleAddDish = (snapshot: DishSnapshot) => {
        const newDish = { ...snapshot, order: dishes.length };
        onChange([...dishes, newDish]);
        setShowPicker(false);
    };

    const handleRemoveDish = (index: number) => {
        const updated = dishes.filter((_, i) => i !== index);
        onChange(updated.map((d, i) => ({ ...d, order: i })));
    };

    const handleMoveDish = (index: number, direction: 'up' | 'down') => {
        const newIndex = direction === 'up' ? index - 1 : index + 1;
        if (newIndex < 0 || newIndex >= dishes.length) return;
        const updated = [...dishes];
        [updated[index], updated[newIndex]] = [updated[newIndex], updated[index]];
        onChange(updated.map((d, i) => ({ ...d, order: i })));
    };

    const existingDishIds = dishes.map((d) => d.dishId);

    return (
        <div className="card overflow-hidden">
            {/* Day Header */}
            <button
                type="button"
                onClick={() => setExpanded(!expanded)}
                className="w-full flex items-center justify-between px-4 py-3 bg-gray-50 hover:bg-gray-100 transition-colors"
            >
                <div className="flex items-center gap-3">
                    <CalendarDays size={18} className="text-brand-500" />
                    <div className="text-left">
                        <span className="font-semibold text-gray-900 capitalize">{dayName}</span>
                        <span className="text-sm text-gray-500 ml-2">{dayFormatted}</span>
                    </div>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-brand-100 text-brand-700">
                        {dishes.length} yemek
                    </span>
                </div>
                {expanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
            </button>

            {/* Content */}
            {expanded && (
                <div className="p-4">
                    {/* Dish List */}
                    {dishes.length === 0 ? (
                        <div className="text-center py-4 text-gray-400 text-sm">
                            <UtensilsCrossed size={24} className="mx-auto mb-2 opacity-50" />
                            Bu gün için henüz yemek eklenmedi
                        </div>
                    ) : (
                        <div className="space-y-2 mb-4">
                            {dishes.map((dish, index) => (
                                <div
                                    key={`${dish.dishId}-${index}`}
                                    className="flex items-center gap-3 p-2 rounded-lg border border-gray-100 bg-white hover:bg-gray-50 group"
                                >
                                    {/* Order Controls */}
                                    <div className="flex flex-col gap-0.5">
                                        <button
                                            type="button"
                                            onClick={() => handleMoveDish(index, 'up')}
                                            disabled={index === 0}
                                            className="p-0.5 text-gray-400 hover:text-gray-600 disabled:opacity-30"
                                        >
                                            <ChevronUp size={14} />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleMoveDish(index, 'down')}
                                            disabled={index === dishes.length - 1}
                                            className="p-0.5 text-gray-400 hover:text-gray-600 disabled:opacity-30"
                                        >
                                            <ChevronDown size={14} />
                                        </button>
                                    </div>

                                    {/* Image */}
                                    <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                                        {dish.imageUrlSnapshot ? (
                                            <Image
                                                src={dish.imageUrlSnapshot}
                                                alt={dish.titleSnapshot}
                                                width={48}
                                                height={48}
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-gray-300">
                                                <UtensilsCrossed size={16} />
                                            </div>
                                        )}
                                    </div>

                                    {/* Info */}
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium text-gray-900 truncate">
                                            {dish.titleSnapshot}
                                        </p>
                                        <p className="text-xs text-gray-500 truncate">
                                            {dish.descriptionSnapshot}
                                        </p>
                                    </div>

                                    {/* Delete */}
                                    <button
                                        type="button"
                                        onClick={() => handleRemoveDish(index)}
                                        className="p-1.5 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Add Dish Button / Picker */}
                    {showPicker ? (
                        <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                            <div className="flex items-center justify-between mb-3">
                                <h4 className="text-sm font-medium text-gray-700">Yemek Ekle</h4>
                                <button
                                    type="button"
                                    onClick={() => setShowPicker(false)}
                                    className="text-gray-400 hover:text-gray-600"
                                >
                                    <span className="text-xs">Kapat</span>
                                </button>
                            </div>
                            <DishPicker onAddDish={handleAddDish} existingDishIds={existingDishIds} />
                        </div>
                    ) : (
                        <button
                            type="button"
                            onClick={() => setShowPicker(true)}
                            className="w-full py-2 border-2 border-dashed border-gray-300 rounded-lg text-sm text-gray-500 hover:border-brand-400 hover:text-brand-500 transition-colors flex items-center justify-center gap-2"
                        >
                            <Plus size={16} />
                            Yemek Ekle
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}
