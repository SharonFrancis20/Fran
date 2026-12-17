import test from 'node:test';
import assert from 'node:assert/strict';
import {
  extractPaletteFromRgba,
  filterPostsBySearch,
  findVisuallySimilarPosts,
  generateAutoTagsFromDraft,
  rankPostsPersonalized,
  scorePostForUser,
} from './recommendation';
import type { CreatorProfile, UserPreferencesSignals, VisualPost } from '../types/afflatus';

const mockCreators: Record<string, CreatorProfile> = {
  c1: {
    id: 'c1',
    handle: 'glowandsave',
    displayName: 'Glow&Save',
    bio: 'Nail & beauty studio',
    avatarInitials: 'GS',
    avatarGradient: 'from-amber-500 to-rose-500',
    role: 'Beauty Creator',
    followers: 1200,
    following: 45,
    aesthetics: ['Nails', 'Warm'],
    portfolioCollections: [],
  },
  c2: {
    id: 'c2',
    handle: 'lalalalisa_m',
    displayName: 'Lalisa Manobal',
    bio: 'Streetwear & editorial',
    avatarInitials: 'LM',
    avatarGradient: 'from-indigo-500 to-purple-500',
    role: 'Creator',
    followers: 108000000,
    following: 12,
    aesthetics: ['Streetwear', 'Fashion'],
    portfolioCollections: [],
  },
};

const samplePosts: VisualPost[] = [
  {
    id: 'p1',
    title: 'Tortoiseshell & Black Gloss Manicure',
    description: 'Amber tortoiseshell nails paired with charcoal knitwear.',
    category: 'Nails',
    tags: ['nail art', 'tortoiseshell', 'amber', 'manicure'],
    aspectRatio: '3/4',
    dominantColors: ['#1c1917', '#b45309', '#d6d3d1'],
    colorFamily: 'amber',
    creatorId: 'c1',
    likes: 1200,
    comments: [],
    createdAt: '2026-12-10',
    visibility: 'public',
    tagSource: 'curated',
  },
  {
    id: 'p2',
    title: 'Mustard Tracksuit Urban Promenade',
    description: 'Sunlit street style portrait in bold monochrome yellow.',
    category: 'Streetwear',
    tags: ['streetwear', 'yellow', 'urban outfit', 'sunglasses'],
    aspectRatio: '3/4',
    dominantColors: ['#ca8a04', '#f5f5f4', '#27272a'],
    colorFamily: 'warm',
    creatorId: 'c2',
    likes: 3400,
    comments: [],
    createdAt: '2026-12-11',
    visibility: 'public',
    tagSource: 'curated',
  },
  {
    id: 'p3',
    title: 'Architectural Black Wool Blazer',
    description: 'Minimalist monochrome blazer in limestone courtyard.',
    category: 'Fashion',
    tags: ['minimalist', 'monochrome', 'blazer', 'tailoring'],
    aspectRatio: '3/4',
    dominantColors: ['#111827', '#e5e7eb', '#78716c'],
    colorFamily: 'monochrome',
    creatorId: 'c2',
    likes: 850,
    comments: [],
    createdAt: '2026-12-12',
    visibility: 'public',
    tagSource: 'curated',
  },
];

test('scorePostForUser boosts posts matching search history and aesthetic preferences', () => {
  const signals: UserPreferencesSignals = {
    preferredAesthetics: ['Nails'],
    searchHistory: ['tortoiseshell'],
    tagAffinity: { 'nail art': 3 },
    likedPostIds: [],
    savedPostIds: [],
    viewedPostIds: [],
    followingIds: [],
    boostedTags: [],
    mutedTags: [],
    hiddenPostIds: [],
  };

  const ranked = rankPostsPersonalized(samplePosts, signals);
  assert.equal(ranked[0].post.id, 'p1');
  assert.ok(ranked[0].score > ranked[1].score);
});

test('See less mutedTags penalizes matching posts and hiddenPostIds removes them', () => {
  const signals: UserPreferencesSignals = {
    preferredAesthetics: [],
    searchHistory: [],
    tagAffinity: {},
    likedPostIds: [],
    savedPostIds: [],
    viewedPostIds: [],
    followingIds: [],
    boostedTags: ['minimalist'],
    mutedTags: ['nail art'],
    hiddenPostIds: ['p2'],
  };

  const ranked = rankPostsPersonalized(samplePosts, signals);
  assert.equal(ranked.length, 2);
  assert.equal(ranked[0].post.id, 'p3');
  const p1Score = scorePostForUser(samplePosts[0], signals, samplePosts);
  assert.ok(p1Score.score < ranked[0].score);
});

test('filterPostsBySearch matches tags, categories, color family, and creator handle', () => {
  const byCreator = filterPostsBySearch(samplePosts, 'lalalalisa', 'All', 'All', mockCreators);
  assert.equal(byCreator.length, 2);

  const byColor = filterPostsBySearch(samplePosts, '', 'All', 'monochrome', mockCreators);
  assert.equal(byColor.length, 1);
  assert.equal(byColor[0].id, 'p3');
});

test('generateAutoTagsFromDraft derives tags from category, title, and hex palette', () => {
  const tags = generateAutoTagsFromDraft({
    title: 'Velvet Evening Gown',
    description: 'Studio lighting portrait with dramatic drape',
    category: 'Fashion',
    dominantColors: ['#111111', '#d97706'],
  });
  assert.ok(tags.includes('fashion'));
  assert.ok(tags.includes('obsidian black'));
  assert.ok(tags.includes('velvet'));
});

test('extractPaletteFromRgba returns distinct hex swatches', () => {
  const pixels = new Uint8ClampedArray([
    15, 15, 15, 255, 15, 15, 15, 255, 15, 15, 15, 255, 15, 15, 15, 255,
    240, 180, 40, 255, 240, 180, 40, 255, 240, 180, 40, 255, 240, 180, 40, 255,
  ]);
  const palette = extractPaletteFromRgba(pixels, 3);
  assert.ok(palette.length >= 2);
  assert.match(palette[0], /^#[0-9a-f]{6}$/);
});

test('findVisuallySimilarPosts excludes target and prioritizes matching tags/category', () => {
  const similar = findVisuallySimilarPosts(samplePosts[1], samplePosts, 2);
  assert.equal(similar.length, 2);
  assert.ok(similar.every((p) => p.id !== 'p2'));
});

test('getContextualSearchSuggestions adapts to query, creators, and user history', async () => {
  const { getContextualSearchSuggestions } = await import('./recommendation');
  const signals: UserPreferencesSignals = {
    preferredAesthetics: ['Nails'],
    searchHistory: ['streetwear'],
    tagAffinity: { tortoiseshell: 5 },
    likedPostIds: [],
    savedPostIds: [],
    viewedPostIds: [],
    followingIds: [],
    boostedTags: [],
    mutedTags: [],
    hiddenPostIds: [],
  };

  const forLalisa = getContextualSearchSuggestions(
    'Lalisa',
    samplePosts,
    mockCreators,
    signals,
    6
  );
  assert.ok(forLalisa.length >= 3);
  assert.ok(forLalisa.some((s) => s.query === 'manobal' || s.query === 'streetwear'));
  assert.ok(forLalisa.every((s) => s.query !== 'lalisa'));

  const forEmpty = getContextualSearchSuggestions(
    '',
    samplePosts,
    mockCreators,
    signals,
    6
  );
  assert.ok(forEmpty.length >= 3);
  assert.ok(forEmpty[0].pastelClass.length > 0);
});
