import { Progress } from '../common/Progress';
import type { OrganizeProgress } from '../../lib/types';

interface OrganizePanelProps {
  progress: OrganizeProgress;
}

export function OrganizePanel({ progress }: OrganizePanelProps) {
  const isComplete = progress.status === 'complete';

  return (
    <div className="p-4 border-b border-border bg-accent-soft/30">
      <div className="max-w-xl">
        <div className="flex items-center gap-3 mb-3">
          {isComplete ? (
            <div className="w-8 h-8 rounded-full bg-success flex items-center justify-center">
              <CheckIcon />
            </div>
          ) : (
            <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center">
              <LoadingSpinner />
            </div>
          )}
          <div>
            <p className="font-medium">
              {isComplete ? 'Organization complete!' : 'Organizing files...'}
            </p>
            {!isComplete && progress.currentFile && (
              <p className="text-sm text-text-secondary truncate max-w-md">
                {progress.currentFile}
              </p>
            )}
          </div>
        </div>
        <Progress
          current={progress.current}
          total={progress.total}
          showCount
        />
      </div>
    </div>
  );
}

function CheckIcon() {
  return (
    <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
    </svg>
  );
}

function LoadingSpinner() {
  return (
    <svg className="animate-spin w-4 h-4 text-white" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  );
}
