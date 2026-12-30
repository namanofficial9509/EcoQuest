import { ArrowRight, ArrowUpRight, BadgeCheck, Store } from 'lucide-react';
import type { EcoInnovationProductPost } from '../data/communityData';

interface FeaturedProductsProps {
  products: EcoInnovationProductPost[];
  onViewAll: () => void;
  onInspectProduct: (product: EcoInnovationProductPost) => void;
  onBuyClick: (product: EcoInnovationProductPost) => void;
}

/** Right-sidebar Featured Eco Products card with honest external URL handling. */
export default function FeaturedProducts({
  products,
  onViewAll,
  onInspectProduct,
  onBuyClick,
}: FeaturedProductsProps) {
  return (
    <section className="rounded-[22px] border border-[#dcebe2] bg-white p-4 shadow-eco-card">
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-1.5 text-[15.5px] font-extrabold text-[#0d2329]">
          <Store className="h-4 w-4 text-[#15803d]" strokeWidth={2.4} />
          <span>Featured Eco Products</span>
        </h2>
        <button
          type="button"
          onClick={onViewAll}
          className="inline-flex items-center gap-0.5 text-[11.5px] font-bold text-[#0e6b35] hover:underline"
        >
          <span>View All</span>
          <ArrowRight className="h-3 w-3" />
        </button>
      </div>
      <p className="mt-0.5 text-[10px] font-medium text-[#5e777c]">
        Illustrative demo products &amp; prices
      </p>

      <div className="mt-3 space-y-2.5">
        {products.map((prod) => (
          <div
            key={prod.id}
            className="flex items-center justify-between gap-2.5 rounded-2xl border border-[#e3efe7] bg-[#f9fcfa] p-2 transition-colors hover:border-[#b2ddc1] hover:bg-[#f1fbf4]"
          >
            <button
              type="button"
              onClick={() => onInspectProduct(prod)}
              className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
            >
              <img
                src={prod.images[0] || '/images/reward-nursery.jpg'}
                alt={prod.productName}
                className="h-12 w-12 shrink-0 rounded-xl object-cover"
              />
              <div className="min-w-0 leading-tight">
                <p className="truncate text-[12px] font-extrabold text-[#0d2329]">
                  {prod.productName}
                </p>
                <p className="mt-0.5 flex items-center gap-1 truncate text-[10.5px] font-medium text-[#4a656a]">
                  <span className="truncate">by {prod.creatorName}</span>
                  {prod.verifiedDemo && (
                    <BadgeCheck className="h-3 w-3 shrink-0 fill-[#2563eb] text-white" />
                  )}
                </p>
              </div>
            </button>

            <div className="shrink-0 text-right">
              <p className="text-[12.5px] font-black text-[#0d2329]">
                {prod.priceLabel || 'Demo'}
              </p>
              <button
                type="button"
                onClick={() => onBuyClick(prod)}
                className="mt-1 inline-flex items-center gap-0.5 rounded-full bg-[#127a34] px-2.5 py-1 text-[10.5px] font-bold text-white hover:bg-[#0c5624]"
              >
                <span>Buy</span>
                <ArrowUpRight className="h-3 w-3" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
