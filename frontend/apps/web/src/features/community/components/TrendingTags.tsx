import { Hash } from 'lucide-react';
import { TRENDING_TAGS } from '../data/communityData';

interface TrendingTagsProps {
  activeTag: string | null;
  onSelectTag: (tag: string | null) => void;
}

/** Right-sidebar clickable trending hashtags card. */
export default function TrendingTags({ activeTag, onSelectTag }: TrendingTagsProps) {
  return (
    <section className="rounded-[22px] border border-[#dcebe2] bg-white p-4 shadow-eco-card">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-1.5 text-[15.5px] font-extrabold text-[#0d2329]">
          <Hash className="h-4 w-4 text-[#15803d]" strokeWidth={2.6} />
          <span>Trending Tags</span>
        </h2>
        {activeTag && (
          <button
            type="button"
            onClick={() => onSelectTag(null)}
            className="text-[11px] font-bold text-[#0e6b35] hover:underline"
          >
            Clear
          </button>
        )}
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {TRENDING_TAGS.map((tag) => {
          const active = activeTag === tag;
          return (
            <button
              key={tag}
              type="button"
              onClick={() => onSelectTag(active ? null : tag)}
              className={`rounded-full px-3 py-1 text-[11.5px] font-bold transition-colors ${
                active
                  ? 'bg-[#0e6b35] text-white shadow-sm'
                  : 'border border-[#dcebe2] bg-[#f4fbf6] text-[#14532d] hover:border-[#9fd4b2] hover:bg-[#e5f8ea]'
              }`}
            >
              {tag}
            </button>
          );
        })}
      </div>
    </section>
  );
}
