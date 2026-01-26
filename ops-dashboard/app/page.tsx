'use client';

import { useEffect, useState } from 'react';
import Header from '@/components/Header';
import ArticleCard from '@/components/ArticleCard';
import SocialDraftCard from '@/components/SocialDraftCard';
import { Article, ArticleType, SocialDraft, SocialPlatform, SocialStatus, WordPressStatus } from '@/lib/types';
import { articleTypeConfig, getArticleStats } from '@/lib/utils';

export default function DashboardPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [socialDrafts, setSocialDrafts] = useState<SocialDraft[]>([]);
  const [isLoadingArticles, setIsLoadingArticles] = useState(true);
  const [isLoadingSocial, setIsLoadingSocial] = useState(true);
  const [activeTab, setActiveTab] = useState<'articles' | 'social'>('articles');

  // Article filters
  const [articleTypeFilter, setArticleTypeFilter] = useState<ArticleType | 'all'>('all');
  const [articleStatusFilter, setArticleStatusFilter] = useState<WordPressStatus | 'all'>('all');

  // Social filters
  const [socialPlatformFilter, setSocialPlatformFilter] = useState<SocialPlatform | 'all'>('all');
  const [socialStatusFilter, setSocialStatusFilter] = useState<SocialStatus | 'all'>('pending');
  const [socialGroupBy, setSocialGroupBy] = useState<'article' | 'platform'>('article');

  useEffect(() => {
    loadArticles();
    loadSocialDrafts();
  }, []);

  const loadArticles = async () => {
    setIsLoadingArticles(true);
    try {
      const response = await fetch('/api/articles');
      const data = await response.json();
      setArticles(data);
    } catch (error) {
      console.error('Failed to load articles:', error);
    } finally {
      setIsLoadingArticles(false);
    }
  };

  const loadSocialDrafts = async () => {
    setIsLoadingSocial(true);
    try {
      const response = await fetch('/api/social');
      const data = await response.json();
      setSocialDrafts(data);
    } catch (error) {
      console.error('Failed to load social drafts:', error);
    } finally {
      setIsLoadingSocial(false);
    }
  };

  const handlePublishSocial = async (draftId: number, platforms: string[]) => {
    try {
      const response = await fetch('/api/social/publish', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ draftId, platforms }),
      });

      if (response.ok) {
        // Reload social drafts to reflect the change
        await loadSocialDrafts();
      } else {
        console.error('Failed to publish');
      }
    } catch (error) {
      console.error('Error publishing:', error);
    }
  };

  // Filter articles
  const filteredArticles = articles.filter(article => {
    const typeMatch = articleTypeFilter === 'all' || article.type === articleTypeFilter;
    const statusMatch = articleStatusFilter === 'all' || article.status === articleStatusFilter;
    return typeMatch && statusMatch;
  });

  // Filter social drafts
  const filteredSocialDrafts = socialDrafts.filter(draft => {
    const platformMatch = socialPlatformFilter === 'all' || draft.platform === socialPlatformFilter;
    const statusMatch = socialStatusFilter === 'all' || draft.status === socialStatusFilter;
    return platformMatch && statusMatch;
  });

  const stats = getArticleStats(articles);
  const pendingSocialCount = socialDrafts.filter(d => d.status === 'pending').length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-off-white via-paper to-off-white">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8 animate-slide-up">
          <div className="bg-white rounded-lg border-2 border-slate-200 p-4 shadow-lg hover:shadow-xl transition-shadow">
            <div className="text-3xl font-display font-bold text-navy-deep mb-1">{stats.total}</div>
            <div className="text-sm text-slate-600 font-semibold">Total Articles</div>
          </div>
          <div className="bg-white rounded-lg border-2 border-amber-200 p-4 shadow-lg hover:shadow-xl transition-shadow">
            <div className="text-3xl font-display font-bold text-amber-600 mb-1">{stats.byStatus.draft}</div>
            <div className="text-sm text-slate-600 font-semibold">Drafts</div>
          </div>
          <div className="bg-white rounded-lg border-2 border-green-200 p-4 shadow-lg hover:shadow-xl transition-shadow">
            <div className="text-3xl font-display font-bold text-forest mb-1">{stats.byStatus.publish}</div>
            <div className="text-sm text-slate-600 font-semibold">Published</div>
          </div>
          <div className="bg-white rounded-lg border-2 border-crimson/20 p-4 shadow-lg hover:shadow-xl transition-shadow">
            <div className="text-3xl font-display font-bold text-crimson mb-1">{pendingSocialCount}</div>
            <div className="text-sm text-slate-600 font-semibold">Pending Social</div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-2 mb-6 animate-slide-up stagger-1">
          <button
            onClick={() => setActiveTab('articles')}
            className={`flex-1 md:flex-none px-6 py-3 rounded-lg font-bold transition-all ${
              activeTab === 'articles'
                ? 'bg-navy-deep text-white shadow-lg'
                : 'bg-white text-navy-deep border-2 border-slate-200 hover:border-navy-deep'
            }`}
          >
            📰 Articles
          </button>
          <button
            onClick={() => setActiveTab('social')}
            className={`flex-1 md:flex-none px-6 py-3 rounded-lg font-bold transition-all relative ${
              activeTab === 'social'
                ? 'bg-navy-deep text-white shadow-lg'
                : 'bg-white text-navy-deep border-2 border-slate-200 hover:border-navy-deep'
            }`}
          >
            📱 Social Queue
            {pendingSocialCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-crimson text-white text-xs font-bold px-2 py-1 rounded-full">
                {pendingSocialCount}
              </span>
            )}
          </button>
        </div>

        {/* Articles View */}
        {activeTab === 'articles' && (
          <div className="animate-slide-up stagger-2">
            {/* Filters */}
            <div className="bg-white rounded-lg border-2 border-slate-200 p-4 mb-6 shadow-lg">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-semibold text-navy-deep mb-2">Article Type</label>
                  <select
                    value={articleTypeFilter}
                    onChange={(e) => setArticleTypeFilter(e.target.value as ArticleType | 'all')}
                    className="w-full px-4 py-2 border-2 border-slate-300 rounded-lg focus:border-crimson outline-none transition-colors font-semibold"
                  >
                    <option value="all">All Types</option>
                    {Object.entries(articleTypeConfig).map(([key, config]) => (
                      <option key={key} value={key}>
                        {config.icon} {config.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-semibold text-navy-deep mb-2">Status</label>
                  <select
                    value={articleStatusFilter}
                    onChange={(e) => setArticleStatusFilter(e.target.value as WordPressStatus | 'all')}
                    className="w-full px-4 py-2 border-2 border-slate-300 rounded-lg focus:border-crimson outline-none transition-colors font-semibold"
                  >
                    <option value="all">All Statuses</option>
                    <option value="draft">Draft</option>
                    <option value="publish">Published</option>
                    <option value="pending">Pending</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Articles Grid */}
            {isLoadingArticles ? (
              <div className="text-center py-12">
                <div className="inline-block animate-pulse-subtle">
                  <svg className="w-12 h-12 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                </div>
                <p className="text-slate-600 font-semibold mt-4">Loading articles...</p>
              </div>
            ) : filteredArticles.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-lg border-2 border-slate-200">
                <svg className="w-16 h-16 text-slate-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <p className="text-slate-600 font-semibold">No articles found</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredArticles.map((article, index) => (
                  <div key={article.id} className={`animate-slide-up stagger-${Math.min(index + 1, 5)}`}>
                    <ArticleCard article={article} />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Social Queue View */}
        {activeTab === 'social' && (
          <div className="animate-slide-up stagger-2">
            {/* Filters */}
            <div className="bg-white rounded-lg border-2 border-slate-200 p-4 mb-6 shadow-lg">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-semibold text-navy-deep mb-2">Platform</label>
                  <select
                    value={socialPlatformFilter}
                    onChange={(e) => setSocialPlatformFilter(e.target.value as SocialPlatform | 'all')}
                    className="w-full px-4 py-2 border-2 border-slate-300 rounded-lg focus:border-crimson outline-none transition-colors font-semibold"
                  >
                    <option value="all">All Platforms</option>
                    <option value="linkedin">💼 LinkedIn</option>
                    <option value="x">🐦 X / Twitter</option>
                    <option value="facebook">👥 Facebook</option>
                  </select>
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-semibold text-navy-deep mb-2">Status</label>
                  <select
                    value={socialStatusFilter}
                    onChange={(e) => setSocialStatusFilter(e.target.value as SocialStatus | 'all')}
                    className="w-full px-4 py-2 border-2 border-slate-300 rounded-lg focus:border-crimson outline-none transition-colors font-semibold"
                  >
                    <option value="all">All Statuses</option>
                    <option value="pending">Pending</option>
                    <option value="published">Published</option>
                    <option value="failed">Failed</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Social Drafts Grid */}
            {isLoadingSocial ? (
              <div className="text-center py-12">
                <div className="inline-block animate-pulse-subtle">
                  <svg className="w-12 h-12 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                </div>
                <p className="text-slate-600 font-semibold mt-4">Loading social drafts...</p>
              </div>
            ) : filteredSocialDrafts.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-lg border-2 border-slate-200">
                <svg className="w-16 h-16 text-slate-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z" />
                </svg>
                <p className="text-slate-600 font-semibold">No social drafts found</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredSocialDrafts.map((draft, index) => (
                  <div key={draft.id} className={`animate-slide-up stagger-${Math.min(index + 1, 5)}`}>
                    <SocialDraftCard draft={draft} onPublish={handlePublishSocial} />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
