'use client';

import { useState } from 'react';
import { SocialDraft } from '@/lib/types';
import { platformConfig, socialStatusConfig, formatDate, truncateText } from '@/lib/utils';

interface SocialDraftCardProps {
  draft: SocialDraft;
  onPublish?: (draftId: number, platforms: string[]) => void;
}

export default function SocialDraftCard({ draft, onPublish }: SocialDraftCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);

  const platformInfo = platformConfig[draft.platform];
  const statusInfo = socialStatusConfig[draft.status];

  const handlePublish = async () => {
    if (!onPublish) return;

    setIsPublishing(true);
    try {
      await onPublish(draft.id, [draft.platform]);
    } finally {
      setIsPublishing(false);
    }
  };

  const contentPreview = truncateText(draft.content, 150);
  const showExpandButton = draft.content.length > 150;

  return (
    <div className="card-stack bg-white rounded-lg border-2 border-slate-200 hover:border-slate-400 transition-all duration-300 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-paper to-off-white p-4 border-b-2 border-slate-200">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-sm text-slate-600 mb-1">
              Article:
            </p>
            <h4 className="font-display font-bold text-base text-navy-deep leading-tight">
              {draft.articleTitle}
            </h4>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-white text-xs font-bold ${platformInfo.color}`}>
            <span>{platformInfo.icon}</span>
            <span>{platformInfo.label}</span>
          </span>
          <span className={`px-2 py-1 rounded text-xs font-semibold ${statusInfo.color}`}>
            {statusInfo.label}
          </span>
          <span className="text-xs text-slate-500 font-mono ml-auto">
            {formatDate(draft.createdAt)}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="bg-slate-50 rounded-lg p-3 border border-slate-200 mb-4">
          <p className="text-sm text-navy-deep whitespace-pre-wrap leading-relaxed">
            {isExpanded ? draft.content : contentPreview}
          </p>
          {showExpandButton && (
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="text-xs text-crimson hover:text-crimson-dark font-semibold mt-2 flex items-center gap-1"
            >
              {isExpanded ? (
                <>
                  <span>Show less</span>
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                  </svg>
                </>
              ) : (
                <>
                  <span>Show more</span>
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </>
              )}
            </button>
          )}
        </div>

        {/* Character Count */}
        <div className="text-xs text-slate-500 font-mono mb-4">
          {draft.content.length} characters
        </div>

        {/* Actions */}
        {draft.status === 'pending' && (
          <button
            onClick={handlePublish}
            disabled={isPublishing}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-forest hover:bg-forest-light text-white rounded-lg transition-colors font-bold disabled:opacity-50 disabled:cursor-not-allowed btn-primary"
          >
            {isPublishing ? (
              <>
                <svg className="animate-spin w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                <span>Publishing...</span>
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                <span>Publish to {platformInfo.label}</span>
              </>
            )}
          </button>
        )}

        {draft.status === 'published' && draft.publishedAt && (
          <div className="flex items-center gap-2 text-sm text-forest bg-green-50 px-4 py-3 rounded-lg border border-forest/20">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="font-semibold">Published {formatDate(draft.publishedAt)}</span>
          </div>
        )}
      </div>
    </div>
  );
}
