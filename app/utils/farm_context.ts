import type { HttpContext } from '@adonisjs/core/http'
import type User from '#models/user'
import type { WorkspaceRole } from '#models/workspace_member'
import workspaceService from '#services/workspace_service'
import { type FarmRole, toFarmRole } from '#utils/farm_permissions'
import { inertiaAwareError, isInertiaRequest } from '#utils/inertia_http'

export interface FarmContext {
  user: User
  workspaceId: string
  membershipRole: WorkspaceRole
  farmRole: FarmRole
}

/**
 * Prefer flash + redirect for Inertia/HTML page visits over a bare JSON body.
 * Non-Inertia `/api/` callers still get JSON.
 * Never redirects to the current path (avoids 303 loops on pages like /dashboard).
 */
export function farmHttpError(
  ctx: HttpContext,
  status: 400 | 403,
  message: string,
  redirectTo = '/workspaces',
) {
  const path = ctx.request.url()
  const isApi = path.startsWith('/api/')
  const prefersHtml = ctx.request.accepts(['html', 'json']) === 'html'
  const safeRedirect =
    redirectTo === path || redirectTo.startsWith(`${path}?`) ? '/workspaces' : redirectTo

  if (isInertiaRequest(ctx) || (!isApi && prefersHtml)) {
    return inertiaAwareError(ctx, { status, message, redirectTo: safeRedirect })
  }

  if (status === 403) return ctx.response.forbidden({ error: message })
  return ctx.response.badRequest({ error: message })
}

/**
 * Ensure session has a workspace the user can access. Recovers from missing or
 * stale `currentWorkspaceId` (e.g. removed membership) so farm pages don't loop.
 */
async function resolveWorkspaceMembership(
  ctx: HttpContext,
  userId: string,
): Promise<{ workspaceId: string; role: WorkspaceRole } | null> {
  const sessionWorkspaceId = ctx.session.get('currentWorkspaceId') as string | undefined

  if (sessionWorkspaceId) {
    const membership = await workspaceService.getMembership(sessionWorkspaceId, userId)
    if (membership) return { workspaceId: sessionWorkspaceId, role: membership.role }
    ctx.session.forget('currentWorkspaceId')
  }

  const workspaces = await workspaceService.getUserWorkspaces(userId)
  if (workspaces.length === 0) return null

  const workspaceId = workspaces[0].id
  const membership = await workspaceService.getMembership(workspaceId, userId)
  if (!membership) return null

  ctx.session.put('currentWorkspaceId', workspaceId)
  return { workspaceId, role: membership.role }
}

/**
 * Resolve the current farm workspace from session and verify membership.
 * Returns an HTTP error response when the workspace cannot be used.
 */
export async function requireFarmContext(
  ctx: HttpContext,
): Promise<FarmContext | { errorResponse: unknown }> {
  const user = ctx.auth.getUserOrFail()
  const resolved = await resolveWorkspaceMembership(ctx, user.id)

  if (!resolved) {
    return {
      errorResponse: farmHttpError(
        ctx,
        400,
        'No workspace selected. Create or join a workspace and try again.',
        '/onboarding',
      ),
    }
  }

  return {
    user,
    workspaceId: resolved.workspaceId,
    membershipRole: resolved.role,
    farmRole: toFarmRole(resolved.role),
  }
}

export function isFarmContext(
  value: FarmContext | { errorResponse: unknown },
): value is FarmContext {
  return 'workspaceId' in value
}
