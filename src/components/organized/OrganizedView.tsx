import { useState } from 'react';
import { MediaGrid } from '../media/MediaGrid';
import { MediaList } from '../media/MediaList';
import { VideoPlayer } from '../media/VideoPlayer';
import { DatePicker } from '../common/DatePicker';
import { Button } from '../common/Button';
import type { MediaFile, ViewMode, OrganizedContent } from '../../lib/types';
import { formatDayWithWeekday } from '../../lib/utils';

interface OrganizedViewProps {
  content: OrganizedContent;
  selectedFiles: MediaFile[];
  thumbnails: Map<string, string>;
  viewMode: ViewMode;
  loading: boolean;
  selectedYear: number | null;
  selectedMonth: number | null;
  selectedDay: number | null;
  onRefresh: () => void;
  onReassign: (file: MediaFile, year: number, month: number, day: number) => Promise<void>;
}

export function OrganizedView({
  content,
  selectedFiles,
  thumbnails,
  viewMode,
  loading,
  selectedYear,
  selectedMonth,
  selectedDay,
  onRefresh,
  onReassign,
}: OrganizedViewProps) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [viewingFile, setViewingFile] = useState<MediaFile | null>(null);
  const [reassigningFile, setReassigningFile] = useState<MediaFile | null>(null);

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

  const handleOpen = (file: MediaFile) => {
    setViewingFile(file);
  };

  const handleReassign = async (year: number, month: number, day: number) => {
    if (reassigningFile) {
      await onReassign(reassigningFile, year, month, day);
      setReassigningFile(null);
    }
  };

  // Calculate stats for empty state
  const totalFiles = content.years.reduce(
    (acc, y) => acc + y.months.reduce(
      (m, mo) => m + mo.days.reduce((d, day) => d + day.fileCount, 0), 0
    ), 0
  );
  const totalDays = content.years.reduce(
    (acc, y) => acc + y.months.reduce((m, mo) => m + mo.days.length, 0), 0
  );

  // No date selected - show beautiful overview
  if (selectedYear === null) {
    if (content.years.length === 0) {
      // No content at all
      return (
        <div className="flex-1 flex flex-col items-center justify-center p-8">
          <div className="max-w-md text-center">
            <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-accent/20 to-accent-soft/40 flex items-center justify-center">
              <svg className="w-10 h-10 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <h2 className="text-2xl font-semibold mb-3">Your library is empty</h2>
            <p className="text-text-secondary mb-6 leading-relaxed">
              Start by organizing files from your inbox. Once organized, they'll appear here sorted by date for easy browsing.
            </p>
            <div className="flex items-center justify-center gap-2 text-sm text-text-secondary">
              <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
              <span>Switch to Inbox to get started</span>
            </div>
          </div>
        </div>
      );
    }

    // Has content - show stats and prompt to select
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8">
        <div className="max-w-lg text-center">
          {/* Stats cards */}
          <div className="flex items-center justify-center gap-4 mb-8">
            <div className="px-6 py-4 rounded-2xl bg-bg-secondary border border-border">
              <div className="text-3xl font-semibold text-accent tabular-nums">{totalFiles}</div>
              <div className="text-sm text-text-secondary mt-1">Total files</div>
            </div>
            <div className="px-6 py-4 rounded-2xl bg-bg-secondary border border-border">
              <div className="text-3xl font-semibold text-accent tabular-nums">{totalDays}</div>
              <div className="text-sm text-text-secondary mt-1">Days recorded</div>
            </div>
            <div className="px-6 py-4 rounded-2xl bg-bg-secondary border border-border">
              <div className="text-3xl font-semibold text-accent tabular-nums">{content.years.length}</div>
              <div className="text-sm text-text-secondary mt-1">{content.years.length === 1 ? 'Year' : 'Years'}</div>
            </div>
          </div>

          <h2 className="text-xl font-semibold mb-2">Select a date to browse</h2>
          <p className="text-text-secondary mb-6">
            Use the sidebar to navigate through your organized media by year, month, and day.
          </p>

          {/* Recent hint */}
          {content.years.length > 0 && content.years[0].months.length > 0 && (
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-accent-soft/30 text-sm">
              <svg className="w-4 h-4 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-text-secondary">
                Most recent: <span className="font-medium text-text-primary">{content.years[0].months[0].monthName} {content.years[0].year}</span>
              </span>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Only year selected - show month overview
  if (selectedMonth === null) {
    const yearData = content.years.find(y => y.year === selectedYear);
    if (!yearData) return null;

    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8">
        <div className="max-w-md text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-bg-accent flex items-center justify-center">
            <span className="text-2xl font-semibold text-accent">{selectedYear.toString().slice(-2)}</span>
          </div>
          <h2 className="text-xl font-semibold mb-2">{selectedYear}</h2>
          <p className="text-text-secondary mb-4">
            {yearData.months.length} {yearData.months.length === 1 ? 'month' : 'months'} with content
          </p>
          <p className="text-sm text-text-secondary">
            Expand a month in the sidebar to see individual days.
          </p>
        </div>
      </div>
    );
  }

  // Only year and month selected - show day overview
  if (selectedDay === null) {
    const yearData = content.years.find(y => y.year === selectedYear);
    const monthData = yearData?.months.find(m => m.month === selectedMonth);
    if (!monthData) return null;

    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8">
        <div className="max-w-md text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-bg-accent flex items-center justify-center">
            <svg className="w-8 h-8 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <h2 className="text-xl font-semibold mb-2">{monthData.monthName} {selectedYear}</h2>
          <p className="text-text-secondary mb-4">
            {monthData.days.length} {monthData.days.length === 1 ? 'day' : 'days'} with recordings
          </p>
          <p className="text-sm text-text-secondary">
            Select a day from the sidebar to view your media.
          </p>
        </div>
      </div>
    );
  }

  // Day selected - show files
  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="flex items-center gap-3 text-text-secondary">
          <LoadingSpinner />
          <span>Loading files...</span>
        </div>
      </div>
    );
  }

  if (selectedFiles.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8">
        <div className="w-16 h-16 mb-4 rounded-full bg-bg-accent flex items-center justify-center">
          <FolderEmptyIcon />
        </div>
        <h3 className="text-lg font-semibold mb-2">No files for this date</h3>
        <p className="text-text-secondary text-center max-w-sm">
          There are no media files organized under this date.
        </p>
      </div>
    );
  }

  const dateLabel = formatDayWithWeekday(selectedYear, selectedMonth, selectedDay);

  return (
    <div className="flex-1 flex flex-col min-h-0">
      {/* Toolbar */}
      <div className="flex items-center justify-between p-4 border-b border-border bg-bg-secondary">
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium">{dateLabel}</span>
          <span className="text-sm text-text-secondary">
            · {selectedFiles.length} {selectedFiles.length === 1 ? 'file' : 'files'}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <Button variant="secondary" size="sm" onClick={onRefresh} disabled={loading}>
            <RefreshIcon />
            Refresh
          </Button>
          {selectedIds.size === 1 && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                const file = selectedFiles.find((f) => selectedIds.has(f.id));
                if (file) setReassigningFile(file);
              }}
            >
              Reassign Date
            </Button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-6">
        {viewMode === 'grid' ? (
          <MediaGrid
            files={selectedFiles}
            thumbnails={thumbnails}
            selectedIds={selectedIds}
            onSelect={handleSelect}
            onOpen={handleOpen}
          />
        ) : (
          <MediaList
            files={selectedFiles}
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

      {/* Reassign Modal */}
      {reassigningFile && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
          onClick={() => setReassigningFile(null)}
        >
          <div onClick={(e) => e.stopPropagation()}>
            <DatePicker
              initialDate={
                selectedYear && selectedMonth && selectedDay
                  ? { year: selectedYear, month: selectedMonth, day: selectedDay }
                  : undefined
              }
              onSelect={handleReassign}
              onCancel={() => setReassigningFile(null)}
            />
          </div>
        </div>
      )}
    </div>
  );
}

function FolderEmptyIcon() {
  return (
    <svg className="w-8 h-8 text-text-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"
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
