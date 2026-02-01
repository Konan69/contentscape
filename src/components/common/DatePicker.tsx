import { useState, useMemo } from 'react';
import { Button } from './Button';

interface DatePickerProps {
  initialDate?: { year: number; month: number; day: number };
  onSelect: (year: number, month: number, day: number) => void;
  onCancel: () => void;
}

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export function DatePicker({ initialDate, onSelect, onCancel }: DatePickerProps) {
  const today = new Date();
  const [year, setYear] = useState(initialDate?.year ?? today.getFullYear());
  const [month, setMonth] = useState(initialDate?.month ?? today.getMonth() + 1);
  const [day, setDay] = useState(initialDate?.day ?? today.getDate());

  const years = useMemo(() => {
    const currentYear = today.getFullYear();
    return Array.from({ length: 20 }, (_, i) => currentYear - 10 + i);
  }, []);

  const daysInMonth = useMemo(() => {
    return new Date(year, month, 0).getDate();
  }, [year, month]);

  const days = useMemo(() => {
    return Array.from({ length: daysInMonth }, (_, i) => i + 1);
  }, [daysInMonth]);

  // Adjust day if it exceeds days in selected month
  if (day > daysInMonth) {
    setDay(daysInMonth);
  }

  const handleSubmit = () => {
    onSelect(year, month, day);
  };

  return (
    <div className="bg-bg-primary rounded-2xl p-6 shadow-medium w-80">
      <h3 className="text-lg font-semibold mb-4">Select Date</h3>

      <div className="space-y-4">
        {/* Year */}
        <div>
          <label className="block text-sm text-text-secondary mb-1">Year</label>
          <select
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            className="w-full px-3 py-2 rounded-xl border border-border bg-bg-secondary text-text-primary focus:outline-none focus:ring-2 focus:ring-accent"
          >
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>

        {/* Month */}
        <div>
          <label className="block text-sm text-text-secondary mb-1">Month</label>
          <select
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
            className="w-full px-3 py-2 rounded-xl border border-border bg-bg-secondary text-text-primary focus:outline-none focus:ring-2 focus:ring-accent"
          >
            {MONTHS.map((m, i) => (
              <option key={m} value={i + 1}>
                {m}
              </option>
            ))}
          </select>
        </div>

        {/* Day */}
        <div>
          <label className="block text-sm text-text-secondary mb-1">Day</label>
          <select
            value={day}
            onChange={(e) => setDay(Number(e.target.value))}
            className="w-full px-3 py-2 rounded-xl border border-border bg-bg-secondary text-text-primary focus:outline-none focus:ring-2 focus:ring-accent"
          >
            {days.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex gap-3 mt-6">
        <Button variant="secondary" onClick={onCancel} className="flex-1">
          Cancel
        </Button>
        <Button onClick={handleSubmit} className="flex-1">
          Confirm
        </Button>
      </div>
    </div>
  );
}
