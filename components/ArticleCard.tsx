import Image from 'next/image';
import { VscEye, VscHeart, VscComment, VscCalendar, VscBook } from 'react-icons/vsc';
import { spotlight } from './ui';
import type { Article } from '../types/content';

const Meta = ({ article }: { article: Article }) => (
  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
    {article.readable_publish_date && (
      <span className="flex items-center gap-1">
        <VscCalendar /> <time dateTime={article.published_at}>{article.readable_publish_date}</time>
      </span>
    )}
    {article.reading_time_minutes ? (
      <span className="flex items-center gap-1">
        <VscBook /> {article.reading_time_minutes} min read
      </span>
    ) : null}
    {typeof article.page_views_count === 'number' && (
      <span className="flex items-center gap-1" title="Views">
        <VscEye /> {article.page_views_count}
      </span>
    )}
    <span className="flex items-center gap-1" title="Reactions">
      <VscHeart /> {article.public_reactions_count}
    </span>
    <span className="flex items-center gap-1" title="Comments">
      <VscComment /> {article.comments_count}
    </span>
  </div>
);

const Tags = ({ tags = [] }: { tags?: string[] }) =>
  tags.length === 0 ? null : (
    <div className="flex flex-wrap gap-1.5">
      {tags.map((t) => (
        <span key={t} className="font-mono text-xs text-syn-keyword">#{t}</span>
      ))}
    </div>
  );

const Cover = ({ article, className }: { article: Article; className: string }) => {
  const cover = article.cover_image || article.social_image;
  if (!cover) return null;
  return (
    <div className={`relative overflow-hidden bg-list-hover ${className}`}>
      {/* dev.to serves covers from several CDNs, so skip next/image's domain allow-list. */}
      <Image src={cover} alt="" layout="fill" objectFit="cover" unoptimized className="transition-transform duration-500 group-hover:scale-105" />
    </div>
  );
};

/** variant: 'grid' | 'list' | 'featured' */
const ArticleCard = ({ article, variant = 'grid' }: { article: Article; variant?: 'grid' | 'list' | 'featured' }) => {
  const common = {
    href: article.url,
    target: '_blank',
    rel: 'noopener noreferrer',
    onMouseMove: spotlight,
  };

  if (variant === 'list') {
    return (
      <a {...common} className="spotlight group flex items-center gap-4 rounded-md border border-transparent p-3 hover:border-line hover:bg-widget">
        <Cover article={article} className="hidden aspect-[2/1] w-40 shrink-0 rounded sm:block" />
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold text-heading group-hover:text-accent">{article.title}</h3>
          <p className="mt-0.5 line-clamp-1 text-sm text-muted">{article.description}</p>
          <div className="mt-2"><Meta article={article} /></div>
        </div>
      </a>
    );
  }

  if (variant === 'featured') {
    return (
      <a {...common} className="vs-card spotlight group grid overflow-hidden hover:border-accent md:grid-cols-2">
        <Cover article={article} className="aspect-[2/1] md:aspect-auto md:min-h-[260px]" />
        <div className="flex flex-col justify-center gap-3 p-6">
          <span className="w-fit rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-accent-fg">Latest</span>
          <h3 className="font-display text-2xl font-semibold text-heading group-hover:text-accent md:text-3xl">{article.title}</h3>
          <p className="text-muted">{article.description}</p>
          <Tags tags={article.tag_list} />
          <Meta article={article} />
        </div>
      </a>
    );
  }

  return (
    <a {...common} className="vs-card spotlight group flex flex-col overflow-hidden hover:border-accent">
      <Cover article={article} className="aspect-[2/1] border-b border-line" />
      <div className="flex flex-1 flex-col gap-2 p-4">
        <Tags tags={article.tag_list} />
        <h3 className="font-semibold text-heading group-hover:text-accent">{article.title}</h3>
        <p className="text-sm text-muted">{article.description}</p>
        <div className="mt-auto pt-2"><Meta article={article} /></div>
      </div>
    </a>
  );
};

export default ArticleCard;
