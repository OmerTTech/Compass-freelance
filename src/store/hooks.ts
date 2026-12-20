import { useMemo, useSyncExternalStore } from 'react'
import type { ActiveRole, DB, LocationPrefs, Session, User } from '@/types'
import { getDB, subscribeDB } from './db'
import { getLocationPrefs, getSession, subscribeLocation, subscribeSession } from './session'

export function useDB(): DB {
  return useSyncExternalStore(subscribeDB, getDB, getDB)
}

export function useSession(): Session | null {
  return useSyncExternalStore(subscribeSession, getSession, getSession)
}

export function useLocationPrefs(): LocationPrefs {
  return useSyncExternalStore(subscribeLocation, getLocationPrefs, getLocationPrefs)
}

export interface Auth {
  user: User | null
  role: ActiveRole
  session: Session | null
  isFreelancer: boolean
  isClient: boolean
}

export function useAuth(): Auth {
  const db = useDB()
  const session = useSession()
  return useMemo(() => {
    const user = session ? db.users.find((u) => u.id === session.userId) ?? null : null
    const role: ActiveRole = session?.activeRole ?? 'client'
    return { user, role, session, isFreelancer: Boolean(user) && role === 'freelancer', isClient: Boolean(user) && role === 'client' }
  }, [db, session])
}

export function useUser(id?: string): User | undefined {
  const db = useDB()
  return useMemo(() => db.users.find((u) => u.id === id), [db, id])
}
