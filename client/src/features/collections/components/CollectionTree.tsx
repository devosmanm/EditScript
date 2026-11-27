import { NavLink } from 'react-router-dom';
import type { CollectionNode, FolderNode, RequestSummary } from '../types';
import { ContainerRow } from './ContainerRow';

function RequestItem({ request }: { request: RequestSummary }) {
  return (
    <li>
      <NavLink
        to={`/requests/${request.id}`}
        className={({ isActive }) =>
          `flex items-center gap-2 rounded-md border-l-2 px-2 py-1 text-sm transition-colors ${
            isActive
              ? 'border-brand-600 bg-brand-50 font-medium text-brand-700'
              : 'border-transparent text-neutral-700 hover:bg-surface-muted'
          }`
        }
      >
        <span className="method-badge">{request.method}</span>
        <span className="truncate">{request.name}</span>
      </NavLink>
    </li>
  );
}

function FolderItem({ folder, collectionId }: { folder: FolderNode; collectionId: string }) {
  return (
    <ContainerRow kind="folder" id={folder.id} collectionId={collectionId} name={folder.name}>
      {folder.folders.map((child) => (
        <FolderItem key={child.id} folder={child} collectionId={collectionId} />
      ))}
      {folder.requests.map((request) => (
        <RequestItem key={request.id} request={request} />
      ))}
    </ContainerRow>
  );
}

export function CollectionTree({ collections }: { collections: CollectionNode[] }) {
  return (
    <ul aria-label="Collections" className="space-y-1">
      {collections.map((collection) => (
        <ContainerRow
          key={collection.id}
          kind="collection"
          id={collection.id}
          collectionId={collection.id}
          name={collection.name}
        >
          {collection.folders.map((folder) => (
            <FolderItem key={folder.id} folder={folder} collectionId={collection.id} />
          ))}
          {collection.requests.map((request) => (
            <RequestItem key={request.id} request={request} />
          ))}
        </ContainerRow>
      ))}
    </ul>
  );
}
