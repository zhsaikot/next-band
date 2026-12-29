import React from 'react';
import { getDhakaDateKey } from '@nextband/domain';
import type { DailyLogEntry } from '../app/store.tsx';

export const TargetRing: React.FC<{
  targetBand: number | null;
  assessedLabel?: string;
}> = ({ targetBand, assessedLabel = 'Not assessed yet' }) => {
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const pct = targetBand ? Math.min(1, Math.max(0.2, (targetBand - 3) / 6)) : 0;
  const offset = circumference * (1 - pct);

  return (
    <div className="nb-target-ring-wrap">
      <div style={{ position: 'relative', width: 124, height: 124 }}>
        <svg width="124" height="124" viewBox="0 0 124 124" aria-hidden="true">
          <circle
            cx="62"
            cy="62"
            r={radius}
            fill="none"
            stroke="var(--nb-surface-muted)"
            strokeWidth="10"
          />
          {targetBand && (
            <circle
              cx="62"
              cy="62"
              r={radius}
              fill="none"
              stroke="var(--nb-primary)"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              transform="rotate(-90 62 62)"
            />
          )}
        </svg>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <span style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--nb-muted)' }}>
            Target
          </span>
          <span className="nb-tabular" style={{ fontSize: targetBand ? '1.65rem' : '1.05rem', fontWeight: 800, color: 'var(--nb-ink)', lineHeight: 1.1 }}>
            {targetBand ? targetBand.toFixed(1) : 'Unset'}
          </span>
        </div>
      </div>
      <span
        className="nb-badge nb-badge-neutral"
        style={{ fontSize: '0.74rem' }}
      >
        {assessedLabel}
      </span>
    </div>
  );
};

export const StudyCalendar: React.FC<{
  dailyLogs: Record<string, DailyLogEntry>;
}> = ({ dailyLogs }) => {
  const todayKey = getDhakaDateKey();
  const [yearStr, monthStr, dayStr] = todayKey.split('-');
  const year = Number(yearStr);
  const monthIdx = Number(monthStr) - 1;
  const todayDate = Number(dayStr);

  const monthLabel = new Intl.DateTimeFormat('en-GB', {
    month: 'short',
    year: 'numeric',
  }).format(new Date(Date.UTC(year, monthIdx, 15)));

  // Monday-first weekday offset
  const firstDayUtc = new Date(Date.UTC(year, monthIdx, 1)).getUTCDay();
  const startOffset = (firstDayUtc + 6) % 7;
  const daysInMonth = new Date(Date.UTC(year, monthIdx + 1, 0)).getUTCDate();

  const cells: (number | null)[] = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  return (
    <div className="nb-stack-sm">
      <div className="nb-row-between">
        <strong style={{ fontSize: '0.9rem' }}>Study calendar</strong>
        <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--nb-muted)' }}>
          {monthLabel}
        </span>
      </div>
      <div className="nb-cal-grid" style={{ color: 'var(--nb-subtle)', fontWeight: 600 }}>
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
          <span key={i}>{d}</span>
        ))}
      </div>
      <div className="nb-cal-grid">
        {cells.map((day, idx) => {
          if (day === null) return <span key={`e-${idx}`} />;
          const key = `${yearStr}-${monthStr}-${String(day).padStart(2, '0')}`;
          const isToday = day === todayDate;
          const hasActivity = (dailyLogs[key]?.minutes ?? 0) > 0;
          return (
            <span
              key={key}
              className={[
                'nb-cal-day',
                isToday ? 'nb-cal-today' : hasActivity ? 'nb-cal-active' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              title={
                hasActivity
                  ? `${key}: ${dailyLogs[key].minutes} min`
                  : isToday
                    ? `Today (${key}, Asia/Dhaka)`
                    : key
              }
            >
              {day}
            </span>
          );
        })}
      </div>
    </div>
  );
};
