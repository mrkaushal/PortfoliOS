// Interactive GitHub contribution chart: a 3D skyline (one tower per day) that
// folds flat into the usual calendar grid. Drawn on a canvas with one camera, so
// switching views is just the camera tilting.
import { useEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import {
  VscDebugPause,
  VscPlay,
  VscLinkExternal,
  VscTable,
  VscGraph,
  VscDiscard,
  VscRedo,
} from 'react-icons/vsc';
import { Segmented } from './ui';
import { useReducedMotion } from './SettingsContext';
import { themes, getTheme } from '../data/themes';
import { DAY } from '../lib/contributions';
import type { Contributions } from '../lib/contributions';

type Point = [number, number];
type View = 'city' | 'grid';

const MIN_WIDTH = 640; // narrower screens scroll sideways
const MAX_TOWER = 6; // tallest tower, in cells
const MAX_YAW = 0.5;
const GROW_DAYS = 14; // during playback, how many days a tower takes to rise
const WEEKDAYS = ['Sundays', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays'];

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

const format = (ms: number, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-IN', { timeZone: 'UTC', ...options }).format(ms);
const longDate = (ms: number) => format(ms, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
const shortDate = (ms: number) => format(ms, { day: 'numeric', month: 'short' });
const isoDate = (ms: number) => new Date(ms).toISOString().slice(0, 10);

const mixHex = (a: string, b: string, t: number) => {
  const channel = (hex: string, i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  return `rgb(${[0, 1, 2].map((i) => Math.round(lerp(channel(a, i), channel(b, i), t))).join(',')})`;
};

/* ---------- Colours from the active theme ---------- */
interface Palette {
  levels: string[]; // no activity → most
  muted: string;
  heading: string;
  font: string;
}

const readPalette = (id: string): Palette => {
  const css = getComputedStyle(document.documentElement);
  const v = (name: string) => css.getPropertyValue(name).trim();
  const ground = v('--widget-border');
  const peak = themes.find((t) => t.id === id)?.type === 'light' ? '#7a5c32' : '#39d353';
  return {
    levels: [0, 0.4, 0.6, 0.8, 1].map((t) => mixHex(ground, peak, t)),
    muted: v('--muted'),
    heading: v('--heading'),
    font: v('--font-ui'),
  };
};

const usePalette = () => {
  const [palette, setPalette] = useState<Palette | null>(null);
  useEffect(() => {
    setPalette(readPalette(getTheme()));
    const onTheme = (e: CustomEvent<string>) => setPalette(readPalette(e.detail));
    window.addEventListener('themechange', onTheme);
    return () => window.removeEventListener('themechange', onTheme);
  }, []);
  return palette;
};

/* ---------- The days being shown ---------- */
interface Days {
  first: number; // ms, UTC midnight
  counts: number[];
  offset: number; // weekday of the first day
  cols: number;
  max: number;
}

const sliceDays = ({ start, counts }: Contributions, range: string): Days => {
  const origin = Date.parse(start);
  const from = range === 'last' ? counts.length - 365 : (Date.parse(`${range}-01-01`) - origin) / DAY;
  const to = range === 'last' ? counts.length : (Date.parse(`${Number(range) + 1}-01-01`) - origin) / DAY;
  const begin = Math.max(0, from);
  const list = counts.slice(begin, to);
  const first = origin + begin * DAY;
  const offset = new Date(first).getUTCDay();
  return { first, counts: list, offset, cols: Math.ceil((list.length + offset) / 7), max: Math.max(1, ...list) };
};

interface Insight {
  label: string;
  value: string;
  detail: string;
  has: (i: number) => boolean;
}

const findInsights = ({ first, counts, offset }: Days): Insight[] => {
  if (!counts.some(Boolean)) return [];

  let streak = { from: 0, length: 0 };
  let run = 0;
  const months: Record<string, number> = {};
  const weekdays = Array<number>(7).fill(0);
  const monthOf = (i: number) => isoDate(first + i * DAY).slice(0, 7);
  counts.forEach((c, i) => {
    run = c ? run + 1 : 0;
    if (run > streak.length) streak = { from: i - run + 1, length: run };
    months[monthOf(i)] = (months[monthOf(i)] || 0) + c;
    weekdays[(i + offset) % 7] += c;
  });
  const busiest = counts.indexOf(Math.max(...counts));
  const [month, monthTotal] = Object.entries(months).sort((a, b) => b[1] - a[1])[0];
  const weekday = weekdays.indexOf(Math.max(...weekdays));
  const streakEnd = streak.from + streak.length - 1;

  return [
    {
      label: 'Longest streak',
      value: plural(streak.length, 'day'),
      detail:
        streak.length === 1
          ? shortDate(first + streak.from * DAY)
          : `${shortDate(first + streak.from * DAY)} – ${shortDate(first + streakEnd * DAY)}`,
      has: (i) => i >= streak.from && i <= streakEnd,
    },
    {
      label: 'Busiest day',
      value: shortDate(first + busiest * DAY),
      detail: plural(counts[busiest], 'contribution'),
      has: (i) => i === busiest,
    },
    {
      label: 'Busiest month',
      value: format(Date.parse(`${month}-01`), { month: 'long' }),
      detail: plural(monthTotal, 'contribution'),
      has: (i) => monthOf(i) === month,
    },
    {
      label: 'Favourite weekday',
      value: WEEKDAYS[weekday],
      detail: plural(weekdays[weekday], 'contribution'),
      has: (i) => (i + offset) % 7 === weekday,
    },
  ];
};

/* ---------- Camera ---------- */
const makeScene = ({ cols, offset, counts, max }: Days, width: number, tilt: number, yaw: number) => {
  const pitch = lerp(Math.PI / 2, 0.6, tilt); // looking straight down → across the rooftops
  const angle = yaw * tilt;
  const [sin, cos] = [Math.sin(angle), Math.cos(angle)];
  const [down, up] = [Math.sin(pitch), Math.cos(pitch)];

  const flatHeight = Math.min(22, (width - 40) / cols) * 7 + 44;
  const height = Math.round(lerp(flatHeight, clamp(width * 0.38, 280, 400), tilt));
  const spanX = cols * cos + 7 * Math.abs(sin);
  const spanY = (cols * Math.abs(sin) + 7 * cos) * down + MAX_TOWER * up;
  const scale = Math.min(22, (width - 40) / spanX, (height - 44) / spanY);
  const centre = (height - 24 + MAX_TOWER * up * scale) / 2;

  const project = (x: number, z: number, h = 0): Point => [
    width / 2 + (x * cos - z * sin) * scale,
    centre + ((x * sin + z * cos) * down - h * up) * scale,
  ];
  const cell = (i: number): Point => [Math.floor((i + offset) / 7) - (cols - 1) / 2, ((i + offset) % 7) - 3];

  // Visible faces of one day's tower: front, side, roof.
  const faces = (i: number, growth: number): Point[][] => {
    const [x, z] = cell(i);
    const h = Math.sqrt(counts[i] / max) * MAX_TOWER * growth;
    const r = 0.42;
    const roof = [project(x - r, z - r, h), project(x + r, z - r, h), project(x + r, z + r, h), project(x - r, z + r, h)];
    if (!h || tilt < 0.01) return [roof];
    const sx = sin > 0 ? x + r : x - r;
    return [
      [project(x - r, z + r, h), project(x + r, z + r, h), project(x + r, z + r), project(x - r, z + r)],
      [project(sx, z - r, h), project(sx, z + r, h), project(sx, z + r), project(sx, z - r)],
      roof,
    ];
  };

  // Far to near, so closer towers are painted over the ones behind.
  const depth = counts.map((_, i) => {
    const [x, z] = cell(i);
    return x * sin + z * cos;
  });
  const order = counts.map((_, i) => i).sort((a, b) => depth[a] - depth[b]);

  return { width, height, project, cell, faces, order };
};

const inside = ([px, py]: Point, shape: Point[]) => {
  let hit = false;
  shape.forEach(([x1, y1], i) => {
    const [x2, y2] = shape[(i + 1) % shape.length];
    if (y1 > py !== y2 > py && px < ((x2 - x1) * (py - y1)) / (y2 - y1) + x1) hit = !hit;
  });
  return hit;
};

const tracePath = (ctx: CanvasRenderingContext2D, shape: Point[]) => {
  ctx.beginPath();
  shape.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
};

const ContributionCity = ({ data, username }: { data: Contributions; username: string }) => {
  const reduced = useReducedMotion();
  const palette = usePalette();
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{ x: number; yaw: number; moved: boolean } | null>(null);

  const [range, setRange] = useState('last');
  const [view, setView] = useState<View>('city');
  const [width, setWidth] = useState(0);
  const [tilt, setTilt] = useState(1);
  const tiltRef = useRef(1);
  const [yaw, setYaw] = useState(0.24);
  const [hovered, setHovered] = useState<number | null>(null);
  const [pinned, setPinned] = useState<number | null>(null);
  const [insight, setInsight] = useState<number | null>(null);

  const days = useMemo(() => sliceDays(data, range), [data, range]);
  const insights = useMemo(() => findInsights(days), [days]);
  const total = days.counts.length;

  // Playback: only days before `cursor` are built.
  const [cursor, setCursor] = useState(total);
  const [run, setRun] = useState<{ from: number; ms: number } | null>(null);

  const years = useMemo(() => {
    const firstYear = Number(data.start.slice(0, 4));
    const lastYear = new Date(Date.parse(data.start) + (data.counts.length - 1) * DAY).getUTCFullYear();
    return Array.from({ length: lastYear - firstYear + 1 }, (_, i) => String(lastYear - i));
  }, [data]);

  const scene = useMemo(() => (width ? makeScene(days, width, tilt, yaw) : null), [days, width, tilt, yaw]);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(() => setWidth(Math.max(MIN_WIDTH, el.clientWidth)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // On narrow screens, start at the most recent days.
  useEffect(() => {
    if (width && wrapRef.current) wrapRef.current.scrollLeft = wrapRef.current.scrollWidth;
  }, [width, range]);

  // Tilt the camera when the view changes.
  useEffect(() => {
    const to = view === 'city' ? 1 : 0;
    const from = tiltRef.current;
    const started = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const p = reduced ? 1 : clamp((now - started) / 700, 0, 1);
      tiltRef.current = lerp(from, to, 1 - (1 - p) ** 3);
      setTilt(tiltRef.current);
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    if (from !== to) frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [view, reduced]);

  // Build the city when it scrolls into view, and again for each new range.
  useEffect(() => {
    const el = wrapRef.current;
    setRun(null);
    if (reduced || !el) {
      setCursor(total);
      return undefined;
    }
    setCursor(0);
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        setRun({ from: 0, ms: 1600 });
      },
      { threshold: 0.2 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [range, total, reduced]);

  useEffect(() => {
    if (!run) return undefined;
    const end = total + GROW_DAYS;
    const started = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const p = clamp((now - started) / run.ms, 0, 1);
      if (p < 1) {
        setCursor(lerp(run.from, end, p));
        frame = requestAnimationFrame(tick);
      } else {
        setCursor(total);
        setRun(null);
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [run, total]);

  const built = Math.min(total, Math.floor(cursor));
  const sum = useMemo(() => days.counts.slice(0, built).reduce((a, b) => a + b, 0), [days, built]);
  const active = hovered ?? pinned;

  /* ---------- Draw ---------- */
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || !scene || !palette) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = scene.width * dpr;
    canvas.height = scene.height * dpr;
    ctx.scale(dpr, dpr);

    const lit = insight === null ? null : insights[insight]?.has;
    scene.order.forEach((i) => {
      const growth = run ? clamp((cursor - i) / GROW_DAYS, 0, 1) : Number(i < cursor);
      const count = growth && (!lit || lit(i)) ? days.counts[i] : 0;
      const level = count && clamp(Math.ceil(Math.sqrt(count / days.max) * 4), 1, 4);
      const shapes = scene.faces(i, growth);
      shapes.forEach((shape, f) => {
        tracePath(ctx, shape);
        ctx.fillStyle = palette.levels[level];
        ctx.fill();
        // Shade the two walls so the towers read as solid.
        if (shapes.length > 1 && f < 2) {
          ctx.fillStyle = f === 0 ? 'rgba(0,0,0,0.22)' : 'rgba(0,0,0,0.42)';
          ctx.fill();
        }
        if (i === active) {
          ctx.strokeStyle = palette.heading;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      });
    });

    // Month names along the front edge.
    ctx.fillStyle = palette.muted;
    ctx.font = `11px ${palette.font}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    days.counts.forEach((_, i) => {
      const ms = days.first + i * DAY;
      if (new Date(ms).getUTCDate() !== 1) return;
      const [x, y] = scene.project(scene.cell(i)[0] + 0.5, 3.9);
      ctx.fillText(format(ms, { month: 'short' }), x, y);
    });
  }, [scene, palette, days, cursor, run, active, insight, insights]);

  /* ---------- Pointer and keyboard ---------- */
  const dayAt = (e: PointerEvent<HTMLCanvasElement>): number | null => {
    if (!scene) return null;
    // The editor can be zoomed (Settings), so convert from screen to canvas pixels.
    const rect = e.currentTarget.getBoundingClientRect();
    const k = scene.width / rect.width;
    const point: Point = [(e.clientX - rect.left) * k, (e.clientY - rect.top) * k];
    for (let n = scene.order.length - 1; n >= 0; n -= 1) {
      const i = scene.order[n];
      if (scene.faces(i, Number(i < cursor)).some((shape) => inside(point, shape))) return i;
    }
    return null;
  };

  const onPointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    drag.current = { x: e.clientX, yaw, moved: false };
    // Touch drags scroll the page; there are buttons for rotating instead.
    if (e.pointerType !== 'touch') e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    const d = drag.current;
    if (d && Math.abs(e.clientX - d.x) > 4) d.moved = true;
    if (d?.moved) {
      if (e.pointerType !== 'touch' && view === 'city') {
        setHovered(null);
        setYaw(clamp(d.yaw - (e.clientX - d.x) * 0.004, -MAX_YAW, MAX_YAW));
      }
      return;
    }
    if (e.pointerType !== 'touch') setHovered(dayAt(e));
  };

  const onPointerUp = (e: PointerEvent<HTMLCanvasElement>) => {
    if (drag.current && !drag.current.moved) {
      const day = dayAt(e);
      setPinned((cur) => (cur === day ? null : day));
    }
    drag.current = null;
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const step = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1 }[e.key];
    if (e.key === 'Escape') setPinned(null);
    if (!step) return;
    e.preventDefault();
    setHovered(null);
    setPinned((cur) => (cur === null ? total - 1 : clamp(cur + step, 0, total - 1)));
  };

  const togglePlay = () => {
    if (run) {
      setRun(null);
      setCursor(built);
      return;
    }
    const from = built >= total ? 0 : built;
    setCursor(from);
    setRun({ from, ms: 9000 * (1 - from / total) });
  };

  const describe = (i: number) =>
    `${days.counts[i] ? plural(days.counts[i], 'contribution') : 'No contributions'} on ${longDate(days.first + i * DAY)}`;

  return (
    <div className="vs-card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5">
        <p>
          <span className="font-display text-3xl font-semibold tabular-nums text-heading">{sum}</span>{' '}
          <span className="text-muted">
            {sum === 1 ? 'contribution' : 'contributions'} {range === 'last' ? 'in the last 12 months' : `in ${range}`}
          </span>
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={range}
            onChange={(e) => {
              setRange(e.target.value);
              setPinned(null);
              setHovered(null);
              setInsight(null);
            }}
            aria-label="Period"
            className="vs-input w-auto py-1 font-ui"
          >
            <option value="last">Last 12 months</option>
            {years.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
          <Segmented
            label="Chart view"
            value={view}
            onChange={setView}
            options={[
              { value: 'city', label: 'Skyline', icon: <VscGraph /> },
              { value: 'grid', label: 'Grid', icon: <VscTable /> },
            ]}
          />
        </div>
      </div>

      <div ref={wrapRef} className="mt-2 overflow-x-auto">
        <canvas
          ref={canvasRef}
          tabIndex={0}
          role="slider"
          aria-label="Contributions by day"
          aria-valuemin={1}
          aria-valuemax={total}
          aria-valuenow={(pinned ?? total - 1) + 1}
          aria-valuetext={describe(pinned ?? total - 1)}
          className={`block ${hovered !== null ? 'cursor-pointer' : view === 'city' ? 'cursor-grab active:cursor-grabbing' : ''}`}
          style={{ width: scene?.width ?? '100%', height: scene?.height ?? 400 }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={() => { drag.current = null; }}
          onPointerLeave={() => setHovered(null)}
          onKeyDown={onKeyDown}
        />
      </div>

      <div className="flex min-h-[44px] flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-2 text-[13px]">
        <p className={active === null ? 'text-muted' : 'text-heading'}>
          {active === null ? 'Select a day to see its details.' : describe(active)}
          {pinned !== null && active === pinned && (
            <a
              href={`https://github.com/${username}?tab=overview&from=${isoDate(days.first + pinned * DAY)}&to=${isoDate(days.first + pinned * DAY)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="vs-link ml-3 inline-flex items-center gap-1"
            >
              View on GitHub <VscLinkExternal size={12} />
            </a>
          )}
        </p>
        <div className="flex items-center gap-4 text-xs text-muted">
          {view === 'city' && (
            <span className="flex items-center gap-1">
              Rotate
              <button type="button" aria-label="Rotate left" title="Rotate left" onClick={() => setYaw((y) => clamp(y + 0.12, -MAX_YAW, MAX_YAW))} className="rounded p-1.5 hover:bg-list-hover hover:text-editor-fg">
                <VscDiscard />
              </button>
              <button type="button" aria-label="Rotate right" title="Rotate right" onClick={() => setYaw((y) => clamp(y - 0.12, -MAX_YAW, MAX_YAW))} className="rounded p-1.5 hover:bg-list-hover hover:text-editor-fg">
                <VscRedo />
              </button>
            </span>
          )}
          <span className="flex items-center gap-1">
            Less
            {palette?.levels.map((c) => <span key={c} className="h-2.5 w-2.5 rounded-sm" style={{ background: c }} />)}
            More
          </span>
        </div>
      </div>

      {/* Timeline */}
      <div className="flex items-center gap-3 border-t border-line px-5 py-3">
        {!reduced && (
          <button type="button" onClick={togglePlay} aria-label={run ? 'Pause' : 'Replay'} title={run ? 'Pause' : 'Replay'} className="vs-btn px-2">
            {run ? <VscDebugPause /> : <VscPlay />}
          </button>
        )}
        <input
          type="range"
          min={1}
          max={total}
          value={Math.max(1, built)}
          onChange={(e) => {
            setRun(null);
            setCursor(Number(e.target.value));
          }}
          aria-label="Show contributions up to"
          aria-valuetext={longDate(days.first + (Math.max(1, built) - 1) * DAY)}
          className="min-w-0 flex-1 accent-[var(--accent)]"
        />
        <span className="w-24 text-right text-xs tabular-nums text-muted">
          {format(days.first + (Math.max(1, built) - 1) * DAY, { day: 'numeric', month: 'short', year: 'numeric' })}
        </span>
      </div>

      {insights.length > 0 && (
        <div className="grid grid-cols-2 gap-px border-t border-line bg-line md:grid-cols-4">
          {insights.map(({ label, value, detail }, i) => (
            <button
              key={label}
              type="button"
              aria-pressed={insight === i}
              onClick={() => setInsight(insight === i ? null : i)}
              className={`p-4 text-left transition-colors ${insight === i ? 'bg-list-active text-list-active-fg' : 'bg-widget hover:bg-list-hover'}`}
            >
              <span className={`block text-xs ${insight === i ? '' : 'text-muted'}`}>{label}</span>
              <span className={`mt-1 block font-display text-xl font-semibold ${insight === i ? '' : 'text-heading'}`}>{value}</span>
              <span className={`block text-xs ${insight === i ? '' : 'text-muted'}`}>{detail}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ContributionCity;
