import { Button } from '../common/Button';
import type { ViewMode, Tab } from '../../lib/types';

interface HeaderProps {
  activeTab: Tab;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  breadcrumb: string[];
  onSettingsClick: () => void;
}

export function Header({
  activeTab,
  viewMode,
  onViewModeChange,
  breadcrumb,
  onSettingsClick,
}: HeaderProps) {
  return (
    <header className="h-16 flex-shrink-0 border-b border-border bg-bg-primary flex items-center justify-between px-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2">
        {breadcrumb.length > 0 ? (
          breadcrumb.map((item, index) => (
            <span key={index} className="flex items-center gap-2">
              {index > 0 && <ChevronRight />}
              <span
                className={
                  index === breadcrumb.length - 1
                    ? 'font-medium text-text-primary'
                    : 'text-text-secondary'
                }
              >
                {item}
              </span>
            </span>
          ))
        ) : (
          <span className="font-medium capitalize">{activeTab}</span>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3">
        {/* View Mode Toggle */}
        <div className="flex items-center bg-bg-secondary rounded-xl p-1">
          <button
            onClick={() => onViewModeChange('grid')}
            className={`p-2 rounded-lg transition-colors duration-150 ${
              viewMode === 'grid'
                ? 'bg-bg-primary shadow-soft text-text-primary'
                : 'text-text-secondary hover:text-text-primary'
            }`}
            title="Grid view"
          >
            <GridIcon />
          </button>
          <button
            onClick={() => onViewModeChange('list')}
            className={`p-2 rounded-lg transition-colors duration-150 ${
              viewMode === 'list'
                ? 'bg-bg-primary shadow-soft text-text-primary'
                : 'text-text-secondary hover:text-text-primary'
            }`}
            title="List view"
          >
            <ListIcon />
          </button>
        </div>

        {/* Settings */}
        <Button variant="ghost" size="sm" onClick={onSettingsClick}>
          <SettingsIcon />
        </Button>
      </div>
    </header>
  );
}

function ChevronRight() {
  return (
    <svg
      className="w-4 h-4 text-text-secondary"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
    </svg>
  );
}

function GridIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
      />
    </svg>
  );
}

function ListIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M4 6h16M4 12h16M4 18h16"
      />
    </svg>
  );
}

function SettingsIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
      />
    </svg>
  );
}
