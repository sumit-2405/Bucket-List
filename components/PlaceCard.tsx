'use client';

import { Place } from '@/lib/db';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { format, isToday, parseISO } from 'date-fns';
import { Bell, MapPin, Pencil, Trash2 } from 'lucide-react';
import Image from 'next/image';
import { motion } from 'framer-motion';

interface PlaceCardProps {
    place: Place;
    onEdit: (place: Place) => void;
    onDelete: (id: string) => void;
    index?: number;
}

export function PlaceCard({ place, onEdit, onDelete, index = 0 }: PlaceCardProps) {
    const visitDate = place.plannedVisitDate ? parseISO(place.plannedVisitDate) : null;
    const isTripToday = visitDate && isToday(visitDate);

    return (
        <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: index * 0.08, ease: 'easeOut' }}
        >
            <Card className={`group relative overflow-hidden transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/5 hover:-translate-y-1.5 border-white/60 backdrop-blur-sm ${isTripToday && place.reminderEnabled ? 'ring-2 ring-blue-500 bg-blue-50/50' : 'bg-white/80'}`}>
                {/* Subtle gradient overlay on hover */}
                <div className="absolute inset-0 bg-gradient-to-br from-blue-50/0 to-indigo-50/0 group-hover:from-blue-50/30 group-hover:to-indigo-50/20 transition-all duration-500 pointer-events-none rounded-xl" />

                {place.imageUrl && (
                    <div className="relative w-full h-48 overflow-hidden rounded-t-xl">
                        <Image
                            src={place.imageUrl}
                            alt={place.name}
                            fill
                            className="object-cover transition-transform duration-700 group-hover:scale-110"
                            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    </div>
                )}
                <CardHeader className={place.imageUrl ? 'pt-6' : ''}>
                    <div className="flex justify-between items-start gap-4">
                        <div>
                            <CardTitle className="text-xl font-bold tracking-tight text-zinc-900 line-clamp-1">{place.name}</CardTitle>
                            <CardDescription className="flex items-center gap-1 mt-1 text-zinc-500">
                                <MapPin className="w-3.5 h-3.5" />
                                <span className="line-clamp-1">{place.city}{place.city && place.country ? ', ' : ''}{place.country}</span>
                            </CardDescription>
                        </div>
                        {place.reminderEnabled && visitDate && (
                            <Badge variant="secondary" className={`${isTripToday ? 'bg-blue-100 text-blue-700 shadow-sm shadow-blue-500/10' : 'bg-zinc-100 text-zinc-600'} transition-colors`}>
                                <Bell className="w-3 h-3 mr-1" /> Reminder
                            </Badge>
                        )}
                    </div>
                </CardHeader>
                <CardContent>
                    {visitDate && (
                        <p className="text-sm font-medium text-blue-700 mb-3 bg-gradient-to-r from-blue-50 to-indigo-50 inline-block px-3 py-1.5 rounded-lg border border-blue-100/50">
                            {format(visitDate, 'dd MMMM yyyy')}
                        </p>
                    )}
                    <p className="text-sm text-zinc-600 line-clamp-3">
                        {place.description || <span className="italic text-zinc-400">No description provided</span>}
                    </p>
                </CardContent>
                <CardFooter className="flex justify-end gap-2 border-t border-zinc-100/80 bg-gradient-to-r from-zinc-50/50 to-slate-50/50 pt-4">
                    <Button variant="outline" size="sm" onClick={() => onEdit(place)} className="hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 text-zinc-700 transition-all rounded-lg">
                        <Pencil className="w-4 h-4 mr-2" /> Edit
                    </Button>
                    <Button variant="destructive" size="sm" onClick={() => place.$id && onDelete(place.$id)} className="bg-red-50 text-red-600 hover:bg-red-100 hover:text-red-700 border-none transition-all rounded-lg">
                        <Trash2 className="w-4 h-4 mr-2" /> Delete
                    </Button>
                </CardFooter>
            </Card>
        </motion.div>
    );
}
