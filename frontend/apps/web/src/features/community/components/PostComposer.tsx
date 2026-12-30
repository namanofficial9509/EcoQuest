import { type ChangeEvent, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Eye,
  Image as ImageIcon,
  Leaf,
  Link as LinkIcon,
  Video,
  X,
} from 'lucide-react';
import { CURRENT_USER } from '../../dashboard/data/dashboardData';
import {
  INNOVATION_CATEGORIES,
  type AnyCommunityPost,
  type CommunityTab,
  type InnovationCategory,
} from '../data/communityData';

interface PostComposerProps {
  onPublish: (post: AnyCommunityPost) => void;
  defaultCategory?: Exclude<CommunityTab, 'all' | 'following' | 'organizations'>;
}

/**
 * Expandable Post Composer supporting regular community posts AND rich
 * Eco-Innovation product posts with live preview & local media attachments.
 */
export default function PostComposer({
  onPublish,
  defaultCategory = 'projects',
}: PostComposerProps) {
  const [expanded, setExpanded] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [category, setCategory] =
    useState<Exclude<CommunityTab, 'all' | 'following' | 'organizations'>>(defaultCategory);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [hashtagsRaw, setHashtagsRaw] = useState('#EcoProduct #SustainableLiving');
  const [linkUrl, setLinkUrl] = useState('');
  const [imagePreview, setImagePreview] = useState<string>('');
  const [videoNote, setVideoNote] = useState('');

  // Eco-Innovation specific fields
  const [productName, setProductName] = useState('');
  const [productCategory, setProductCategory] =
    useState<Exclude<InnovationCategory, 'All Innovations'>>('Sustainable Products');
  const [materialsRaw, setMaterialsRaw] = useState('');
  const [benefitsRaw, setBenefitsRaw] = useState('');
  const [price, setPrice] = useState('');
  const [purchaseUrl, setPurchaseUrl] = useState('');
  const [creatorName, setCreatorName] = useState(CURRENT_USER.fullName);
  const [error, setError] = useState<string | null>(null);

  const imgInputRef = useRef<HTMLInputElement>(null);

  const handleImageFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImagePreview(reader.result);
        setExpanded(true);
      }
    };
    reader.readAsDataURL(file);
  };

  const resetForm = () => {
    setTitle('');
    setBody('');
    setLinkUrl('');
    setImagePreview('');
    setVideoNote('');
    setProductName('');
    setMaterialsRaw('');
    setBenefitsRaw('');
    setPrice('');
    setPurchaseUrl('');
    setError(null);
    setPreviewMode(false);
    setExpanded(false);
  };

  const handlePublish = () => {
    if (!body.trim()) {
      setError('Add a description before publishing.');
      return;
    }
    if (category === 'eco-innovations' && !productName.trim()) {
      setError('Enter a product name for Eco-Innovation posts.');
      return;
    }

    const hashtags = hashtagsRaw
      .split(/[\s,]+/)
      .filter(Boolean)
      .map((t) => (t.startsWith('#') ? t : `#${t}`));

    const base = {
      id: `user-post-${Date.now()}`,
      authorId: 'naman',
      authorName: creatorName.trim() || CURRENT_USER.fullName,
      authorAvatarId: 'naman',
      authorType: 'individual' as const,
      authorBadge: `${CURRENT_USER.title} • Level ${CURRENT_USER.level}`,
      timeAgo: 'Just now',
      timestamp: Date.now(),
      title:
        category === 'eco-innovations'
          ? title.trim() || `Introducing: ${productName.trim()}`
          : title.trim() || 'Community Update',
      body: body.trim(),
      hashtags,
      images: imagePreview ? [imagePreview] : [],
      videoUrl: videoNote.trim() || undefined,
      linkUrl: linkUrl.trim() || undefined,
      likes: 0,
      shares: 0,
      comments: [],
      isFollowingAuthor: true,
    };

    if (category === 'eco-innovations') {
      const cleanedPurchase = purchaseUrl.trim();
      const validUrl =
        cleanedPurchase && /^https?:\/\//i.test(cleanedPurchase) ? cleanedPurchase : null;
      onPublish({
        ...base,
        kind: 'eco-innovation',
        category: 'eco-innovations',
        productName: productName.trim(),
        productCategory,
        materialsUsed: materialsRaw
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        environmentalBenefits: benefitsRaw
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        priceLabel: price.trim() || undefined,
        purchaseUrl: validUrl,
        creatorName: creatorName.trim() || CURRENT_USER.fullName,
      });
    } else {
      onPublish({
        ...base,
        kind: 'community',
        category,
      });
    }

    resetForm();
  };

  return (
    <section className="rounded-[22px] border border-[#dcebe2] bg-white p-3.5 shadow-eco-card sm:p-4">
      <input
        ref={imgInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleImageFile}
        className="hidden"
      />

      {/* Compact Composer Trigger Bar */}
      <div className="flex items-center gap-2.5 sm:gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#16803c] to-[#064e3b] text-[12.5px] font-bold text-white">
          {CURRENT_USER.initials}
        </div>

        <button
          type="button"
          onClick={() => setExpanded(true)}
          className="h-10 flex-1 rounded-full border border-[#d6e7dd] bg-[#f4f9f6] px-4 text-left text-[13px] font-medium text-[#5e777c] transition-colors hover:border-[#9fd4b2] hover:bg-white"
        >
          Share an update, idea, project or eco-friendly product...
        </button>

        <div className="hidden items-center gap-1 sm:flex">
          <button
            type="button"
            title="Add Image"
            aria-label="Add Image"
            onClick={() => imgInputRef.current?.click()}
            className="flex h-9 w-9 items-center justify-center rounded-full text-[#355156] hover:bg-[#e8f7ee] hover:text-[#15803d]"
          >
            <ImageIcon className="h-[18px] w-[18px]" />
          </button>
          <button
            type="button"
            title="Add Video"
            aria-label="Add Video"
            onClick={() => setExpanded(true)}
            className="flex h-9 w-9 items-center justify-center rounded-full text-[#355156] hover:bg-[#e8f7ee] hover:text-[#15803d]"
          >
            <Video className="h-[18px] w-[18px]" />
          </button>
          <button
            type="button"
            title="Add Link"
            aria-label="Add Link"
            onClick={() => setExpanded(true)}
            className="flex h-9 w-9 items-center justify-center rounded-full text-[#355156] hover:bg-[#e8f7ee] hover:text-[#15803d]"
          >
            <LinkIcon className="h-[18px] w-[18px]" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => (expanded ? handlePublish() : setExpanded(true))}
          className="inline-flex h-10 shrink-0 items-center justify-center rounded-full bg-[#127a34] px-5 text-[13px] font-extrabold text-white shadow-sm hover:bg-[#0c5624]"
        >
          Post
        </button>
      </div>

      {/* Expanded Post Creation Form */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-4 space-y-3 border-t border-[#e2efe6] pt-4">
              {/* Category + Preview Toggle */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      ['projects', 'Project'],
                      ['eco-innovations', 'Eco-Innovation'],
                      ['qa', 'Q&A'],
                      ['events', 'Event'],
                    ] as const
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setCategory(val)}
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11.5px] font-bold transition-colors ${
                        category === val
                          ? 'bg-[#127a34] text-white'
                          : 'border border-[#dcebe2] bg-[#f7fcf9] text-[#284449] hover:bg-[#e5f8ea]'
                      }`}
                    >
                      {val === 'eco-innovations' && <Leaf className="h-3 w-3" />}
                      {label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setPreviewMode((p) => !p)}
                  className="inline-flex items-center gap-1 rounded-full border border-[#cde4d5] bg-[#f4fbf6] px-3 py-1 text-[11.5px] font-bold text-[#14532d]"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>{previewMode ? 'Edit Form' : 'Preview'}</span>
                </button>
              </div>

              {previewMode ? (
                <div className="space-y-2 rounded-2xl border border-[#cde4d5] bg-[#f7fcf9] p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-[#15803d]">
                    Live Post Preview ({category})
                  </p>
                  <p className="text-[15px] font-extrabold text-[#0d2329]">
                    {title || productName || 'Untitled Post'}
                  </p>
                  <p className="text-[13px] text-[#355156]">{body || 'No description yet.'}</p>
                  {imagePreview && (
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="h-40 w-full rounded-xl object-cover"
                    />
                  )}
                  {category === 'eco-innovations' && (
                    <div className="flex flex-wrap gap-2 text-[11.5px] font-bold text-[#14532d]">
                      <span className="rounded-full bg-[#dcfce7] px-2.5 py-0.5">
                        {productCategory}
                      </span>
                      {price && (
                        <span className="rounded-full bg-[#fef9c3] px-2.5 py-0.5 text-[#854d0e]">
                          {price}
                        </span>
                      )}
                      {materialsRaw && <span>Materials: {materialsRaw}</span>}
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-2.5">
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={
                      category === 'eco-innovations'
                        ? 'Post headline (e.g., Introducing: My Eco Bottle)'
                        : 'Post title'
                    }
                    className="h-10 w-full rounded-xl border border-[#d0e2d7] bg-[#f9fcfa] px-3 text-[13px] font-semibold focus:border-[#15803d] focus:bg-white focus:outline-none"
                  />

                  <textarea
                    rows={3}
                    value={body}
                    onChange={(e) => {
                      setBody(e.target.value);
                      setError(null);
                    }}
                    placeholder="Share your update, guide, idea or eco-innovation details..."
                    className="w-full resize-none rounded-xl border border-[#d0e2d7] bg-[#f9fcfa] p-3 text-[13px] focus:border-[#15803d] focus:bg-white focus:outline-none"
                  />

                  {category === 'eco-innovations' && (
                    <div className="grid grid-cols-1 gap-2.5 rounded-2xl border border-[#c6e8d0] bg-[#f1fbf4] p-3 sm:grid-cols-2">
                      <input
                        type="text"
                        value={productName}
                        onChange={(e) => setProductName(e.target.value)}
                        placeholder="Product Name *"
                        className="h-9 rounded-lg border border-[#cde0d4] bg-white px-3 text-[12.5px] font-semibold"
                      />
                      <select
                        value={productCategory}
                        onChange={(e) =>
                          setProductCategory(
                            e.target.value as Exclude<InnovationCategory, 'All Innovations'>
                          )
                        }
                        className="h-9 rounded-lg border border-[#cde0d4] bg-white px-2.5 text-[12.5px] font-semibold"
                      >
                        {INNOVATION_CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={materialsRaw}
                        onChange={(e) => setMaterialsRaw(e.target.value)}
                        placeholder="Materials used (comma separated)"
                        className="h-9 rounded-lg border border-[#cde0d4] bg-white px-3 text-[12.5px]"
                      />
                      <input
                        type="text"
                        value={benefitsRaw}
                        onChange={(e) => setBenefitsRaw(e.target.value)}
                        placeholder="Environmental benefits (comma separated)"
                        className="h-9 rounded-lg border border-[#cde0d4] bg-white px-3 text-[12.5px]"
                      />
                      <input
                        type="text"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        placeholder="Price (optional, e.g., ₹499)"
                        className="h-9 rounded-lg border border-[#cde0d4] bg-white px-3 text-[12.5px]"
                      />
                      <input
                        type="url"
                        value={purchaseUrl}
                        onChange={(e) => setPurchaseUrl(e.target.value)}
                        placeholder="Purchase URL (https://... optional)"
                        className="h-9 rounded-lg border border-[#cde0d4] bg-white px-3 text-[12.5px]"
                      />
                      <input
                        type="text"
                        value={creatorName}
                        onChange={(e) => setCreatorName(e.target.value)}
                        placeholder="Creator or Organization"
                        className="h-9 rounded-lg border border-[#cde0d4] bg-white px-3 text-[12.5px] sm:col-span-2"
                      />
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <input
                      type="text"
                      value={hashtagsRaw}
                      onChange={(e) => setHashtagsRaw(e.target.value)}
                      placeholder="#EcoProduct #PlasticFree"
                      className="h-9 rounded-lg border border-[#d0e2d7] bg-[#f9fcfa] px-3 text-[12px]"
                    />
                    <input
                      type="url"
                      value={linkUrl}
                      onChange={(e) => setLinkUrl(e.target.value)}
                      placeholder="External link (optional)"
                      className="h-9 rounded-lg border border-[#d0e2d7] bg-[#f9fcfa] px-3 text-[12px]"
                    />
                  </div>

                  {imagePreview && (
                    <div className="relative h-28 w-44 overflow-hidden rounded-xl border border-[#cde4d5]">
                      <img src={imagePreview} alt="Upload" className="h-full w-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setImagePreview('')}
                        aria-label="Remove image"
                        className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#0d2329] shadow"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => imgInputRef.current?.click()}
                        className="inline-flex items-center gap-1 rounded-full bg-[#eefaf1] px-3 py-1.5 text-[11.5px] font-bold text-[#14532d] hover:bg-[#dcfce7]"
                      >
                        <ImageIcon className="h-3.5 w-3.5" />
                        <span>Add Image</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setVideoNote('Video clip URL / demo attachment ready')}
                        className="inline-flex items-center gap-1 rounded-full bg-[#eefaf1] px-3 py-1.5 text-[11.5px] font-bold text-[#14532d] hover:bg-[#dcfce7]"
                      >
                        <Video className="h-3.5 w-3.5" />
                        <span>{videoNote ? 'Video Attached' : 'Add Video'}</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={resetForm}
                        className="rounded-full px-4 py-1.5 text-[12.5px] font-bold text-[#4a656a] hover:bg-[#f1f5f4]"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={handlePublish}
                        className="rounded-full bg-[#127a34] px-5 py-1.5 text-[12.5px] font-extrabold text-white hover:bg-[#0c5624]"
                      >
                        Publish
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {error && <p className="text-[12px] font-bold text-[#dc2626]">{error}</p>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
