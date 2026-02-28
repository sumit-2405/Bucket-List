import { databases, appwriteConfig, ID, Query } from './appwrite';

// ─── Place Interface ───────────────────────────────────────────────
export interface Place {
    $id?: string;
    name: string;
    country: string;
    city: string;
    description: string;
    imageUrl?: string;
    plannedVisitDate?: string;
    reminderEnabled: boolean;
    userId: string;
    createdAt?: string;
}

// ─── SharedList Interface ──────────────────────────────────────────
export interface SharedList {
    $id?: string;
    ownerId: string;
    sharedWithUserId?: string;
    inviteCode: string;
    createdAt?: string;
}

// ─── Helper: Generate Invite Code ──────────────────────────────────
function generateInviteCode(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no ambiguous chars
    let code = '';
    for (let i = 0; i < 8; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
}

// ─── Database Functions ────────────────────────────────────────────
export const db = {
    // ── Places ──────────────────────────────────────────────────────

    // Get all places for a user (own + shared)
    getPlaces: async (userId: string): Promise<Place[]> => {
        try {
            // 1. Get user's own places
            const ownPlaces = await databases.listDocuments(
                appwriteConfig.databaseId,
                appwriteConfig.collectionId,
                [
                    Query.equal('userId', userId),
                    Query.orderDesc('createdAt'),
                ]
            );

            // 2. Get IDs of owners who shared with this user
            const sharedOwnerIds = await db.getSharedOwnerIds(userId);

            // 3. Fetch places from each shared owner
            let sharedPlaces: Place[] = [];
            for (const ownerId of sharedOwnerIds) {
                const response = await databases.listDocuments(
                    appwriteConfig.databaseId,
                    appwriteConfig.collectionId,
                    [
                        Query.equal('userId', ownerId),
                        Query.orderDesc('createdAt'),
                    ]
                );
                sharedPlaces = [...sharedPlaces, ...(response.documents as unknown as Place[])];
            }

            return [...(ownPlaces.documents as unknown as Place[]), ...sharedPlaces];
        } catch (error) {
            console.error('Error fetching places:', error);
            return [];
        }
    },

    // Add a new place
    addPlace: async (place: Place): Promise<Place | null> => {
        try {
            const payload = { ...place, createdAt: new Date().toISOString() };
            const response = await databases.createDocument(
                appwriteConfig.databaseId,
                appwriteConfig.collectionId,
                ID.unique(),
                payload
            );
            return response as unknown as Place;
        } catch (error) {
            console.error('Error adding place:', error);
            return null;
        }
    },

    // Update an existing place
    updatePlace: async (documentId: string, placeUpdate: Partial<Place>): Promise<Place | null> => {
        try {
            const response = await databases.updateDocument(
                appwriteConfig.databaseId,
                appwriteConfig.collectionId,
                documentId,
                placeUpdate
            );
            return response as unknown as Place;
        } catch (error) {
            console.error('Error updating place:', error);
            return null;
        }
    },

    // Delete a place
    deletePlace: async (documentId: string): Promise<boolean> => {
        try {
            await databases.deleteDocument(
                appwriteConfig.databaseId,
                appwriteConfig.collectionId,
                documentId
            );
            return true;
        } catch (error) {
            console.error('Error deleting place:', error);
            return false;
        }
    },

    // ── Sharing ─────────────────────────────────────────────────────

    // Create a new share invite
    createShareInvite: async (ownerId: string): Promise<SharedList | null> => {
        try {
            const inviteCode = generateInviteCode();
            const response = await databases.createDocument(
                appwriteConfig.databaseId,
                appwriteConfig.sharedCollectionId,
                ID.unique(),
                {
                    ownerId,
                    inviteCode,
                    createdAt: new Date().toISOString(),
                }
            );
            return response as unknown as SharedList;
        } catch (error) {
            console.error('Error creating share invite:', error);
            return null;
        }
    },

    // Accept an invite code
    acceptInvite: async (inviteCode: string, userId: string): Promise<SharedList | null> => {
        try {
            // Find the invite by code
            const response = await databases.listDocuments(
                appwriteConfig.databaseId,
                appwriteConfig.sharedCollectionId,
                [Query.equal('inviteCode', inviteCode)]
            );

            if (response.documents.length === 0) {
                throw new Error('Invalid invite code');
            }

            const invite = response.documents[0];

            // Don't allow owner to accept their own invite
            if (invite.ownerId === userId) {
                throw new Error('You cannot accept your own invite');
            }

            // Check if already accepted by someone
            if (invite.sharedWithUserId && invite.sharedWithUserId !== '') {
                throw new Error('This invite has already been used');
            }

            // Accept the invite
            const updated = await databases.updateDocument(
                appwriteConfig.databaseId,
                appwriteConfig.sharedCollectionId,
                invite.$id,
                { sharedWithUserId: userId }
            );

            return updated as unknown as SharedList;
        } catch (error) {
            console.error('Error accepting invite:', error);
            throw error;
        }
    },

    // Get owner IDs whose lists are shared with this user
    getSharedOwnerIds: async (userId: string): Promise<string[]> => {
        try {
            const response = await databases.listDocuments(
                appwriteConfig.databaseId,
                appwriteConfig.sharedCollectionId,
                [Query.equal('sharedWithUserId', userId)]
            );
            return response.documents.map((doc) => doc.ownerId as string);
        } catch (error) {
            console.error('Error fetching shared owner IDs:', error);
            return [];
        }
    },

    // Get all invites created by this user
    getMyInvites: async (ownerId: string): Promise<SharedList[]> => {
        try {
            const response = await databases.listDocuments(
                appwriteConfig.databaseId,
                appwriteConfig.sharedCollectionId,
                [Query.equal('ownerId', ownerId)]
            );
            return response.documents as unknown as SharedList[];
        } catch (error) {
            console.error('Error fetching invites:', error);
            return [];
        }
    },

    // Get all lists this user has joined
    getJoinedLists: async (userId: string): Promise<SharedList[]> => {
        try {
            const response = await databases.listDocuments(
                appwriteConfig.databaseId,
                appwriteConfig.sharedCollectionId,
                [Query.equal('sharedWithUserId', userId)]
            );
            return response.documents as unknown as SharedList[];
        } catch (error) {
            console.error('Error fetching joined lists:', error);
            return [];
        }
    },

    // Exit a shared list (clear the sharedWithUserId)
    exitSharedList: async (documentId: string): Promise<boolean> => {
        try {
            await databases.updateDocument(
                appwriteConfig.databaseId,
                appwriteConfig.sharedCollectionId,
                documentId,
                { sharedWithUserId: '' }
            );
            return true;
        } catch (error) {
            console.error('Error exiting shared list:', error);
            return false;
        }
    },
};
