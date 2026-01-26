# Social Media Draft Generation - Quick Reference

## What It Does
Automatically generates LinkedIn, X/Twitter, and Facebook drafts for every published article, with platform-specific formatting and tone matched to article type.

---

## Files You Need

| File | Purpose |
|------|---------|
| `SOCIAL-MEDIA-DESIGN.md` | Complete design specification with AI prompts, data schemas, examples |
| `SOCIAL-MEDIA-SETUP.md` | Step-by-step setup guide with troubleshooting |
| `social-media-nodes.json` | Importable n8n node configuration (4 nodes) |

---

## Setup Summary (5 Steps)

1. **Create Data Table** - "Social Media Drafts" with 11 columns
2. **Import Nodes** - 4 nodes into Publish & Distribute workflow
3. **Configure** - Anthropic credentials + Data Table ID
4. **Connect** - Link nodes after "Update Articles Database"
5. **Test** - Run with each article type, verify drafts in dashboard

**Estimated Time:** 1-2 hours

---

## The 4 Nodes

```
Update Articles Database
    ↓
1. Generate Social Media Drafts (AI - Claude Haiku)
    ↓
2. Parse Social Drafts (Code - JSON parsing)
    ↓
3. Split Into Separate Items (Code - 1 item → 3 items)
    ↓
4. Store Social Draft (Data Table - saves to n8n)
```

---

## Data Table Schema

**Table Name:** `Social Media Drafts`

| Column | Type | Required | Example |
|--------|------|----------|---------|
| `articleId` | Number | ✓ | 12345 |
| `articleTitle` | String | ✓ | "Equifax Settlement: $425 Available" |
| `articleUrl` | String | ✓ | "https://classactionnews.com/..." |
| `articleType` | String | ✓ | "settlement" |
| `platform` | String | ✓ | "linkedin" |
| `content` | String | ✓ | "🚨 Equifax Settlement Update..." |
| `hashtags` | String |  | `["ClassAction","DataBreach"]` |
| `status` | String | ✓ | "pending" |
| `createdAt` | String | ✓ | "2026-01-25T10:30:00Z" |
| `publishedAt` | String |  | null (until published) |

---

## Tone by Article Type

| Type | Tone | Example Opening |
|------|------|-----------------|
| **Investigation** | Urgent, qualifying | "Were you affected by...?" |
| **Settlement** | Deadline-focused | "🚨 Settlement deadline approaching..." |
| **Complaint** | Breaking news | "JUST FILED: Company X faces..." |
| **News** | Brief update | "Update: Settlement approved..." |

---

## Platform Specs

| Platform | Character Limit | Style |
|----------|----------------|-------|
| **LinkedIn** | 1,300 chars | Professional, industry-focused, minimal emojis |
| **X (Twitter)** | 280 chars | Concise, attention-grabbing, emojis encouraged |
| **Facebook** | ~500 chars | Conversational, friendly, clear CTA |

---

## AI Model Used

- **Model:** Claude Haiku 4.5 (`claude-haiku-4-5-20251001`)
- **Why Haiku?** Fast, cost-effective for short-form content
- **Cost per article:** ~$0.005 (3 drafts)
- **Tokens per article:** ~2,300 total

---

## Test Data (Settlement)

```json
{
  "articleHtml": "<h1>Equifax Settlement</h1><p>Up to $425 available.</p>",
  "articleType": "settlement",
  "defendant": "Equifax Inc.",
  "caseNumber": "1:17-cv-12345",
  "metaData": {
    "articleType": "settlement"
  }
}
```

**Expected Results:**
- 3 drafts created in Data Table
- LinkedIn: ~1,000 chars, professional, deadline emphasis
- X: <280 chars, urgent, emojis
- Facebook: ~400 chars, conversational, CTA

---

## Verification Checklist

After setup, verify:
- [ ] Data Table "Social Media Drafts" exists with 11 columns
- [ ] 4 nodes imported into Publish & Distribute workflow
- [ ] Nodes connected after "Update Articles Database"
- [ ] Anthropic credentials configured on AI node
- [ ] Data Table ID configured on Store node
- [ ] Test execution creates 3 drafts
- [ ] Drafts appear in operations dashboard
- [ ] Tone varies by article type (test all 4 types)
- [ ] Character limits respected
- [ ] Dashboard filters work (platform, status)

---

## Common Issues

| Problem | Solution |
|---------|----------|
| AI node fails | Check Anthropic credentials, verify API credits |
| Store node fails | Verify Data Table ID, check column names match |
| Generic content | Verify node order, check data references |
| Dashboard empty | Check n8n API URL/key in `.env.local` |
| Exceeds char limits | AI prompt enforces limits, add validation if needed |

---

## What's Next

After social drafts are working:

1. **Review quality** - Test 10-20 articles, refine prompts
2. **Phase 3.3** - Build social publishing workflow (LinkedIn/X/Facebook APIs)
3. **Analytics** - Track engagement, optimize based on performance

---

## Key Configuration Values

**You Need to Replace These:**
- `YOUR_ANTHROPIC_CREDENTIAL_ID` → Your Anthropic API credential ID in n8n
- `YOUR_SOCIAL_DRAFTS_TABLE_ID` → Data Table ID from step 1 (format: `Wl6wot7dMpmKZBu0`)
- `N8N_API_URL` → Your n8n instance URL (e.g., `https://yourname.app.n8n.cloud/api/v1`)
- `N8N_API_KEY` → n8n API key for dashboard integration

---

## Sample Output

**LinkedIn (Settlement):**
```
🚨 Equifax Data Breach Settlement Update

If you were affected by the 2017 Equifax data breach, you may be eligible
for up to $425 in compensation. The claim deadline is approaching, and
millions of Americans still haven't filed.

Key Details:
✅ Affects 147 million consumers
💰 Payments up to $425 per person
📅 Deadline: February 15, 2026
📋 No proof of identity theft required

#ClassAction #DataBreach #ConsumerRights
```

**X/Twitter (Settlement):**
```
💰 Equifax settlement: Up to $425 available for data breach victims.
Deadline Feb 15. Check if you qualify 👉 #ClassAction #DataBreach
```

**Facebook (Settlement):**
```
Were you affected by the Equifax data breach in 2017? You could be
entitled to up to $425 in the settlement.

The deadline to file your claim is February 15, 2026. Even if you don't
have proof of identity theft, you may still qualify for payment.

Find out if you're eligible and how to file your claim. It only takes
a few minutes!
```

---

## Support

**Questions?** jim@launchlayerlabs.com

**Files Location:** `workflows/phase1/`
- Design: `SOCIAL-MEDIA-DESIGN.md`
- Setup: `SOCIAL-MEDIA-SETUP.md`
- Nodes: `social-media-nodes.json`
- Quick Ref: `SOCIAL-MEDIA-QUICK-REF.md` (this file)
