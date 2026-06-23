import { auth } from '@clerk/nextjs'

/**
 * Get the current user's ID from Clerk
 */
export async function getCurrentUserId(): Promise<string | null> {
  const { userId } = await auth()
  return userId || null
}

/**
 * Get the current user from Clerk
 */
export async function getCurrentUser() {
  const { userId } = await auth()
  return userId
}

/**
 * Require authentication - throw error if not authenticated
 */
export async function requireAuth(): Promise<string> {
  const userId = await getCurrentUserId()
  
  if (!userId) {
    throw new Error('Unauthorized: User must be authenticated')
  }
  
  return userId
}

/**
 * Check if user is authenticated
 */
export async function isAuthenticated(): Promise<boolean> {
  const userId = await getCurrentUserId()
  return !!userId
}