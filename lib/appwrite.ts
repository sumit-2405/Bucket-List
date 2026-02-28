import { Client, Account, Databases, ID, Query } from 'appwrite';

export const appwriteConfig = {
  endpoint: process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT || 'https://cloud.appwrite.io/v1',
  projectId: process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID || '',
  databaseId: process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID || '',
  collectionId: process.env.NEXT_PUBLIC_APPWRITE_COLLECTION_ID || '',
  sharedCollectionId: process.env.NEXT_PUBLIC_APPWRITE_SHARED_COLLECTION_ID || '',
};

export const client = new Client();

client.setEndpoint(appwriteConfig.endpoint).setProject(appwriteConfig.projectId);

export const account = new Account(client);
export const databases = new Databases(client);

// Ensure IDs are accessible
export { ID, Query };
