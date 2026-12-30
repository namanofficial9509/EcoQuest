import { useState } from 'react';
import {
  ArrowUpRight,
  BadgeCheck,
  Bookmark,
  Heart,
  Leaf,
  MessageSquare,
  Pin,
  Send,
  Share2,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import ContributorAvatar from '../../dashboard/components/ContributorAvatar';
import type { EcoInnovationProductPost } from '../data/communityData';

interface EcoInnovationPostProps {
  post: EcoInnovationProductPost;
  liked: boolean;
  saved: boolean;
  following: boolean;
  onToggleLike: (id: string) => void;
  onToggleSave: (id: string) => void;
  onToggleFollow: (authorId: string, authorName: string) => void;
  onShare: (title: string) => void;
  onBuyClick: (post: EcoInnovationProductPost) => void;
  onViewDetails: (post: EcoInnovationProductPost) => void;
  onAddComment: (postId: string, text: string) => void;
  onAddReply: (postId: string, commentId: string, text: string) => void;
}

/** Rich feed card showcasing Eco-Innovation products (matching GreenLoop & EcoCraft reference). */
export default function EcoInnovationPost({
  post,
  liked,
  saved,
  following,
  onToggleLike,
  onToggleSave,
  onToggleFollow,
  onShare,
  onBuyClick,
  onViewDetails,
  onAddComment,
  onAddReply,
}: EcoInnovationPostProps) {
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  return (
    <article className="rounded-[22px] border-[1.5px] border-[#cde8d5] bg-gradient-to-b from-white to-[#f7fcf9] p-4 shadow-eco-card transition-shadow hover:shadow-eco-hover sm:p-5">
      {/* Pinned pill */}
      {post.pinned && (
        <span className="mb-2 inline-flex items-center gap-1 rounded-full bg-[#dff6e6] px-2.5 py-0.5 text-[11px] font-extrabold text-[#14532d]">
          <Pin className="h-3 w-3 text-[#15803d]" />
          Pinned
        </span>
      )}

      {/* Creator header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <ContributorAvatar id={post.authorAvatarId} size="md" ringClass="ring-[#d2f3dc]" />
          <div className="min-w-0 leading-tight">
            <p className="flex items-center gap-1 text-[14.5px] font-extrabold text-[#0d2329]">
              <span className="truncate">{post.authorName}</span>
              {post.verifiedDemo && (
                <BadgeCheck className="h-4 w-4 shrink-0 fill-[#2563eb] text-white" />
              )}
            </p>
            <p className="mt-0.5 truncate text-[11.5px] font-medium text-[#526c70]">
              {post.authorBadge} &bull; {post.timeAgo}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onToggleFollow(post.authorId, post.authorName)}
          className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3.5 py-1 text-[11.5px] font-bold transition-colors ${
            following
              ? 'bg-[#e6f7eb] text-[#14532d]'
              : 'border border-[#b7dec4] bg-white text-[#14532d] hover:bg-[#effaf2]'
          }`}
        >
          <UserPlus className="h-3 w-3" />
          <span>{following ? 'Following' : '+ Follow'}</span>
        </button>
      </div>

      {/* Product Showcase Grid */}
      <div className="mt-3.5 grid grid-cols-1 gap-4 md:grid-cols-12 md:items-center">
        <div className="md:col-span-6">
          <h3 className="flex flex-wrap items-center gap-1.5 text-[17.5px] font-extrabold leading-snug text-[#0c2620]">
            <Leaf className="h-[18px] w-[18px] fill-[#22c55e] text-[#15803d]" />
            <span>{post.title}</span>
          </h3>
          <p className="mt-1.5 text-[13px] leading-relaxed text-[#355156]">{post.body}</p>

          {/* Material & Environmental Benefit Claims */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {post.environmentalBenefits.map((benefit) => (
              <span
                key={benefit}
                className="inline-flex items-center gap-1 rounded-full border border-[#cde8d5] bg-[#eefaf1] px-2.5 py-1 text-[10.5px] font-bold text-[#14532d]"
              >
                <ShieldCheck className="h-3 w-3 text-[#15803d]" />
                {benefit}
              </span>
            ))}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2.5">
            {post.priceLabel && (
              <span className="rounded-full bg-[#fef9c3] px-3 py-1 text-[12.5px] font-black text-[#854d0e]">
                {post.priceLabel}{' '}
                <span className="text-[10px] font-semibold">(demo)</span>
              </span>
            )}
            <button
              type="button"
              onClick={() => onViewDetails(post)}
              className="text-[12px] font-extrabold text-[#0e6b35] underline underline-offset-4 hover:text-[#084c1f]"
            >
              View Product Details
            </button>
          </div>
        </div>

        {/* Large Product Photo with Buy Now overlay */}
        <div className="relative h-[186px] overflow-hidden rounded-2xl border border-[#cde4d5] shadow-sm md:col-span-6">
          <img
            src={post.images[0] || '/images/reward-nursery.jpg'}
            alt={post.productName}
            onClick={() => onViewDetails(post)}
            className="h-full w-full cursor-pointer object-cover transition-transform duration-500 hover:scale-105"
          />
          <button
            type="button"
            onClick={() => onBuyClick(post)}
            className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-[#0f6c30] px-4 py-1.5 text-[12px] font-extrabold text-white shadow-lg transition-transform hover:-translate-y-0.5 hover:bg-[#094e22]"
          >
            <span>Buy Now</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Social Engagement Row */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#e5efe8] pt-3">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => onToggleLike(post.id)}
            className={`inline-flex items-center gap-1.5 text-[12.5px] font-bold transition-colors ${
              liked ? 'text-[#dc2626]' : 'text-[#4a656a] hover:text-[#dc2626]'
            }`}
          >
            <Heart className={`h-4 w-4 ${liked ? 'fill-[#ef4444]' : ''}`} />
            <span>{post.likes + (liked ? 1 : 0)}</span>
          </button>

          <button
            type="button"
            onClick={() => setCommentsOpen((o) => !o)}
            className="inline-flex items-center gap-1.5 text-[12.5px] font-bold text-[#4a656a] hover:text-[#15803d]"
          >
            <MessageSquare className="h-4 w-4" />
            <span>{post.comments.length}</span>
          </button>

          <button
            type="button"
            onClick={() => onShare(post.productName)}
            className="inline-flex items-center gap-1.5 text-[12.5px] font-bold text-[#4a656a] hover:text-[#15803d]"
          >
            <Share2 className="h-4 w-4" />
            <span>{post.shares}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => onToggleSave(post.id)}
          className={`inline-flex items-center gap-1 text-[12.5px] font-bold transition-colors ${
            saved ? 'text-[#15803d]' : 'text-[#4a656a] hover:text-[#15803d]'
          }`}
        >
          <Bookmark className={`h-4 w-4 ${saved ? 'fill-[#15803d]' : ''}`} />
          <span>{saved ? 'Saved' : 'Save'}</span>
        </button>
      </div>

      {/* Expandable Comments & Replies */}
      {commentsOpen && (
        <div className="mt-3 space-y-2.5 border-t border-[#e5efe8] pt-3">
          {post.comments.map((c) => (
            <div key={c.id} className="space-y-1.5 rounded-xl bg-white p-3 text-[12px] ring-1 ring-[#e2efe6]">
              <div className="flex items-start gap-2">
                <ContributorAvatar id={c.avatarId} size="sm" ringClass="ring-white" />
                <div className="min-w-0 flex-1">
                  <p className="font-extrabold text-[#0d2329]">
                    {c.author} <span className="font-medium text-[#64748b]">&bull; {c.timeAgo}</span>
                  </p>
                  <p className="mt-0.5 text-[#355156]">{c.text}</p>
                  <button
                    type="button"
                    onClick={() => setReplyingTo(replyingTo === c.id ? null : c.id)}
                    className="mt-1 text-[11px] font-bold text-[#15803d] hover:underline"
                  >
                    Reply
                  </button>
                </div>
              </div>

              {c.replies.map((r) => (
                <div key={r.id} className="ml-8 flex items-start gap-2 rounded-lg bg-[#f4fbf6] p-2 text-[11.5px]">
                  <ContributorAvatar id={r.avatarId} size="sm" ringClass="ring-white" />
                  <div>
                    <p className="font-extrabold text-[#0d2329]">
                      {r.author} <span className="font-medium text-[#64748b]">&bull; {r.timeAgo}</span>
                    </p>
                    <p className="text-[#355156]">{r.text}</p>
                  </div>
                </div>
              ))}

              {replyingTo === c.id && (
                <div className="ml-8 flex items-center gap-2 pt-1">
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Write a reply..."
                    className="h-8 flex-1 rounded-full border border-[#cde0d4] bg-white px-3 text-[11.5px]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!replyText.trim()) return;
                      onAddReply(post.id, c.id, replyText.trim());
                      setReplyText('');
                      setReplyingTo(null);
                    }}
                    className="rounded-full bg-[#127a34] px-3 py-1 text-[11px] font-bold text-white"
                  >
                    Send
                  </button>
                </div>
              )}
            </div>
          ))}

          <div className="flex items-center gap-2">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && commentText.trim()) {
                  onAddComment(post.id, commentText.trim());
                  setCommentText('');
                }
              }}
              placeholder="Ask about materials, care or pricing..."
              className="h-9 flex-1 rounded-full border border-[#d0e2d7] bg-white px-4 text-[12.5px] focus:border-[#15803d] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => {
                if (!commentText.trim()) return;
                onAddComment(post.id, commentText.trim());
                setCommentText('');
              }}
              aria-label="Send comment"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#127a34] text-white hover:bg-[#0c5624]"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </article>
  );
}
