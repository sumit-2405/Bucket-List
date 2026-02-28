'use client';

import { useState } from 'react';
import { Place } from '@/lib/db';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, Plus } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';

const formSchema = z.object({
    name: z.string().min(2, { message: 'Place name must be at least 2 characters.' }),
    country: z.string().min(2, { message: 'Country is required.' }),
    city: z.string().optional(),
    description: z.string().optional(),
    imageUrl: z.string().url({ message: 'Must be a valid URL.' }).optional().or(z.literal('')),
    plannedVisitDate: z.date().optional(),
    reminderEnabled: z.boolean(),
});

interface PlaceFormDialogProps {
    initialData?: Place;
    onSubmit: (data: Partial<Place>) => Promise<void>;
    triggerButton?: React.ReactNode;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
}

export function PlaceFormDialog({ initialData, onSubmit, triggerButton, open, onOpenChange }: PlaceFormDialogProps) {
    const { user } = useAuth();
    const [internalOpen, setInternalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const isControlled = open !== undefined && onOpenChange !== undefined;
    const isOpen = isControlled ? open : internalOpen;
    const setIsOpen = isControlled ? onOpenChange : setInternalOpen;

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            name: initialData?.name || '',
            country: initialData?.country || '',
            city: initialData?.city || '',
            description: initialData?.description || '',
            imageUrl: initialData?.imageUrl || '',
            plannedVisitDate: initialData?.plannedVisitDate ? parseISO(initialData.plannedVisitDate) : undefined,
            reminderEnabled: initialData?.reminderEnabled || false,
        },
    });

    const handleSubmit = async (values: z.infer<typeof formSchema>) => {
        if (!user) return;
        setIsSubmitting(true);

        try {
            await onSubmit({
                ...values,
                plannedVisitDate: values.plannedVisitDate?.toISOString(),
                userId: user.$id,
            });
            form.reset();
            setIsOpen(false);
        } catch (error) {
            console.error(error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            {triggerButton && <DialogTrigger asChild>{triggerButton}</DialogTrigger>}
            {!triggerButton && !isControlled && (
                <DialogTrigger asChild>
                    <Button className="bg-blue-600 hover:bg-blue-700 text-white rounded-full px-6 shadow-md shadow-blue-500/20 transition-all hover:shadow-lg hover:shadow-blue-500/30">
                        <Plus className="mr-2 h-4 w-4" /> Add New Place
                    </Button>
                </DialogTrigger>
            )}
            <DialogContent className="sm:max-w-[550px] bg-white border-zinc-100 shadow-2xl rounded-2xl overflow-y-auto max-h-[90vh]">
                <DialogHeader>
                    <DialogTitle className="text-2xl font-bold tracking-tight text-zinc-900">
                        {initialData ? 'Edit Place' : 'Add New Trip'}
                    </DialogTitle>
                    <DialogDescription className="text-zinc-500">
                        {initialData ? 'Update the details for this bucket list destination.' : 'Add a new place to your travel bucket list.'}
                    </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-5 py-4">
                        <div className="grid grid-cols-2 gap-4">
                            <FormField
                                control={form.control}
                                name="name"
                                render={({ field }) => (
                                    <FormItem className="col-span-2">
                                        <FormLabel className="text-zinc-700 font-medium">Place Name *</FormLabel>
                                        <FormControl>
                                            <Input placeholder="e.g. Eiffel Tower, Shibuya Crossing" className="bg-zinc-50 border-zinc-200 focus:border-blue-500 rounded-xl" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="country"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel className="text-zinc-700 font-medium">Country *</FormLabel>
                                        <FormControl>
                                            <Input placeholder="e.g. France, Japan" className="bg-zinc-50 border-zinc-200 focus:border-blue-500 rounded-xl" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="city"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel className="text-zinc-700 font-medium">City</FormLabel>
                                        <FormControl>
                                            <Input placeholder="e.g. Paris, Tokyo" className="bg-zinc-50 border-zinc-200 focus:border-blue-500 rounded-xl" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        <FormField
                            control={form.control}
                            name="imageUrl"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel className="text-zinc-700 font-medium">Image URL</FormLabel>
                                    <FormControl>
                                        <Input placeholder="https://example.com/image.jpg" className="bg-zinc-50 border-zinc-200 focus:border-blue-500 rounded-xl" {...field} />
                                    </FormControl>
                                    <FormDescription className="text-xs text-zinc-400">Add a stunning photo URL to inspire you.</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="description"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel className="text-zinc-700 font-medium">Description</FormLabel>
                                    <FormControl>
                                        <Textarea placeholder="Why do you want to go here? What are the must-dos?" className="resize-none bg-zinc-50 border-zinc-200 focus:border-blue-500 rounded-xl min-h-[100px]" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <div className="flex items-start justify-between gap-4 p-4 rounded-xl border border-zinc-100 bg-zinc-50/50">
                            <FormField
                                control={form.control}
                                name="plannedVisitDate"
                                render={({ field }) => (
                                    <FormItem className="flex flex-col flex-1">
                                        <FormLabel className="text-zinc-700 font-medium mb-1.5">Planned Visit Date</FormLabel>
                                        <Popover>
                                            <PopoverTrigger asChild>
                                                <FormControl>
                                                    <Button
                                                        variant={"outline"}
                                                        className={cn(
                                                            "w-full pl-3 text-left font-normal rounded-xl bg-white border-zinc-200 hover:bg-zinc-50 hover:text-zinc-900",
                                                            !field.value && "text-muted-foreground"
                                                        )}
                                                    >
                                                        {field.value ? (
                                                            format(field.value, "PPP")
                                                        ) : (
                                                            <span>Pick a date</span>
                                                        )}
                                                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                                    </Button>
                                                </FormControl>
                                            </PopoverTrigger>
                                            <PopoverContent className="w-auto p-0" align="start">
                                                <Calendar
                                                    mode="single"
                                                    selected={field.value}
                                                    onSelect={field.onChange}
                                                    initialFocus
                                                />
                                            </PopoverContent>
                                        </Popover>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="reminderEnabled"
                                render={({ field }) => (
                                    <FormItem className="flex flex-col items-center justify-between shadow-sm p-3 rounded-xl bg-white border border-zinc-100 h-[72px] mt-7">
                                        <div className="flex items-center gap-2">
                                            <FormLabel className="text-sm font-medium text-zinc-700 cursor-pointer mb-0">Set Reminder</FormLabel>
                                            <FormControl>
                                                <Switch
                                                    checked={field.value}
                                                    onCheckedChange={field.onChange}
                                                    disabled={!form.watch('plannedVisitDate')}
                                                    className="data-[state=checked]:bg-blue-600"
                                                />
                                            </FormControl>
                                        </div>
                                    </FormItem>
                                )}
                            />
                        </div>

                        <div className="flex justify-end gap-3 pt-4 border-t border-zinc-100">
                            <Button type="button" variant="outline" onClick={() => setIsOpen(false)} className="rounded-xl border-zinc-200">
                                Cancel
                            </Button>
                            <Button type="submit" disabled={isSubmitting} className="rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white min-w-[100px]">
                                {isSubmitting ? 'Saving...' : 'Save Place'}
                            </Button>
                        </div>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
