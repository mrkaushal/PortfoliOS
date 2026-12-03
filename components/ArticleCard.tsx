import Image from 'next/image';
import { useState } from 'react';
import { VscEye, VscHeart, VscComment, VscCalendar, VscBook } from 'react-icons/vsc';
import { FaLinkedinIn, FaRss } from 'react-icons/fa';
import { spotlight } from './ui';
import { canOptimizeImage } from '../lib/images';
import type { FeedItem, FeedSource } from '../types/content';

export const SOURCE_META: Record<FeedSource, { label: string; cta: string; className: string; Icon: typeof FaLinkedinIn }> = {
  linkedin: { label: 'LinkedIn', cta: 'View on LinkedIn', className: 'bg-[#0a66c2] text-white', Icon: FaLinkedinIn },
  blog: { label: 'Blog', cta: 'Read on kaushalpatel.com', className: 'bg-[#f26522] text-white', Icon: FaRss },
};

export const SourceBadge = ({ source }: { source: FeedSource }) => {
  const { label, className, Icon } = SOURCE_META[source];
  return (
    <span className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${className}`}>
      <Icon aria-hidden="true" /> {label}
    </span>
  );
};

const Meta = ({ item }: { item: FeedItem }) => (
  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
    <span className="flex items-center gap-1">
      <VscCalendar /> <time dateTime={item.date}>{item.displayDate}</time>
    </span>
    {item.readingMinutes ? (
      <span className="flex items-center gap-1">
        <VscBook /> {item.readingMinutes} min read
      </span>
    ) : null}
    {item.views !== null && (
      <span className="flex items-center gap-1" title="Views">
        <VscEye /> {item.views}
      </span>
    )}
    {item.reactions !== null && (
      <span className="flex items-center gap-1" title="Reactions">
        <VscHeart /> {item.reactions}
      </span>
    )}
    {item.comments !== null && (
      <span className="flex items-center gap-1" title="Comments">
        <VscComment /> {item.comments}
      </span>
    )}
  </div>
);

const Tags = ({ tags }: { tags: string[] }) =>
  tags.length === 0 ? null : (
    <div className="flex flex-wrap gap-1.5">
      {tags.slice(0, 5).map((t) => (
        <span key={t} className="font-mono text-xs text-syn-keyword">#{t}</span>
      ))}
    </div>
  );

// Cover image, or a branded placeholder for posts without one (common on LinkedIn).
const Cover = ({ item, className, preload = false }: { item: FeedItem; className: string; preload?: boolean }) => {
  // If the optimiser can't fetch an image (e.g. the host is unreachable from the server), show the original.
  const [optimizeFailed, setOptimizeFailed] = useState(false);
  return (
  <div className={`relative overflow-hidden bg-list-hover ${className}`}>
    {item.image ? (
      // Resized and converted to AVIF/WebP when the host allows it (lib/images.ts); shown as-is otherwise.
      <Image
        src={item.image}
        alt=""
        fill
        sizes={preload ? '(min-width: 768px) 560px, 100vw' : '(min-width: 1280px) 400px, (min-width: 640px) 50vw, 100vw'}
        unoptimized={optimizeFailed || !canOptimizeImage(item.image)}
        onError={() => setOptimizeFailed(true)}
        preload={preload}
        className="object-cover transition-transform duration-500 group-hover:scale-105" />
    ) : (
      <div className={`flex h-full flex-col justify-between p-4 ${SOURCE_META[item.source].className}`}>
        {(() => {
          const { Icon } = SOURCE_META[item.source];
          return <Icon size={22} aria-hidden="true" />;
        })()}
        <p className="line-clamp-3 font-display text-lg font-semibold leading-snug">“{item.title}”</p>
      </div>
    )}
  </div>
  );
};

/** variant: 'grid' | 'list' | 'featured' */
const ArticleCard = ({ item, variant = 'grid' }: { item: FeedItem; variant?: 'grid' | 'list' | 'featured' }) => {
  const common = {
    href: item.url,
    target: '_blank',
    rel: 'noopener noreferrer',
    onMouseMove: spotlight,
    'aria-label': `${item.title} — ${SOURCE_META[item.source].cta}`,
  };

  if (variant === 'list') {
    return (
      <a {...common} className="spotlight group flex items-center gap-4 rounded-md border border-transparent p-3 hover:border-line hover:bg-widget">
        <Cover item={item} className="hidden aspect-[2/1] w-40 shrink-0 rounded sm:block" />
        <div className="min-w-0 flex-1">
          <div className="mb-1"><SourceBadge source={item.source} /></div>
          <h3 className="font-semibold text-heading group-hover:text-accent">{item.title}</h3>
          <p className="mt-0.5 line-clamp-1 text-sm text-muted">{item.description}</p>
          <div className="mt-2"><Meta item={item} /></div>
        </div>
      </a>
    );
  }

  if (variant === 'featured') {
    return (
      <a {...common} className="vs-card spotlight group grid overflow-hidden hover:border-accent md:grid-cols-2">
        <Cover item={item} className="aspect-[2/1] md:aspect-auto md:min-h-[260px]" preload />
        <div className="flex flex-col justify-center gap-3 p-6">
          <div className="flex items-center gap-2">
            <span className="w-fit rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-accent-fg">Latest</span>
            <SourceBadge source={item.source} />
          </div>
          <h3 className="font-display text-2xl font-semibold text-heading group-hover:text-accent md:text-3xl">{item.title}</h3>
          <p className="text-muted">{item.description}</p>
          <Tags tags={item.tags} />
          <Meta item={item} />
        </div>
      </a>
    );
  }

  return (
    <a {...common} className="vs-card spotlight group flex h-full flex-col overflow-hidden hover:border-accent">
      <div className="relative">
        <Cover item={item} className="aspect-[2/1] border-b border-line" />
        <span className="absolute left-3 top-3"><SourceBadge source={item.source} /></span>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <Tags tags={item.tags} />
        <h3 className="font-semibold text-heading group-hover:text-accent">{item.title}</h3>
        <p className="line-clamp-3 text-sm text-muted">{item.description}</p>
        <div className="mt-auto pt-2"><Meta item={item} /></div>
      </div>
    </a>
  );
};

export default ArticleCard;
