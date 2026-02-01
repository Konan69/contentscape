import type { MediaFile } from '../../lib/types';
import { formatFileSize, formatDateTime } from '../../lib/tauri';

interface MediaListProps {
  files: MediaFile[];
  thumbnails: Map<string, string>;
  selectedIds: Set<string>;
  onSelect: (file: MediaFile) => void;
  onOpen: (file: MediaFile) => void;
}

export function MediaList({
  files,
  thumbnails,
  selectedIds,
  onSelect,
  onOpen,
}: MediaListProps) {
  if (files.length === 0) {
    return null;
  }

  return (
    <div className="rounded-2xl border border-border overflow-hidden bg-bg-secondary">
      {/* Header */}
      <div className="grid grid-cols-[auto_1fr_100px_140px_140px] gap-4 px-4 py-3 border-b border-border bg-bg-accent text-xs font-medium text-text-secondary uppercase tracking-wide">
        <div className="w-10" />
        <div>Name</div>
        <div>Size</div>
        <div>Captured</div>
        <div>Type</div>
      </div>

      {/* Rows */}
      <div className="divide-y divide-border">
        {files.map((file) => (
          <MediaListRow
            key={file.id}
            file={file}
            thumbnail={thumbnails.get(file.path)}
            selected={selectedIds.has(file.id)}
            onClick={() => onSelect(file)}
            onDoubleClick={() => onOpen(file)}
          />
        ))}
      </div>
    </div>
  );
}

interface MediaListRowProps {
  file: MediaFile;
  thumbnail?: string;
  selected: boolean;
  onClick: () => void;
  onDoubleClick: () => void;
}

function MediaListRow({
  file,
  thumbnail,
  selected,
  onClick,
  onDoubleClick,
}: MediaListRowProps) {
  const isVideo = file.mediaType === 'video';

  return (
    <div
      onClick={onClick}
      onDoubleClick={onDoubleClick}
      className={`
        grid grid-cols-[auto_1fr_100px_140px_140px] gap-4 px-4 py-3 items-center
        cursor-pointer transition-colors duration-150
        ${selected ? 'bg-accent-soft' : 'hover:bg-bg-accent'}
      `}
    >
      {/* Thumbnail */}
      <div className="w-10 h-10 rounded-lg overflow-hidden bg-bg-accent flex-shrink-0">
        {thumbnail ? (
          <img src={thumbnail} alt="" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            {isVideo ? <VideoIcon /> : <ImageIcon />}
          </div>
        )}
      </div>

      {/* Name */}
      <div className="min-w-0">
        <p className="text-sm font-medium truncate" title={file.filename}>
          {file.filename}
        </p>
      </div>

      {/* Size */}
      <div className="text-sm text-text-secondary">
        {formatFileSize(file.sizeBytes)}
      </div>

      {/* Date */}
      <div className="text-sm text-text-secondary">
        {formatDateTime(file.capturedAt || file.fileCreated)}
      </div>

      {/* Type */}
      <div>
        <span
          className={`
            inline-flex items-center px-2 py-1 rounded-lg text-xs font-medium
            ${isVideo ? 'bg-accent/10 text-accent' : 'bg-success/10 text-success'}
          `}
        >
          {isVideo ? 'Video' : 'Photo'}
        </span>
      </div>
    </div>
  );
}

function VideoIcon() {
  return (
    <svg className="w-4 h-4 text-text-secondary/50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
      />
    </svg>
  );
}

function ImageIcon() {
  return (
    <svg className="w-4 h-4 text-text-secondary/50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
      />
    </svg>
  );
}
