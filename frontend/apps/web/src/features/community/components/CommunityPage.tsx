import { useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpDown,
  ChevronDown,
  Leaf,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import type { DashboardOutletContext } from '../../dashboard/components/DashboardLayout';
import { CURRENT_USER } from '../../dashboard/data/dashboardData';
import ContributorAvatar from '../../dashboard/components/ContributorAvatar';
import {
  FEATURED_PRODUCT_IDS,
  INITIAL_COMMUNITY_POSTS,
  INITIAL_ECO_INNOVATIONS,
  INNOVATION_CATEGORIES,
  type AnyCommunityPost,
  type CommunitySort,
  type CommunityTab,
  type EcoInnovationProductPost,
  type InnovationCategory,
} from '../data/communityData';
import CommunityCategoryTabs from './CommunityCategoryTabs';
import PostComposer from './PostComposer';
import CommunityPost from './CommunityPost';
import OrganizationPost from './OrganizationPost';
import EcoInnovationPost from './EcoInnovationPost';
import ProductCard from './ProductCard';
import EcoInnovationZone from './EcoInnovationZone';
import FeaturedProducts from './FeaturedProducts';
import TrendingTags from './TrendingTags';
import TopContributors from './TopContributors';
import ProductDetailsModal from './ProductDetailsModal';

/**
 * EcoQuest Community & Eco-Innovations Page (/app/community).
 * Reuses DashboardLayout (sidebar & top bar untouched).
 * Keeps regular community posts strictly separated from Eco-Innovation product posts.
 */
export default function CommunityPage() {
  const { showToast } = useOutletContext<DashboardOutletContext>();

  const [communityPosts, setCommunityPosts] = useState(INITIAL_COMMUNITY_POSTS);
  const [innovationPosts, setInnovationPosts] = useState(INITIAL_ECO_INNOVATIONS);

  const [activeTab, setActiveTab] = useState<CommunityTab>('all');
  const [innovationCategory, setInnovationCategory] =
    useState<InnovationCategory>('All Innovations');
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<CommunitySort>('Latest');

  const [likedIds, setLikedIds] = useState<string[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [followedAuthors, setFollowedAuthors] = useState<string[]>([
    'org-greenloop',
    'org-earthbasics',
    'aditi',
    'rohan',
    'priya',
  ]);

  const [selectedProduct, setSelectedProduct] = useState<EcoInnovationProductPost | null>(null);
  const [authorCard, setAuthorCard] = useState<{
    name: string;
    badge: string;
    avatarId: string;
  } | null>(null);

  const toggleLike = (id: string) => {
    setLikedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleSave = (id: string) => {
    setSavedIds((prev) => {
      const exists = prev.includes(id);
      showToast(exists ? 'Removed from saved posts.' : 'Saved post for later!');
      return exists ? prev.filter((x) => x !== id) : [...prev, id];
    });
  };

  const toggleFollow = (authorId: string, authorName: string) => {
    setFollowedAuthors((prev) => {
      const exists = prev.includes(authorId);
      showToast(exists ? `Unfollowed ${authorName}.` : `Following ${authorName}!`);
      return exists ? prev.filter((x) => x !== authorId) : [...prev, authorId];
    });
  };

  const handleShare = (title: string) => {
    showToast(`Copied share link preview for "${title}".`);
  };

  const handleBuyClick = (product: EcoInnovationProductPost) => {
    if (product.purchaseUrl) {
      window.open(product.purchaseUrl, '_blank', 'noopener,noreferrer');
    } else {
      showToast(
        `Demo listing: no verified external purchase link configured for "${product.productName}".`
      );
    }
  };

  const handlePublish = (post: AnyCommunityPost) => {
    if (post.kind === 'eco-innovation') {
      setInnovationPosts((prev) => [post, ...prev]);
      setActiveTab('eco-innovations');
      showToast(`Published Eco-Innovation: "${post.productName}"!`);
    } else {
      setCommunityPosts((prev) => [post, ...prev]);
      showToast(`Published "${post.title}" to EcoChat Community!`);
    }
  };

  const handleAddComment = (postId: string, text: string) => {
    const newComment = {
      id: `c-${Date.now()}`,
      author: CURRENT_USER.fullName,
      avatarId: 'naman',
      text,
      timeAgo: 'Just now',
      replies: [],
    };
    setCommunityPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, comments: [...p.comments, newComment] } : p))
    );
    setInnovationPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, comments: [...p.comments, newComment] } : p))
    );
    showToast('Comment posted!');
  };

  const handleAddReply = (postId: string, commentId: string, text: string) => {
    const reply = {
      id: `r-${Date.now()}`,
      author: CURRENT_USER.fullName,
      avatarId: 'naman',
      text,
      timeAgo: 'Just now',
    };
    const attach = <T extends AnyCommunityPost>(p: T): T =>
      p.id !== postId
        ? p
        : {
            ...p,
            comments: p.comments.map((c) =>
              c.id === commentId ? { ...c, replies: [...c.replies, reply] } : c
            ),
          };
    setCommunityPosts((prev) => prev.map(attach));
    setInnovationPosts((prev) => prev.map(attach));
  };

  // Combine and filter feed consistently across tabs, tags, search & sort
  const filteredFeed = useMemo(() => {
    const all: AnyCommunityPost[] =
      activeTab === 'eco-innovations'
        ? [...innovationPosts]
        : [...innovationPosts, ...communityPosts];

    const q = searchQuery.trim().toLowerCase();

    let list = all.filter((post) => {
      if (activeTab === 'following' && !followedAuthors.includes(post.authorId)) return false;
      if (activeTab === 'organizations' && post.authorType !== 'organization') return false;
      if (activeTab === 'eco-innovations') {
        if (post.kind !== 'eco-innovation') return false;
        if (
          innovationCategory !== 'All Innovations' &&
          post.productCategory !== innovationCategory
        ) {
          return false;
        }
      }
      if (activeTab === 'projects' && post.category !== 'projects') return false;
      if (activeTab === 'qa' && post.category !== 'qa') return false;
      if (activeTab === 'events' && post.category !== 'events') return false;

      if (activeTag && !post.hashtags.some((t) => t.toLowerCase() === activeTag.toLowerCase())) {
        return false;
      }

      if (q) {
        const hay = `${post.title} ${post.body} ${post.authorName} ${
          post.kind === 'eco-innovation'
            ? `${post.productName} ${post.productCategory} ${post.materialsUsed.join(' ')}`
            : ''
        }`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });

    list.sort((a, b) => {
      if (activeTab === 'all') {
        if (a.pinned && !b.pinned) return -1;
        if (!a.pinned && b.pinned) return 1;
      }
      if (sortBy === 'Most Liked') return b.likes - a.likes;
      if (sortBy === 'Trending') return b.likes + b.shares * 2 - (a.likes + a.shares * 2);
      return b.timestamp - a.timestamp;
    });

    return list;
  }, [
    activeTab,
    communityPosts,
    innovationPosts,
    innovationCategory,
    activeTag,
    searchQuery,
    sortBy,
    followedAuthors,
  ]);

  const featuredProducts = useMemo(
    () =>
      FEATURED_PRODUCT_IDS.map((id) => innovationPosts.find((p) => p.id === id)).filter(
        Boolean
      ) as EcoInnovationProductPost[],
    [innovationPosts]
  );

  const handleZoneTileSelect = (cat: Exclude<InnovationCategory, 'All Innovations'>) => {
    setActiveTab('eco-innovations');
    setInnovationCategory(cat);
    setActiveTag(null);
  };

  return (
    <div className="space-y-4">
      {/* Scenic Community Header Banner */}
      <section className="relative overflow-hidden rounded-[22px] border border-[#dcebe2] bg-[#e9f7ee] px-5 py-5 shadow-eco-card sm:px-6">
        <img
          src="/images/green-movement-bg.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right opacity-80"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(244, 252, 247, 0.97) 0%, rgba(236, 250, 242, 0.90) 48%, rgba(220, 245, 232, 0.35) 75%, rgba(210, 240, 224, 0.08) 100%)',
          }}
        />
        <div className="relative z-10 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="flex flex-wrap items-center gap-2 text-[28px] font-extrabold leading-tight tracking-[-0.025em] text-[#092b1d] sm:text-[34px]">
              <span>EcoChat Community</span>
              <Leaf className="h-6 w-6 fill-[#34ba28] text-[#15803d]" />
            </h1>
            <p className="mt-1 text-[14px] font-medium text-[#24483a] sm:text-[15px]">
              Share, discuss, innovate and discover real solutions for a greener planet.
            </p>
          </div>
          <span className="rounded-full bg-[#fef9c3] px-3 py-1 text-[11px] font-bold text-[#92400e] ring-1 ring-[#fde68a]">
            Illustrative Demo Data
          </span>
        </div>
      </section>

      {/* Main 2-Column Community Layout */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* CENTRAL SOCIAL FEED */}
        <div className="space-y-4 xl:col-span-8">
          <CommunityCategoryTabs
            active={activeTab}
            onChange={(t) => {
              setActiveTab(t);
              if (t !== 'eco-innovations') setInnovationCategory('All Innovations');
            }}
          />

          {/* Search + Sort + Active Filter Chips */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="relative min-w-[200px] flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4c676c]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search posts, products, materials or creators..."
                className="h-9 w-full rounded-full border border-[#d6e7dd] bg-white pl-10 pr-4 text-[12.5px] font-medium focus:border-[#15803d] focus:outline-none"
              />
            </div>

            <div className="relative">
              <ArrowUpDown className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#15803d]" />
              <select
                aria-label="Sort community feed"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as CommunitySort)}
                className="h-9 appearance-none rounded-full border border-[#d6e7dd] bg-white pl-8 pr-8 text-[12.5px] font-bold text-[#0d2329]"
              >
                <option value="Latest">Sort: Latest</option>
                <option value="Trending">Sort: Trending</option>
                <option value="Most Liked">Sort: Most Liked</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#476065]" />
            </div>
          </div>

          {/* Dedicated Eco-Innovations Marketplace Sub-Header */}
          {activeTab === 'eco-innovations' && (
            <div className="space-y-2.5 rounded-2xl border border-[#b9e6c7] bg-[#eefaf1] p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="flex items-center gap-1.5 text-[13px] font-extrabold text-[#14532d]">
                  <Sparkles className="h-4 w-4 text-[#15803d]" />
                  <span>Eco-Innovations Marketplace &bull; Sustainable Alternatives</span>
                </p>
                <span className="text-[11px] font-semibold text-[#3e5c54]">
                  {filteredFeed.length} product{filteredFeed.length === 1 ? '' : 's'}
                </span>
              </div>
              <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
                {(['All Innovations', ...INNOVATION_CATEGORIES] as InnovationCategory[]).map(
                  (cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setInnovationCategory(cat)}
                      className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-bold transition-colors ${
                        innovationCategory === cat
                          ? 'bg-[#127a34] text-white'
                          : 'border border-[#cde8d5] bg-white text-[#14532d] hover:bg-[#dcfce7]'
                      }`}
                    >
                      {cat}
                    </button>
                  )
                )}
              </div>
            </div>
          )}

          {activeTag && (
            <div className="flex items-center gap-2 text-[12px]">
              <span className="font-semibold text-[#4a656a]">Filtered by tag:</span>
              <button
                type="button"
                onClick={() => setActiveTag(null)}
                className="inline-flex items-center gap-1 rounded-full bg-[#127a34] px-3 py-0.5 font-bold text-white"
              >
                {activeTag} <X className="h-3 w-3" />
              </button>
            </div>
          )}

          {/* Post Composer */}
          <PostComposer
            onPublish={handlePublish}
            defaultCategory={activeTab === 'eco-innovations' ? 'eco-innovations' : 'projects'}
          />

          {/* Feed or Eco-Innovations Marketplace Grid */}
          <AnimatePresence mode="wait">
            <motion.div
              key={`${activeTab}-${innovationCategory}-${activeTag || 'none'}-${sortBy}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              {filteredFeed.length === 0 ? (
                <div className="rounded-3xl border border-[#dcebe2] bg-white p-10 text-center shadow-eco-card">
                  <p className="text-[15px] font-bold text-[#0d2329]">
                    No posts or eco-innovations match your filters.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('all');
                      setInnovationCategory('All Innovations');
                      setActiveTag(null);
                      setSearchQuery('');
                    }}
                    className="mt-3 rounded-full bg-[#127a34] px-5 py-2 text-[12.5px] font-bold text-white"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : activeTab === 'eco-innovations' ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {(filteredFeed as EcoInnovationProductPost[]).map((prod) => (
                    <ProductCard
                      key={prod.id}
                      product={prod}
                      liked={likedIds.includes(prod.id)}
                      saved={savedIds.includes(prod.id)}
                      onToggleLike={toggleLike}
                      onToggleSave={toggleSave}
                      onShare={handleShare}
                      onBuyClick={handleBuyClick}
                      onViewDetails={setSelectedProduct}
                    />
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredFeed.map((post) => {
                    if (post.kind === 'eco-innovation') {
                      return (
                        <EcoInnovationPost
                          key={post.id}
                          post={post}
                          liked={likedIds.includes(post.id)}
                          saved={savedIds.includes(post.id)}
                          following={followedAuthors.includes(post.authorId)}
                          onToggleLike={toggleLike}
                          onToggleSave={toggleSave}
                          onToggleFollow={toggleFollow}
                          onShare={handleShare}
                          onBuyClick={handleBuyClick}
                          onViewDetails={setSelectedProduct}
                          onAddComment={handleAddComment}
                          onAddReply={handleAddReply}
                        />
                      );
                    }
                    const commonProps = {
                      post,
                      liked: likedIds.includes(post.id),
                      saved: savedIds.includes(post.id),
                      following: followedAuthors.includes(post.authorId),
                      onToggleLike: toggleLike,
                      onToggleSave: toggleSave,
                      onToggleFollow: toggleFollow,
                      onShare: handleShare,
                      onAddComment: handleAddComment,
                      onAddReply: handleAddReply,
                      onTagClick: (tag: string) => setActiveTag(tag),
                      onAuthorClick: (name: string, badge: string, avatarId: string) =>
                        setAuthorCard({ name, badge, avatarId }),
                    };
                    return post.authorType === 'organization' ? (
                      <OrganizationPost key={post.id} {...commonProps} />
                    ) : (
                      <CommunityPost key={post.id} {...commonProps} />
                    );
                  })}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* RIGHT SIDEBAR */}
        <aside className="space-y-4 xl:col-span-4">
          <EcoInnovationZone onSelectCategory={handleZoneTileSelect} />
          <FeaturedProducts
            products={featuredProducts}
            onViewAll={() => {
              setActiveTab('eco-innovations');
              setInnovationCategory('All Innovations');
            }}
            onInspectProduct={setSelectedProduct}
            onBuyClick={handleBuyClick}
          />
          <TrendingTags activeTag={activeTag} onSelectTag={setActiveTag} />
          <TopContributors />
        </aside>
      </div>

      {/* Product Details Modal */}
      <ProductDetailsModal
        product={selectedProduct}
        liked={selectedProduct ? likedIds.includes(selectedProduct.id) : false}
        saved={selectedProduct ? savedIds.includes(selectedProduct.id) : false}
        onClose={() => setSelectedProduct(null)}
        onToggleLike={toggleLike}
        onToggleSave={toggleSave}
        onShare={handleShare}
        onBuyClick={handleBuyClick}
      />

      {/* Quick Creator Profile Popover Modal */}
      <AnimatePresence>
        {authorCard && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setAuthorCard(null)}
              className="fixed inset-0 bg-[#051d13]/50 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative z-10 w-full max-w-[340px] rounded-[24px] bg-white p-6 text-center shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setAuthorCard(null)}
                aria-label="Close creator profile"
                className="absolute right-3.5 top-3.5 flex h-8 w-8 items-center justify-center rounded-full bg-[#f1f5f4]"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="mx-auto flex justify-center">
                <ContributorAvatar id={authorCard.avatarId} size="lg" ringClass="ring-[#dcfce7]" />
              </div>
              <h3 className="mt-3 text-[18px] font-extrabold text-[#0d2329]">{authorCard.name}</h3>
              <p className="text-[12px] font-semibold text-[#15803d]">{authorCard.badge}</p>
              <p className="mt-2 text-[12px] text-[#526c70]">
                Illustrative demo creator profile. Full creator pages connect in backend phase.
              </p>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
