// The site's files as discs that drop in, bounce and pile up. Click one to open
// it, drag to throw it, or click the empty space to scatter them.
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import type { PointerEvent, ReactNode } from 'react';
import { useReducedMotion } from './SettingsContext';
import { allFiles } from '../data';

interface Disc {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  angle: number;
}

const GRAVITY = 2400;
const STEP = 1 / 120;
const MAX_SPEED = 2600;
const HOP_EVERY = 5000; // home.jsx hops now and then, hoping to be reopened

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
const bounce = (speed: number) => (speed > 140 ? 0.45 : 0); // no bounce at low speed, so the pile settles

const simulate = (discs: Disc[], width: number, height: number, held: number | null, target: { x: number; y: number }) => {
  discs.forEach((d, i) => {
    if (i === held) {
      // Chase the pointer; the speed it has on release becomes the throw.
      d.vx = clamp((target.x - d.x) * 22, -MAX_SPEED, MAX_SPEED);
      d.vy = clamp((target.y - d.y) * 22, -MAX_SPEED, MAX_SPEED);
    } else {
      d.vy += GRAVITY * STEP;
    }
    d.x += d.vx * STEP;
    d.y += d.vy * STEP;
    d.angle += (d.vx / d.r) * STEP;
  });

  for (let pass = 0; pass < 4; pass += 1) {
    for (let a = 0; a < discs.length; a += 1) {
      for (let b = a + 1; b < discs.length; b += 1) {
        const [p, q] = [discs[a], discs[b]];
        const dist = Math.hypot(q.x - p.x, q.y - p.y) || 0.01;
        const overlap = p.r + q.r - dist;
        if (overlap <= 0) continue;
        const [nx, ny] = [(q.x - p.x) / dist, (q.y - p.y) / dist];
        // A held disc pushes others without being pushed back.
        const pShare = a === held ? 0 : b === held ? 1 : 0.5;
        const qShare = 1 - pShare;
        p.x -= nx * overlap * pShare;
        p.y -= ny * overlap * pShare;
        q.x += nx * overlap * qShare;
        q.y += ny * overlap * qShare;
        const closing = (p.vx - q.vx) * nx + (p.vy - q.vy) * ny;
        if (closing <= 0) continue;
        const impulse = closing * (1 + bounce(closing));
        p.vx -= nx * impulse * pShare;
        p.vy -= ny * impulse * pShare;
        q.vx += nx * impulse * qShare;
        q.vy += ny * impulse * qShare;
      }
    }
    discs.forEach((d) => {
      if (d.x < d.r || d.x > width - d.r) {
        const inward = d.x < d.r ? 1 : -1;
        d.x = clamp(d.x, d.r, Math.max(d.r, width - d.r));
        if (d.vx * inward < 0) d.vx *= -0.5;
      }
      if (d.y > height - d.r) {
        d.y = height - d.r;
        if (d.vy > 0) d.vy *= -bounce(d.vy);
        d.vx *= 0.997; // rolling friction
      }
    });
  }
};

const FileLabel = ({ name, icon }: { name: string; icon: string }) => (
  <>
    <span data-roll className="block">
      <Image src={icon} alt="" width={32} height={32} draggable={false} />
    </span>
    <span className="text-[10px] leading-none md:text-xs md:leading-none">{name}</span>
  </>
);

const discClass =
  'flex flex-col items-center justify-center gap-1.5 rounded-full border-2 border-transparent bg-list-active text-list-active-fg shadow-widget transition-colors hover:border-accent focus-visible:border-accent';

/** `children` sit behind the discs. */
const FilePile = ({ children }: { children: ReactNode }) => {
  const reduced = useReducedMotion();
  const areaRef = useRef<HTMLDivElement>(null);
  const discs = useRef<Disc[]>([]);
  const held = useRef<number | null>(null);
  const target = useRef({ x: 0, y: 0 });
  const grab = useRef({ x: 0, y: 0, dx: 0, dy: 0, moved: false });
  const wake = useRef(() => {});

  useEffect(() => {
    const area = areaRef.current;
    if (reduced || !area) return undefined;
    const els = [...area.querySelectorAll<HTMLElement>('[data-disc]')];
    const radius = area.clientWidth < 640 ? 43 : 56;

    discs.current = els.map((el, i) => {
      const r = i === 0 ? radius * 1.2 : radius;
      el.style.width = `${r * 2}px`;
      el.style.height = `${r * 2}px`;
      return {
        r,
        x: r + Math.random() * Math.max(0, area.clientWidth - r * 2),
        y: -r - i * radius * 1.6,
        vx: (Math.random() - 0.5) * 500,
        vy: 0,
        angle: (Math.random() - 0.5) * 2,
      };
    });

    let frame = 0;
    let last = 0;
    let spare = 0;
    let still = 0;
    const tick = (now: number) => {
      spare += Math.min(0.05, (now - last) / 1000);
      last = now;
      while (spare >= STEP) {
        simulate(discs.current, area.clientWidth, area.clientHeight, held.current, target.current);
        spare -= STEP;
      }
      let fastest = 0;
      discs.current.forEach((d, i) => {
        fastest = Math.max(fastest, Math.hypot(d.vx, d.vy));
        els[i].style.transform = `translate(${Math.round(d.x - d.r)}px, ${Math.round(d.y - d.r)}px)`;
        const icon = els[i].querySelector<HTMLElement>('[data-roll]');
        if (icon) icon.style.transform = `rotate(${d.angle}rad)`;
      });
      // Stop animating once everything has come to rest.
      still = fastest < 25 && held.current === null ? still + 1 : 0;
      frame = still < 40 ? requestAnimationFrame(tick) : 0;
    };
    wake.current = () => {
      still = 0;
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    wake.current();

    const ro = new ResizeObserver(() => wake.current());
    ro.observe(area);
    const hop = setInterval(() => {
      // Don't move anything the visitor is about to click.
      if (frame || area.querySelector('[data-disc]:hover, [data-disc]:focus-visible')) return;
      discs.current[0].vy = -900;
      discs.current[0].vx = (Math.random() - 0.5) * 300;
      wake.current();
    }, HOP_EVERY);
    return () => {
      cancelAnimationFrame(frame);
      clearInterval(hop);
      ro.disconnect();
      wake.current = () => {};
    };
  }, [reduced]);

  // Pointer position inside the area (the editor can be zoomed in Settings).
  const locate = (e: PointerEvent) => {
    const area = areaRef.current!;
    const rect = area.getBoundingClientRect();
    const k = area.clientWidth / rect.width;
    return { x: (e.clientX - rect.left) * k, y: (e.clientY - rect.top) * k };
  };

  const onGrab = (e: PointerEvent<HTMLElement>, i: number) => {
    e.stopPropagation();
    if (e.button !== 0) return;
    const p = locate(e);
    const d = discs.current[i];
    grab.current = { ...p, dx: d.x - p.x, dy: d.y - p.y, moved: false };
    target.current = { x: d.x, y: d.y };
    held.current = i;
    e.currentTarget.setPointerCapture(e.pointerId);
    wake.current();
  };

  const onDrag = (e: PointerEvent<HTMLElement>) => {
    if (held.current === null) return;
    const p = locate(e);
    const g = grab.current;
    if (Math.hypot(p.x - g.x, p.y - g.y) > 6) g.moved = true;
    if (g.moved) target.current = { x: p.x + g.dx, y: p.y + g.dy };
  };

  const onRelease = () => {
    held.current = null;
  };

  const scatter = (e: PointerEvent) => {
    if ((e.target as Element).closest('button')) return;
    const p = locate(e);
    discs.current.forEach((d) => {
      const dist = Math.max(60, Math.hypot(d.x - p.x, d.y - p.y));
      const force = Math.min(1400, 320_000 / dist);
      d.vx += ((d.x - p.x) / dist) * force;
      d.vy -= force * 0.9;
    });
    wake.current();
  };

  if (reduced) {
    return (
      <>
        {children}
        <ul className="flex flex-wrap justify-center gap-3 p-6 pt-12">
          {allFiles.map((f) => (
            <li key={f.path}>
              <Link href={f.path} className={`${discClass} h-[86px] w-[86px] md:h-28 md:w-28`}>
                <FileLabel name={f.name} icon={f.icon} />
              </Link>
            </li>
          ))}
        </ul>
      </>
    );
  }

  return (
    <div ref={areaRef} className="relative h-full min-h-[560px] overflow-hidden" onPointerDown={scatter}>
      {children}
      {allFiles.map((f, i) => (
        <Link
          key={f.path}
          href={f.path}
          data-disc
          draggable={false}
          className={`${discClass} absolute left-0 top-0 cursor-grab touch-none select-none active:cursor-grabbing`}
          style={{ transform: 'translateY(-200px)' }}
          onPointerDown={(e) => onGrab(e, i)}
          onPointerMove={onDrag}
          onPointerUp={onRelease}
          onPointerCancel={onRelease}
          onClick={(e) => {
            // Letting go after a throw shouldn't open the page.
            if (grab.current.moved) e.preventDefault();
            grab.current.moved = false;
          }}
        >
          <FileLabel name={f.name} icon={f.icon} />
        </Link>
      ))}
    </div>
  );
};

export default FilePile;
