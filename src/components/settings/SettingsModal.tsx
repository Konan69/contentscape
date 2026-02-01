import { Button } from '../common/Button';
import type { AppSettings } from '../../lib/types';

interface SettingsModalProps {
  settings: AppSettings;
  onSelectSource: () => Promise<string | null>;
  onSelectOrganized: () => Promise<string | null>;
  onClose: () => void;
}

export function SettingsModal({
  settings,
  onSelectSource,
  onSelectOrganized,
  onClose,
}: SettingsModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
      onClick={onClose}
    >
      <div
        className="bg-bg-primary rounded-2xl shadow-medium w-full max-w-lg mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h2 className="text-lg font-semibold">Settings</h2>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-bg-accent transition-colors"
          >
            <CloseIcon />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Source Folder */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Source Folder (Inbox)
            </label>
            <p className="text-sm text-text-secondary mb-3">
              This is where ContentScape looks for new, unorganized media files.
            </p>
            <div className="flex items-center gap-3">
              <div className="flex-1 px-4 py-2.5 rounded-xl bg-bg-secondary border border-border text-sm truncate">
                {settings.sourceFolder || 'Not configured'}
              </div>
              <Button variant="secondary" size="sm" onClick={onSelectSource}>
                Browse
              </Button>
            </div>
          </div>

          {/* Organized Folder */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Organized Folder (Destination)
            </label>
            <p className="text-sm text-text-secondary mb-3">
              This is where your media will be organized into Year/Month/Day folders.
            </p>
            <div className="flex items-center gap-3">
              <div className="flex-1 px-4 py-2.5 rounded-xl bg-bg-secondary border border-border text-sm truncate">
                {settings.organizedFolder || 'Not configured'}
              </div>
              <Button variant="secondary" size="sm" onClick={onSelectOrganized}>
                Browse
              </Button>
            </div>
          </div>

          {/* Info */}
          <div className="p-4 rounded-xl bg-accent-soft/30 border border-accent-soft">
            <p className="text-sm text-text-secondary">
              <strong className="text-text-primary">Folder Structure:</strong> Files will be organized as{' '}
              <code className="px-1.5 py-0.5 rounded bg-bg-secondary text-xs">
                Organized/2024/January/15/filename.mp4
              </code>
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end px-6 py-4 border-t border-border bg-bg-secondary rounded-b-2xl">
          <Button onClick={onClose}>Done</Button>
        </div>
      </div>
    </div>
  );
}

function CloseIcon() {
  return (
    <svg className="w-5 h-5 text-text-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
  );
}
