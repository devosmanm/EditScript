import { Router } from 'express';
import { requireAuth } from '../../middleware/require-auth.js';
import { getWorkspace, listWorkspaces } from './workspaces.handler.js';

export const workspacesRouter = Router();

// requireAuth is applied per route (not router-wide) so requests for nested resources such as
// /:workspaceId/collections pass through without a second session lookup.
workspacesRouter.get('/', requireAuth, listWorkspaces);
workspacesRouter.get('/:workspaceId', requireAuth, getWorkspace);
