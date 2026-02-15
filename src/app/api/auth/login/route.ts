import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
    try {
        const { key } = await request.json();
        const adminKey = process.env.ADMIN_SECRET_KEY;

        if (!adminKey) {
            return NextResponse.json(
                { error: 'Admin anahtarı yapılandırılmamış' },
                { status: 500 }
            );
        }

        if (key === adminKey) {
            const response = NextResponse.json({ success: true });
            response.cookies.set('admin_session', 'authenticated', {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'strict',
                maxAge: 60 * 60 * 24 * 7, // 7 gün
                path: '/',
            });
            return response;
        } else {
            return NextResponse.json(
                { error: 'Geçersiz anahtar' },
                { status: 401 }
            );
        }
    } catch {
        return NextResponse.json(
            { error: 'Sunucu hatası' },
            { status: 500 }
        );
    }
}
