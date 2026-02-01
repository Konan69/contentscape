import type { Tab } from '../../lib/types';

interface TabBarProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
  inboxCount: number;
}

export function TabBar({ activeTab, onTabChange, inboxCount }: TabBarProps) {
  return (
    <div className="flex items-center gap-1 px-6 py-3 border-b border-border bg-bg-secondary">
      <TabButton
        active={activeTab === 'inbox'}
        onClick={() => onTabChange('inbox')}
        badge={inboxCount > 0 ? inboxCount : undefined}
      >
        <InboxIcon />
        Inbox
      </TabButton>
      <TabButton active={activeTab === 'organized'} onClick={() => onTabChange('organized')}>
        <FolderIcon />
        Organized
      </TabButton>
    </div>
  );
}

interface TabButtonProps {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  badge?: number;
}

function TabButton({ active, onClick, children, badge }: TabButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`
        relative flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium
        transition-all duration-150
        ${
          active
            ? 'bg-bg-primary text-text-primary shadow-soft'
            : 'text-text-secondary hover:text-text-primary hover:bg-bg-accent'
        }
      `}
    >
      {children}
      {badge !== undefined && badge > 0 && (
        <span className="absolute -top-1 -right-1 min-w-5 h-5 flex items-center justify-center px-1.5 rounded-full bg-accent text-white text-xs font-medium">
          {badge > 99 ? '99+' : badge}
        </span>
      )}
    </button>
  );
}

function InboxIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
      />
    </svg>
  );
}

function FolderIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"
      />
    </svg>
  );
}
