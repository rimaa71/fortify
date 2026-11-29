import { memo, useMemo } from 'react';
import type { DayStatus } from '@shared/types';
import { cn, staggerDelay } from '../../lib/utils';

const WEEKDAYS = ['Mon', '', 'Wed', '', 'Fri', '', 'Sun'];

function toKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * GitHub-style year grid. Pure CSS animation and React.memo on purpose: the
 * parent re-renders every second for the live counter, and 182 animated
 * children would otherwise repaint constantly.
 */
export const CalendarHeatmap = memo(function CalendarHeatmap({
  days,
  weeks = 26,
  onSelect,
}: {
  days: DayStatus[];
  weeks?: number;
  onSelect?: (day: DayStatus) => void;
}) {
  const { columns, monthLabels } = useMemo(() => {
    const map = new Map(days.map((day) => [day.date, day]));
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const start = new Date(today);
    start.setDate(start.getDate() - (weeks * 7 - 1));
    start.setDate(start.getDate() - ((start.getDay() + 6) % 7));

    const cols: { key: string; days: (DayStatus | null)[] }[] = [];
    const labels: { index: number; label: string }[] = [];
    let lastMonth = -1;

    const cursor = new Date(start);
    for (let week = 0; week < weeks; week += 1) {
      const weekDays: (DayStatus | null)[] = [];
      let label = '';
      for (let day = 0; day < 7; day += 1) {
        const key = toKey(cursor);
        if (cursor > today) {
          weekDays.push(null);
        } else {
          weekDays.push(map.get(key) ?? { date: key, clean: false, relapse: false });
        }
        if (cursor.getMonth() !== lastMonth && day === 3) {
          lastMonth = cursor.getMonth();
          label = cursor.toLocaleDateString(undefined, { month: 'short' });
        }
        cursor.setDate(cursor.getDate() + 1);
      }
      cols.push({ key: toKey(cursor), days: weekDays });
      if (label) labels.push({ index: week, label });
    }

    return { columns: cols, monthLabels: labels };
  }, [days, weeks]);

  return (
    <div className="flex flex-col gap-3">
      <div className="overflow-x-auto pb-1">
        <div className="inline-flex min-w-full flex-col gap-1">
          <div className="flex gap-[3px] pl-8 text-[10px] uppercase tracking-wider text-muted-foreground/70">
            {monthLabels.map((label) => (
              <span key={`${label.index}-${label.label}`} style={{ width: 13 }} className="shrink-0">
                {label.label}
              </span>
            ))}
          </div>
          <div className="flex gap-[3px]">
            <div className="flex w-8 shrink-0 flex-col gap-[3px] pr-1">
              {WEEKDAYS.map((label, index) => (
                <span key={index} className="h-[13px] text-[9px] leading-[13px] text-muted-foreground/60">
                  {label}
                </span>
              ))}
            </div>
            <div className="flex gap-[3px]">
              {columns.map((column, columnIndex) => (
                <div key={column.key} className="flex flex-col gap-[3px]">
                  {column.days.map((day, dayIndex) => {
                    if (!day) {
                      return <span key={`${column.key}-${dayIndex}`} className="h-[13px] w-[13px]" aria-hidden="true" />;
                    }
                    return (
                      <button
                        key={`${column.key}-${dayIndex}`}
                        type="button"
                        onClick={() => onSelect?.(day)}
                        className={cn(
                          'heatmap-cell heatmap-enter h-[13px] w-[13px]',
                          day.relapse ? 'heatmap-relapse' : day.clean ? 'heatmap-clean' : 'heatmap-empty',
                        )}
                        style={{ animationDelay: `${staggerDelay(columnIndex, 1.2, 220)}ms` }}
                        title={`${day.date}${day.relapse ? ' · reset' : day.clean ? ' · clean' : ''}`}
                        aria-label={`${day.date}, ${day.relapse ? 'reset' : day.clean ? 'clean day' : 'no entry'}`}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4 text-[11px] text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="heatmap-empty h-[11px] w-[11px] rounded-[3px]" aria-hidden="true" /> no entry
        </span>
        <span className="flex items-center gap-1.5">
          <span className="heatmap-clean h-[11px] w-[11px] rounded-[3px]" aria-hidden="true" /> clean day
        </span>
        <span className="flex items-center gap-1.5">
          <span className="heatmap-relapse h-[11px] w-[11px] rounded-[3px]" aria-hidden="true" /> reset logged
        </span>
      </div>
    </div>
  );
});
