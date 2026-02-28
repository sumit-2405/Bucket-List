'use client';

import { useEffect, useState, Suspense } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter, useSearchParams } from 'next/navigation';
import { db, Place, SharedList } from '@/lib/db';
import { PlaceCard } from '@/components/PlaceCard';
import { PlaceFormDialog } from '@/components/PlaceFormDialog';
import { ShareDialog } from '@/components/ShareDialog';
import { JoinListDialog } from '@/components/JoinListDialog';
import { Button } from '@/components/ui/button';
import { Map, Loader2, LogOut as ExitIcon } from 'lucide-react';
import { account } from '@/lib/appwrite';
import { motion } from 'framer-motion';
import Image from 'next/image';

function DashboardContent() {
    const { user, loading } = useAuth();
    const router = useRouter();
    const searchParams = useSearchParams();
    const [places, setPlaces] = useState<Place[]>([]);
    const [isFetching, setIsFetching] = useState(true);
    const [isCreatingSession, setIsCreatingSession] = useState(false);
    const [joinedLists, setJoinedLists] = useState<SharedList[]>([]);

    // For Editing
    const [editingPlace, setEditingPlace] = useState<Place | null>(null);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);

    // Handle OAuth callback: extract userId and secret from URL params to create a session
    useEffect(() => {
        const userId = searchParams.get('userId');
        const secret = searchParams.get('secret');

        if (userId && secret) {
            setIsCreatingSession(true);
            account.createSession(userId, secret)
                .then(() => {
                    // Remove query params from the URL
                    window.location.href = '/dashboard';
                })
                .catch((err) => {
                    console.error('Failed to create session from OAuth token:', err);
                    setIsCreatingSession(false);
                    router.push('/');
                });
        }
    }, [searchParams, router]);

    useEffect(() => {
        if (isCreatingSession) return;
        if (!loading && !user) {
            router.push('/');
        } else if (user) {
            loadPlaces();
            loadJoinedLists();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user, loading, router, isCreatingSession]);

    const loadPlaces = async () => {
        if (!user) return;
        setIsFetching(true);
        const data = await db.getPlaces(user.$id);
        setPlaces(data);
        setIsFetching(false);
    };

    const loadJoinedLists = async () => {
        if (!user) return;
        const lists = await db.getJoinedLists(user.$id);
        setJoinedLists(lists);
    };

    const handleExitList = async (listId: string) => {
        const success = await db.exitSharedList(listId);
        if (success) {
            setJoinedLists(joinedLists.filter(l => l.$id !== listId));
            loadPlaces(); // Refresh to remove shared places
        }
    };

    const handleAddSubmit = async (data: Partial<Place>) => {
        const newPlace = await db.addPlace(data as Place);
        if (newPlace) {
            setPlaces([newPlace, ...places]);
        }
    };

    const handleEditSubmit = async (data: Partial<Place>) => {
        if (!editingPlace?.$id) return;
        const updated = await db.updatePlace(editingPlace.$id, data);
        if (updated) {
            setPlaces(places.map(p => p.$id === updated.$id ? updated : p));
            setEditingPlace(null);
            setIsEditModalOpen(false);
        }
    };

    const handleDelete = async (id: string) => {
        const success = await db.deletePlace(id);
        if (success) {
            setPlaces(places.filter(p => p.$id !== id));
        }
    };

    const openEditModal = (place: Place) => {
        setEditingPlace(place);
        setIsEditModalOpen(true);
    };

    if (loading || isFetching || isCreatingSession) {
        return (
            <div className="flex-grow flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
            </div>
        );
    }

    if (!user) return null;

    return (
        <div className="flex-grow p-6 md:p-10 max-w-7xl mx-auto w-full">
            <motion.div
                className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-10"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
            >
                <div className="flex items-center gap-3">
                    <Image src="/logo.png" alt="Logo" width={44} height={44} className="rounded-xl shadow-md" />
                    <div>
                        <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900">
                            My Destinations
                        </h1>
                        <p className="text-zinc-500 mt-0.5 text-sm">Manage all the beautiful places you want to visit.</p>
                    </div>
                </div>
                <div className="flex items-center gap-3 flex-wrap">
                    <ShareDialog />
                    <JoinListDialog onJoined={() => { loadPlaces(); loadJoinedLists(); }} />
                    <PlaceFormDialog onSubmit={handleAddSubmit} />
                </div>
            </motion.div>

            {/* Show joined lists with exit option */}
            {joinedLists.length > 0 && (
                <motion.div
                    className="mb-8 bg-white/70 backdrop-blur-sm rounded-2xl border border-zinc-200/50 p-4 shadow-sm"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.1 }}
                >
                    <h3 className="text-sm font-semibold text-zinc-700 mb-3 uppercase tracking-wider">Shared Lists You&apos;ve Joined</h3>
                    <div className="flex flex-wrap gap-2">
                        {joinedLists.map((list) => (
                            <div key={list.$id} className="flex items-center gap-2 bg-gradient-to-r from-blue-50 to-indigo-50 px-4 py-2 rounded-xl border border-blue-100/50">
                                <span className="text-sm font-medium text-zinc-700">Code: <span className="font-mono font-bold text-blue-600">{list.inviteCode}</span></span>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => list.$id && handleExitList(list.$id)}
                                    className="h-7 px-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg text-xs font-semibold gap-1"
                                >
                                    <ExitIcon className="w-3.5 h-3.5" /> Exit List
                                </Button>
                            </div>
                        ))}
                    </div>
                </motion.div>
            )}

            {places.length === 0 ? (
                <motion.div
                    className="bg-white/70 backdrop-blur-sm border border-dashed border-zinc-200 rounded-2xl p-12 text-center shadow-sm"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                >
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Map className="w-8 h-8 text-blue-300" />
                    </div>
                    <h3 className="text-xl font-semibold text-zinc-900 mb-2">No places added yet</h3>
                    <p className="text-zinc-500 max-w-md mx-auto mb-6">Start planning your dream trips by adding your first destination to the bucket list.</p>
                    <PlaceFormDialog onSubmit={handleAddSubmit} />
                </motion.div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {places.map((place, index) => (
                        <PlaceCard
                            key={place.$id}
                            place={place}
                            index={index}
                            onEdit={openEditModal}
                            onDelete={handleDelete}
                        />
                    ))}
                </div>
            )}

            {/* Hidden Edit Dialog trigger controlled by state */}
            {editingPlace && (
                <PlaceFormDialog
                    initialData={editingPlace}
                    onSubmit={handleEditSubmit}
                    open={isEditModalOpen}
                    onOpenChange={(open) => {
                        setIsEditModalOpen(open);
                        if (!open) setEditingPlace(null);
                    }}
                    triggerButton={<span className="hidden"></span>}
                />
            )}
        </div>
    );
}

export default function DashboardPage() {
    return (
        <Suspense fallback={
            <div className="flex-grow flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
            </div>
        }>
            <DashboardContent />
        </Suspense>
    );
}
