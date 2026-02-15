# 🍽️ Menü Yönetim Sistemi

Catering/yemek firmaları için **Next.js 14 + TypeScript + TailwindCSS + Firebase** tabanlı menü yönetim paneli ve müşteri menü ekranı.

## Özellikler

### Admin Paneli
- 📊 Dashboard (bugünün/haftanın/ayın menü durumu)
- 🍲 Yemek Kütüphanesi (CRUD, fotoğraf yükleme, etiketler)
- 📅 Menü Yönetimi (günlük/haftalık/aylık)
- ✅ Taslak/Yayınla durumu
- 🔐 Firebase Auth ile güvenli giriş

### Müşteri Ekranı
- 📱 Haftalık menü görüntüleme
- ◀️▶️ Gün navigasyonu (oklar + hafta çubuğu)
- 🖼️ Yemek kartları (fotoğraf + başlık + açıklama)
- ⚡ Menü cache, loading skeleton

## Kurulum

### 1. Projeyi klonlayın ve bağımlılıkları yükleyin

```bash
cd menu-app
npm install
```

### 2. Firebase Projesi Oluşturun

1. [Firebase Console](https://console.firebase.google.com/) → Yeni proje oluştur
2. **Authentication** → Email/Password etkinleştir
3. **Firestore Database** → Production modda oluştur
4. **Storage** → Oluştur
5. Proje Ayarları → Web uygulaması ekle → Config bilgilerini kopyala

### 3. Ortam Değişkenlerini Ayarlayın

`.env.example` dosyasını `.env.local` olarak kopyalayın:

```bash
cp .env.example .env.local
```

Firebase config değerlerini `.env.local` dosyasına yazın.

### 4. İlk Admin Kullanıcıyı Ayarlayın

1. Firebase Auth → Kullanıcı oluştur (email + şifre)
2. Firestore → `admins` koleksiyonu → Belge ekle:
   - Belge ID: Kullanıcının UID'si
   - Alan: `email` → kullanıcının e-posta adresi

### 5. Firestore Güvenlik Kurallarını Yükleyin

`firestore.rules` dosyasındaki kuralları Firebase Console → Firestore → Rules sekmesine yapıştırın.

### 6. Çalıştırın

```bash
npm run dev
```

- Müşteri ekranı: `http://localhost:3000`
- Admin paneli: `http://localhost:3000/admin/login`

## Deploy (Vercel)

```bash
npm i -g vercel
vercel
```

Vercel dashboard'da ortam değişkenlerini ekleyin (`NEXT_PUBLIC_FIREBASE_*`).

## WordPress'e iFrame ile Gömme

### Yöntem
```html
<iframe
  src="https://panel.siteniz.com"
  width="100%"
  height="800px"
  frameborder="0"
  style="border: none; border-radius: 12px;"
></iframe>
```

### Not
`next.config.ts` dosyasında public sayfalar için `X-Frame-Options: ALLOWALL` ve `Content-Security-Policy: frame-ancestors *` header'ları tanımlıdır. Admin sayfaları iFrame'de açılmaz (güvenlik).

## Veri Modeli (Firestore)

### `dishes` Koleksiyonu
| Alan | Tip | Açıklama |
|------|-----|----------|
| title | string | Yemek adı |
| description | string | Yemek açıklaması |
| imageUrl | string | Fotoğraf URL (Storage) |
| tags | string[] | Etiketler (opsiyonel) |
| createdAt | timestamp | Oluşturulma tarihi |
| updatedAt | timestamp | Güncellenme tarihi |

### `menus` Koleksiyonu
| Alan | Tip | Açıklama |
|------|-----|----------|
| scope | string | `daily` / `weekly` / `monthly` |
| dateRange | object | `{ date?, weekStart?, month? }` |
| items | DayMenu[] | `[{ day, dishes: DishSnapshot[] }]` |
| status | string | `draft` / `published` |
| createdAt | timestamp | Oluşturulma tarihi |
| updatedAt | timestamp | Güncellenme tarihi |

### `admins` Koleksiyonu
| Alan | Tip | Açıklama |
|------|-----|----------|
| (doc ID = UID) | - | Admin kullanıcı UID'si |
| email | string | Admin e-posta |

## Rotalar

| Rota | Açıklama |
|------|----------|
| `/` | Müşteri menü ekranı |
| `/admin/login` | Admin giriş |
| `/admin` | Dashboard |
| `/admin/dishes` | Yemek listesi |
| `/admin/dishes/new` | Yemek ekleme |
| `/admin/dishes/[id]` | Yemek düzenleme |
| `/admin/menus` | Menü listesi |
| `/admin/menus/new?scope=daily\|weekly\|monthly` | Menü oluşturma |
| `/admin/menus/[id]` | Menü düzenleme |

## Teknolojiler

- **Next.js 14** (App Router)
- **TypeScript**
- **TailwindCSS**
- **Firebase** (Auth + Firestore + Storage)
- **React Hook Form** + **Zod**
- **date-fns**
- **Lucide React** (ikonlar)
