# ClassActionNews.com Operations Dashboard

A distinctive, editorial-inspired operations dashboard for managing the ClassActionNews.com content pipeline and social media queue.

## Design Concept

**"Newsroom Command Center"** - An authoritative, professional dashboard inspired by editorial newsrooms and legal briefing rooms. Features bold typography, document-stack card effects, and stamp-style badges that feel like legal document markers.

### Visual Identity

- **Typography**: Playfair Display (editorial headlines) + Source Sans 3 (clean body text)
- **Color Palette**: Deep Navy, Crimson Red, Amber, Forest Green - authoritative and professional
- **Interactions**: Smooth transitions, staggered animations, purposeful micro-interactions
- **Card Design**: Document stack effects with subtle shadows

## Features

### Article Management
- **Article Feed**: View all articles with type badges (Investigation, Settlement, Complaint, News)
- **Smart Filtering**: Filter by article type and WordPress status
- **Quick Actions**: Direct links to WordPress editor and live articles
- **Real-time Stats**: Dashboard overview with article counts by type and status

### Social Media Queue
- **Platform-Specific Drafts**: LinkedIn, X/Twitter, Facebook content ready to publish
- **One-Click Publishing**: Publish directly to social platforms (triggers n8n webhook)
- **Status Tracking**: Pending → Published workflow with timestamps
- **Content Preview**: Expandable social post previews with character counts

### Mobile-Responsive
- Touch-friendly interface for publishing on the go
- Responsive grid layouts
- Collapsible sections for small screens

## Tech Stack

- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS with custom design system
- **Data Sources**:
  - WordPress REST API (articles)
  - n8n Data Table API (social drafts)
- **Authentication**: Simple password-based auth (cookie-based session)
- **Deployment**: Vercel (recommended)

## Setup Instructions

### 1. Install Dependencies

```bash
cd ops-dashboard
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local` and fill in your credentials:

```bash
cp .env.example .env.local
```

Required environment variables:

```env
# Authentication
DASHBOARD_PASSWORD=your-secure-password-here

# WordPress API
WORDPRESS_API_URL=https://classactionnews.com/wp-json/wp/v2
WORDPRESS_USERNAME=your-wordpress-username
WORDPRESS_APP_PASSWORD=your-wordpress-app-password

# n8n API (for social drafts)
N8N_API_URL=https://your-n8n-instance.app.n8n.cloud/api/v1
N8N_API_KEY=your-n8n-api-key

# n8n Webhook (for social publishing)
N8N_SOCIAL_WEBHOOK_URL=https://your-n8n-instance.app.n8n.cloud/webhook/publish-social
```

### 3. WordPress Setup

#### Create WordPress Application Password

1. Log in to WordPress admin
2. Go to **Users** → **Profile**
3. Scroll to **Application Passwords**
4. Enter "Operations Dashboard" as the name
5. Click **Add New Application Password**
6. Copy the generated password (you won't see it again)
7. Use this as `WORDPRESS_APP_PASSWORD` in `.env.local`

#### Article Type Taxonomy

The dashboard expects articles to have a category or custom taxonomy indicating their type:
- "investigation"
- "settlement"
- "complaint"
- "news"

This should already be configured in your Phase 1 workflows.

### 4. n8n Setup

#### Social Drafts Data Table

Create an n8n Data Table with this schema:

```javascript
{
  id: number (auto-increment),
  article_id: number,
  article_title: string,
  platform: string, // 'linkedin', 'x', or 'facebook'
  content: string,
  status: string, // 'pending', 'published', or 'failed'
  published_at: string (nullable, ISO 8601 datetime),
  created_at: string (ISO 8601 datetime)
}
```

**Note**: The dashboard currently uses mock data if n8n credentials aren't configured. You can develop and test the UI before setting up the full n8n integration.

#### Social Publishing Webhook

Create an n8n workflow with a webhook trigger that receives:

```json
{
  "draftId": 123,
  "platforms": ["linkedin", "x", "facebook"],
  "timestamp": "2026-01-22T12:00:00Z"
}
```

This workflow should:
1. Look up the social draft by ID
2. Publish to the specified platforms
3. Update the draft status to "published"
4. Set the `published_at` timestamp

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and log in with your `DASHBOARD_PASSWORD`.

## Deployment to Vercel

### Option 1: Deploy from GitHub

1. Push this code to a GitHub repository
2. Go to [vercel.com](https://vercel.com) and sign in
3. Click "New Project"
4. Import your GitHub repository
5. Add environment variables in the Vercel dashboard
6. Deploy

### Option 2: Deploy via Vercel CLI

```bash
npm install -g vercel
vercel login
vercel
```

Follow the prompts and add environment variables when asked.

### Post-Deployment

1. **Custom Domain**: Configure `ops.classactionnews.com` in Vercel:
   - Vercel Dashboard → Project → Settings → Domains
   - Add `ops.classactionnews.com`
   - Update your DNS with the provided CNAME record

2. **Test Authentication**: Visit your domain and verify password login works

3. **Verify API Connections**:
   - Check that articles load from WordPress
   - Check that social drafts load from n8n (or verify mock data displays)

## Development Notes

### Mock Data

The dashboard includes mock data for development:
- `lib/api.ts` contains `getMockArticles()` and `getMockSocialDrafts()`
- Mock data is used automatically if WordPress/n8n credentials aren't configured
- This lets you develop the UI without needing full API access

### Custom Design System

The dashboard uses a custom Tailwind configuration with:
- Custom CSS variables for the color palette
- Editorial typography (Playfair Display + Source Sans 3)
- Document stack card effects
- Stamp-style badges
- Staggered animations

See `app/globals.css` for the complete design system.

### Authentication

Simple password-based authentication:
- Single shared password (configured via environment variable)
- Session stored in HTTP-only cookie
- Middleware redirects unauthenticated users to `/login`
- Suitable for internal-only use

For multi-user access with individual accounts, consider integrating:
- [NextAuth.js](https://next-auth.js.org/)
- [Clerk](https://clerk.com/)
- [Auth0](https://auth0.com/)

## Project Structure

```
ops-dashboard/
├── app/
│   ├── api/
│   │   ├── articles/          # WordPress article fetching
│   │   ├── social/            # n8n social draft fetching
│   │   └── auth/              # Authentication endpoints
│   ├── login/                 # Login page
│   ├── globals.css            # Custom design system
│   ├── layout.tsx             # Root layout
│   └── page.tsx               # Main dashboard
├── components/
│   ├── Header.tsx             # Dashboard header with logout
│   ├── ArticleCard.tsx        # Article display card
│   └── SocialDraftCard.tsx    # Social draft card with publish button
├── lib/
│   ├── types.ts               # TypeScript types
│   ├── api.ts                 # API functions (WordPress, n8n, mock data)
│   └── utils.ts               # Utility functions (filtering, formatting)
├── middleware.ts              # Authentication middleware
└── .env.local                 # Environment variables (not in git)
```

## Phase 3 Implementation Checklist

- [x] Next.js dashboard application
- [x] WordPress REST API integration
- [x] n8n social draft API integration (ready for configuration)
- [x] Simple password authentication
- [x] Article feed with filtering
- [x] Social queue with publishing
- [x] Mobile-responsive design
- [x] Distinctive editorial aesthetic
- [ ] Deploy to Vercel
- [ ] Configure custom domain (ops.classactionnews.com)
- [ ] Update Phase 1 Publish & Distribute workflow to create social drafts
- [ ] Test social publishing workflow
- [ ] Connect real social media APIs (when accounts are ready)

## Next Steps

1. **Deploy to Vercel**: Get the dashboard live at ops.classactionnews.com
2. **Update Phase 1 Workflow**: Modify the Publish & Distribute workflow to create social drafts in n8n Data Table
3. **Test Integration**: Verify articles and social drafts display correctly
4. **Social Publishing Workflow**: Build n8n workflow to handle publishing webhook
5. **Connect Social APIs**: When LinkedIn/X/Facebook accounts are ready, integrate their APIs

## Support

For questions or issues:
- **Developer**: Jim @ Launch Layer Labs (jim@launchlayerlabs.com)
- **Client**: Stefan Coleman, Class Action News, LLC
- **Project**: ClassActionNews.com Article Automation Upgrade - Phase 3
