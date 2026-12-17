export type PageId = 'home' | 'search' | 'drop' | 'profile' | 'boards' | 'settings';

export type AestheticCategory =
  | 'Fashion'
  | 'Clothing'
  | 'Makeup'
  | 'Nails'
  | 'Editorial'
  | 'Streetwear'
  | 'Graphic Art'
  | 'Portfolio';

export type VisualArtworkKind =
  | 'tennyson-quote'
  | 'botanical-potion'
  | 'rio-duotone'
  | 'autumn-marquee'
  | 'grunge-nails-grid'
  | 'architectural-monochrome'
  | 'retro-confection'
  | 'denim-color-study'
  | 'editorial-type-specimen'
  | 'kpop-stage-poster';

export interface ShoppableItem {
  brand: string;
  itemName: string;
  price: string;
  currency?: string;
}

export interface PinComment {
  id: string;
  authorHandle: string;
  authorName: string;
  text: string;
  createdAt: string;
}

export interface VisualPost {
  id: string;
  title: string;
  description: string;
  category: AestheticCategory;
  tags: string[];
  /** Generated image URL, uploaded data URL, or omitted when using bespoke artwork */
  imageUrl?: string;
  /** Bespoke inline SVG/typographic editorial artwork key for non-raster cards */
  artworkKind?: VisualArtworkKind;
  aspectRatio: '3/4' | '4/5' | '1/1' | '4/3' | '2/3';
  dominantColors: string[];
  colorFamily: 'monochrome' | 'warm' | 'cool' | 'amber' | 'pastel';
  creatorId: string;
  likes: number;
  comments: PinComment[];
  createdAt: string;
  visibility: 'public' | 'followers' | 'private';
  tagSource: 'curated' | 'local-visual-analysis';
  shoppable?: ShoppableItem;
}

export interface CreatorProfile {
  id: string;
  handle: string;
  displayName: string;
  bio: string;
  note?: string;
  avatarUrl?: string;
  avatarInitials: string;
  avatarGradient: string;
  verified?: boolean;
  role: string;
  followers: number;
  following: number;
  aesthetics: string[];
  portfolioCollections: {
    id: string;
    title: string;
    subtitle: string;
    postIds: string[];
  }[];
}

export interface Board {
  id: string;
  title: string;
  kind: 'board' | 'album' | 'moodboard';
  isPrivate: boolean;
  postIds: string[];
  updatedAt: string;
}

export interface FollowRequest {
  id: string;
  handle: string;
  displayName: string;
  subtitle: string;
  avatarInitials: string;
  avatarGradient: string;
}

export interface ActivityNotification {
  id: string;
  section: 'Today' | 'This week';
  actorHandle: string;
  text: string;
  timeAgo: string;
  postId?: string;
  unread: boolean;
}

export interface DirectMessageThread {
  id: string;
  creatorId: string;
  handle: string;
  displayName: string;
  avatarInitials: string;
  avatarGradient: string;
  avatarUrl?: string;
  unreadCount: number;
  messages: {
    id: string;
    sender: 'me' | 'them';
    text: string;
    timestamp: string;
    attachmentTitle?: string;
  }[];
}

export interface UserPreferencesSignals {
  preferredAesthetics: string[];
  searchHistory: string[];
  tagAffinity: Record<string, number>;
  likedPostIds: string[];
  savedPostIds: string[];
  viewedPostIds: string[];
  followingIds: string[];
  boostedTags: string[];
  mutedTags: string[];
  hiddenPostIds: string[];
}

export interface AppearanceSettings {
  theme: 'dark' | 'light';
  accentColor: string;
  backgroundMode: 'solid' | 'gallery';
  backgroundColor: string;
  backgroundImage: string;
  iconColor: string;
  borderRadiusStyle: 'sharp' | 'soft' | 'rounded';
  borderWidthPx: number;
  hideLikeAndShareCounts: boolean;
  privateAccount: boolean;
  allowCommentsFrom: 'everyone' | 'following' | 'off';
  allowStoryShares: boolean;
  pushNotifications: boolean;
  emailNotifications: boolean;
}
