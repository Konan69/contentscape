import { MediaCard } from './MediaCard';
import type { MediaFile } from '../../lib/types';

interface MediaGridProps {
  files: MediaFile[];
  thumbnails: Map<string, string>;
  selectedIds: Set<string>;
  onSelect: (file: MediaFile) => void;
  onOpen: (file: MediaFile) => void;
}

export function MediaGrid({
  files,
  thumbnails,
  selectedIds,
  onSelect,
  onOpen,
}: MediaGridProps) {
  if (files.length === 0) {
    return null;
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
      {files.map((file) => (
        <MediaCard
          key={file.id}
          file={file}
          thumbnail={thumbnails.get(file.path)}
          selected={selectedIds.has(file.id)}
          onClick={() => onSelect(file)}
          onDoubleClick={() => onOpen(file)}
        />
      ))}
    </div>
  );
}
