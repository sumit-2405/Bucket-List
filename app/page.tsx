'use client';

import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import Image from 'next/image';
import { Loader2 } from 'lucide-react';
import Link from 'next/link';

export default function LandingPage() {
  const { user, loginWithGoogle, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.push('/dashboard');
    }
  }, [user, loading, router]);

  if (loading || user) {
    return (
      <div className="flex-grow flex items-center justify-center">
        <motion.div
          className="flex flex-col items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <Loader2 className="w-10 h-10 text-blue-500 animate-spin mb-4" />
          <p className="text-zinc-500 font-medium">Loading your journey...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex-grow flex flex-col items-center justify-center p-6 text-center relative overflow-hidden">
      {/* Animated background blobs */}
      <motion.div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-gradient-to-r from-blue-100 to-indigo-100 rounded-full blur-3xl -z-10 opacity-50"
        animate={{ scale: [1, 1.1, 1], rotate: [0, 10, 0] }}
        transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute top-1/4 right-1/4 w-[400px] h-[400px] bg-gradient-to-r from-sky-100 to-cyan-100 rounded-full blur-3xl -z-10 opacity-40"
        animate={{ scale: [1, 1.15, 1], x: [0, 30, 0] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
      />
      <motion.div
        className="absolute bottom-1/4 left-1/4 w-[350px] h-[350px] bg-gradient-to-r from-violet-100 to-purple-100 rounded-full blur-3xl -z-10 opacity-30"
        animate={{ scale: [1, 1.2, 1], y: [0, -20, 0] }}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
      />

      <motion.div
        className="bg-white/60 backdrop-blur-2xl p-10 md:p-14 rounded-3xl shadow-2xl shadow-blue-500/5 border border-white/80 max-w-lg w-full"
        initial={{ opacity: 0, y: 40, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
      >
        <motion.div
          className="mx-auto mb-8"
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ duration: 0.5, delay: 0.3, type: 'spring', stiffness: 200 }}
        >
          <Image src="/logo.png" alt="Bucket List Logo" width={90} height={90} className="mx-auto rounded-2xl shadow-lg" />
        </motion.div>

        <motion.h1
          className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4 bg-clip-text text-transparent bg-gradient-to-r from-zinc-900 via-blue-900 to-indigo-800"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          My Travel Bucket List
        </motion.h1>

        <motion.p
          className="text-lg text-zinc-500 mb-10 font-medium tracking-wide"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
        >
          Plan today. Travel tomorrow.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="space-y-4"
        >
          <Button
            size="lg"
            onClick={loginWithGoogle}
            className="w-full h-14 text-base font-semibold bg-gradient-to-r from-zinc-900 to-zinc-800 hover:from-zinc-800 hover:to-zinc-700 text-white rounded-xl shadow-lg hover:shadow-xl transition-all gap-3 hover:scale-[1.02] active:scale-[0.98]"
          >
            <svg className="w-5 h-5 bg-white rounded-full p-0.5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            Continue with Google
          </Button>

          <div className="flex items-center justify-center pt-2 pb-2">
            <div className="border-t border-gray-300 flex-grow"></div>
            <span className="px-4 text-sm text-gray-500 font-medium">OR</span>
            <div className="border-t border-gray-300 flex-grow"></div>
          </div>

          <div className="flex gap-4">
            <Link href="/auth/login" className="w-full">
              <Button size="lg" variant="outline" className="w-full h-14 text-base font-semibold border-2 border-zinc-200 hover:border-zinc-800 hover:bg-zinc-50 text-zinc-700 rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98]">
                Login
              </Button>
            </Link>
            <Link href="/auth/signup" className="w-full">
              <Button size="lg" className="w-full h-14 text-base font-semibold bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl shadow-lg hover:shadow-xl transition-all hover:scale-[1.02] active:scale-[0.98]">
                Sign Up
              </Button>
            </Link>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
