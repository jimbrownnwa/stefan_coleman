# Deployment Guide: Operations Dashboard

Complete guide for deploying the ClassActionNews.com Operations Dashboard to Vercel.

## Prerequisites

- GitHub account
- Vercel account (free tier is sufficient)
- WordPress admin access
- n8n instance access
- DNS access for classactionnews.com

## Step 1: Prepare Repository

### 1.1 Initialize Git Repository

```bash
cd ops-dashboard
git init
git add .
git commit -m "Initial commit: ClassActionNews Operations Dashboard"
```

### 1.2 Create GitHub Repository

1. Go to [github.com](https://github.com) and create a new repository
2. Name it: `classactionnews-ops-dashboard`
3. Make it **private** (contains sensitive configuration)
4. Do NOT initialize with README (we have one)

### 1.3 Push to GitHub

```bash
git remote add origin https://github.com/YOUR_USERNAME/classactionnews-ops-dashboard.git
git branch -M main
git push -u origin main
```

**Important**: Verify `.env.local` is NOT in the repository (it's in `.gitignore`).

## Step 2: WordPress Configuration

### 2.1 Create Application Password

1. Log in to WordPress admin at `classactionnews.com/wp-admin`
2. Navigate to **Users** → **Your Profile**
3. Scroll to **Application Passwords** section
4. Application Name: `Operations Dashboard`
5. Click **Add New Application Password**
6. **IMPORTANT**: Copy the generated password immediately (you can't retrieve it later)
7. Save this password - you'll need it for Vercel environment variables

### 2.2 Verify Article Taxonomy

The dashboard expects articles to have categories matching article types:
- Investigation
- Settlement
- Complaint
- News

**Check your WordPress categories**:
1. Go to **Posts** → **Categories**
2. Verify these categories exist
3. If not, create them (lowercase name, capitalized label)

## Step 3: n8n Configuration

### 3.1 Create Social Drafts Data Table

In your n8n instance:

1. Create a new Data Table named `social_drafts`
2. Add columns:

| Column Name | Type | Required | Default |
|-------------|------|----------|---------|
| `id` | Number | Yes | Auto-increment |
| `article_id` | Number | Yes | - |
| `article_title` | String | Yes | - |
| `platform` | String | Yes | - |
| `content` | String | Yes | - |
| `status` | String | Yes | `pending` |
| `published_at` | String | No | `null` |
| `created_at` | String | Yes | Current timestamp |

### 3.2 Get n8n API Credentials

1. In n8n, go to **Settings** → **API**
2. Generate an API key
3. Copy your n8n instance URL (e.g., `https://yourname.app.n8n.cloud`)
4. Save both for Vercel configuration

### 3.3 Create Social Publishing Webhook (Placeholder)

Create a simple n8n workflow:

1. Add a **Webhook** trigger node
2. Set HTTP Method: `POST`
3. Set path: `/publish-social`
4. Add a **Code** node that logs the received data
5. Activate the workflow
6. Copy the webhook URL

**Note**: This is a placeholder. The actual social publishing logic will be built when social media APIs are ready.

## Step 4: Deploy to Vercel

### 4.1 Import Project

1. Go to [vercel.com](https://vercel.com) and sign in
2. Click **Add New** → **Project**
3. Import your GitHub repository: `classactionnews-ops-dashboard`
4. Vercel will detect it's a Next.js project automatically

### 4.2 Configure Environment Variables

In the Vercel project configuration, add these environment variables:

#### Authentication
```
DASHBOARD_PASSWORD=your-secure-password-here
```

#### WordPress API
```
WORDPRESS_API_URL=https://classactionnews.com/wp-json/wp/v2
WORDPRESS_USERNAME=your-wordpress-username
WORDPRESS_APP_PASSWORD=your-application-password-from-step-2
```

#### n8n API
```
N8N_API_URL=https://yourname.app.n8n.cloud/api/v1
N8N_API_KEY=your-n8n-api-key
```

#### n8n Webhook
```
N8N_SOCIAL_WEBHOOK_URL=https://yourname.app.n8n.cloud/webhook/publish-social
```

**Security Tips**:
- Use a strong dashboard password (16+ characters, mixed case, numbers, symbols)
- Never commit these values to Git
- Store them in a password manager

### 4.3 Deploy

1. Click **Deploy**
2. Wait for build to complete (2-3 minutes)
3. Vercel will provide a temporary URL: `https://classactionnews-ops-dashboard.vercel.app`
4. Test the deployment at this URL

## Step 5: Configure Custom Domain

### 5.1 Add Domain in Vercel

1. In Vercel project, go to **Settings** → **Domains**
2. Click **Add Domain**
3. Enter: `ops.classactionnews.com`
4. Click **Add**

Vercel will provide DNS configuration instructions.

### 5.2 Update DNS

In your DNS provider (where classactionnews.com is hosted):

1. Add a **CNAME record**:
   - Type: `CNAME`
   - Name: `ops`
   - Value: `cname.vercel-dns.com.`
   - TTL: `3600` (or default)

2. Save the DNS changes

**Note**: DNS propagation can take 5-60 minutes.

### 5.3 Verify Domain

1. Wait for DNS propagation (check status in Vercel dashboard)
2. Visit `https://ops.classactionnews.com`
3. Verify SSL certificate is active (Vercel handles this automatically)

## Step 6: Testing & Verification

### 6.1 Test Authentication

1. Visit `https://ops.classactionnews.com`
2. Should redirect to `/login`
3. Enter your `DASHBOARD_PASSWORD`
4. Should redirect to dashboard

### 6.2 Test Article Feed

1. Click **Articles** tab
2. Verify articles load from WordPress
3. Test filtering by type and status
4. Click "Edit" and "View Live" links - should open WordPress

**If articles don't load**:
- Check browser console for errors
- Verify WordPress credentials in Vercel environment variables
- Check WordPress REST API is enabled (should be by default)

### 6.3 Test Social Queue

1. Click **Social Queue** tab
2. Initially will show mock data (since n8n integration isn't fully configured)
3. Test filter controls
4. Try expanding a social post

**Expected behavior**: Mock data displays correctly. Real data will appear once Phase 1 workflow is updated.

### 6.4 Mobile Testing

1. Open dashboard on mobile device or use browser DevTools
2. Verify responsive layout
3. Test all interactions on touch screen

## Step 7: Update Phase 1 Workflow

Now that the dashboard is deployed, update the Publish & Distribute workflow to create social drafts.

### 7.1 Add Node to Generate Social Drafts

In the **06-publish-distribute-subworkflow.json**:

1. After "Generate Title" node, add a new **Code** node: "Generate Social Drafts"
2. Input: Article data (title, content, type)
3. Output: Array of 3 social drafts (LinkedIn, X, Facebook) with platform-specific content

### 7.2 Add Node to Save to n8n Data Table

Add **n8n Data Table** node:
- Operation: `Insert`
- Table: `social_drafts`
- Map fields:
  - `article_id` → WordPress post ID
  - `article_title` → Post title
  - `platform` → Draft platform
  - `content` → Draft content
  - `status` → `"pending"`
  - `created_at` → Current timestamp

### 7.3 Test End-to-End

1. Submit a test article through Article Router
2. Wait for workflow to complete
3. Check n8n Data Table - should have 3 new social draft rows
4. Refresh Operations Dashboard - social drafts should appear
5. Try publishing a draft - should trigger webhook

## Step 8: Production Checklist

Before going live:

- [ ] Dashboard accessible at `ops.classactionnews.com`
- [ ] SSL certificate active
- [ ] Authentication works
- [ ] Articles load from WordPress
- [ ] Social drafts appear in queue (after Phase 1 update)
- [ ] All environment variables configured correctly
- [ ] Mobile interface tested
- [ ] Team members can log in with shared password
- [ ] Vercel deployment successful
- [ ] DNS propagated

## Troubleshooting

### Dashboard Shows "Authentication Failed"

- Check `DASHBOARD_PASSWORD` in Vercel environment variables
- Redeploy after changing environment variables
- Clear browser cookies and try again

### Articles Don't Load

- Verify WordPress URL is correct (`https://classactionnews.com/wp-json/wp/v2`)
- Check WordPress Application Password is valid
- Test WordPress REST API: `https://classactionnews.com/wp-json/wp/v2/posts`
- Check Vercel function logs for errors

### Social Drafts Don't Appear

- Confirm n8n Data Table exists and has correct schema
- Verify n8n API credentials in Vercel
- Check n8n API is enabled in instance settings
- Look at Vercel function logs for API errors

### Domain Not Working

- Verify DNS CNAME record is correct
- Wait for DNS propagation (can take up to 24 hours)
- Check Vercel domain status in project settings
- Try accessing via temporary Vercel URL to isolate DNS issues

### Build Fails on Vercel

- Check Vercel build logs for specific error
- Verify all dependencies are in `package.json`
- Ensure Node.js version compatibility (Next.js 14+ requires Node 18+)
- Try building locally: `npm run build`

## Maintenance

### Updating the Dashboard

When you make changes to the dashboard:

```bash
git add .
git commit -m "Description of changes"
git push
```

Vercel will automatically rebuild and redeploy.

### Updating Environment Variables

1. Go to Vercel project → **Settings** → **Environment Variables**
2. Edit or add variables
3. Click **Save**
4. Go to **Deployments** tab
5. Find latest deployment and click "..." → **Redeploy**

### Monitoring

- **Vercel Analytics**: Monitor page views and performance
- **Function Logs**: Check for API errors in Vercel dashboard
- **Uptime Monitoring**: Consider adding [UptimeRobot](https://uptimerobot.com/) to monitor ops.classactionnews.com

## Security Recommendations

1. **Rotate passwords regularly** (every 90 days)
2. **Use HTTPS only** (Vercel handles this)
3. **Limit dashboard access** to authorized users only
4. **Monitor Vercel logs** for suspicious activity
5. **Keep dependencies updated**: Run `npm audit` periodically

## Next Phase: Social Media Integration

When social media accounts are ready:

1. Create API applications on LinkedIn, X, Facebook
2. Get API credentials
3. Update social publishing webhook in n8n
4. Test publishing to live platforms
5. Remove "mock publishing" fallback from dashboard

---

**Deployment Complete!** 🎉

Your Operations Dashboard is now live at `ops.classactionnews.com`.
