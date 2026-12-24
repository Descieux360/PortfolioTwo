import React, { useEffect, useState } from 'react';
import { SITE } from '../data/site.js';

// Interactive 24-hour working-hours overlap strip grounded in Philippe's
// scheduling-systems work and Yaoundé (UTC+1) remote collaboration.
const HUBS = [
  { id: 'berlin', label: 'Berlin / Paris', tz: 'Europe/Berlin', offsetLabel: 'CET' },
  { id: 'london', label: 'London', tz: 'Europe/London', offsetLabel: 'GMT' },
  { id: 'nyc', label: 'New York', tz: 'America/New_York', offsetLabel: 'EST' },
  { id: 'sf', label: 'San Francisco', tz: 'America/Los_Angeles', offsetLabel: 'PST' },
];

const WORK_START = 9;
const WORK_END = 18; // 09:00–18:00 local working hours
const HOURS = Array.from({ length: 24 }, (_, i) => i);

function getLocalHour(date, timeZone) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(date);
  const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? 0) % 24;
  const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? 0);
  return { hour, minute };
}

function getOffsetDiffHours(date, tzA, tzB) {
  // Returns (tzB hour - tzA hour) normalized to [-12, 12]
  const a = getLocalHour(date, tzA);
  const b = getLocalHour(date, tzB);
  let diff = Math.round((b.hour + b.minute / 60) - (a.hour + a.minute / 60));
  if (diff > 12) diff -= 24;
  if (diff < -12) diff += 24;
  return diff;
}

function formatHour(h) {
  const normalized = ((h % 24) + 24) % 24;
  return `${String(normalized).padStart(2, '0')}:00`;
}

export default function OverlapScheduler() {
  const [selectedHubId, setSelectedHubId] = useState('berlin');
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(id);
  }, []);

  const hub = HUBS.find((h) => h.id === selectedHubId) ?? HUBS[0];
  const myTime = getLocalHour(now, SITE.timezone);
  const hubTime = getLocalHour(now, hub.tz);
  const diffHours = getOffsetDiffHours(now, SITE.timezone, hub.tz);

  // Compute overlap slots anchored on Yaoundé hours (0..23)
  const slots = HOURS.map((myH) => {
    const theirH = ((myH + diffHours) % 24 + 24) % 24;
    const myWork = myH >= WORK_START && myH < WORK_END;
    const theirWork = theirH >= WORK_START && theirH < WORK_END;
    return {
      myH,
      theirH,
      myWork,
      theirWork,
      overlap: myWork && theirWork,
      isNow: myH === myTime.hour,
    };
  });

  const overlapSlots = slots.filter((s) => s.overlap);
  const overlapCount = overlapSlots.length;
  const firstOverlap = overlapSlots[0];
  const lastOverlap = overlapSlots[overlapSlots.length - 1];

  const myClockStr = `${String(myTime.hour).padStart(2, '0')}:${String(myTime.minute).padStart(2, '0')}`;
  const hubClockStr = `${String(hubTime.hour).padStart(2, '0')}:${String(hubTime.minute).padStart(2, '0')}`;
  const nowPercent = ((myTime.hour + myTime.minute / 60) / 24) * 100;

  return (
    <div className="overlap-widget" aria-label="Live timezone overlap with Yaoundé">
      <div className="overlap-header">
        <div>
          <div className="overlap-title">Live working-hour overlap</div>
          <p className="overlap-summary">
            {overlapCount > 0 ? (
              <>
                <strong className="text-pine">{overlapCount} shared hours</strong> with {hub.label}{' '}
                <span className="font-mono text-[0.82rem] text-ink-dim">
                  ({formatHour(firstOverlap.theirH)}–{formatHour(lastOverlap.theirH + 1)} {hub.offsetLabel})
                </span>
              </>
            ) : (
              <>Async handoff window with {hub.label} — daily updates ready before your morning standup.</>
            )}
          </p>
        </div>

        <div className="overlap-tabs" role="tablist" aria-label="Compare timezone">
          {HUBS.map((h) => {
            const active = h.id === hub.id;
            return (
              <button
                key={h.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedHubId(h.id)}
                className={`overlap-tab${active ? ' active' : ''}`}
              >
                {h.label.split(' ')[0]}
              </button>
            );
          })}
        </div>
      </div>

      {/* 24-hour visual timeline */}
      <div className="overlap-timeline-wrap">
        <div className="overlap-row-labels">
          <span className="overlap-city">
            <span className="w-2 h-2 rounded-full bg-pine inline-block" aria-hidden="true" />
            Yaoundé <span className="font-mono text-ink-dim">{myClockStr}</span>
          </span>
          <span className="overlap-city">
            <span className="w-2 h-2 rounded-full bg-lake inline-block" aria-hidden="true" />
            {hub.label} <span className="font-mono text-ink-dim">{hubClockStr}</span>
          </span>
        </div>

        <div className="overlap-grid-shell">
          {/* Live "now" needle */}
          <div
            className="overlap-now-line"
            style={{ left: `${nowPercent}%` }}
            title={`Current time in Yaoundé: ${myClockStr} WAT`}
            aria-hidden="true"
          >
            <span className="overlap-now-dot" />
          </div>

          <div className="overlap-bars" role="img" aria-label={`${overlapCount} hours of working-day overlap between Yaoundé and ${hub.label}`}>
            {slots.map((slot) => (
              <div
                key={slot.myH}
                className={`overlap-cell${slot.overlap ? ' is-overlap' : ''}`}
                title={`Yaoundé ${formatHour(slot.myH)} · ${hub.label} ${formatHour(slot.theirH)}`}
              >
                <span className={`overlap-bar-mine${slot.myWork ? ' active' : ''}`} />
                <span className={`overlap-bar-theirs${slot.theirWork ? ' active' : ''}`} />
              </div>
            ))}
          </div>

          <div className="overlap-scale" aria-hidden="true">
            <span>00:00</span>
            <span>06:00</span>
            <span>12:00</span>
            <span>18:00</span>
            <span>23:00</span>
          </div>
        </div>
      </div>

      <div className="overlap-legend">
        <span className="overlap-legend-item">
          <span className="w-2.5 h-2.5 rounded-xs bg-ochre inline-block" aria-hidden="true" />
          Shared overlap window
        </span>
        <span className="overlap-legend-item">
          <span className="w-2.5 h-2.5 rounded-xs bg-pine/70 inline-block" aria-hidden="true" />
          My hours (WAT)
        </span>
        <span className="overlap-legend-item">
          <span className="w-2.5 h-2.5 rounded-xs bg-lake/70 inline-block" aria-hidden="true" />
          Your team&apos;s hours
        </span>
      </div>
    </div>
  );
}
