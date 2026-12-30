import { useState } from 'react';
import {
  BadgeCheck,
  Bookmark,
  Heart,
  Link as LinkIcon,
  MessageSquare,
  Send,
  Share2,
  UserPlus,
} from 'lucide-react';
import ContributorAvatar from '../../dashboard/components/ContributorAvatar';
import type { RegularCommunityPost } from '../data/communityData';

interface CommunityPostProps {
  post: RegularCommunityPost;
  liked: boolean;
  saved: boolean;
  following: boolean;
  onToggleLike: (id: string) => void;
  onToggleSave: (id: string) => void;
  onToggleFollow: (authorId: string, authorName: string) => void;
  onShare: (postTitle: string) => void;
  onAddComment: (postId: string, text: string) => void;
  onAddReply: (postId: string, commentId: string, text: string) => void;
  onTagClick: (tag: string) => void;
  onAuthorClick: (name: string, badge: string, avatarId: string) => void;
}

/** Regular individual / project / Q&A / event community post card with comments & replies. */
export default function CommunityPost({
  post,
  liked,
  saved,
  following,
  onToggleLike,
  onToggleSave,
  onToggleFollow,
  onShare,
  onAddComment,
  onAddReply,
  onTagClick,
  onAuthorClick,
}: CommunityPostProps) {
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  const handleCommentSubmit = () => {
    if (!commentText.trim()) return;
    onAddComment(post.id, commentText.trim());
    setCommentText('');
  };

  const handleReplySubmit = (commentId: string) => {
    if (!replyText.trim()) return;
    onAddReply(post.id, commentId, replyText.trim());
    setReplyText('');
    setReplyingTo(null);
  };

  return (
    <article className="rounded-[22px] border border-[#dcebe2] bg-white p-4 shadow-eco-card transition-shadow hover:shadow-eco-hover sm:p-5">
      {/* Author Row */}
      <div className="flex items-start justify-between gap-3">
        <button
          type="button"
          onClick={() => onAuthorClick(post.authorName, post.authorBadge, post.authorAvatarId)}
          className="flex min-w-0 items-center gap-3 text-left"
        >
          <ContributorAvatar id={post.authorAvatarId} size="md" ringClass="ring-[#e6f7eb]" />
          <div className="min-w-0 leading-tight">
            <p className="flex items-center gap-1 text-[14px] font-extrabold text-[#0d2329]">
              <span className="truncate">{post.authorName}</span>
              {post.verifiedDemo && (
                <BadgeCheck className="h-4 w-4 shrink-0 fill-[#2563eb] text-white" />
              )}
            </p>
            <p className="mt-0.5 truncate text-[11.5px] font-medium text-[#526c70]">
              {post.authorBadge} &bull; {post.timeAgo}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onToggleFollow(post.authorId, post.authorName)}
          className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1 text-[11.5px] font-bold transition-colors ${
            following
              ? 'bg-[#e6f7eb] text-[#14532d]'
              : 'border border-[#cde4d5] bg-white text-[#1c3b32] hover:bg-[#effaf2]'
          }`}
        >
          <UserPlus className="h-3 w-3" />
          <span>{following ? 'Following' : 'Follow'}</span>
        </button>
      </div>

      {/* Body + Media */}
      <div className="mt-3.5 grid grid-cols-1 gap-4 md:grid-cols-12 md:items-center">
        <div className={post.images.length > 0 ? 'md:col-span-6' : 'md:col-span-12'}>
          <h3 className="text-[16.5px] font-extrabold leading-snug text-[#0d2329]">
            {post.title}
          </h3>
          <p className="mt-1.5 text-[13px] leading-relaxed text-[#355156]">{post.body}</p>

          {post.linkUrl && (
            <a
              href={post.linkUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1 text-[12px] font-bold text-[#0e6b35] hover:underline"
            >
              <LinkIcon className="h-3.5 w-3.5" />
              <span className="truncate">{post.linkUrl}</span>
            </a>
          )}

          {post.hashtags.length > 0 && (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {post.hashtags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => onTagClick(tag)}
                  className="text-[11.5px] font-bold text-[#15803d] hover:underline"
                >
                  {tag}
                </button>
              ))}
            </div>
          )}
        </div>

        {post.images.length > 0 && (
          <div
            className={`grid gap-2 md:col-span-6 ${
              post.images.length > 1 ? 'grid-cols-2' : 'grid-cols-1'
            }`}
          >
            {post.images.slice(0, 2).map((img, i) => (
              <img
                key={i}
                src={img}
                alt={post.title}
                className="h-[146px] w-full rounded-2xl border border-[#e0efe5] object-cover"
              />
            ))}
          </div>
        )}
      </div>

      {/* Engagement Row */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#ebf3ee] pt-3">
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
            onClick={() => onShare(post.title)}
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

      {/* Expandable Comments & Reply Thread */}
      {commentsOpen && (
        <div className="mt-3 space-y-2.5 border-t border-[#ebf3ee] pt-3">
          {post.comments.map((c) => (
            <div key={c.id} className="space-y-1.5 rounded-xl bg-[#f7fcf9] p-3 text-[12px]">
              <div className="flex items-start gap-2">
                <ContributorAvatar id={c.avatarId} size="sm" ringClass="ring-white" />
                <div className="min-w-0 flex-1">
                  <p className="font-extrabold text-[#0d2329]">
                    {c.author}{' '}
                    <span className="font-medium text-[#64748b]">&bull; {c.timeAgo}</span>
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
                <div
                  key={r.id}
                  className="ml-8 flex items-start gap-2 rounded-lg bg-white p-2 text-[11.5px]"
                >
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
                    onClick={() => handleReplySubmit(c.id)}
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
                if (e.key === 'Enter') handleCommentSubmit();
              }}
              placeholder="Write a comment..."
              className="h-9 flex-1 rounded-full border border-[#d0e2d7] bg-[#f4f9f6] px-4 text-[12.5px] focus:border-[#15803d] focus:bg-white focus:outline-none"
            />
            <button
              type="button"
              onClick={handleCommentSubmit}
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
