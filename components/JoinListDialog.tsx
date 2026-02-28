'use client';

import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { db } from '@/lib/db';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { UserPlus, CheckCircle2, AlertCircle } from 'lucide-react';

interface JoinListDialogProps {
    onJoined: () => void;
}

export function JoinListDialog({ onJoined }: JoinListDialogProps) {
    const { user } = useAuth();
    const [isOpen, setIsOpen] = useState(false);
    const [code, setCode] = useState('');
    const [isJoining, setIsJoining] = useState(false);
    const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
    const [errorMessage, setErrorMessage] = useState('');

    const handleJoin = async () => {
        if (!user || !code.trim()) return;
        setIsJoining(true);
        setStatus('idle');
        setErrorMessage('');

        try {
            await db.acceptInvite(code.trim().toUpperCase(), user.$id);
            setStatus('success');
            setTimeout(() => {
                setIsOpen(false);
                setCode('');
                setStatus('idle');
                onJoined();
            }, 1500);
        } catch (error: unknown) {
            setStatus('error');
            if (error instanceof Error) {
                setErrorMessage(error.message || 'Invalid or expired invite code.');
            } else {
                setErrorMessage('Invalid or expired invite code.');
            }
        } finally {
            setIsJoining(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open) => { setIsOpen(open); if (!open) { setCode(''); setStatus('idle'); } }}>
            <DialogTrigger asChild>
                <Button variant="outline" className="rounded-full px-5 border-zinc-200 hover:border-green-300 hover:bg-green-50 transition-all gap-2">
                    <UserPlus className="w-4 h-4" /> Join a List
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[420px] bg-white border-zinc-100 shadow-2xl rounded-2xl">
                <DialogHeader>
                    <DialogTitle className="text-2xl font-bold tracking-tight text-zinc-900">
                        Join a Shared List
                    </DialogTitle>
                    <DialogDescription className="text-zinc-500">
                        Enter the invite code shared by your friend to access their travel bucket list.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-5 py-4">
                    <div className="space-y-2">
                        <Input
                            placeholder="Enter invite code (e.g. AB3DK7XY)"
                            value={code}
                            onChange={(e) => setCode(e.target.value.toUpperCase())}
                            className="text-center text-lg font-mono tracking-[0.2em] bg-zinc-50 border-zinc-200 focus:border-blue-500 rounded-xl h-14"
                            maxLength={8}
                        />
                    </div>

                    {status === 'success' && (
                        <div className="flex items-center gap-2 text-green-600 bg-green-50 px-4 py-3 rounded-xl">
                            <CheckCircle2 className="w-5 h-5" />
                            <span className="text-sm font-medium">Successfully joined! Refreshing...</span>
                        </div>
                    )}

                    {status === 'error' && (
                        <div className="flex items-center gap-2 text-red-600 bg-red-50 px-4 py-3 rounded-xl">
                            <AlertCircle className="w-5 h-5" />
                            <span className="text-sm font-medium">{errorMessage}</span>
                        </div>
                    )}

                    <Button
                        onClick={handleJoin}
                        disabled={isJoining || code.length < 8 || status === 'success'}
                        className="w-full rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white h-12"
                    >
                        {isJoining ? 'Joining...' : 'Join List'}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
