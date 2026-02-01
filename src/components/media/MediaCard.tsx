import type { MediaFile } from '../../lib/types';
import { formatFileSize, formatDateTime } from '../../lib/tauri';

interface MediaCardProps {
  file: MediaFile;
  thumbnail?: string;
  selected?: boolean;
  onClick?: () => void;
  onDoubleClick?: () => void;
}

export function MediaCard({
  file,
  thumbnail,
  selected = false,
  onClick,
  onDoubleClick,
}: MediaCardProps) {
  const isVideo = file.mediaType === 'video';

  return (
    <div
      onClick={onClick}
      onDoubleClick={onDoubleClick}
      className={`
        group relative rounded-2xl overflow-hidden bg-bg-secondary cursor-pointer
        transition-all duration-150 hover:shadow-medium
        ${selected ? 'ring-2 ring-accent ring-offset-2 ring-offset-bg-primary' : ''}
      `}
    >
      {/* Thumbnail */}
      <div className="aspect-square relative">
        {thumbnail ? (
          <img
            src={thumbnail}
            alt={file.filename}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-bg-accent">
            {isVideo ? <VideoPlaceholder /> : <ImagePlaceholder />}
          </div>
        )}

        {/* Video badge */}
        {isVideo && (
          <div className="absolute top-2 left-2 px-2 py-1 bg-black/60 rounded-lg backdrop-blur-sm">
            <VideoIcon />
          </div>
        )}

        {/* Hover overlay */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-150" />

        {/* Selection checkmark */}
        {selected && (
          <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-accent flex items-center justify-center">
            <CheckIcon />
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-3">
        <p className="text-sm font-medium truncate" title={file.filename}>
          {file.filename}
        </p>
        <div className="flex items-center justify-between mt-1">
          <span className="text-xs text-text-secondary">
            {formatFileSize(file.sizeBytes)}
          </span>
          <span className="text-xs text-text-secondary">
            {formatDateTime(file.capturedAt || file.fileCreated)}
          </span>
        </div>
      </div>
    </div>
  );
}

function VideoIcon() {
  return (
    <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
      <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
    </svg>
  );
}

function VideoPlaceholder() {
  return (
    <svg className="w-12 h-12 text-text-secondary/40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
      />
    </svg>
  );
}

function ImagePlaceholder() {
  return (
    <svg className="w-12 h-12 text-text-secondary/40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
      />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
    </svg>
  );
}
