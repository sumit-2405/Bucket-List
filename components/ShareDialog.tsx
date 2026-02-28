'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { db, SharedList } from '@/lib/db';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Share2, Copy, Check, Users } from 'lucide-react';

export function ShareDialog() {
    const { user } = useAuth();
    const [isOpen, setIsOpen] = useState(false);
    const [inviteCode, setInviteCode] = useState<string | null>(null);
    const [isGenerating, setIsGenerating] = useState(false);
    const [copied, setCopied] = useState(false);
    const [existingInvites, setExistingInvites] = useState<SharedList[]>([]);
    const [loadingInvites, setLoadingInvites] = useState(false);

    useEffect(() => {
        if (isOpen && user) {
            loadInvites();
        }
    }, [isOpen, user]);

    const loadInvites = async () => {
        if (!user) return;
        setLoadingInvites(true);
        const invites = await db.getMyInvites(user.$id);
        setExistingInvites(invites);
        setLoadingInvites(false);
    };

    const handleGenerateCode = async () => {
        if (!user) return;
        setIsGenerating(true);
        const invite = await db.createShareInvite(user.$id);
        if (invite) {
            setInviteCode(invite.inviteCode);
            loadInvites();
        }
        setIsGenerating(false);
    };

    const handleCopy = (code: string) => {
        navigator.clipboard.writeText(code);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" className="rounded-full px-5 border-zinc-200 hover:border-blue-300 hover:bg-blue-50 transition-all gap-2">
                    <Share2 className="w-4 h-4" /> Share
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[450px] bg-white border-zinc-100 shadow-2xl rounded-2xl">
                <DialogHeader>
                    <DialogTitle className="text-2xl font-bold tracking-tight text-zinc-900">
                        Share Your Bucket List
                    </DialogTitle>
                    <DialogDescription className="text-zinc-500">
                        Generate an invite code and share it with a friend so they can view and edit your travel list.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-5 py-4">
                    {/* Generate new code */}
                    <div className="text-center">
                        <Button
                            onClick={handleGenerateCode}
                            disabled={isGenerating}
                            className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-6"
                        >
                            {isGenerating ? 'Generating...' : 'Generate New Invite Code'}
                        </Button>
                    </div>

                    {/* Show newly generated code */}
                    {inviteCode && (
                        <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-4 text-center">
                            <p className="text-xs text-zinc-500 mb-2 uppercase tracking-wider font-medium">Your Invite Code</p>
                            <div className="flex items-center justify-center gap-3">
                                <span className="text-3xl font-mono font-bold tracking-[0.3em] text-zinc-900">{inviteCode}</span>
                                <Button variant="ghost" size="sm" onClick={() => handleCopy(inviteCode)} className="text-zinc-500 hover:text-blue-600">
                                    {copied ? <Check className="w-5 h-5 text-green-500" /> : <Copy className="w-5 h-5" />}
                                </Button>
                            </div>
                            <p className="text-xs text-zinc-400 mt-2">Share this code with your travel buddy</p>
                        </div>
                    )}

                    {/* Existing invites */}
                    {!loadingInvites && existingInvites.length > 0 && (
                        <div className="border-t border-zinc-100 pt-4">
                            <h4 className="text-sm font-semibold text-zinc-700 mb-3 flex items-center gap-2">
                                <Users className="w-4 h-4" /> Your Invites
                            </h4>
                            <div className="space-y-2 max-h-40 overflow-y-auto">
                                {existingInvites.map((inv) => (
                                    <div key={inv.$id} className="flex items-center justify-between bg-zinc-50 rounded-lg px-3 py-2 text-sm">
                                        <span className="font-mono font-semibold text-zinc-800 tracking-wider">{inv.inviteCode}</span>
                                        <div className="flex items-center gap-2">
                                            {inv.sharedWithUserId ? (
                                                <span className="text-xs text-green-600 bg-green-50 px-2 py-0.5 rounded-full">Accepted</span>
                                            ) : (
                                                <span className="text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">Pending</span>
                                            )}
                                            <Button variant="ghost" size="sm" onClick={() => handleCopy(inv.inviteCode)} className="h-7 w-7 p-0 text-zinc-400 hover:text-blue-600">
                                                <Copy className="w-3.5 h-3.5" />
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
