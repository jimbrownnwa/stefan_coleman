// Article Types
export type ArticleType = 'investigation' | 'settlement' | 'complaint' | 'news';

export type WordPressStatus = 'draft' | 'publish' | 'pending' | 'private';

export interface Article {
  id: number;
  title: string;
  type: ArticleType;
  status: WordPressStatus;
  publishDate: string;
  editUrl: string;
  liveUrl: string;
  excerpt?: string;
}

// Social Media Types
export type SocialPlatform = 'linkedin' | 'x' | 'facebook';

export type SocialStatus = 'pending' | 'published' | 'failed';

export interface SocialDraft {
  id: number;
  articleId: number;
  articleTitle: string;
  platform: SocialPlatform;
  content: string;
  status: SocialStatus;
  publishedAt?: string;
  createdAt: string;
}

// API Response Types
export interface WordPressArticleResponse {
  id: number;
  title: {
    rendered: string;
  };
  status: WordPressStatus;
  date: string;
  link: string;
  excerpt?: {
    rendered: string;
  };
  article_type?: ArticleType[];
  _embedded?: {
    'wp:term'?: Array<Array<{
      name: string;
      taxonomy: string;
    }>>;
  };
}

export interface N8nSocialDraftResponse {
  id: number;
  article_id: number;
  article_title: string;
  platform: SocialPlatform;
  content: string;
  status: SocialStatus;
  published_at?: string;
  created_at: string;
}

// Filter Types
export interface ArticleFilters {
  type?: ArticleType | 'all';
  status?: WordPressStatus | 'all';
}

export interface SocialFilters {
  platform?: SocialPlatform | 'all';
  status?: SocialStatus | 'all';
  groupBy?: 'article' | 'platform';
}
