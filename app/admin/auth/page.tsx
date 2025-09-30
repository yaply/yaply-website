'use client';

import { useState, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';

export default function AdminAuthPage() {
    const [adminkey, setAdminkey] = useState('');
    const [error, setError] = useState('');
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        try {
            const res = await fetch(
                `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/admin/auth/auth`,
                {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ adminkey }),
                    credentials: 'include',
                }
            );
            if (res.status === 200) {
                router.push('/admin/reports');
            } else {
                setError('Invalid admin key.');
            }
        } catch {
            setError('Error authenticating. Please try again.');
        }
    };

    return (
        <>
            <Suspense fallback={<div>Loading...</div>}>
                <Header />
            </Suspense>
            <main className="flex flex-col items-center justify-center pt-20">
                <form onSubmit={handleSubmit} className="space-y-4 w-80">
                    <label className="block">
                        Admin Key:
                        <input
                            type="password"
                            value={adminkey}
                            onChange={e => setAdminkey(e.target.value)}
                            className="mt-1 block w-full border rounded px-2 py-1"
                            required
                        />
                    </label>
                    <button
                        type="submit"
                        className="w-full bg-blue-600 text-white py-2 rounded"
                    >
                        Submit
                    </button>
                    {error && <p className="text-red-600">{error}</p>}
                </form>
            </main>
        </>
    );
}