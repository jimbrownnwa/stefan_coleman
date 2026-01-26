# Quick Start Guide

Get the Operations Dashboard running locally in 5 minutes.

## Prerequisites

- Node.js 18+ installed
- npm or yarn

## Step 1: Install Dependencies

```bash
cd ops-dashboard
npm install
```

## Step 2: Configure Environment

Create `.env.local` file:

```bash
cp .env.example .env.local
```

Edit `.env.local` and set at minimum:

```env
DASHBOARD_PASSWORD=demo123
```

**Note**: WordPress and n8n credentials are optional for development. The dashboard will use mock data if they're not configured.

## Step 3: Run Development Server

```bash
npm run dev
```

## Step 4: Access Dashboard

1. Open [http://localhost:3000](http://localhost:3000)
2. You'll be redirected to `/login`
3. Enter password: `demo123` (or whatever you set in `.env.local`)
4. You should see the dashboard with mock data

## What You'll See

### Articles Tab
- 4 sample articles (Investigation, Settlement, Complaint, News)
- Filter by type and status
- "Edit" and "View Live" buttons (point to example URLs)

### Social Queue Tab
- 4 sample social drafts (LinkedIn, X, Facebook)
- Platform filters
- "Publish" button (simulates publishing, shows success message)

## Mock Data

The dashboard includes realistic mock data:

**Articles** (`lib/api.ts` - `getMockArticles()`):
- Equifax Data Breach Settlement (Settlement, Published)
- Apple Butterfly Keyboard Lawsuit (Investigation, Draft)
- Facebook Biometric Privacy (Complaint, Published)
- Amazon Ring Settlement Update (News, Published)

**Social Drafts** (`lib/api.ts` - `getMockSocialDrafts()`):
- 3 pending drafts
- 1 published draft
- Mix of platforms

## Connecting Real Data

### WordPress Articles

Add to `.env.local`:

```env
WORDPRESS_API_URL=https://classactionnews.com/wp-json/wp/v2
WORDPRESS_USERNAME=your-username
WORDPRESS_APP_PASSWORD=your-app-password
```

Restart the dev server. Articles will now load from WordPress.

### n8n Social Drafts

Add to `.env.local`:

```env
N8N_API_URL=https://your-instance.app.n8n.cloud/api/v1
N8N_API_KEY=your-api-key
```

**Note**: You'll need to create the `social_drafts` Data Table in n8n first (see README.md).

## Testing Features

### Test Authentication
1. Log out (click Logout in header)
2. Try accessing `/` - should redirect to `/login`
3. Enter wrong password - should show error
4. Enter correct password - should access dashboard

### Test Article Filters
1. Click Articles tab
2. Use "Article Type" dropdown to filter
3. Use "Status" dropdown to filter
4. Verify counts update

### Test Social Publishing
1. Click Social Queue tab
2. Find a pending draft
3. Click "Publish to [Platform]"
4. Button should show "Publishing..." then reload
5. Check browser console - should see success message

### Test Mobile Responsive
1. Open DevTools (F12)
2. Toggle device toolbar (Ctrl+Shift+M)
3. Select a mobile device
4. Verify layout adapts
5. Test all interactions on touch

## Development Tips

### Hot Reload

The dev server supports hot reload. Changes to files will automatically update the browser.

### TypeScript Errors

If you see TypeScript errors, run:

```bash
npm run build
```

This runs the full type check.

### Port Already in Use

If port 3000 is busy:

```bash
npm run dev -- -p 3001
```

### Clearing Cache

If you see stale data:

```bash
rm -rf .next
npm run dev
```

## Next Steps

1. **Customize Design**: Edit `app/globals.css` to adjust colors, fonts
2. **Connect WordPress**: Configure WordPress credentials
3. **Set Up n8n**: Create Data Table and configure API
4. **Deploy**: See `DEPLOYMENT.md` for Vercel deployment guide

## Troubleshooting

### "Module not found" Error

```bash
rm -rf node_modules package-lock.json
npm install
```

### Authentication Cookie Not Working

Clear browser cookies for `localhost:3000` and try again.

### Mock Data Not Showing

Check browser console for JavaScript errors. Verify you're on the right tab (Articles or Social Queue).

### Build Errors

```bash
npm run build
```

Check the error output. Common issues:
- Missing TypeScript types
- Syntax errors in components
- Missing dependencies

## Getting Help

- **Documentation**: See `README.md` for complete documentation
- **Deployment**: See `DEPLOYMENT.md` for production deployment
- **Developer**: jim@launchlayerlabs.com
