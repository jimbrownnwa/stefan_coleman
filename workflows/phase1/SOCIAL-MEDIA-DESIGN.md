# Social Media Draft Generation - Design Specification

**Version:** 1.0
**Date:** January 2026
**Status:** Ready for Implementation

---

## Overview

This document specifies the social media draft generation nodes to be added to the **Publish & Distribute** workflow. These nodes will automatically create platform-specific social media drafts (LinkedIn, X/Twitter, Facebook) for each article, with tone and content tailored to the article type.

---

## System Architecture

### Integration Point

Social media draft generation will be added to the Publish & Distribute workflow **after** the "Update Articles Database" node. This ensures:
- Article is fully published to WordPress
- Post ID and URL are available
- All metadata is finalized
- Database is updated with article details

### Data Flow

```
Update Articles Database
    ↓
Generate Social Media Drafts (AI Node)
    ↓
Parse Social Drafts (Code Node)
    ↓
Split Into Separate Items (Code Node)
    ↓
Store Social Draft (Data Table Loop)
```

---

## Node Specifications

### Node 1: Generate Social Media Drafts (AI)

**Type:** Anthropic Claude (Haiku 4.5 - fast, cost-effective for short content)
**Model:** `claude-haiku-4-5-20251001`
**Position:** After "Update Articles Database"

**Purpose:** Generate three platform-specific social media drafts based on article content, type, and platform requirements.

**Input Data Available:**
- `$('Create WordPress Draft').item.json.id` - WordPress post ID
- `$('Create WordPress Draft').item.json.link` - Published article URL
- `$('Generate Title').item.json.content[0].text` - Article title
- `$('When Executed by Another Workflow').item.json.articleType` - Article type (investigation, settlement, complaint, news)
- `$('When Executed by Another Workflow').item.json.defendant` - Defendant name
- `$('Generate SEO Metadata').item.json.choices[0].message.content` - Parsed JSON with metaDescription

**AI Prompt:**

```
You are a social media manager for Class Action News, creating platform-specific social media posts for a new article.

ARTICLE INFORMATION:
Title: {{ $('Generate Title').item.json.content[0].text }}
Type: {{ $('When Executed by Another Workflow').item.json.articleType }}
Defendant: {{ $('When Executed by Another Workflow').item.json.defendant }}
URL: {{ $('Create WordPress Draft').item.json.link }}
Meta Description: {{ JSON.parse($('Generate SEO Metadata').item.json.choices[0].message.content).metaDescription }}

TASK:
Create three social media drafts for this article, one for each platform. Each draft should:
1. Match the platform's style and character limits
2. Use the appropriate tone for the article type (see below)
3. Include a call-to-action
4. Be compelling and shareable

TONE BY ARTICLE TYPE:
- investigation: Urgent, qualifying ("Were you affected by...?", "You may be entitled to compensation")
- settlement: Informative, deadline-focused ("Claim deadline approaching", "Settlement payments available")
- complaint: News-breaking ("JUST FILED:", "Breaking:", "New lawsuit")
- news: Brief update ("Update:", "Latest:", "Development")

PLATFORM REQUIREMENTS:
- LinkedIn: Professional, 1,300 characters max, industry-focused, can use emojis sparingly
- X (Twitter): Concise, 280 characters max, attention-grabbing, use emojis
- Facebook: Conversational, ~500 characters, friendly tone, clear CTA

RETURN ONLY valid JSON (no markdown, no code blocks):
{
  "linkedin": {
    "platform": "linkedin",
    "content": "Your LinkedIn post here (max 1,300 chars)",
    "hashtags": ["ClassAction", "ConsumerRights", "LegalNews"]
  },
  "x": {
    "platform": "x",
    "content": "Your X/Twitter post here (max 280 chars)",
    "hashtags": ["ClassAction", "Settlement"]
  },
  "facebook": {
    "platform": "facebook",
    "content": "Your Facebook post here (~500 chars)",
    "hashtags": []
  }
}

IMPORTANT:
- DO NOT include the URL in the content (it will be added automatically)
- Keep character counts within limits
- Match the tone to the article type
- Make posts engaging and shareable
```

**Options:**
- Temperature: 0.7 (creative but consistent)
- Max Tokens: 2000

---

### Node 2: Parse Social Drafts (Code)

**Type:** Code (JavaScript)
**Position:** After "Generate Social Media Drafts"

**Purpose:** Parse the AI response, validate JSON, and clean up any markdown artifacts.

**Code:**

```javascript
// Parse social media drafts from AI response
const aiResponse = $input.item.json.content[0].text;
const postId = $('Create WordPress Draft').item.json.id;
const articleTitle = $('Generate Title').item.json.content[0].text;
const articleUrl = $('Create WordPress Draft').item.json.link;
const articleType = $('When Executed by Another Workflow').item.json.articleType;

// Remove markdown code blocks if present
const cleanJson = aiResponse
  .replace(/```json\s*/gi, '')
  .replace(/```\s*/g, '')
  .trim();

let socialDrafts;
try {
  socialDrafts = JSON.parse(cleanJson);
} catch (e) {
  // Fallback if parsing fails
  console.error('Failed to parse social drafts JSON:', e);
  socialDrafts = {
    linkedin: {
      platform: "linkedin",
      content: `New article: ${articleTitle}`,
      hashtags: ["ClassAction", "ConsumerRights"]
    },
    x: {
      platform: "x",
      content: `${articleTitle}`,
      hashtags: ["ClassAction"]
    },
    facebook: {
      platform: "facebook",
      content: `New article: ${articleTitle}`,
      hashtags: []
    }
  };
}

// Add article metadata to each draft
const enrichedDrafts = {
  linkedin: {
    ...socialDrafts.linkedin,
    articleId: postId,
    articleTitle: articleTitle,
    articleUrl: articleUrl,
    articleType: articleType,
    status: 'pending',
    createdAt: new Date().toISOString()
  },
  x: {
    ...socialDrafts.x,
    articleId: postId,
    articleTitle: articleTitle,
    articleUrl: articleUrl,
    articleType: articleType,
    status: 'pending',
    createdAt: new Date().toISOString()
  },
  facebook: {
    ...socialDrafts.facebook,
    articleId: postId,
    articleTitle: articleTitle,
    articleUrl: articleUrl,
    articleType: articleType,
    status: 'pending',
    createdAt: new Date().toISOString()
  }
};

return {
  json: enrichedDrafts
};
```

---

### Node 3: Split Into Separate Items (Code)

**Type:** Code (JavaScript)
**Position:** After "Parse Social Drafts"

**Purpose:** Convert the single object with three platforms into three separate items for Data Table insertion.

**Code:**

```javascript
// Split social drafts object into separate items for Data Table insertion
const drafts = $input.item.json;

return [
  { json: drafts.linkedin },
  { json: drafts.x },
  { json: drafts.facebook }
];
```

---

### Node 4: Store Social Draft (Data Table)

**Type:** n8n Data Table
**Operation:** Create Row
**Position:** After "Split Into Separate Items"

**Purpose:** Store each social draft in the n8n Data Table for display in the operations dashboard.

**Data Table:** "Social Media Drafts" (new table)

**Field Mappings:**
- `articleId` (Number): `{{ $json.articleId }}`
- `articleTitle` (String): `{{ $json.articleTitle }}`
- `articleUrl` (String): `{{ $json.articleUrl }}`
- `articleType` (String): `{{ $json.articleType }}`
- `platform` (String): `{{ $json.platform }}`
- `content` (String): `{{ $json.content }}`
- `hashtags` (String): `{{ JSON.stringify($json.hashtags) }}`
- `status` (String): `{{ $json.status }}`
- `createdAt` (String): `{{ $json.createdAt }}`
- `publishedAt` (String): Leave empty (set by publishing workflow)

---

## n8n Data Table Schema

### Table Name: "Social Media Drafts"

| Column Name | Data Type | Description | Example |
|-------------|-----------|-------------|---------|
| `id` | Auto (Primary Key) | Unique draft ID | 1 |
| `articleId` | Number | WordPress post ID | 12345 |
| `articleTitle` | String | Article title | "Equifax Settlement: Up to $425 Available" |
| `articleUrl` | String | Published article URL | "https://classactionnews.com/equifax-settlement" |
| `articleType` | String | Article type | "settlement" |
| `platform` | String | Social platform | "linkedin", "x", "facebook" |
| `content` | String | Social media post content | "🚨 Equifax Settlement Update..." |
| `hashtags` | String | JSON array of hashtags | `["ClassAction", "ConsumerRights"]` |
| `status` | String | Draft status | "pending", "published", "failed" |
| `createdAt` | String | ISO timestamp | "2026-01-25T10:30:00Z" |
| `publishedAt` | String | ISO timestamp (nullable) | "2026-01-25T12:00:00Z" |

### Indexes (Optional but Recommended)
- `articleId` - for fetching all drafts for an article
- `status` - for filtering pending drafts
- `platform` - for platform-specific queries

---

## Workflow Connections

### Current End of Publish & Distribute:
```
Set SEO Meta Tags → Update Articles Database → [END]
```

### Updated with Social Media:
```
Set SEO Meta Tags → Update Articles Database → Generate Social Media Drafts → Parse Social Drafts → Split Into Separate Items → Store Social Draft → [END]
```

---

## Sample Output

### LinkedIn Draft Example (Settlement):
```json
{
  "platform": "linkedin",
  "content": "🚨 Equifax Data Breach Settlement Update\n\nIf you were affected by the 2017 Equifax data breach, you may be eligible for up to $425 in compensation. The claim deadline is approaching, and millions of Americans still haven't filed.\n\nKey Details:\n✅ Affects 147 million consumers\n💰 Payments up to $425 per person\n📅 Deadline: February 15, 2026\n📋 No proof of identity theft required\n\nDon't miss this opportunity to claim what you're owed. Learn more about eligibility and how to file your claim at ClassActionNews.com",
  "hashtags": ["ClassAction", "DataBreach", "ConsumerRights"],
  "articleId": 12345,
  "articleTitle": "Equifax Data Breach Settlement: Up to $425 Per Person Available",
  "articleUrl": "https://classactionnews.com/equifax-settlement",
  "articleType": "settlement",
  "status": "pending",
  "createdAt": "2026-01-25T10:30:00Z"
}
```

### X/Twitter Draft Example (Settlement):
```json
{
  "platform": "x",
  "content": "💰 Equifax settlement: Up to $425 available for data breach victims. Deadline Feb 15. Check if you qualify 👉",
  "hashtags": ["ClassAction", "DataBreach"],
  "articleId": 12345,
  "articleTitle": "Equifax Data Breach Settlement: Up to $425 Per Person Available",
  "articleUrl": "https://classactionnews.com/equifax-settlement",
  "articleType": "settlement",
  "status": "pending",
  "createdAt": "2026-01-25T10:30:00Z"
}
```

### Facebook Draft Example (Settlement):
```json
{
  "platform": "facebook",
  "content": "Were you affected by the Equifax data breach in 2017? You could be entitled to up to $425 in the settlement.\n\nThe deadline to file your claim is February 15, 2026. Even if you don't have proof of identity theft, you may still qualify for payment.\n\nFind out if you're eligible and how to file your claim. It only takes a few minutes!",
  "hashtags": [],
  "articleId": 12345,
  "articleTitle": "Equifax Data Breach Settlement: Up to $425 Per Person Available",
  "articleUrl": "https://classactionnews.com/equifax-settlement",
  "articleType": "settlement",
  "status": "pending",
  "createdAt": "2026-01-25T10:30:00Z"
}
```

---

## Tone Variation by Article Type

### Investigation Articles
**LinkedIn:** "Were you affected by [COMPANY] [ISSUE]? We're investigating reports of [PROBLEM]. If you experienced [SYMPTOMS], you may be entitled to compensation. No obligation to join. Learn more about your rights."

**X:** "🚨 Were you affected by [COMPANY] [ISSUE]? You may be entitled to compensation. Free consultation 👉"

**Facebook:** "Attention [PRODUCT/SERVICE] users: We're investigating reports of [ISSUE]. If you experienced [PROBLEM], you might qualify for compensation. Find out if you're affected."

---

### Settlement Articles
**LinkedIn:** "[COMPANY] Settlement Approved: Up to $[AMOUNT] Available. If you [CRITERIA], you may qualify. Deadline: [DATE]. Key details and how to file your claim."

**X:** "💰 [COMPANY] settlement: Up to $[AMOUNT] available. Deadline [DATE]. Check eligibility 👉"

**Facebook:** "[COMPANY] has agreed to pay up to $[AMOUNT] to settle claims over [ISSUE]. If you [CRITERIA], you could receive payment. Deadline to file is [DATE]. Don't miss out!"

---

### Complaint Articles
**LinkedIn:** "JUST FILED: [COMPANY] faces class action lawsuit over [ALLEGATIONS]. The complaint alleges [KEY CLAIM]. [AFFECTED GROUP] may be impacted. Full details on the allegations and what comes next."

**X:** "🚨 BREAKING: [COMPANY] hit with class action over [ISSUE]. [AFFECTED GROUP] potentially impacted. Details 👉"

**Facebook:** "New lawsuit filed against [COMPANY] over allegations of [ISSUE]. If you're a [AFFECTED GROUP], this could impact you. Read the full details of what the lawsuit alleges."

---

### News Articles
**LinkedIn:** "Update: [HEADLINE]. The [COURT/SETTLEMENT] has [ACTION] in the [COMPANY] class action case. Here's what it means for affected consumers."

**X:** "📰 Update: [HEADLINE]. What it means for [AFFECTED GROUP] 👉"

**Facebook:** "Latest update in the [COMPANY] class action: [KEY DEVELOPMENT]. If you're following this case or were affected, here's what you need to know."

---

## Error Handling

### AI Response Parsing
- If JSON parsing fails, use fallback drafts with basic article title and metadata
- Log error for debugging
- Continue workflow execution (don't fail)

### Data Table Insertion
- If Data Table insertion fails, log error but don't block article publishing
- Social drafts are enhancement, not critical path
- Consider retry logic (n8n's built-in error workflow)

---

## Performance Considerations

### Token Usage
- **Model:** Claude Haiku 4.5 (fastest, most cost-effective)
- **Estimated tokens per article:** ~1,500 input + ~800 output = 2,300 total
- **Cost per article (3 drafts):** ~$0.005 (negligible)

### Execution Time
- **AI generation:** 2-4 seconds
- **Data Table writes:** 3 items × 0.5 seconds = 1.5 seconds
- **Total added time:** ~5-6 seconds per article

---

## Dashboard Integration

### API Endpoint
The operations dashboard already has:
- `/api/social` route for fetching social drafts
- Mock data structure matching this schema
- UI components for displaying and filtering drafts

### Required Updates
1. Update `fetchSocialDrafts()` in `ops-dashboard/lib/api.ts` to point to n8n Data Table API
2. Configure `N8N_API_URL` and `N8N_API_KEY` in dashboard environment variables
3. Test draft display and filtering

---

## Testing Checklist

- [ ] Create "Social Media Drafts" Data Table in n8n
- [ ] Import social media nodes into Publish & Distribute workflow
- [ ] Connect nodes to workflow (after "Update Articles Database")
- [ ] Configure Anthropic credentials on AI node
- [ ] Configure Data Table ID on Store node
- [ ] Test with Investigation article
- [ ] Test with Settlement article
- [ ] Test with Complaint article
- [ ] Test with News article
- [ ] Verify tone variation by type
- [ ] Verify character limits (LinkedIn 1300, X 280, Facebook 500)
- [ ] Verify Data Table entries created
- [ ] Verify dashboard displays drafts
- [ ] Test AI response parsing fallback
- [ ] Test with malformed AI response
- [ ] Verify hashtags are appropriate
- [ ] Review sample outputs for quality

---

## Future Enhancements (Phase 3.3)

### Social Publishing Workflow
Separate n8n workflow triggered by dashboard webhook:

**Trigger:** Webhook receives `{ draftId, platforms }`
**Flow:**
1. Fetch draft from Data Table by ID
2. For each selected platform:
   - Call platform API (LinkedIn, X, Facebook)
   - Append article URL to content
   - Post content
   - Update draft status to "published" or "failed"
3. Update Data Table with `publishedAt` timestamp
4. Return success/failure status to dashboard

**Platform APIs:**
- LinkedIn: LinkedIn Share API (requires company page credentials)
- X/Twitter: Twitter API v2 (requires developer account)
- Facebook: Graph API (requires page access token)

---

## File Deliverables

1. `social-media-nodes.json` - Importable n8n nodes (4 nodes)
2. `SOCIAL-MEDIA-DESIGN.md` - This design document
3. `SOCIAL-MEDIA-SETUP.md` - Step-by-step setup guide
4. Updated `06-publish-distribute-subworkflow.json` - Workflow with social nodes integrated

---

## Notes for Implementation

- Social media generation is **non-blocking** - article publishing succeeds even if social draft creation fails
- Use Claude Haiku (not Sonnet) for cost efficiency - social drafts are short-form content
- Store hashtags as JSON string in Data Table for flexibility (dashboard can parse and display)
- Character limits are enforced by AI prompt, but Code node can add validation if needed
- URL is NOT included in AI-generated content - dashboard or publishing workflow appends it
- Status field enables workflow: pending → published/failed
- `createdAt` vs `publishedAt` allows tracking draft age and publication delay

---

**Ready for Implementation:** Yes
**Dependencies:** n8n Data Table "Social Media Drafts" must be created first
**Estimated Implementation Time:** 1-2 hours
**Estimated Testing Time:** 1 hour
