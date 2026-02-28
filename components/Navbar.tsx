'use client';

import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { LogOut } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

export function Navbar() {
    const { user, logout, loading } = useAuth();

    return (
        <nav className="w-full bg-white/70 backdrop-blur-xl border-b border-zinc-200/50 px-4 md:px-8 py-3 flex items-center justify-between sticky top-0 z-50 shadow-sm">
            <Link href={user ? '/dashboard' : '/'} className="flex items-center gap-2.5 transition-all hover:opacity-80 hover:scale-[1.02]">
                <Image src="/logo.png" alt="Bucket List Logo" width={36} height={36} className="rounded-lg" />
                <span className="font-semibold text-lg tracking-tight text-zinc-900 hidden sm:block">
                    My Travel Bucket List
                </span>
            </Link>

            {!loading && user && (
                <div className="flex items-center gap-4">
                    <span className="text-sm text-zinc-500 hidden md:block">
                        {user.name}
                    </span>
                    <Button variant="ghost" size="sm" onClick={logout} className="gap-2 text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100/80 transition-all rounded-xl">
                        <LogOut className="w-4 h-4" />
                        <span className="hidden sm:block">Logout</span>
                    </Button>
                </div>
            )}
        </nav>
    );
}
