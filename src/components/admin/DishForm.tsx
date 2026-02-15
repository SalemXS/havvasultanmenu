'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { addDish, updateDish } from '@/lib/firestore';
import { uploadImage } from '@/lib/storage';
import { Dish } from '@/lib/types';
import { Save, Upload, X, Loader2 } from 'lucide-react';
import Image from 'next/image';

const dishSchema = z.object({
    title: z.string().min(1, 'Başlık gerekli'),
    description: z.string().min(1, 'Açıklama gerekli'),
    tags: z.string().optional(),
});

type DishFormValues = z.infer<typeof dishSchema>;

interface DishFormProps {
    dish?: Dish;
}

export default function DishForm({ dish }: DishFormProps) {
    const router = useRouter();
    const [saving, setSaving] = useState(false);
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string>(dish?.imageUrl || '');
    const fileInputRef = useRef<HTMLInputElement>(null);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<DishFormValues>({
        resolver: zodResolver(dishSchema),
        defaultValues: {
            title: dish?.title || '',
            description: dish?.description || '',
            tags: dish?.tags?.join(', ') || '',
        },
    });

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setImageFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const removeImage = () => {
        setImageFile(null);
        setImagePreview('');
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const onSubmit = async (data: DishFormValues) => {
        setSaving(true);
        try {
            let imageUrl = dish?.imageUrl || '';

            if (imageFile) {
                imageUrl = await uploadImage(imageFile);
            }

            const tags = data.tags
                ? data.tags.split(',').map((t) => t.trim()).filter(Boolean)
                : [];

            if (dish) {
                await updateDish(dish.id, {
                    title: data.title,
                    description: data.description,
                    imageUrl,
                    tags,
                });
            } else {
                await addDish({
                    title: data.title,
                    description: data.description,
                    imageUrl,
                    tags,
                });
            }

            router.push('/admin/dishes');
            router.refresh();
        } catch (error) {
            console.error('Yemek kaydetme hatası:', error);
            alert('Kaydetme sırasında bir hata oluştu');
        } finally {
            setSaving(false);
        }
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="max-w-2xl space-y-6">
            {/* Image Upload */}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    Yemek Fotoğrafı
                </label>
                {imagePreview ? (
                    <div className="relative w-full h-48 rounded-xl overflow-hidden border border-gray-200">
                        <Image
                            src={imagePreview}
                            alt="Yemek fotoğrafı"
                            fill
                            className="object-cover"
                            unoptimized={imagePreview.startsWith('data:')}
                        />
                        <button
                            type="button"
                            onClick={removeImage}
                            className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                        >
                            <X size={14} />
                        </button>
                    </div>
                ) : (
                    <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full h-48 border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center text-gray-400 hover:border-brand-400 hover:text-brand-500 transition-colors"
                    >
                        <Upload size={32} className="mb-2" />
                        <span className="text-sm font-medium">Fotoğraf yüklemek için tıklayın</span>
                        <span className="text-xs mt-1">PNG, JPG, WEBP (max 5MB)</span>
                    </button>
                )}
                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                />
            </div>

            {/* Title */}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Başlık *
                </label>
                <input
                    type="text"
                    {...register('title')}
                    className="input-field"
                    placeholder="Yemek adını girin"
                />
                {errors.title && (
                    <p className="text-red-500 text-xs mt-1">{errors.title.message}</p>
                )}
            </div>

            {/* Description */}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Açıklama *
                </label>
                <textarea
                    {...register('description')}
                    className="input-field min-h-[100px] resize-y"
                    placeholder="Yemek açıklaması"
                    rows={3}
                />
                {errors.description && (
                    <p className="text-red-500 text-xs mt-1">{errors.description.message}</p>
                )}
            </div>

            {/* Tags */}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Etiketler
                </label>
                <input
                    type="text"
                    {...register('tags')}
                    className="input-field"
                    placeholder="Virgülle ayırın: çorba, sıcak, vegan"
                />
                <p className="text-xs text-gray-400 mt-1">Opsiyonel. Virgülle ayırarak yazın.</p>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3 pt-4 border-t border-gray-200">
                <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
                    {saving ? (
                        <Loader2 size={18} className="animate-spin" />
                    ) : (
                        <Save size={18} />
                    )}
                    {saving ? 'Kaydediliyor...' : dish ? 'Güncelle' : 'Kaydet'}
                </button>
                <button
                    type="button"
                    onClick={() => router.back()}
                    className="btn-secondary"
                >
                    İptal
                </button>
            </div>
        </form>
    );
}
