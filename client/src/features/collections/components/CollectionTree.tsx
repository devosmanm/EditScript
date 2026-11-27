import { NavLink } from 'react-router-dom';
import type { CollectionNode, FolderNode, RequestSummary } from '../types';
import { ContainerRow } from './ContainerRow';

function RequestItem({ request }: { request: RequestSummary }) {
  return (
    <li>
      <NavLink
        to={`/requests/${request.id}`}
        className={({ isActive }) =>
          `flex items-center gap-2 rounded px-1 py-0.5 text-sm hover:bg-slate-100 ${isActive ? 'bg-slate-100 font-medium' : ''}`
        }
      >
        <span className="w-14 shrink-0 font-mono text-xs text-slate-600">{request.method}</span>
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
