import type {
  AestheticCategory,
  CreatorProfile,
  UserPreferencesSignals,
  VisualPost,
} from '../types/afflatus';

export interface ScoredPost {
  post: VisualPost;
  score: number;
  reason: string;
}

export function normalizeTag(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/^#+/, '')
    .replace(/\s+/g, ' ');
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const clean = hex.replace('#', '').trim();
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

export function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
  );
}

export function colorDistance(hexA: string, hexB: string): number {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  if (!a || !b) return 442;
  return Math.sqrt((a.r - b.r) ** 2 + (a.g - b.g) ** 2 + (a.b - b.b) ** 2);
}

export function describeHexColor(hex: string): string {
  const rgb = hexToRgb(hex);
  if (!rgb) return 'neutral tone';
  const { r, g, b } = rgb;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const lightness = (max + min) / 2;
  const saturation = max === min ? 0 : (max - min) / (255 - Math.abs(max + min - 255));

  if (lightness < 45) return 'obsidian black';
  if (lightness > 220 && saturation < 0.2) return 'ivory white';
  if (saturation < 0.14) return lightness > 140 ? 'warm stone' : 'charcoal slate';

  if (r >= g && r >= b) {
    if (g > 150 && b < 110) return 'mustard amber';
    if (g > 95 && b < 90) return 'warm terracotta';
    if (b > 130) return 'rosewood pink';
    return 'crimson red';
  }
  if (g >= r && g >= b) {
    return lightness > 150 ? 'sage moss' : 'deep forest';
  }
  if (r > 130) return 'violet dusk';
  return 'cobalt indigo';
}

export function extractPaletteFromRgba(
  rgba: Uint8ClampedArray | number[],
  maxColors = 4
): string[] {
  const buckets = new Map<string, { r: number; g: number; b: number; count: number }>();
  for (let i = 0; i + 3 < rgba.length; i += 16) {
    const a = rgba[i + 3];
    if (a < 128) continue;
    const r = Math.floor(rgba[i] / 32) * 32 + 16;
    const g = Math.floor(rgba[i + 1] / 32) * 32 + 16;
    const b = Math.floor(rgba[i + 2] / 32) * 32 + 16;
    const key = `${r},${g},${b}`;
    const existing = buckets.get(key);
    if (existing) {
      existing.count += 1;
    } else {
      buckets.set(key, { r, g, b, count: 1 });
    }
  }

  const sorted = Array.from(buckets.values()).sort((a, b) => b.count - a.count);
  const picked: string[] = [];
  for (const item of sorted) {
    const hex = rgbToHex(item.r, item.g, item.b);
    if (picked.every((existing) => colorDistance(existing, hex) > 55)) {
      picked.push(hex);
      if (picked.length >= maxColors) break;
    }
  }

  return picked.length > 0 ? picked : ['#18181b', '#6366f1', '#e4e4e7'];
}

export function generateAutoTagsFromDraft(input: {
  title: string;
  description: string;
  category: AestheticCategory;
  dominantColors: string[];
}): string[] {
  const categoryTaxonomies: Record<AestheticCategory, string[]> = {
    Fashion: ['fashion lookbook', 'silhouette', 'editorial style'],
    Clothing: ['outfit inspiration', 'layering', 'wardrobe staple'],
    Makeup: ['soft glam', 'beauty editorial', 'luminous skin'],
    Nails: ['nail art', 'manicure ideas', 'glossy finish'],
    Editorial: ['editorial photography', 'visual direction', 'magazine aesthetic'],
    Streetwear: ['street style', 'urban outfit', 'contemporary fit'],
    'Graphic Art': ['poster design', 'typography', 'visual print'],
    Portfolio: ['creator portfolio', 'curated work', 'studio study'],
  };

  const tagSet = new Set<string>();
  tagSet.add(normalizeTag(input.category));
  for (const t of categoryTaxonomies[input.category] ?? []) {
    tagSet.add(t);
  }

  for (const hex of input.dominantColors.slice(0, 3)) {
    tagSet.add(describeHexColor(hex));
  }

  const stopWords = new Set([
    'with', 'from', 'that', 'this', 'your', 'look', 'for', 'and', 'the', 'into', 'over',
  ]);
  const words = `${input.title} ${input.description}`
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !stopWords.has(w));

  for (const word of words.slice(0, 4)) {
    tagSet.add(word);
  }

  return Array.from(tagSet).slice(0, 9);
}

export function scorePostForUser(
  post: VisualPost,
  signals: UserPreferencesSignals,
  allPosts: VisualPost[]
): ScoredPost {
  let score = 10;
  const reasons: { weight: number; label: string }[] = [];

  const postTags = post.tags.map(normalizeTag);
  const categoryLower = post.category.toLowerCase();

  // 1. Stated aesthetic preferences
  let prefHits = 0;
  for (const pref of signals.preferredAesthetics) {
    const p = normalizeTag(pref);
    if (categoryLower.includes(p) || postTags.some((t) => t.includes(p) || p.includes(t))) {
      prefHits += 1;
    }
  }
  if (prefHits > 0) {
    const w = prefHits * 24;
    score += w;
    reasons.push({ weight: w, label: `Matches your '${signals.preferredAesthetics[0]}' preference` });
  }

  // 2. Recent search history
  let searchScore = 0;
  let matchedQuery = '';
  signals.searchHistory.slice(0, 8).forEach((q, idx) => {
    const normQ = normalizeTag(q);
    if (!normQ) return;
    const recencyWeight = Math.max(8, 22 - idx * 2);
    const haystack = `${post.title} ${post.description} ${categoryLower} ${postTags.join(' ')}`.toLowerCase();
    if (haystack.includes(normQ)) {
      searchScore += recencyWeight;
      if (!matchedQuery) matchedQuery = q;
    }
  });
  if (searchScore > 0) {
    score += searchScore;
    reasons.push({ weight: searchScore, label: `Based on your search '${matchedQuery}'` });
  }

  // 3. Tag affinity from clicks & views
  let clickWeight = 0;
  let topClickedTag = '';
  let topTagScore = 0;
  for (const tag of postTags) {
    const affinity = signals.tagAffinity[tag] ?? 0;
    if (affinity > 0) {
      clickWeight += affinity * 6;
      if (affinity > topTagScore) {
        topTagScore = affinity;
        topClickedTag = tag;
      }
    }
  }
  if (clickWeight > 0) {
    score += clickWeight;
    reasons.push({ weight: clickWeight, label: `Inspired by your interest in '${topClickedTag}'` });
  }

  // 4. Similarity to liked & saved posts
  const referenceIds = new Set([...signals.savedPostIds, ...signals.likedPostIds]);
  if (referenceIds.size > 0 && !referenceIds.has(post.id)) {
    const refTags = new Set<string>();
    for (const other of allPosts) {
      if (referenceIds.has(other.id)) {
        other.tags.forEach((t) => refTags.add(normalizeTag(t)));
      }
    }
    const overlap = postTags.filter((t) => refTags.has(t));
    if (overlap.length > 0) {
      const simScore = overlap.length * 10;
      score += simScore;
      reasons.push({ weight: simScore, label: `Similar to your saved '${overlap[0]}' pins` });
    }
  }

  // 5. Followed creators
  if (signals.followingIds.includes(post.creatorId)) {
    score += 20;
    reasons.push({ weight: 20, label: 'From a creator you follow' });
  }

  // 6. Explicit "See more" / "See less" feedback
  const boostedMatches = postTags.filter((t) => signals.boostedTags.includes(t));
  if (boostedMatches.length > 0) {
    const bScore = boostedMatches.length * 35;
    score += bScore;
    reasons.push({ weight: bScore, label: `Boosted via 'See more' (${boostedMatches[0]})` });
  }

  const mutedMatches = postTags.filter((t) => signals.mutedTags.includes(t));
  if (mutedMatches.length > 0) {
    score -= mutedMatches.length * 50;
  }

  // Subtle engagement tie-breaker
  score += Math.min(8, Math.log10(Math.max(1, post.likes + 1)) * 2);

  reasons.sort((a, b) => b.weight - a.weight);
  return {
    post,
    score,
    reason: reasons[0]?.label ?? 'Curated aesthetic discovery',
  };
}

export function rankPostsPersonalized(
  posts: VisualPost[],
  signals: UserPreferencesSignals
): ScoredPost[] {
  return posts
    .filter((p) => !signals.hiddenPostIds.includes(p.id) && p.visibility !== 'private')
    .map((p) => scorePostForUser(p, signals, posts))
    .sort((a, b) => b.score - a.score);
}

export function findVisuallySimilarPosts(
  target: VisualPost,
  allPosts: VisualPost[],
  limit = 6
): VisualPost[] {
  const targetTags = new Set(target.tags.map(normalizeTag));
  return allPosts
    .filter((p) => p.id !== target.id && p.visibility !== 'private')
    .map((candidate) => {
      let sim = 0;
      if (candidate.category === target.category) sim += 20;
      if (candidate.colorFamily === target.colorFamily) sim += 14;
      for (const tag of candidate.tags) {
        if (targetTags.has(normalizeTag(tag))) sim += 15;
      }
      // Color palette proximity
      const minDist = Math.min(
        ...candidate.dominantColors.flatMap((cA) =>
          target.dominantColors.map((cB) => colorDistance(cA, cB))
        )
      );
      if (minDist < 90) sim += 12;
      return { candidate, sim };
    })
    .sort((a, b) => b.sim - a.sim)
    .slice(0, limit)
    .map((x) => x.candidate);
}

export function filterPostsBySearch(
  posts: VisualPost[],
  query: string,
  categoryFilter: string,
  colorFilter: string,
  creatorsById: Record<string, CreatorProfile>
): VisualPost[] {
  const normQ = query.trim().toLowerCase();
  return posts.filter((post) => {
    if (post.visibility === 'private') return false;
    if (categoryFilter && categoryFilter !== 'All') {
      if (categoryFilter === 'Shoppable') {
        if (!post.shoppable) return false;
      } else if (
        post.category.toLowerCase() !== categoryFilter.toLowerCase() &&
        !post.tags.some((t) => t.toLowerCase().includes(categoryFilter.toLowerCase()))
      ) {
        return false;
      }
    }
    if (colorFilter && colorFilter !== 'All') {
      if (post.colorFamily.toLowerCase() !== colorFilter.toLowerCase()) return false;
    }
    if (!normQ) return true;

    const creator = creatorsById[post.creatorId];
    const haystack = [
      post.title,
      post.description,
      post.category,
      ...post.tags,
      creator?.displayName ?? '',
      creator?.handle ?? '',
      post.shoppable?.brand ?? '',
      post.shoppable?.itemName ?? '',
    ]
      .join(' ')
      .toLowerCase();

    return normQ.split(/\s+/).every((term) => haystack.includes(term));
  });
}

export function getFrequentKeywords(
  searchHistory: string[],
  tagAffinity: Record<string, number>,
  limit = 6
): string[] {
  const counts = new Map<string, number>();
  searchHistory.forEach((term, idx) => {
    const clean = normalizeTag(term);
    if (clean) counts.set(clean, (counts.get(clean) ?? 0) + Math.max(1, 5 - idx));
  });
  Object.entries(tagAffinity).forEach(([tag, weight]) => {
    const clean = normalizeTag(tag);
    if (clean) counts.set(clean, (counts.get(clean) ?? 0) + weight);
  });

  const sorted = Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([k]) => k)
    .slice(0, limit);

  return sorted.length > 0
    ? sorted
    : ['vintage', 'summer aesthetic', 'streetwear', 'nail art', 'minimalist', 'editorial'];
}

export interface ContextualSearchSuggestion {
  label: string;
  query: string;
  thumbnailUrl?: string;
  pastelClass: string;
}

const SUGGESTION_PASTEL_CLASSES = [
  'bg-amber-100 text-amber-950 border-amber-200/80 dark:bg-amber-400/20 dark:text-amber-100 dark:border-amber-300/20',
  'bg-rose-100 text-rose-950 border-rose-200/80 dark:bg-rose-400/20 dark:text-rose-100 dark:border-rose-300/20',
  'bg-sky-100 text-sky-950 border-sky-200/80 dark:bg-sky-400/20 dark:text-sky-100 dark:border-sky-300/20',
  'bg-violet-100 text-violet-950 border-violet-200/80 dark:bg-violet-400/20 dark:text-violet-100 dark:border-violet-300/20',
  'bg-emerald-100 text-emerald-950 border-emerald-200/80 dark:bg-emerald-400/20 dark:text-emerald-100 dark:border-emerald-300/20',
  'bg-orange-100 text-orange-950 border-orange-200/80 dark:bg-orange-400/20 dark:text-orange-100 dark:border-orange-300/20',
  'bg-pink-100 text-pink-950 border-pink-200/80 dark:bg-pink-400/20 dark:text-pink-100 dark:border-pink-300/20',
  'bg-teal-100 text-teal-950 border-teal-200/80 dark:bg-teal-400/20 dark:text-teal-100 dark:border-teal-300/20',
];

export function getContextualSearchSuggestions(
  query: string,
  posts: VisualPost[],
  creatorsById: Record<string, CreatorProfile>,
  signals: UserPreferencesSignals,
  limit = 10
): ContextualSearchSuggestion[] {
  const normQuery = normalizeTag(query);
  const queryWords = new Set(normQuery.split(/\s+/).filter(Boolean));
  const candidateWeights = new Map<
    string,
    { label: string; score: number; thumbnailUrl?: string }
  >();

  const registerCandidate = (
    rawLabel: string,
    weight: number,
    thumb?: string
  ) => {
    const clean = normalizeTag(rawLabel);
    if (!clean || clean.length < 2 || clean === normQuery) return;
    if (queryWords.size === 1 && queryWords.has(clean)) return;

    const existing = candidateWeights.get(clean);
    const affinityBoost = (signals.tagAffinity[clean] ?? 0) * 3;
    const totalWeight = weight + affinityBoost;
    if (existing) {
      existing.score += totalWeight;
      if (!existing.thumbnailUrl && thumb) existing.thumbnailUrl = thumb;
    } else {
      const displayLabel =
        rawLabel.trim().length > 0
          ? rawLabel.trim().charAt(0).toUpperCase() + rawLabel.trim().slice(1)
          : clean;
      candidateWeights.set(clean, {
        label: displayLabel,
        score: totalWeight,
        thumbnailUrl: thumb,
      });
    }
  };

  const publicPosts = posts.filter((p) => p.visibility !== 'private');

  if (normQuery) {
    const matchedPosts = filterPostsBySearch(
      publicPosts,
      normQuery,
      'All',
      'All',
      creatorsById
    );
    const matchedCreators = Object.values(creatorsById).filter(
      (c) =>
        c.displayName.toLowerCase().includes(normQuery) ||
        c.handle.toLowerCase().includes(normQuery) ||
        c.aesthetics.some((a) => a.toLowerCase().includes(normQuery))
    );

    matchedCreators.forEach((creator) => {
      creator.displayName
        .split(/\s+/)
        .filter((part) => part.length >= 2)
        .forEach((part) => registerCandidate(part, 18, creator.avatarUrl));
      creator.aesthetics.forEach((aes) =>
        registerCandidate(aes, 16, creator.avatarUrl)
      );
    });

    matchedPosts.forEach((post) => {
      const creatorThumb = creatorsById[post.creatorId]?.avatarUrl;
      const thumb = post.imageUrl ?? creatorThumb;
      registerCandidate(post.category, 14, thumb);
      post.tags.forEach((tag) => registerCandidate(tag, 15, thumb));
      post.title
        .replace(/[^a-zA-Z0-9\s-]/g, ' ')
        .split(/\s+/)
        .filter((w) => w.length >= 4)
        .slice(0, 3)
        .forEach((word) => registerCandidate(word, 8, thumb));
    });

    // Supplement with personalized/trending tags matching any query prefix if pool is sparse
    if (candidateWeights.size < limit) {
      publicPosts.forEach((post) => {
        const thumb = post.imageUrl ?? creatorsById[post.creatorId]?.avatarUrl;
        post.tags.forEach((tag) => {
          if (
            normalizeTag(tag).includes(normQuery) ||
            signals.preferredAesthetics.some(
              (a) => normalizeTag(a) === normalizeTag(tag)
            )
          ) {
            registerCandidate(tag, 6, thumb);
          }
        });
      });
    }
  } else {
    // Empty query: build contextual suggestions from user's search history, affinity & preferred aesthetics
    signals.searchHistory.forEach((term, idx) => {
      const hit = publicPosts.find(
        (p) =>
          p.imageUrl &&
          (p.title.toLowerCase().includes(term.toLowerCase()) ||
            p.tags.some((t) => t.toLowerCase().includes(term.toLowerCase())))
      );
      registerCandidate(term, 24 - idx * 2, hit?.imageUrl);
    });

    signals.preferredAesthetics.forEach((aes) => {
      const hit = publicPosts.find(
        (p) =>
          p.imageUrl &&
          (p.category.toLowerCase() === aes.toLowerCase() ||
            p.tags.some((t) => t.toLowerCase().includes(aes.toLowerCase())))
      );
      registerCandidate(aes, 18, hit?.imageUrl);
    });

    publicPosts.forEach((post) => {
      const thumb = post.imageUrl ?? creatorsById[post.creatorId]?.avatarUrl;
      post.tags.slice(0, 4).forEach((tag) => registerCandidate(tag, 8, thumb));
    });
  }

  return Array.from(candidateWeights.entries())
    .sort((a, b) => b[1].score - a[1].score)
    .slice(0, limit)
    .map(([cleanKey, item], idx) => ({
      label: item.label,
      query: cleanKey,
      thumbnailUrl: item.thumbnailUrl,
      pastelClass: SUGGESTION_PASTEL_CLASSES[idx % SUGGESTION_PASTEL_CLASSES.length],
    }));
}

