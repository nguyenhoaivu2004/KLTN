import { type ReactNode } from 'react'
import { usePermission } from '@/hooks/usePermission'
import { useAuth } from '@/hooks/useAuth'
import type { UserRole } from '@/types/permissions'

interface ProtectedComponentProps {
  children: ReactNode
  roles: UserRole[]
  fallback?: ReactNode
  showIfNoRole?: boolean
  showWhileLoading?: boolean
}

export function ProtectedComponent({
  children,
  roles,
  fallback = null,
  showIfNoRole = false,
  showWhileLoading = false
}: ProtectedComponentProps) {
  const { hasRole, isRoleLoading } = usePermission()
  const { profile } = useAuth()

  // If loading and no profile yet (account switching), don't show to avoid stale permissions
  // Only show while loading if we already have a profile (initial load)
  if (isRoleLoading) {
    if (showWhileLoading && profile) {
      // Show during initial load when we have profile
      return <>{children}</>
    }
    // Don't show during account switch (profile is null)
    return <>{fallback}</>
  }

  let hasAccess = hasRole(roles)

  if (showIfNoRole) {
    hasAccess = !hasAccess
  }

  if (!hasAccess) {
    return <>{fallback}</>
  }

  return <>{children}</>
}
