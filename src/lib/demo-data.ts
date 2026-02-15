import { addDish, addMenu } from './firestore';
import { DayMenu, DishSnapshot } from './types';
import { format, startOfWeek, addDays } from 'date-fns';

// Gerçekçi Türk yemekleri — her birinin fotoğrafı Unsplash'tan
const DEMO_DISHES = [
    {
        title: 'Mercimek Çorbası',
        description: 'Geleneksel kırmızı mercimek çorbası, limon ve baharatlarla servis edilir.',
        imageUrl: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=600&h=400&fit=crop',
        tags: ['çorba', 'vegan'],
    },
    {
        title: 'Tavuk Sote',
        description: 'Sebzeli tavuk sote, taze biberler ve patates ile hazırlanır.',
        imageUrl: 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=600&h=400&fit=crop',
        tags: ['ana yemek', 'tavuk'],
    },
    {
        title: 'Kuru Fasulye',
        description: 'Geleneksel Türk kuru fasulyesi, pirinç pilavı ile servis edilir.',
        imageUrl: 'https://images.unsplash.com/photo-1536304993881-ff6e9eefa2a6?w=600&h=400&fit=crop',
        tags: ['ana yemek', 'baklagil'],
    },
    {
        title: 'Pirinç Pilavı',
        description: 'Tereyağlı pirinç pilavı, şehriye ile hazırlanır.',
        imageUrl: 'https://images.unsplash.com/photo-1596560548464-f010549b84d7?w=600&h=400&fit=crop',
        tags: ['garnitür', 'pilav'],
    },
    {
        title: 'Çoban Salatası',
        description: 'Taze domates, salatalık, biber ve soğan ile hazırlanan klasik salata.',
        imageUrl: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=600&h=400&fit=crop',
        tags: ['salata', 'vegan'],
    },
    {
        title: 'İzmir Köfte',
        description: 'Patates ve domates soslu fırın köfte, pirinç pilavı ile servis edilir.',
        imageUrl: 'https://images.unsplash.com/photo-1529042410759-befb1204b468?w=600&h=400&fit=crop',
        tags: ['ana yemek', 'et'],
    },
    {
        title: 'Bulgur Pilavı',
        description: 'Domatesli bulgur pilavı, yanında yoğurt ile servis edilir.',
        imageUrl: 'https://images.unsplash.com/photo-1623428187969-5da2dcea5ebf?w=600&h=400&fit=crop',
        tags: ['garnitür', 'pilav'],
    },
    {
        title: 'Ezogelin Çorbası',
        description: 'Kırmızı mercimek, bulgur ve baharatlarla hazırlanan geleneksel çorba.',
        imageUrl: 'https://images.unsplash.com/photo-1613844237701-8f3664fc2eff?w=600&h=400&fit=crop',
        tags: ['çorba', 'vegan'],
    },
    {
        title: 'Etli Nohut',
        description: 'Et suyu ile pişirilmiş nohut yemeği, pirinç pilavı eşliğinde servis edilir.',
        imageUrl: 'https://images.unsplash.com/photo-1511690743698-d9d18f7e20f1?w=600&h=400&fit=crop',
        tags: ['ana yemek', 'baklagil'],
    },
    {
        title: 'Karışık Salata',
        description: 'Marul, havuç, mısır ve zeytinyağı soslu hafif salata.',
        imageUrl: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&h=400&fit=crop',
        tags: ['salata', 'vegan'],
    },
    {
        title: 'Fırın Tavuk',
        description: 'Baharatlı bütün fırın tavuk, patates ve sebze garnitürü ile.',
        imageUrl: 'https://images.unsplash.com/photo-1598103442097-8b74394b95c6?w=600&h=400&fit=crop',
        tags: ['ana yemek', 'tavuk'],
    },
    {
        title: 'Yayla Çorbası',
        description: 'Yoğurt ve pirinç ile hazırlanan geleneksel yayla çorbası.',
        imageUrl: 'https://images.unsplash.com/photo-1476718406336-bb5a9690ee2a?w=600&h=400&fit=crop',
        tags: ['çorba'],
    },
    {
        title: 'Karnıyarık',
        description: 'Kıymalı patlıcan dolması, domates sosu ile fırınlanır.',
        imageUrl: 'https://images.unsplash.com/photo-1505253716362-afaea1d3d1af?w=600&h=400&fit=crop',
        tags: ['ana yemek', 'et'],
    },
    {
        title: 'Sütlaç',
        description: 'Fırında pişirilmiş geleneksel Türk sütlacı, tarçın ile servis edilir.',
        imageUrl: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=600&h=400&fit=crop',
        tags: ['tatlı'],
    },
    {
        title: 'Revani',
        description: 'İrmik ve şerbet ile hazırlanan klasik Türk tatlısı.',
        imageUrl: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=600&h=400&fit=crop',
        tags: ['tatlı'],
    },
    {
        title: 'Domates Çorbası',
        description: 'Kremalı domates çorbası, kruton ve fesleğen eşliğinde.',
        imageUrl: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=600&h=400&fit=crop&q=80',
        tags: ['çorba', 'vegan'],
    },
    {
        title: 'Zeytinyağlı Yaprak Sarma',
        description: 'Pirinçli asma yaprağı sarması, limon ile servis edilir.',
        imageUrl: 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?w=600&h=400&fit=crop',
        tags: ['meze', 'vegan'],
    },
    {
        title: 'Keşkül',
        description: 'Sütlü, bademli geleneksel Osmanlı tatlısı.',
        imageUrl: 'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=600&h=400&fit=crop',
        tags: ['tatlı'],
    },
    {
        title: 'Bezelye Yemeği',
        description: 'Havuçlu bezelye yemeği, tereyağlı pilav ile servis edilir.',
        imageUrl: 'https://images.unsplash.com/photo-1515543904279-0a13f5f6f7b3?w=600&h=400&fit=crop',
        tags: ['ana yemek', 'sebze'],
    },
    {
        title: 'Cacık',
        description: 'Yoğurt, salatalık, nane ve sarımsak ile hazırlanan soğuk meze.',
        imageUrl: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=600&h=400&fit=crop&q=90',
        tags: ['meze', 'soğuk'],
    },
    {
        title: 'Komposto',
        description: 'Mevsim meyveleri ile hazırlanan taze komposto.',
        imageUrl: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=600&h=400&fit=crop',
        tags: ['içecek', 'tatlı'],
    },
];

// Günlük menü şablonları (her gün için 4 yemek: çorba + ana yemek + garnitür/salata + tatlı/içecek)
const DAILY_TEMPLATES = [
    [0, 1, 4, 13],   // Pazartesi: Mercimek, Tavuk Sote, Çoban Salatası, Sütlaç
    [7, 5, 6, 14],   // Salı: Ezogelin, İzmir Köfte, Bulgur Pilavı, Revani
    [11, 2, 3, 19],  // Çarşamba: Yayla Çorbası, Kuru Fasulye, Pirinç Pilavı, Cacık
    [15, 12, 9, 17], // Perşembe: Domates Çorbası, Karnıyarık, Karışık Salata, Keşkül
    [0, 10, 6, 20],  // Cuma: Mercimek, Fırın Tavuk, Bulgur Pilavı, Komposto
    [7, 8, 3, 16],   // Cumartesi: Ezogelin, Etli Nohut, Pirinç Pilavı, Yaprak Sarma
    [11, 18, 4, 13], // Pazar: Yayla Çorbası, Bezelye Yemeği, Çoban Salatası, Sütlaç
];

export async function createDemoMenu(): Promise<{ dishCount: number; menuId: string }> {
    // 1. Demo yemekleri Firestore'a ekle
    const dishIds: string[] = [];
    for (const dish of DEMO_DISHES) {
        const id = await addDish({
            title: dish.title,
            description: dish.description,
            imageUrl: dish.imageUrl,
            tags: dish.tags,
        });
        dishIds.push(id);
    }

    // 2. Bu haftanın Pazartesi'sini bul
    const today = new Date();
    const monday = startOfWeek(today, { weekStartsOn: 1 }); // 1 = Pazartesi

    // 3. Haftalık menü oluştur
    const items: DayMenu[] = DAILY_TEMPLATES.map((template, dayIndex) => {
        const dayDate = addDays(monday, dayIndex);
        const dishes: DishSnapshot[] = template.map((dishIndex, order) => ({
            dishId: dishIds[dishIndex],
            titleSnapshot: DEMO_DISHES[dishIndex].title,
            descriptionSnapshot: DEMO_DISHES[dishIndex].description,
            imageUrlSnapshot: DEMO_DISHES[dishIndex].imageUrl,
            order,
        }));

        return {
            day: format(dayDate, 'yyyy-MM-dd'),
            dishes,
        };
    });

    const menuId = await addMenu({
        scope: 'weekly',
        dateRange: {
            weekStart: format(monday, 'yyyy-MM-dd'),
        },
        items,
        status: 'published',
    });

    return { dishCount: DEMO_DISHES.length, menuId };
}
