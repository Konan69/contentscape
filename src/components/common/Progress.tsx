interface ProgressProps {
  current: number;
  total: number;
  label?: string;
  showCount?: boolean;
}

export function Progress({ current, total, label, showCount = true }: ProgressProps) {
  const percentage = total > 0 ? Math.round((current / total) * 100) : 0;

  return (
    <div className="w-full">
      {(label || showCount) && (
        <div className="flex justify-between items-center mb-2 text-sm">
          {label && <span className="text-text-secondary">{label}</span>}
          {showCount && (
            <span className="text-text-secondary">
              {current} / {total}
            </span>
          )}
        </div>
      )}
      <div className="h-2 bg-bg-accent rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-accent to-accent-soft rounded-full transition-all duration-300 ease-out"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
