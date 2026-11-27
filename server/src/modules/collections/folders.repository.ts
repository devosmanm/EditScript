import type { Db } from '../../infrastructure/database/prisma.js';

const folderFields = {
  id: true,
  collectionId: true,
  parentFolderId: true,
  name: true,
  sortOrder: true,
  createdAt: true,
  updatedAt: true,
} as const;

/** Scoped through the collection, so a folder in another workspace is simply not found. */
export function findFolderInWorkspace(db: Db, workspaceId: string, folderId: string) {
  return db.folder.findFirst({
    where: { id: folderId, collection: { workspaceId } },
    select: folderFields,
  });
}

export function findFolderInCollection(db: Db, collectionId: string, folderId: string) {
  return db.folder.findFirst({
    where: { id: folderId, collectionId },
    select: { id: true },
  });
}

export function listFolderRefs(db: Db, collectionId: string) {
  return db.folder.findMany({
    where: { collectionId },
    select: { id: true, parentFolderId: true },
    take: 1000,
  });
}

export async function nextFolderSortOrder(
  db: Db,
  collectionId: string,
  parentFolderId: string | null,
): Promise<number> {
  const result = await db.folder.aggregate({
    where: { collectionId, parentFolderId },
    _max: { sortOrder: true },
  });
  return (result._max.sortOrder ?? -1) + 1;
}

export function createFolderRow(
  db: Db,
  data: { collectionId: string; parentFolderId: string | null; name: string; sortOrder: number },
) {
  return db.folder.create({ data, select: folderFields });
}

export function updateFolderRow(
  db: Db,
  folderId: string,
  data: { name?: string; parentFolderId?: string | null; sortOrder?: number },
) {
  return db.folder.update({ where: { id: folderId }, data, select: folderFields });
}

export async function deleteFolderRow(db: Db, workspaceId: string, folderId: string) {
  const result = await db.folder.deleteMany({
    where: { id: folderId, collection: { workspaceId } },
  });
  return result.count;
}
