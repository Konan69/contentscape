import { useState, useEffect, useCallback } from 'react';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { TabBar } from './components/layout/TabBar';
import { InboxView } from './components/inbox/InboxView';
import { OrganizedView } from './components/organized/OrganizedView';
import { SettingsModal } from './components/settings/SettingsModal';
import { SetupWizard } from './components/setup/SetupWizard';
import { useSettings } from './hooks/useSettings';
import { useMediaFiles } from './hooks/useMediaFiles';
import { useOrganize } from './hooks/useOrganize';
import type { Tab, ViewMode, MediaFile } from './lib/types';
import { month_name, formatDayWithWeekday } from './lib/utils';

function App() {
  const {
    settings,
    loading: settingsLoading,
    isConfigured,
    selectSourceFolder,
    selectOrganizedFolder,
  } = useSettings();

  const {
    inboxFiles,
    organizedContent,
    selectedDayFiles,
    loading: filesLoading,
    thumbnails,
    loadInboxFiles,
    loadOrganizedContent,
    loadFilesForDate,
    refreshAll,
  } = useMediaFiles();

  const { organizing, progress, organizeFiles, reassignFile } = useOrganize();

  // UI State
  const [activeTab, setActiveTab] = useState<Tab>('inbox');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [showSettings, setShowSettings] = useState(false);
  const [setupComplete, setSetupComplete] = useState(false);

  // Navigation state for organized view
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const [selectedMonth, setSelectedMonth] = useState<number | null>(null);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);

  // Load files when settings are configured
  useEffect(() => {
    if (isConfigured && (setupComplete || settings.sourceFolder)) {
      loadInboxFiles();
      loadOrganizedContent();
    }
  }, [isConfigured, setupComplete, settings.sourceFolder, loadInboxFiles, loadOrganizedContent]);

  // Load files when a day is selected
  useEffect(() => {
    if (selectedYear && selectedMonth && selectedDay) {
      loadFilesForDate(selectedYear, selectedMonth, selectedDay);
    }
  }, [selectedYear, selectedMonth, selectedDay, loadFilesForDate]);

  const handleTabChange = (tab: Tab) => {
    setActiveTab(tab);
    if (tab === 'inbox') {
      loadInboxFiles();
    } else {
      loadOrganizedContent();
    }
  };

  const handleSelectYear = (year: number) => {
    if (selectedYear === year) {
      setSelectedYear(null);
      setSelectedMonth(null);
      setSelectedDay(null);
    } else {
      setSelectedYear(year);
      setSelectedMonth(null);
      setSelectedDay(null);
    }
  };

  const handleSelectMonth = (year: number, month: number) => {
    if (selectedYear === year && selectedMonth === month) {
      setSelectedMonth(null);
      setSelectedDay(null);
    } else {
      setSelectedYear(year);
      setSelectedMonth(month);
      setSelectedDay(null);
    }
  };

  const handleSelectDate = (year: number, month: number, day: number) => {
    setSelectedYear(year);
    setSelectedMonth(month);
    setSelectedDay(day);
  };

  const handleOrganize = useCallback(
    async (files: MediaFile[]) => {
      const result = await organizeFiles(files);
      if (result && result.organizedCount > 0) {
        // Refresh both views
        await refreshAll();
      }
    },
    [organizeFiles, refreshAll]
  );

  const handleReassign = useCallback(
    async (file: MediaFile, year: number, month: number, day: number) => {
      const success = await reassignFile(file.path, year, month, day);
      if (success) {
        // Refresh organized view
        await loadOrganizedContent();
        if (selectedYear && selectedMonth && selectedDay) {
          await loadFilesForDate(selectedYear, selectedMonth, selectedDay);
        }
      }
    },
    [reassignFile, loadOrganizedContent, loadFilesForDate, selectedYear, selectedMonth, selectedDay]
  );

  // Build breadcrumb
  const breadcrumb: string[] = [];
  if (activeTab === 'organized') {
    if (selectedYear) breadcrumb.push(selectedYear.toString());
    if (selectedMonth) breadcrumb.push(month_name(selectedMonth));
    if (selectedDay && selectedYear && selectedMonth) {
      breadcrumb.push(formatDayWithWeekday(selectedYear, selectedMonth, selectedDay));
    }
  }

  // Show setup wizard if not configured
  if (settingsLoading) {
    return (
      <div className="h-full flex items-center justify-center bg-bg-primary">
        <div className="flex items-center gap-3 text-text-secondary">
          <LoadingSpinner />
          <span>Loading...</span>
        </div>
      </div>
    );
  }

  if (!isConfigured && !setupComplete) {
    return (
      <SetupWizard
        settings={settings}
        onSelectSource={selectSourceFolder}
        onSelectOrganized={selectOrganizedFolder}
        onComplete={() => setSetupComplete(true)}
      />
    );
  }

  return (
    <div className="h-full flex bg-bg-primary">
      {/* Sidebar */}
      <Sidebar
        organizedContent={organizedContent}
        selectedYear={selectedYear}
        selectedMonth={selectedMonth}
        selectedDay={selectedDay}
        onSelectDate={handleSelectDate}
        onSelectYear={handleSelectYear}
        onSelectMonth={handleSelectMonth}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <Header
          activeTab={activeTab}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          breadcrumb={breadcrumb}
          onSettingsClick={() => setShowSettings(true)}
        />

        {/* Tab Bar */}
        <TabBar
          activeTab={activeTab}
          onTabChange={handleTabChange}
          inboxCount={inboxFiles.length}
        />

        {/* Content Area */}
        {activeTab === 'inbox' ? (
          <InboxView
            files={inboxFiles}
            thumbnails={thumbnails}
            viewMode={viewMode}
            loading={filesLoading}
            onRefresh={loadInboxFiles}
            onOrganize={handleOrganize}
            organizing={organizing}
            organizeProgress={progress}
          />
        ) : (
          <OrganizedView
            content={organizedContent}
            selectedFiles={selectedDayFiles}
            thumbnails={thumbnails}
            viewMode={viewMode}
            loading={filesLoading}
            selectedYear={selectedYear}
            selectedMonth={selectedMonth}
            selectedDay={selectedDay}
            onRefresh={() => {
              loadOrganizedContent();
              if (selectedYear && selectedMonth && selectedDay) {
                loadFilesForDate(selectedYear, selectedMonth, selectedDay);
              }
            }}
            onReassign={handleReassign}
          />
        )}
      </div>

      {/* Settings Modal */}
      {showSettings && (
        <SettingsModal
          settings={settings}
          onSelectSource={selectSourceFolder}
          onSelectOrganized={selectOrganizedFolder}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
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

export default App;
