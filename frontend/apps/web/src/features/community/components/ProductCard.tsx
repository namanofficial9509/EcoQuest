import {
  ArrowUpRight,
  BadgeCheck,
  Bookmark,
  Heart,
  MessageSquare,
  Share2,
} from 'lucide-react';
import type { EcoInnovationProductPost } from '../data/communityData';

interface ProductCardProps {
  product: EcoInnovationProductPost;
  liked: boolean;
  saved: boolean;
  onToggleLike: (id: string) => void;
  onToggleSave: (id: string) => void;
  onShare: (name: string) => void;
  onBuyClick: (product: EcoInnovationProductPost) => void;
  onViewDetails: (product: EcoInnovationProductPost) => void;
}

/** Marketplace-style product discovery card rendered inside the Eco-Innovations tab. */
export default function ProductCard({
  product,
  liked,
  saved,
  onToggleLike,
  onToggleSave,
  onShare,
  onBuyClick,
  onViewDetails,
}: ProductCardProps) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[22px] border border-[#cde8d5] bg-white shadow-eco-card transition-all duration-200 hover:-translate-y-1 hover:shadow-eco-hover">
      <div className="relative h-[168px] overflow-hidden">
        <img
          src={product.images[0] || '/images/reward-nursery.jpg'}
          alt={product.productName}
          onClick={() => onViewDetails(product)}
          className="h-full w-full cursor-pointer object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-0.5 text-[10.5px] font-extrabold text-[#14532d] shadow-sm">
          {product.productCategory}
        </span>
        {product.priceLabel && (
          <span className="absolute bottom-3 right-3 rounded-full bg-[#fef9c3] px-3 py-0.5 text-[12px] font-black text-[#854d0e] shadow-sm">
            {product.priceLabel}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="flex items-center gap-1 text-[11px] font-bold text-[#4a656a]">
          <span className="truncate">{product.creatorName}</span>
          {product.verifiedDemo && (
            <BadgeCheck className="h-3.5 w-3.5 shrink-0 fill-[#2563eb] text-white" />
          )}
        </p>

        <h3 className="mt-1 text-[15.5px] font-extrabold leading-snug text-[#0d2329]">
          {product.productName}
        </h3>
        <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-[#425e63]">
          {product.body}
        </p>

        {product.materialsUsed.length > 0 && (
          <p className="mt-2 text-[11px] font-semibold text-[#14532d]">
            Materials: <span className="font-medium text-[#3e5c54]">{product.materialsUsed.join(', ')}</span>
          </p>
        )}

        <div className="mt-auto flex items-center gap-2 pt-3.5">
          <button
            type="button"
            onClick={() => onViewDetails(product)}
            className="h-9 flex-1 rounded-full border border-[#b7dec4] bg-[#f4fbf6] text-[12px] font-bold text-[#14532d] hover:bg-[#e5f8ea]"
          >
            Details
          </button>
          <button
            type="button"
            onClick={() => onBuyClick(product)}
            className="inline-flex h-9 flex-1 items-center justify-center gap-1 rounded-full bg-[#127a34] text-[12px] font-extrabold text-white hover:bg-[#0c5624]"
          >
            <span>Buy</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-[#ebf3ee] pt-2.5 text-[11.5px] font-bold text-[#4a656a]">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onToggleLike(product.id)}
              className={`inline-flex items-center gap-1 ${liked ? 'text-[#dc2626]' : ''}`}
            >
              <Heart className={`h-3.5 w-3.5 ${liked ? 'fill-[#ef4444]' : ''}`} />
              {product.likes + (liked ? 1 : 0)}
            </button>
            <button
              type="button"
              onClick={() => onViewDetails(product)}
              className="inline-flex items-center gap-1"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              {product.comments.length}
            </button>
            <button
              type="button"
              onClick={() => onShare(product.productName)}
              aria-label="Share product"
            >
              <Share2 className="h-3.5 w-3.5" />
            </button>
          </div>
          <button
            type="button"
            onClick={() => onToggleSave(product.id)}
            className={saved ? 'text-[#15803d]' : ''}
            aria-label="Save product"
          >
            <Bookmark className={`h-3.5 w-3.5 ${saved ? 'fill-[#15803d]' : ''}`} />
          </button>
        </div>
      </div>
    </article>
  );
}
