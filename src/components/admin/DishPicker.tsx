'use client';

import { useState, useEffect } from 'react';
import { getAllDishes, addDish } from '@/lib/firestore';
import { uploadImage } from '@/lib/storage';
import { Dish, DishSnapshot } from '@/lib/types';
import DishCard from './DishCard';
import { Search, Plus, X, Loader2 } from 'lucide-react';

interface DishPickerProps {
    onAddDish: (snapshot: DishSnapshot) => void;
    existingDishIds: string[];
}

export default function DishPicker({ onAddDish, existingDishIds }: DishPickerProps) {
    const [dishes, setDishes] = useState<Dish[]>([]);
    const [filteredDishes, setFilteredDishes] = useState<Dish[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [activeTab, setActiveTab] = useState<'existing' | 'new'>('existing');

    // New dish form
    const [newTitle, setNewTitle] = useState('');
    const [newDescription, setNewDescription] = useState('');
    const [newImageFile, setNewImageFile] = useState<File | null>(null);
    const [saving, setSaving] = useState(false);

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
                        d.description.toLowerCase().includes(q)
                )
            );
        } else {
            setFilteredDishes(dishes);
        }
    }, [search, dishes]);

    async function fetchDishes() {
        try {
            const data = await getAllDishes();
            setDishes(data);
            setFilteredDishes(data);
        } catch (error) {
            console.error('Yemek listesi hatası:', error);
        } finally {
            setLoading(false);
        }
    }

    function handleSelectDish(dish: Dish) {
        const snapshot: DishSnapshot = {
            dishId: dish.id,
            titleSnapshot: dish.title,
            descriptionSnapshot: dish.description,
            imageUrlSnapshot: dish.imageUrl,
            order: 0,
        };
        onAddDish(snapshot);
    }

    async function handleAddNewDish() {
        if (!newTitle.trim()) return;
        setSaving(true);
        try {
            let imageUrl = '';
            if (newImageFile) {
                imageUrl = await uploadImage(newImageFile);
            }

            const id = await addDish({
                title: newTitle,
                description: newDescription,
                imageUrl,
                tags: [],
            });

            const snapshot: DishSnapshot = {
                dishId: id,
                titleSnapshot: newTitle,
                descriptionSnapshot: newDescription,
                imageUrlSnapshot: imageUrl,
                order: 0,
            };
            onAddDish(snapshot);

            // Reset form
            setNewTitle('');
            setNewDescription('');
            setNewImageFile(null);

            // Refresh dishes list
            await fetchDishes();
            setActiveTab('existing');
        } catch (error) {
            console.error('Yemek ekleme hatası:', error);
            alert('Yemek eklenirken hata oluştu');
        } finally {
            setSaving(false);
        }
    }

    return (
        <div>
            {/* Tabs */}
            <div className="flex border-b border-gray-200 mb-4">
                <button
                    onClick={() => setActiveTab('existing')}
                    className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'existing'
                            ? 'border-brand-500 text-brand-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700'
                        }`}
                >
                    Kayıtlı Yemeklerden Seç
                </button>
                <button
                    onClick={() => setActiveTab('new')}
                    className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'new'
                            ? 'border-brand-500 text-brand-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700'
                        }`}
                >
                    <Plus size={14} className="inline mr-1" />
                    Yeni Yemek Ekle
                </button>
            </div>

            {/* Existing Dishes */}
            {activeTab === 'existing' && (
                <div>
                    <div className="relative mb-4">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Yemek ara..."
                            className="input-field pl-9 text-sm"
                        />
                    </div>

                    {loading ? (
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                            {[...Array(6)].map((_, i) => (
                                <div key={i} className="card overflow-hidden">
                                    <div className="skeleton h-32 w-full" />
                                    <div className="p-2 space-y-1">
                                        <div className="skeleton h-3 w-3/4" />
                                        <div className="skeleton h-2 w-full" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : filteredDishes.length === 0 ? (
                        <div className="text-center py-8 text-gray-400 text-sm">
                            {search ? 'Arama sonucu bulunamadı' : 'Kayıtlı yemek yok'}
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-[400px] overflow-y-auto pr-1">
                            {filteredDishes.map((dish) => {
                                const alreadyAdded = existingDishIds.includes(dish.id);
                                return (
                                    <div key={dish.id} className={alreadyAdded ? 'opacity-50' : ''}>
                                        <DishCard
                                            dish={dish}
                                            compact
                                            onSelect={alreadyAdded ? undefined : () => handleSelectDish(dish)}
                                            selected={alreadyAdded}
                                        />
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}

            {/* New Dish Form */}
            {activeTab === 'new' && (
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Başlık *</label>
                        <input
                            type="text"
                            value={newTitle}
                            onChange={(e) => setNewTitle(e.target.value)}
                            placeholder="Yemek adı"
                            className="input-field text-sm"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Açıklama</label>
                        <textarea
                            value={newDescription}
                            onChange={(e) => setNewDescription(e.target.value)}
                            placeholder="Yemek açıklaması"
                            className="input-field text-sm min-h-[80px] resize-y"
                            rows={2}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Fotoğraf</label>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => setNewImageFile(e.target.files?.[0] || null)}
                            className="text-sm text-gray-500 file:mr-4 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-brand-50 file:text-brand-700 hover:file:bg-brand-100"
                        />
                    </div>
                    <button
                        onClick={handleAddNewDish}
                        disabled={!newTitle.trim() || saving}
                        className="btn-primary text-sm flex items-center gap-2"
                    >
                        {saving ? (
                            <Loader2 size={16} className="animate-spin" />
                        ) : (
                            <Plus size={16} />
                        )}
                        {saving ? 'Ekleniyor...' : 'Ekle ve Menüye Kaydet'}
                    </button>
                </div>
            )}
        </div>
    );
}
