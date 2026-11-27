import type { Prisma } from '../../generated/prisma/client.js';
import {
  lockCollectionRow,
  prisma,
  TRANSACTION_OPTIONS,
  type Db,
} from '../../infrastructure/database/prisma.js';
import { AppError } from '../../shared/errors/app-error.js';
import { NAME_MAX_LENGTH } from '../../shared/validation/fields.js';
import {
  assertCollectionInWorkspace,
  assertFolderInCollection,
  MAX_REQUESTS_PER_COLLECTION,
} from '../collections/index.js';
import { DEFAULT_REQUEST_CONFIG, requestConfigSchema } from './request-config.schema.js';
import type { RequestConfig } from './request-config.schema.js';
import {
  countRequestsInCollection,
  createRequestRow,
  deleteRequestRow,
  findRequestInWorkspace,
  nextRequestSortOrder,
  updateRequestRow,
  type RequestChanges,
} from './requests.repository.js';
import type { CreateRequestInput, UpdateRequestInput } from './requests.schema.js';
import type { RequestDto } from './requests.types.js';

type RequestRow = NonNullable<Awaited<ReturnType<typeof findRequestInWorkspace>>>;

const requestNotFound = () => new AppError(404, 'NOT_FOUND', 'Request not found.');

/** Drops undefined values so the object is valid JSON for the database column. */
function toJsonValue(config: RequestConfig): Prisma.InputJsonValue {
  return JSON.parse(JSON.stringify(config)) as Prisma.InputJsonValue;
}

function toRequestDto(row: RequestRow): RequestDto {
  // Stored data is re-checked on the way out, so an older shape can never crash the client.
  const parsed = requestConfigSchema.safeParse(row.configJson);
  return {
    id: row.id,
    collectionId: row.collectionId,
    folderId: row.folderId,
    name: row.name,
    method: row.method,
    urlTemplate: row.urlTemplate,
    description: row.description,
    config: parsed.success ? parsed.data : DEFAULT_REQUEST_CONFIG,
    sortOrder: row.sortOrder,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

async function assertRoomForAnotherRequest(db: Db, collectionId: string): Promise<void> {
  if ((await countRequestsInCollection(db, collectionId)) >= MAX_REQUESTS_PER_COLLECTION) {
    throw new AppError(
      422,
      'LIMIT_EXCEEDED',
      `A collection can have at most ${MAX_REQUESTS_PER_COLLECTION} requests.`,
    );
  }
}

export async function createRequest(
  workspaceId: string,
  input: CreateRequestInput,
): Promise<RequestDto> {
  return prisma.$transaction(async (tx) => {
    await assertCollectionInWorkspace(tx, workspaceId, input.collectionId);
    await lockCollectionRow(tx, input.collectionId);

    const folderId = input.folderId ?? null;
    if (folderId) await assertFolderInCollection(tx, input.collectionId, folderId);
    await assertRoomForAnotherRequest(tx, input.collectionId);

    const row = await createRequestRow(tx, {
      collectionId: input.collectionId,
      folderId,
      name: input.name,
      method: input.method,
      urlTemplate: input.urlTemplate,
      description: input.description ?? null,
      configJson: toJsonValue(input.config),
      sortOrder: await nextRequestSortOrder(tx, input.collectionId, folderId),
    });
    return toRequestDto(row);
  }, TRANSACTION_OPTIONS);
}

export async function getRequest(workspaceId: string, requestId: string): Promise<RequestDto> {
  const row = await findRequestInWorkspace(prisma, workspaceId, requestId);
  if (!row) throw requestNotFound();
  return toRequestDto(row);
}

export async function updateRequest(
  workspaceId: string,
  requestId: string,
  input: UpdateRequestInput,
): Promise<RequestDto> {
  return prisma.$transaction(async (tx) => {
    const existing = await findRequestInWorkspace(tx, workspaceId, requestId);
    if (!existing) throw requestNotFound();

    const targetCollectionId = input.collectionId ?? existing.collectionId;
    const collectionChanges = targetCollectionId !== existing.collectionId;
    if (collectionChanges) await assertCollectionInWorkspace(tx, workspaceId, targetCollectionId);

    // Lock every collection involved, in a fixed order, so two moves cannot deadlock.
    const toLock = [...new Set([existing.collectionId, targetCollectionId])].sort();
    for (const id of toLock) await lockCollectionRow(tx, id);

    // Folder rules: an explicit folderId wins. Moving to another collection without naming a
    // folder puts the request at the top level of that collection.
    const targetFolderId =
      input.folderId !== undefined ? input.folderId : collectionChanges ? null : existing.folderId;
    if (targetFolderId) await assertFolderInCollection(tx, targetCollectionId, targetFolderId);

    const moves = collectionChanges || targetFolderId !== existing.folderId;
    if (collectionChanges) await assertRoomForAnotherRequest(tx, targetCollectionId);

    const changes: RequestChanges = {};
    if (input.name !== undefined) changes.name = input.name;
    if (input.method !== undefined) changes.method = input.method;
    if (input.urlTemplate !== undefined) changes.urlTemplate = input.urlTemplate;
    if (input.description !== undefined) changes.description = input.description;
    if (input.config !== undefined) changes.configJson = toJsonValue(input.config);
    if (input.sortOrder !== undefined) changes.sortOrder = input.sortOrder;
    if (moves) {
      changes.collectionId = targetCollectionId;
      changes.folderId = targetFolderId;
      if (input.sortOrder === undefined) {
        changes.sortOrder = await nextRequestSortOrder(tx, targetCollectionId, targetFolderId);
      }
    }

    return toRequestDto(await updateRequestRow(tx, existing.id, changes));
  }, TRANSACTION_OPTIONS);
}

export async function deleteRequest(workspaceId: string, requestId: string): Promise<void> {
  if ((await deleteRequestRow(prisma, workspaceId, requestId)) === 0) throw requestNotFound();
}

export async function duplicateRequest(
  workspaceId: string,
  requestId: string,
): Promise<RequestDto> {
  return prisma.$transaction(async (tx) => {
    const existing = await findRequestInWorkspace(tx, workspaceId, requestId);
    if (!existing) throw requestNotFound();

    await lockCollectionRow(tx, existing.collectionId);
    await assertRoomForAnotherRequest(tx, existing.collectionId);

    const suffix = ' (copy)';
    const copyName = existing.name.slice(0, NAME_MAX_LENGTH - suffix.length) + suffix;
    const row = await createRequestRow(tx, {
      collectionId: existing.collectionId,
      folderId: existing.folderId,
      name: copyName,
      method: existing.method,
      urlTemplate: existing.urlTemplate,
      description: existing.description,
      configJson: existing.configJson as Prisma.InputJsonValue,
      sortOrder: await nextRequestSortOrder(tx, existing.collectionId, existing.folderId),
    });
    return toRequestDto(row);
  }, TRANSACTION_OPTIONS);
}
