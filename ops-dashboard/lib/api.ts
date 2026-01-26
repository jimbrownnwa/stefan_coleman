import {
  Article,
  ArticleType,
  SocialDraft,
  WordPressArticleResponse,
  N8nSocialDraftResponse,
} from './types';

const WORDPRESS_API_URL = process.env.WORDPRESS_API_URL || '';
const WORDPRESS_USERNAME = process.env.WORDPRESS_USERNAME || '';
const WORDPRESS_APP_PASSWORD = process.env.WORDPRESS_APP_PASSWORD || '';
const N8N_API_URL = process.env.N8N_API_URL || '';
const N8N_API_KEY = process.env.N8N_API_KEY || '';
const N8N_PROJECT_ID = process.env.N8N_PROJECT_ID || '';
const N8N_SOCIAL_DRAFTS_TABLE_ID = process.env.N8N_SOCIAL_DRAFTS_TABLE_ID || '';
const N8N_SOCIAL_WEBHOOK_FETCH_URL = process.env.N8N_SOCIAL_WEBHOOK_FETCH_URL || '';
const N8N_SOCIAL_WEBHOOK_URL = process.env.N8N_SOCIAL_WEBHOOK_URL || '';

// WordPress API Functions
export async function fetchArticles(): Promise<Article[]> {
  try {
    const auth = Buffer.from(`${WORDPRESS_USERNAME}:${WORDPRESS_APP_PASSWORD}`).toString('base64');

    const response = await fetch(
      `${WORDPRESS_API_URL}/posts?per_page=100&status=draft,publish,pending,private&_embed&orderby=date&order=desc`,
      {
        headers: {
          'Authorization': `Basic ${auth}`,
        },
        cache: 'no-store',
      }
    );

    if (!response.ok) {
      throw new Error(`WordPress API error: ${response.status}`);
    }

    const posts: WordPressArticleResponse[] = await response.json();

    return posts.map(post => {
      // Extract article type from categories or custom taxonomy
      let articleType: ArticleType = 'news'; // default

      if (post._embedded?.['wp:term']) {
        const terms = post._embedded['wp:term'].flat();
        const typeCategory = terms.find(term =>
          ['investigation', 'settlement', 'complaint', 'news'].includes(term.name.toLowerCase())
        );
        if (typeCategory) {
          articleType = typeCategory.name.toLowerCase() as ArticleType;
        }
      }

      return {
        id: post.id,
        title: post.title.rendered,
        type: articleType,
        status: post.status,
        publishDate: post.date,
        editUrl: `${WORDPRESS_API_URL.replace('/wp-json/wp/v2', '')}/wp-admin/post.php?post=${post.id}&action=edit`,
        liveUrl: post.link,
        excerpt: post.excerpt?.rendered,
      };
    });
  } catch (error) {
    console.error('Failed to fetch articles:', error);
    throw error;
  }
}

// n8n Social Drafts API Functions
export async function fetchSocialDrafts(): Promise<SocialDraft[]> {
  try {
    // Check if n8n webhook is configured
    if (!N8N_SOCIAL_WEBHOOK_FETCH_URL) {
      console.log('n8n webhook not configured, using mock data');
      return [];
    }

    // Call n8n webhook to fetch social drafts from Data Table
    console.log('Calling n8n webhook:', N8N_SOCIAL_WEBHOOK_FETCH_URL);
    const response = await fetch(N8N_SOCIAL_WEBHOOK_FETCH_URL, {
      cache: 'no-store',
    });

    console.log('Response status:', response.status);

    if (!response.ok) {
      throw new Error(`n8n webhook error: ${response.status}`);
    }

    const text = await response.text();
    console.log('Response text:', text);

    // Parse JSON, handle empty response
    if (!text || text.trim() === '') {
      console.log('Empty response from webhook, returning empty array');
      return [];
    }

    const data = JSON.parse(text);

    // n8n Data Table returns array of rows directly
    // Map to SocialDraft format
    return data.map((row: any) => ({
      id: row.id,
      articleId: row.articleId,
      articleTitle: row.articleTitle,
      platform: row.platform,
      content: row.content,
      status: row.status,
      publishedAt: row.publishedAt || null,
      createdAt: row.createdAt,
    }));
  } catch (error) {
    console.error('Failed to fetch social drafts:', error);
    // Return empty array on error
    return [];
  }
}

// Social Publishing Function
export async function publishSocialDraft(draftId: number, platforms: string[]): Promise<void> {
  try {
    const response = await fetch(N8N_SOCIAL_WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        draftId,
        platforms,
        timestamp: new Date().toISOString(),
      }),
    });

    if (!response.ok) {
      throw new Error(`Failed to publish: ${response.status}`);
    }
  } catch (error) {
    console.error('Failed to publish social draft:', error);
    throw error;
  }
}

// Mock data for development/testing
export function getMockArticles(): Article[] {
  return [
    {
      id: 1,
      title: 'Equifax Data Breach Settlement: Up to $425 Per Person Available',
      type: 'settlement',
      status: 'publish',
      publishDate: new Date().toISOString(),
      editUrl: 'https://classactionnews.com/wp-admin/post.php?post=1&action=edit',
      liveUrl: 'https://classactionnews.com/equifax-settlement',
      excerpt: 'Major settlement reached in Equifax data breach case...',
    },
    {
      id: 2,
      title: 'Are You Affected by the Apple Butterfly Keyboard Lawsuit?',
      type: 'investigation',
      status: 'draft',
      publishDate: new Date().toISOString(),
      editUrl: 'https://classactionnews.com/wp-admin/post.php?post=2&action=edit',
      liveUrl: 'https://classactionnews.com/apple-keyboard-investigation',
      excerpt: 'Investigation launched into Apple MacBook keyboard defects...',
    },
    {
      id: 3,
      title: 'Facebook Hit With Class Action Over Biometric Privacy Violations',
      type: 'complaint',
      status: 'publish',
      publishDate: new Date(Date.now() - 86400000).toISOString(),
      editUrl: 'https://classactionnews.com/wp-admin/post.php?post=3&action=edit',
      liveUrl: 'https://classactionnews.com/facebook-biometric-lawsuit',
      excerpt: 'New lawsuit filed against Facebook for facial recognition violations...',
    },
    {
      id: 4,
      title: 'Update: Amazon Ring Settlement Approved by Court',
      type: 'news',
      status: 'publish',
      publishDate: new Date(Date.now() - 172800000).toISOString(),
      editUrl: 'https://classactionnews.com/wp-admin/post.php?post=4&action=edit',
      liveUrl: 'https://classactionnews.com/amazon-ring-settlement-approved',
      excerpt: 'Court gives final approval to Ring privacy settlement...',
    },
  ];
}

export function getMockSocialDrafts(): SocialDraft[] {
  return [
    {
      id: 1,
      articleId: 1,
      articleTitle: 'Equifax Data Breach Settlement: Up to $425 Per Person Available',
      platform: 'linkedin',
      content: '🚨 Equifax Settlement Update: If you were affected by the 2017 data breach, you may be eligible for up to $425. Claim deadline is approaching. Learn more about eligibility and how to file your claim. #ClassAction #DataBreach #ConsumerRights',
      status: 'pending',
      createdAt: new Date().toISOString(),
    },
    {
      id: 2,
      articleId: 1,
      articleTitle: 'Equifax Data Breach Settlement: Up to $425 Per Person Available',
      platform: 'x',
      content: '💰 Equifax settlement: Up to $425 available for data breach victims. Deadline approaching. Check if you qualify 👉 [link]',
      status: 'pending',
      createdAt: new Date().toISOString(),
    },
    {
      id: 3,
      articleId: 3,
      articleTitle: 'Facebook Hit With Class Action Over Biometric Privacy Violations',
      platform: 'linkedin',
      content: 'JUST FILED: Facebook faces new class action lawsuit over biometric privacy violations. Illinois residents may be affected. The complaint alleges unauthorized use of facial recognition technology without proper consent. Full details in our latest coverage. #Privacy #ClassAction #BigTech',
      status: 'published',
      publishedAt: new Date(Date.now() - 3600000).toISOString(),
      createdAt: new Date(Date.now() - 7200000).toISOString(),
    },
    {
      id: 4,
      articleId: 2,
      articleTitle: 'Are You Affected by the Apple Butterfly Keyboard Lawsuit?',
      platform: 'facebook',
      content: 'Were you affected by keyboard issues with your MacBook? We\'re investigating reports of defective "butterfly" keyboards on MacBook models from 2015-2019. If you experienced repeated key failures or had to pay for repairs, you may qualify to join this investigation. Learn more about your rights.',
      status: 'pending',
      createdAt: new Date().toISOString(),
    },
  ];
}
