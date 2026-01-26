import { Article, ArticleType, SocialPlatform, SocialStatus, WordPressStatus } from './types';

// Article Type Configuration
export const articleTypeConfig = {
  investigation: {
    label: 'Investigation',
    color: 'text-amber-600 bg-amber-50 border-amber-600',
    icon: '🔍',
  },
  settlement: {
    label: 'Settlement',
    color: 'text-forest bg-green-50 border-forest',
    icon: '⚖️',
  },
  complaint: {
    label: 'Complaint',
    color: 'text-crimson bg-red-50 border-crimson',
    icon: '📄',
  },
  news: {
    label: 'News',
    color: 'text-slate bg-slate-100 border-slate',
    icon: '📰',
  },
};

// Platform Configuration
export const platformConfig = {
  linkedin: {
    label: 'LinkedIn',
    color: 'bg-blue-600',
    icon: '💼',
  },
  x: {
    label: 'X / Twitter',
    color: 'bg-black',
    icon: '🐦',
  },
  facebook: {
    label: 'Facebook',
    color: 'bg-blue-500',
    icon: '👥',
  },
};

// Status Configuration
export const statusConfig = {
  draft: {
    label: 'Draft',
    color: 'text-slate-600 bg-slate-100',
  },
  publish: {
    label: 'Published',
    color: 'text-forest bg-green-100',
  },
  pending: {
    label: 'Pending',
    color: 'text-amber-600 bg-amber-100',
  },
  private: {
    label: 'Private',
    color: 'text-slate-500 bg-slate-50',
  },
};

export const socialStatusConfig = {
  pending: {
    label: 'Pending',
    color: 'text-amber-600 bg-amber-100',
  },
  published: {
    label: 'Published',
    color: 'text-forest bg-green-100',
  },
  failed: {
    label: 'Failed',
    color: 'text-crimson bg-red-100',
  },
};

// Date Formatting
export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
  });
}

export function formatFullDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// Text Truncation
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '...';
}

// Strip HTML Tags
export function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, '');
}

// Filter Articles
export function filterArticles(
  articles: Article[],
  typeFilter: ArticleType | 'all',
  statusFilter: WordPressStatus | 'all'
): Article[] {
  return articles.filter(article => {
    const typeMatch = typeFilter === 'all' || article.type === typeFilter;
    const statusMatch = statusFilter === 'all' || article.status === statusFilter;
    return typeMatch && statusMatch;
  });
}

// Get Article Type Stats
export function getArticleStats(articles: Article[]) {
  return {
    total: articles.length,
    byType: {
      investigation: articles.filter(a => a.type === 'investigation').length,
      settlement: articles.filter(a => a.type === 'settlement').length,
      complaint: articles.filter(a => a.type === 'complaint').length,
      news: articles.filter(a => a.type === 'news').length,
    },
    byStatus: {
      draft: articles.filter(a => a.status === 'draft').length,
      publish: articles.filter(a => a.status === 'publish').length,
      pending: articles.filter(a => a.status === 'pending').length,
    },
  };
}

// Validation
export function validatePassword(password: string): boolean {
  return password === process.env.DASHBOARD_PASSWORD;
}
