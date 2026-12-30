import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  BadgeCheck,
  Bookmark,
  Heart,
  Info,
  Leaf,
  Share2,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { EcoInnovationProductPost } from '../data/communityData';

interface ProductDetailsModalProps {
  product: EcoInnovationProductPost | null;
  liked: boolean;
  saved: boolean;
  onClose: () => void;
  onToggleLike: (id: string) => void;
  onToggleSave: (id: string) => void;
  onShare: (name: string) => void;
  onBuyClick: (product: EcoInnovationProductPost) => void;
}

/** Modal displaying full Eco-Innovation details, materials, benefits & honest purchase state. */
export default function ProductDetailsModal({
  product,
  liked,
  saved,
  onClose,
  onToggleLike,
  onToggleSave,
  onShare,
  onBuyClick,
}: ProductDetailsModalProps) {
  useEffect(() => {
    if (!product) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [product, onClose]);

  return (
    <AnimatePresence>
      {product && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#051d13]/60 backdrop-blur-[4px]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            role="dialog"
            aria-modal="true"
            className="relative z-10 max-h-[90vh] w-full max-w-[760px] overflow-y-auto rounded-[28px] border border-white bg-white shadow-2xl"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close product details"
              className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-[#0d2329] shadow hover:bg-[#e5f8ea]"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-12">
              <div className="md:col-span-5">
                <img
                  src={product.images[0] || '/images/reward-nursery.jpg'}
                  alt={product.productName}
                  className="h-[240px] w-full object-cover md:h-full"
                />
              </div>

              <div className="flex flex-col justify-between gap-4 p-5 sm:p-6 md:col-span-7">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2 pr-8">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#dff6e6] px-2.5 py-0.5 text-[11px] font-extrabold text-[#14532d]">
                      <Leaf className="h-3 w-3 text-[#15803d]" />
                      {product.productCategory}
                    </span>
                    {product.priceLabel && (
                      <span className="rounded-full bg-[#fef9c3] px-3 py-0.5 text-[12px] font-black text-[#854d0e]">
                        {product.priceLabel} (demo)
                      </span>
                    )}
                  </div>

                  <div>
                    <h2 className="text-[22px] font-black leading-tight text-[#0d2329]">
                      {product.productName}
                    </h2>
                    <p className="mt-1 flex items-center gap-1 text-[12.5px] font-bold text-[#4a656a]">
                      <span>by {product.creatorName}</span>
                      {product.verifiedDemo && (
                        <>
                          <BadgeCheck className="h-4 w-4 fill-[#2563eb] text-white" />
                          <span className="text-[10.5px] font-semibold text-[#15803d]">
                            (Demo creator badge)
                          </span>
                        </>
                      )}
                    </p>
                  </div>

                  <p className="text-[13px] leading-relaxed text-[#355156]">{product.body}</p>

                  {product.materialsUsed.length > 0 && (
                    <div>
                      <p className="text-[11.5px] font-extrabold text-[#0d2329]">Materials Used</p>
                      <div className="mt-1 flex flex-wrap gap-1.5">
                        {product.materialsUsed.map((m) => (
                          <span
                            key={m}
                            className="rounded-full border border-[#dcebe2] bg-[#f4fbf6] px-2.5 py-0.5 text-[11px] font-bold text-[#284449]"
                          >
                            {m}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {product.environmentalBenefits.length > 0 && (
                    <div>
                      <p className="text-[11.5px] font-extrabold text-[#0d2329]">
                        Environmental Benefits
                      </p>
                      <div className="mt-1 flex flex-wrap gap-1.5">
                        {product.environmentalBenefits.map((b) => (
                          <span
                            key={b}
                            className="inline-flex items-center gap-1 rounded-full bg-[#e6f7eb] px-2.5 py-0.5 text-[11px] font-bold text-[#14532d]"
                          >
                            <ShieldCheck className="h-3 w-3 text-[#15803d]" />
                            {b}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Honest Purchase Link Notice */}
                  <div className="flex items-start gap-2 rounded-xl border border-[#fde68a] bg-[#fffbeb] p-3 text-[11.5px] font-medium text-[#78350f]">
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#d97706]" />
                    <span>
                      {product.purchaseUrl
                        ? 'External purchase link provided by the creator. Opens in a new browser tab.'
                        : 'Illustrative demo listing — no verified external purchase URL is configured yet.'}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e5efe8] pt-3">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onToggleLike(product.id)}
                      className={`inline-flex items-center gap-1 text-[12.5px] font-bold ${
                        liked ? 'text-[#dc2626]' : 'text-[#4a656a]'
                      }`}
                    >
                      <Heart className={`h-4 w-4 ${liked ? 'fill-[#ef4444]' : ''}`} />
                      {product.likes + (liked ? 1 : 0)}
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleSave(product.id)}
                      className={`inline-flex items-center gap-1 text-[12.5px] font-bold ${
                        saved ? 'text-[#15803d]' : 'text-[#4a656a]'
                      }`}
                    >
                      <Bookmark className={`h-4 w-4 ${saved ? 'fill-[#15803d]' : ''}`} />
                      {saved ? 'Saved' : 'Save'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onShare(product.productName)}
                      className="inline-flex items-center gap-1 text-[12.5px] font-bold text-[#4a656a]"
                    >
                      <Share2 className="h-4 w-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onBuyClick(product)}
                    className={`inline-flex h-10 items-center gap-1.5 rounded-full px-6 text-[13px] font-extrabold transition-all ${
                      product.purchaseUrl
                        ? 'bg-[#127a34] text-white hover:bg-[#0c5624]'
                        : 'border border-[#d3e2da] bg-[#f1f5f4] text-[#475569] hover:bg-[#e2e8f0]'
                    }`}
                  >
                    <span>
                      {product.purchaseUrl ? 'Open Purchase Link' : 'Purchase Link Unavailable'}
                    </span>
                    {product.purchaseUrl && <ArrowUpRight className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
