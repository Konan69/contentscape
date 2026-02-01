import { useState, useEffect, useMemo } from 'react';
import { MediaGrid } from '../media/MediaGrid';
import { MediaList } from '../media/MediaList';
import { VideoPlayer } from '../media/VideoPlayer';
import { OrganizePanel } from './OrganizePanel';
import { Button } from '../common/Button';
import type { MediaFile, ViewMode, OrganizeProgress } from '../../lib/types';

interface InboxViewProps {
  files: MediaFile[];
  thumbnails: Map<string, string>;
  viewMode: ViewMode;
  loading: boolean;
  onRefresh: () => void;
  onOrganize: (files: MediaFile[]) => Promise<void>;
  organizing: boolean;
  organizeProgress: OrganizeProgress | null;
}

export function InboxView({
  files,
  thumbnails,
  viewMode,
  loading,
  onRefresh,
  onOrganize,
  organizing,
  organizeProgress,
}: InboxViewProps) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [viewingFile, setViewingFile] = useState<MediaFile | null>(null);

  // Clear selection when files change
  useEffect(() => {
    setSelectedIds(new Set());
  }, [files]);

  const selectedFiles = useMemo(
    () => files.filter((f) => selectedIds.has(f.id)),
    [files, selectedIds]
  );

  const handleSelect = (file: MediaFile) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(file.id)) {
        next.delete(file.id);
      } else {
        next.add(file.id);
      }
      return next;
    });
  };

  const handleSelectAll = () => {
    if (selectedIds.size === files.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(files.map((f) => f.id)));
    }
  };

  const handleOrganize = async () => {
    const toOrganize = selectedIds.size > 0 ? selectedFiles : files;
    await onOrganize(toOrganize);
  };

  const handleOpen = (file: MediaFile) => {
    setViewingFile(file);
  };

  // Empty state
  if (!loading && files.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8">
        <div className="w-16 h-16 mb-4 rounded-full bg-bg-accent flex items-center justify-center">
          <InboxEmptyIcon />
        </div>
        <h3 className="text-lg font-semibold mb-2">Inbox is empty</h3>
        <p className="text-text-secondary text-center max-w-sm mb-4">
          No unorganized media files found. Add photos and videos to your source folder to get started.
        </p>
        <Button onClick={onRefresh} variant="secondary">
          Refresh
        </Button>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-0">
      {/* Toolbar */}
      <div className="flex items-center justify-between p-4 border-b border-border bg-bg-secondary">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={handleSelectAll}>
            {selectedIds.size === files.length ? 'Deselect all' : 'Select all'}
          </Button>
          {selectedIds.size > 0 && (
            <span className="text-sm text-text-secondary">
              {selectedIds.size} selected
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          <Button variant="secondary" size="sm" onClick={onRefresh} disabled={loading}>
            <RefreshIcon />
            Refresh
          </Button>
          <Button
            onClick={handleOrganize}
            disabled={loading || files.length === 0 || organizing}
            loading={organizing}
          >
            Organize {selectedIds.size > 0 ? `(${selectedIds.size})` : 'All'}
          </Button>
        </div>
      </div>

      {/* Progress Panel */}
      {organizing && organizeProgress && (
        <OrganizePanel progress={organizeProgress} />
      )}

      {/* Content */}
      <div className="flex-1 overflow-auto p-6">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="flex items-center gap-3 text-text-secondary">
              <LoadingSpinner />
              <span>Scanning files...</span>
            </div>
          </div>
        ) : viewMode === 'grid' ? (
          <MediaGrid
            files={files}
            thumbnails={thumbnails}
            selectedIds={selectedIds}
            onSelect={handleSelect}
            onOpen={handleOpen}
          />
        ) : (
          <MediaList
            files={files}
            thumbnails={thumbnails}
            selectedIds={selectedIds}
            onSelect={handleSelect}
            onOpen={handleOpen}
          />
        )}
      </div>

      {/* Video Player Modal */}
      {viewingFile && (
        <VideoPlayer file={viewingFile} onClose={() => setViewingFile(null)} />
      )}
    </div>
  );
}

function InboxEmptyIcon() {
  return (
    <svg className="w-8 h-8 text-text-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
      />
    </svg>
  );
}

function RefreshIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
      />
    </svg>
  );
}

function LoadingSpinner() {
  return (
    <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  );
}
