'use client';

import { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';

export default function DayPage() {
    const params = useParams();
    const router = useRouter();

    useEffect(() => {
        // Redirect to main page - the main page handles all day navigation
        // This route exists for direct linking support
        router.replace('/');
    }, [router]);

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="text-center">
                <div className="w-8 h-8 border-2 border-brand-200 border-t-brand-600 rounded-full animate-spin mx-auto mb-3" />
                <p className="text-gray-400 text-sm">Yönlendiriliyor...</p>
            </div>
        </div>
    );
}
