// Firebase Types for Menu Management System

export interface Dish {
    id: string;
    title: string;
    description: string;
    imageUrl: string;
    tags?: string[];
    createdAt: Date;
    updatedAt: Date;
}

export interface DishFormData {
    title: string;
    description: string;
    image?: FileList;
    tags?: string;
}

export interface DishSnapshot {
    dishId: string;
    titleSnapshot: string;
    descriptionSnapshot: string;
    imageUrlSnapshot: string;
    order: number;
}

export interface DayMenu {
    day: string; // YYYY-MM-DD
    dishes: DishSnapshot[];
}

export type MenuScope = 'daily' | 'weekly' | 'monthly';
export type MenuStatus = 'draft' | 'published';

export interface DateRange {
    // daily
    date?: string; // YYYY-MM-DD
    // weekly
    weekStart?: string; // YYYY-MM-DD (Monday)
    // monthly
    month?: string; // YYYY-MM
}

export interface Menu {
    id: string;
    scope: MenuScope;
    dateRange: DateRange;
    items: DayMenu[];
    status: MenuStatus;
    createdAt: Date;
    updatedAt: Date;
}

export interface MenuFormData {
    scope: MenuScope;
    dateRange: DateRange;
    items: DayMenu[];
    status: MenuStatus;
}
