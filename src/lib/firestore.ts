import {
    collection,
    doc,
    getDocs,
    getDoc,
    addDoc,
    updateDoc,
    deleteDoc,
    query,
    where,
    orderBy,
    limit,
    startAfter,
    Timestamp,
    DocumentSnapshot,
} from 'firebase/firestore';
import { db } from './firebase';
import { Dish, Menu, MenuScope, DayMenu, MenuStatus } from './types';

// ==================== DISHES ====================

const dishesRef = collection(db, 'dishes');

export async function getDishes(
    pageSize: number = 20,
    lastDoc?: DocumentSnapshot
): Promise<{ dishes: Dish[]; lastDoc: DocumentSnapshot | null }> {
    let q = query(dishesRef, orderBy('createdAt', 'desc'), limit(pageSize));
    if (lastDoc) {
        q = query(dishesRef, orderBy('createdAt', 'desc'), startAfter(lastDoc), limit(pageSize));
    }
    const snapshot = await getDocs(q);
    const dishes = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        createdAt: (doc.data().createdAt as Timestamp)?.toDate(),
        updatedAt: (doc.data().updatedAt as Timestamp)?.toDate(),
    })) as Dish[];
    const last = snapshot.docs[snapshot.docs.length - 1] || null;
    return { dishes, lastDoc: last };
}

export async function getAllDishes(): Promise<Dish[]> {
    const q = query(dishesRef, orderBy('title', 'asc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        createdAt: (doc.data().createdAt as Timestamp)?.toDate(),
        updatedAt: (doc.data().updatedAt as Timestamp)?.toDate(),
    })) as Dish[];
}

export async function getDish(id: string): Promise<Dish | null> {
    const docSnap = await getDoc(doc(db, 'dishes', id));
    if (!docSnap.exists()) return null;
    return {
        id: docSnap.id,
        ...docSnap.data(),
        createdAt: (docSnap.data().createdAt as Timestamp)?.toDate(),
        updatedAt: (docSnap.data().updatedAt as Timestamp)?.toDate(),
    } as Dish;
}

export async function addDish(data: Omit<Dish, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    const docRef = await addDoc(dishesRef, {
        ...data,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
    });
    return docRef.id;
}

export async function updateDish(
    id: string,
    data: Partial<Omit<Dish, 'id' | 'createdAt' | 'updatedAt'>>
): Promise<void> {
    await updateDoc(doc(db, 'dishes', id), {
        ...data,
        updatedAt: Timestamp.now(),
    });
}

export async function deleteDish(id: string): Promise<void> {
    await deleteDoc(doc(db, 'dishes', id));
}

export async function searchDishes(searchQuery: string): Promise<Dish[]> {
    // Firestore doesn't have full-text search, so we get all and filter client-side
    const allDishes = await getAllDishes();
    const q = searchQuery.toLowerCase();
    return allDishes.filter(
        (dish) =>
            dish.title.toLowerCase().includes(q) ||
            dish.description.toLowerCase().includes(q) ||
            dish.tags?.some((tag) => tag.toLowerCase().includes(q))
    );
}

// ==================== MENUS ====================

const menusRef = collection(db, 'menus');

export async function getMenus(): Promise<Menu[]> {
    const q = query(menusRef, orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        createdAt: (doc.data().createdAt as Timestamp)?.toDate(),
        updatedAt: (doc.data().updatedAt as Timestamp)?.toDate(),
    })) as Menu[];
}

export async function getMenu(id: string): Promise<Menu | null> {
    const docSnap = await getDoc(doc(db, 'menus', id));
    if (!docSnap.exists()) return null;
    return {
        id: docSnap.id,
        ...docSnap.data(),
        createdAt: (docSnap.data().createdAt as Timestamp)?.toDate(),
        updatedAt: (docSnap.data().updatedAt as Timestamp)?.toDate(),
    } as Menu;
}

export async function getMenuByDateRange(
    scope: MenuScope,
    dateValue: string
): Promise<Menu | null> {
    let q;
    switch (scope) {
        case 'daily':
            q = query(menusRef, where('scope', '==', 'daily'), where('dateRange.date', '==', dateValue));
            break;
        case 'weekly':
            q = query(
                menusRef,
                where('scope', '==', 'weekly'),
                where('dateRange.weekStart', '==', dateValue)
            );
            break;
        case 'monthly':
            q = query(
                menusRef,
                where('scope', '==', 'monthly'),
                where('dateRange.month', '==', dateValue)
            );
            break;
    }
    const snapshot = await getDocs(q);
    if (snapshot.empty) return null;
    const docSnap = snapshot.docs[0];
    return {
        id: docSnap.id,
        ...docSnap.data(),
        createdAt: (docSnap.data().createdAt as Timestamp)?.toDate(),
        updatedAt: (docSnap.data().updatedAt as Timestamp)?.toDate(),
    } as Menu;
}

export async function getPublishedMenuForWeek(weekStart: string): Promise<Menu | null> {
    const q = query(
        menusRef,
        where('scope', '==', 'weekly'),
        where('dateRange.weekStart', '==', weekStart),
        where('status', '==', 'published')
    );
    const snapshot = await getDocs(q);
    if (snapshot.empty) return null;
    const docSnap = snapshot.docs[0];
    return {
        id: docSnap.id,
        ...docSnap.data(),
        createdAt: (docSnap.data().createdAt as Timestamp)?.toDate(),
        updatedAt: (docSnap.data().updatedAt as Timestamp)?.toDate(),
    } as Menu;
}

export async function getPublishedMenuForDay(date: string): Promise<Menu | null> {
    // Check daily menu first
    const dailyQ = query(
        menusRef,
        where('scope', '==', 'daily'),
        where('dateRange.date', '==', date),
        where('status', '==', 'published')
    );
    const dailySnap = await getDocs(dailyQ);
    if (!dailySnap.empty) {
        const docSnap = dailySnap.docs[0];
        return {
            id: docSnap.id,
            ...docSnap.data(),
            createdAt: (docSnap.data().createdAt as Timestamp)?.toDate(),
            updatedAt: (docSnap.data().updatedAt as Timestamp)?.toDate(),
        } as Menu;
    }
    return null;
}

export async function addMenu(
    data: Omit<Menu, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> {
    const docRef = await addDoc(menusRef, {
        ...data,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
    });
    return docRef.id;
}

export async function updateMenu(
    id: string,
    data: Partial<Omit<Menu, 'id' | 'createdAt' | 'updatedAt'>>
): Promise<void> {
    await updateDoc(doc(db, 'menus', id), {
        ...data,
        updatedAt: Timestamp.now(),
    });
}

export async function deleteMenu(id: string): Promise<void> {
    await deleteDoc(doc(db, 'menus', id));
}
