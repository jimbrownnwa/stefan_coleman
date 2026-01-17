# Phase 1: Multi-Template Article System - Implementation Guide

## Overview

This directory contains the complete Phase 1 implementation of the ClassActionNews.com article automation system, featuring a **modular workflow architecture** with six interconnected n8n workflows.

## What's Included

### Core Workflows

1. **01-article-router.json** - Main entry point with form trigger and routing logic
2. **02-investigation-subworkflow.json** - Investigation article generator (300-600 words)
3. **03-settlement-subworkflow.json** - Settlement article generator (1,200-1,800 words)
4. **04-complaint-subworkflow.json** - Complaint article generator (400-800 words)
5. **05-news-subworkflow.json** - News article generator (300-500 words)
6. **06-publish-distribute-subworkflow.json** - Shared publishing workflow

## Architecture

```
┌──────────────────────────────────────────────────┐
│          ARTICLE ROUTER (Main Entry)             │
│  [Form Trigger] → [PDF Extract] → [Switch]       │
└─────────────┬────────────────────────────────────┘
              │
      ┌───────┴───────┬────────┬────────┐
      ▼               ▼        ▼        ▼
┌──────────┐   ┌──────────┐  │         │
│Investig. │   │Settlement│  │Complaint│ News
│Sub-Flow  │   │Sub-Flow  │  │Sub-Flow │ Sub-Flow
└────┬─────┘   └────┬─────┘  └────┬────┘ └──┬──┘
     │              │             │          │
     └──────────────┴─────────────┴──────────┘
                    │
                    ▼
          ┌──────────────────────┐
          │  PUBLISH & DISTRIBUTE │
          │  (Shared Workflow)    │
          └──────────────────────┘
```

### Key Benefits of This Architecture

- **Isolation**: Each article type is independent; changes to Settlement won't affect Investigation
- **Maintainability**: Each sub-workflow contains 5-8 nodes instead of a 40+ node monolith
- **Reusability**: Publish & Distribute improvements benefit all article types automatically
- **Extensibility**: Adding new article types requires only one new sub-workflow + router update
- **Debugging**: Errors are contained to specific workflows, not tangled in complex conditionals

## Import Instructions

### Step 1: Import Workflows in Order

Import workflows in this exact order to avoid reference errors:

1. **First**: `06-publish-distribute-subworkflow.json`
2. **Second**: Import all article sub-workflows (02-05)
3. **Last**: `01-article-router.json`

**How to Import:**
1. In n8n, click the menu icon (☰) in the top-left
2. Select "Import from File"
3. Choose the JSON file
4. Click "Import"

### Step 2: Note Workflow IDs

After importing each workflow, **immediately note its ID**:

1. Open the workflow
2. Look at the URL: `https://your-n8n.com/workflow/[WORKFLOW_ID]`
3. Copy the workflow ID

You'll need these IDs:
- [ ] Publish & Distribute workflow ID: `_________________`
- [ ] Investigation workflow ID: `_________________`
- [ ] Settlement workflow ID: `_________________`
- [ ] Complaint workflow ID: `_________________`
- [ ] News workflow ID: `_________________`

### Step 3: Configure Execute Workflow Nodes

Update the Execute Workflow nodes in each workflow with the correct IDs.

#### In Article Router (01-article-router.json):

1. Open node: "Execute Investigation Workflow"
   - Update `workflowId` value with Investigation workflow ID
2. Open node: "Execute Settlement Workflow"
   - Update `workflowId` value with Settlement workflow ID
3. Open node: "Execute Complaint Workflow"
   - Update `workflowId` value with Complaint workflow ID
4. Open node: "Execute News Workflow"
   - Update `workflowId` value with News workflow ID

#### In All Article Sub-Workflows (02-05):

1. Open node: "Execute Publish & Distribute"
2. Update `workflowId` value with Publish & Distribute workflow ID

### Step 4: Configure Credentials

Set up credentials for all API integrations:

#### Required Credentials:

1. **WordPress API** (wordpressApi)
   - Site URL: `https://classactionnews.com`
   - Username: [WordPress username]
   - Application Password: [Generate in WordPress]
   - Test connection before proceeding

2. **Anthropic API** (anthropicApi)
   - API Key: [Anthropic API key]
   - Models used: Claude Sonnet 4.5, Claude Haiku 4.5

3. **OpenAI API** (openAiApi)
   - API Key: [OpenAI API key]
   - Models used: GPT-4o (SEO), DALL-E 3 (images)

#### Apply Credentials:

1. Open Publish & Distribute workflow
2. Update ALL Anthropic nodes with the "Anthropic account" credential
3. Update OpenAI nodes with the OpenAI credential
4. Update WordPress/HTTP Request nodes with WordPress credential
5. Repeat for all article sub-workflows

### Step 5: Configure Data Table

Update the Data Table node in:
- Publish & Distribute workflow (Get Previous Articles)
- News sub-workflow (Get Articles Database)

1. Open each Data Table node
2. Select the correct data table from the dropdown
3. Ensure the table has these columns:
   - postID (number)
   - postTitle (string)
   - postURL (string)
   - metaTitle (string)
   - metaDescription (string)

### Step 6: Test Each Workflow

Test workflows individually before testing the complete system:

#### Test Publish & Distribute (standalone):

1. Open the workflow
2. Click "Execute Workflow" (manual trigger won't work - it's webhook-based)
3. Use a tool like Postman to POST to the webhook URL with test payload:

```json
{
  "articleHtml": "<h1>Test Article</h1><p>This is a test.</p>",
  "articleType": "investigation",
  "defendant": "Test Corp",
  "caseNumber": "1:24-cv-12345",
  "ctaType": "lead_capture",
  "pdfUrl": null,
  "metaData": {
    "defendant": "Test Corp",
    "articleType": "investigation"
  }
}
```

4. Verify:
   - WordPress draft created ✓
   - Featured image generated ✓
   - SEO meta tags applied ✓
   - Database entry created ✓

#### Test Article Sub-Workflows:

Test each sub-workflow (Investigation, Settlement, Complaint, News) individually:

1. Open the workflow
2. Use Postman to POST to the webhook URL with test data:

```json
{
  "text": "[Paste PDF extracted text here]",
  "Defendant_Name": "Test Corporation",
  "Case_Number": "1:24-cv-12345",
  "Custom_Instructions": "Focus on consumer protection angle"
}
```

3. Verify article generation and publishing

#### Test Complete System (Article Router):

1. Open Article Router workflow
2. Click "Execute Workflow" to get the form URL
3. Open the form URL in a browser
4. Fill out the form:
   - Select article type
   - Upload a test PDF
   - Enter defendant name and case number
   - Submit
5. Monitor workflow executions in n8n
6. Verify article published to WordPress

## Workflow Details

### Article Router (01)

**Nodes:**
1. Article Submission Form (Form Trigger)
2. Extract PDF Text (Extract from File)
3. Route by Article Type (Switch)
4. Execute [Type] Workflow (Execute Workflow x4)

**Configuration Required:**
- Update all 4 Execute Workflow nodes with correct workflow IDs

### Investigation Sub-Workflow (02)

**Purpose:** Generate 300-600 word lead generation articles

**Features:**
- Direct, urgent tone
- Eligibility criteria bullets
- No-obligation statement
- Lead capture CTA (auto-injected by theme)

**Nodes:**
1. Webhook Trigger
2. Generate Investigation Article (Claude Sonnet)
3. Prepare Payload (Code)
4. Execute Publish & Distribute
5. Respond to Webhook

**Configuration Required:**
- Anthropic API credential
- Update Execute Workflow node with Publish & Distribute ID

### Settlement Sub-Workflow (03)

**Purpose:** Generate 1,200-1,800 word comprehensive settlement articles

**Features:**
- Key Facts box
- Table of Contents
- Eligibility split view
- FAQ with schema markup
- Infographic selection (AI-driven)
- PDF embedding
- Email signup CTAs

**Nodes:**
1. Webhook Trigger
2. Generate Settlement Article (Claude Sonnet)
3. Select Infographic Type (Claude Haiku)
4. Prepare Payload (Code)
5. Execute Publish & Distribute
6. Respond to Webhook

**Configuration Required:**
- Anthropic API credentials (2 nodes)
- Update Execute Workflow node with Publish & Distribute ID

### Complaint Sub-Workflow (04)

**Purpose:** Generate 400-800 word news-style complaint articles

**Features:**
- News journalism style
- Case Info box
- Objective, factual reporting
- Legal process education
- Case tracker CTA
- PDF embedding

**Nodes:**
1. Webhook Trigger
2. Generate Complaint Article (Claude Sonnet)
3. Prepare Payload (Code)
4. Execute Publish & Distribute
5. Respond to Webhook

**Configuration Required:**
- Anthropic API credential
- Update Execute Workflow node with Publish & Distribute ID

### News Sub-Workflow (05)

**Purpose:** Generate 300-500 word brief news updates

**Features:**
- News journalism style
- Inverted pyramid structure
- Related coverage links (internal linking)
- Brief and factual
- Newsletter CTA

**Nodes:**
1. Webhook Trigger
2. Get Articles Database (Data Table)
3. Generate News Article (Claude Sonnet)
4. Prepare Payload (Code)
5. Execute Publish & Distribute
6. Respond to Webhook

**Configuration Required:**
- Data Table node (select correct table)
- Anthropic API credential
- Update Execute Workflow node with Publish & Distribute ID

### Publish & Distribute Sub-Workflow (06)

**Purpose:** Shared publishing workflow for all article types

**Features:**
1. Smart internal linking (Settlement/Complaint only)
2. Title generation (Claude Haiku)
3. WordPress draft creation
4. Featured image generation (DALL-E)
5. SEO metadata (GPT-4o)
6. Database update for future linking
7. Success response

**Workflow Logic:**
```
IF articleType = "settlement" OR "complaint"
  → Get Previous Articles
  → Find Linking Opportunities (Claude)
  → Insert Internal Links (Claude)
  → Cleanup HTML
ELSE
  → Pass Through (no linking)

MERGE → Generate Title → Create WP Draft → Generate Image
     → Upload Image → Set Featured Image → Generate SEO Meta
     → Set SEO Tags → Update Database → Success Response
```

**Nodes (17 total):**
1. Webhook Trigger
2. Needs Internal Linking? (IF)
3. Get Previous Articles (Data Table)
4. Find Linking Opportunities (Claude Sonnet)
5. Insert Internal Links (Claude Sonnet)
6. Cleanup HTML (Code)
7. Pass Through (Code)
8. Merge Paths (Merge)
9. Generate Title (Claude Haiku)
10. Create WordPress Draft (WordPress)
11. Generate Featured Image (OpenAI)
12. Upload Image to WordPress (HTTP Request)
13. Set Featured Image (HTTP Request)
14. Generate SEO Metadata (OpenAI/GPT-4o)
15. Set SEO Meta Tags (HTTP Request)
16. Update Articles Database (Data Table)
17. Respond Success (Respond to Webhook)

**Configuration Required:**
- Data Table node (Get Previous Articles)
- Anthropic API credentials (3 nodes)
- OpenAI API credentials (2 nodes)
- WordPress API credentials (4 nodes)

## Token Optimization

The system implements token optimization for internal linking:

**Traditional Approach** (NOT used):
- Fetch full article content for all previous articles
- Pass complete content to AI for link analysis
- Token cost: ~50,000 tokens per article

**Optimized Approach** (implemented):
- Store only metadata in Data Table (title, URL, excerpt)
- AI analyzes new article + metadata only
- Token cost: ~10,000 tokens per article
- **80% reduction in token consumption**

## Common Issues & Solutions

### Issue: "Workflow not found" error

**Solution:** You need to update the Execute Workflow node `workflowId` values with the actual workflow IDs from your n8n instance.

### Issue: "Credential not found" error

**Solution:** Configure credentials and select them in each node that requires authentication.

### Issue: Articles generating but not publishing to WordPress

**Solution:**
1. Check WordPress credentials are correct
2. Ensure WordPress REST API is enabled
3. Verify the WordPress user has permission to create posts
4. Check WordPress site URL is correct (no trailing slash)

### Issue: Internal linking not working

**Solution:**
1. Verify Data Table is configured correctly
2. Ensure Data Table has existing articles with postTitle, postURL
3. Check Get Previous Articles node is selecting the correct table

### Issue: Images not generating

**Solution:**
1. Verify OpenAI API key has access to DALL-E 3
2. Check API quota hasn't been exceeded
3. Ensure image size is set to 1024x1024 (supported size)

### Issue: SEO metadata not applying

**Solution:**
1. Verify Yoast SEO plugin is installed in WordPress
2. Check the meta field names match Yoast's schema
3. Ensure WordPress REST API allows meta field updates

## Phase 2 & 3 Preparation

These Phase 1 workflows are designed to integrate seamlessly with Phase 2 & 3 features:

### Phase 2 (WordPress Integration):
- Multi-CTA system (theme code to detect article type and inject appropriate CTA)
- Article styling (CSS for Key Facts boxes, Case Info boxes, FAQs, etc.)
- Schema markup generation (already structured for easy integration)

### Phase 3 (Operations Dashboard):
- Workflows already return structured success responses
- Social media draft generation can be added to Publish & Distribute
- Dashboard will call existing workflows via their webhook URLs

## Activation

Once all configuration is complete:

1. **Test each workflow individually** (see Test Each Workflow section)
2. **Test the complete system** via Article Router form
3. **Activate the Article Router workflow** (toggle the Active switch)
4. Sub-workflows don't need to be activated (they're webhook-triggered)

## Support

For issues or questions:
- Check n8n execution logs for error details
- Review node configurations against this guide
- Verify all credentials are correctly configured
- Test workflows individually before testing the complete system

## Next Steps

After Phase 1 is working:

1. **Phase 2**: WordPress theme development for multi-CTA system and article styling
2. **Phase 3**: Operations dashboard for content management and social media automation

---

**Implementation Complete! 🎉**

All six Phase 1 workflows are ready for import and configuration. Follow this guide step-by-step to get the modular article automation system running.
