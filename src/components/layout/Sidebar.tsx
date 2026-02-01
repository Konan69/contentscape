import type { OrganizedContent, YearContent, MonthContent } from '../../lib/types';
import { formatDayWithWeekday } from '../../lib/utils';

interface SidebarProps {
  organizedContent: OrganizedContent;
  selectedYear: number | null;
  selectedMonth: number | null;
  selectedDay: number | null;
  onSelectDate: (year: number, month: number, day: number) => void;
  onSelectYear: (year: number) => void;
  onSelectMonth: (year: number, month: number) => void;
}

export function Sidebar({
  organizedContent,
  selectedYear,
  selectedMonth,
  selectedDay,
  onSelectDate,
  onSelectYear,
  onSelectMonth,
}: SidebarProps) {
  return (
    <aside className="w-60 flex-shrink-0 border-r border-border bg-bg-secondary flex flex-col">
      {/* Logo / Title */}
      <div className="px-5 py-5 border-b border-border">
        <h1 className="text-xl font-semibold tracking-tight">ContentScape</h1>
        <p className="text-xs text-text-secondary mt-1">Media Organizer</p>
      </div>

      {/* Navigation Tree */}
      <nav className="flex-1 overflow-y-auto py-3">
        {organizedContent.years.length === 0 ? (
          <div className="px-5 py-8 text-center">
            <p className="text-sm text-text-secondary">No organized content yet</p>
          </div>
        ) : (
          <div className="space-y-0.5">
            {organizedContent.years.map((year) => (
              <YearNode
                key={year.year}
                year={year}
                isSelected={selectedYear === year.year}
                selectedMonth={selectedYear === year.year ? selectedMonth : null}
                selectedDay={selectedYear === year.year ? selectedDay : null}
                onSelectYear={onSelectYear}
                onSelectMonth={onSelectMonth}
                onSelectDate={onSelectDate}
              />
            ))}
          </div>
        )}
      </nav>
    </aside>
  );
}

interface YearNodeProps {
  year: YearContent;
  isSelected: boolean;
  selectedMonth: number | null;
  selectedDay: number | null;
  onSelectYear: (year: number) => void;
  onSelectMonth: (year: number, month: number) => void;
  onSelectDate: (year: number, month: number, day: number) => void;
}

function YearNode({
  year,
  isSelected,
  selectedMonth,
  selectedDay,
  onSelectYear,
  onSelectMonth,
  onSelectDate,
}: YearNodeProps) {
  const totalFiles = year.months.reduce(
    (acc, month) => acc + month.days.reduce((d, day) => d + day.fileCount, 0),
    0
  );

  return (
    <div>
      <button
        onClick={() => onSelectYear(year.year)}
        className={`
          w-full h-9 px-5 text-left flex items-center justify-between
          transition-colors duration-150 hover:bg-bg-accent
          ${isSelected ? 'bg-bg-accent font-medium' : ''}
        `}
      >
        <span className="flex items-center gap-2">
          <ChevronIcon isOpen={isSelected} />
          <span>{year.year}</span>
        </span>
        <span className="text-xs text-text-secondary tabular-nums">{totalFiles}</span>
      </button>

      {isSelected && (
        <div>
          {year.months.map((month) => (
            <MonthNode
              key={month.month}
              yearValue={year.year}
              month={month}
              isSelected={selectedMonth === month.month}
              selectedDay={selectedMonth === month.month ? selectedDay : null}
              onSelectMonth={onSelectMonth}
              onSelectDate={onSelectDate}
            />
          ))}
        </div>
      )}
    </div>
  );
}

interface MonthNodeProps {
  yearValue: number;
  month: MonthContent;
  isSelected: boolean;
  selectedDay: number | null;
  onSelectMonth: (year: number, month: number) => void;
  onSelectDate: (year: number, month: number, day: number) => void;
}

function MonthNode({
  yearValue,
  month,
  isSelected,
  selectedDay,
  onSelectMonth,
  onSelectDate,
}: MonthNodeProps) {
  const totalFiles = month.days.reduce((acc, day) => acc + day.fileCount, 0);

  return (
    <div>
      <button
        onClick={() => onSelectMonth(yearValue, month.month)}
        className={`
          w-full h-8 pl-9 pr-5 text-left flex items-center justify-between text-sm
          transition-colors duration-150 hover:bg-bg-accent
          ${isSelected ? 'bg-bg-accent font-medium' : ''}
        `}
      >
        <span className="flex items-center gap-2">
          <ChevronIcon isOpen={isSelected} />
          <span>{month.monthName}</span>
        </span>
        <span className="text-xs text-text-secondary tabular-nums">{totalFiles}</span>
      </button>

      {isSelected && (
        <div>
          {month.days.map((day) => (
            <button
              key={day.day}
              onClick={() => onSelectDate(yearValue, month.month, day.day)}
              className={`
                w-full h-8 pl-14 pr-5 text-left flex items-center justify-between text-sm
                transition-colors duration-150 hover:bg-bg-accent
                ${selectedDay === day.day ? 'text-accent font-medium bg-accent-soft/40' : 'text-text-secondary'}
              `}
            >
              <span>{formatDayWithWeekday(yearValue, month.month, day.day)}</span>
              <span className="text-xs tabular-nums">{day.fileCount}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function ChevronIcon({ isOpen }: { isOpen: boolean }) {
  return (
    <svg
      className={`w-3 h-3 text-text-secondary transition-transform duration-150 ${isOpen ? 'rotate-90' : ''}`}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
    </svg>
  );
}
