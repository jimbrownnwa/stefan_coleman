# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is the implementation repository for the **ClassActionNews.com Article Automation Upgrade** project. The system is an n8n-based content automation pipeline that transforms class action legal documents into SEO-optimized blog articles with automated WordPress publishing, image generation, and social media draft creation.

## System Architecture

### Modular Workflow Design

The system uses a **trigger-and-subworkflow architecture** rather than a monolithic workflow:

```
Article Router (main workflow)
├── Form intake with article type selection
├── PDF extraction (shared)
└── Routes to article-type-specific sub-workflows:
    ├── Sub: Investigation (300-600 words, lead generation focus)
    ├── Sub: Settlement (1,200-1,800 words, full SEO treatment)
    ├── Sub: Complaint (400-800 words, news-style)
    └── Sub: News (300-500 words, brief updates)
         └── All route to → Sub: Publish & Distribute (shared)
```

**Key Architectural Principles:**
- **Isolation**: Each article type is an independent workflow. Changes to Settlement templates cannot break Investigation workflows.
- **Modularity**: The Publish & Distribute workflow is shared by all article types, providing consistent WordPress integration, image generation, SEO, and social drafts.
- **Maintainability**: A typical article sub-workflow contains 8-10 nodes, not 40+. Debugging "Settlement FAQ issues" means opening one focused workflow.
- **Extensibility**: Adding a fifth article type requires creating one new sub-workflow and adding a case to the router switch.

## Article Type Specifications

| Type | Word Count | Purpose | Key Components |
|------|------------|---------|----------------|
| **Investigation** | 300-600 | Lead generation for active cases | Lead capture form CTA, eligibility bullets, no-obligation statement |
| **Settlement** | 1,200-1,800 | SEO traffic, email capture | Key Facts box, TOC, FAQ with schema, infographic, embedded PDF |
| **Complaint** | 400-800 | News coverage, case tracking | Case Info box, allegations summary, embedded PDF |
| **News** | 300-500 | Site freshness, SEO authority | Brief news-style reporting, related coverage links |

## Workflow Components

### Current Implementation (Proof of Concept)

The existing workflow in `reference/Class Action Blog Automation_ Form Input.json` demonstrates the core pipeline:

1. **Form Trigger** (`Case Upload Form`) - n8n form with PDF upload
2. **PDF Extraction** (`Extract from File`) - Extracts text from legal documents
3. **Article Generation** (`Generate Article`) - Claude Sonnet 4.5 generates initial HTML content
4. **Internal Linking System**:
   - `Get Previous Articles` - Retrieves article database from n8n Data Table
   - `Find Linking Opportunities` - Claude identifies 2-3 relevant internal links
   - `Insert Internal Links` - Claude adds `<a>` tags to article HTML
   - `Cleanup HTML Output` - JavaScript removes markdown artifacts and duplicate content
5. **SEO & Metadata**:
   - `Generate Title` - Claude Haiku creates 60-char title
   - `SEO Expert` - GPT-4o generates meta title/description
6. **WordPress Publishing**:
   - `Add draft to WP` - Creates WordPress draft post
   - `Generate an image` - DALL-E creates featured image
   - `Upload image` - Uploads to WordPress media library
   - `Set featured Image` - Assigns featured image to post
   - `Set Metatag` - Applies Yoast SEO meta tags
7. **Database Update** (`Add New Post to DB`) - Stores article metadata for future internal linking

### Phase 1 Implementation (COMPLETED ✅)

Phase 1 has been implemented as six modular n8n workflows located in `workflows/phase1/`:

1. **01-article-router-v2.json** - Main entry point with form trigger and routing logic
2. **02-investigation-subworkflow.json** - Investigation article generator (300-600 words)
3. **03-settlement-subworkflow.json** - Settlement article generator (1,200-1,800 words) with infographic generation
4. **04-complaint-subworkflow.json** - Complaint article generator (400-800 words)
5. **05-news-subworkflow.json** - News article generator (300-500 words)
6. **06-publish-distribute-subworkflow-FIXED.json** - Shared publishing workflow with infographic support

**Implementation Details:**
- Each workflow is independently editable and maintainable
- Article sub-workflows use Execute Workflow Trigger nodes (called by the router via Execute Workflow nodes)
- Publish & Distribute is shared by all article types
- Internal linking optimization reduces token usage by 80%
- **Infographic generation implemented**: Settlement articles include AI-selected infographics (statistics, timeline, process, eligibility, or compensation visualizations)
- Complete setup instructions in `workflows/phase1/README.md`

**Key Implementation Patterns:**
- **Data Preservation**: Use Set nodes to preserve data (like infographic metadata) before WordPress operations that replace the data context
- **Node Referencing**: Reference `$('Execute Workflow Trigger')` for initial form data, use Set nodes to preserve data through multi-step processes
- **Router Pattern**: Article Router uses IF nodes for type routing (Switch node recommended for cleaner implementation)
- **Infographic Pipeline**: AI selection → DALL-E generation → WordPress upload → HTML insertion → post update

**Known Considerations:**
- WordPress categories field removed (was causing type validation errors)
- Infographic data must be preserved before WordPress draft creation, then referenced for conditional generation
- Article Router can be optimized with a single Switch node instead of multiple IF nodes

**To Deploy Phase 1:**
1. Import workflows in correct order (Publish & Distribute first, then sub-workflows, then Article Router last)
2. Configure Execute Workflow nodes with correct workflow IDs (each sub-workflow must reference Publish & Distribute)
3. Set up API credentials (Anthropic, OpenAI, WordPress)
4. Configure Data Table for article metadata storage
5. Test each sub-workflow individually via Execute Workflow Trigger test
6. Test complete flow through Article Router form
7. Activate Article Router workflow in n8n UI

See `workflows/phase1/README.md` for complete deployment guide.

### Upcoming Phases

**Phase 2**: WordPress integration with multi-CTA theme, schema markup, article styling
**Phase 3**: Operations dashboard at ops.classactionnews.com with social media automation

## AI Model Strategy

- **Primary Content Generation**: Claude Sonnet 4.5 (`claude-sonnet-4-5-20250929`)
- **Quick Tasks (Titles)**: Claude Haiku 4.5 (`claude-haiku-4-5-20251001`)
- **SEO Metadata**: GPT-4o (`chatgpt-4o-latest`) with `json_object` format
- **Image Generation**: DALL-E 3 via OpenAI API (1024x1024, natural style)

## n8n Data Table Schema

The `New Class Action` data table stores article metadata for internal linking token optimization:

```javascript
{
  postID: number,
  postTitle: string,
  postURL: string,
  metaTitle: string,
  metaDescription: string
}
```

**Why this matters**: Internal linking uses title + excerpt from the database instead of fetching full article content, reducing token consumption by ~80%.

## Critical Implementation Details

### Internal Linking Token Optimization

The linking system uses a three-step AI chain:
1. **Find Linking Opportunities**: Receives new article + database of previous articles (metadata only), returns JSON with anchor text, URL, and context sentence
2. **Insert Internal Links**: Takes original HTML + linking JSON, returns modified HTML with `<a>` tags inserted
3. **Cleanup HTML Output**: JavaScript removes common AI artifacts (markdown blocks, preamble phrases, duplicate content if >15,000 chars)

### HTML Output Requirements

All AI prompts generating article content specify:
- "Do not put the output between ```html but only the text"
- "Do not use markdown for formatting"
- "I only want HTML format in output"

This prevents markdown contamination in WordPress content.

### WordPress Integration

- **Site**: classactionnews.com
- **Authentication**: WordPress REST API with credentials
- **SEO Plugin**: Yoast SEO (meta fields: `_yoast_wpseo_title`, `_yoast_wpseo_metadesc`)
- **Publishing Mode**: Creates drafts for editorial review (not auto-published)

### Featured Image Pipeline

The system generates contextual featured images via DALL-E with the prompt structure:
```
"Generate a real photo image used as a blog post cover:

Image prompt:
Create image that is closely related to the content of this post title [TITLE],
photography, realistic, sigma 85mm f/1.4"
```

### Infographic Generation Pipeline (Settlement Articles)

Settlement articles include an AI-generated infographic automatically selected and generated:

**Step 1: AI Selection** (Claude Haiku in Generate Settlement Article node)
- AI analyzes settlement document and selects one of five infographic types:
  - Statistics (settlement amount, claimants, timeline numbers)
  - Timeline (key dates and milestones)
  - Process (claim filing steps)
  - Eligibility (who qualifies decision tree)
  - Compensation (payout tiers and amounts)
- Returns JSON with `infographicType`, `title`, and `description`

**Step 2: Data Preservation** (Preserve Infographic Data Set node)
- Saves infographic metadata before WordPress operations
- Creates `hasInfographic` boolean flag
- Stores `infographicData` object for later reference
- Critical for maintaining data context through WordPress API calls

**Step 3: Conditional Generation** (Has Infographic? IF node)
- Checks `$('Preserve Infographic Data').item.json.hasInfographic`
- If true: proceeds to generation, if false: skips to merge

**Step 4: DALL-E Generation** (Generate Infographic node)
- Uses infographic description + title from preserved data
- Generates 1024x1024 professional infographic with clean design
- Style: modern, data visualization, professional color scheme

**Step 5: WordPress Upload** (Upload Infographic to WordPress HTTP Request)
- Uploads generated image to WordPress media library
- Sets filename based on post ID: `infographic-{POST_ID}.jpg`
- Returns WordPress media URL

**Step 6: HTML Insertion** (Insert Infographic into Content Code node)
- Injects styled infographic HTML after first H2 section
- Includes title, responsive image, and CSS styling
- Fallback: inserts at beginning if H2 pattern not found

**Step 7: Post Update** (Update Post with Infographic HTTP Request)
- Updates WordPress post content with infographic included
- Preserves all other post data (title, meta, featured image)

This pipeline ensures Settlement articles have rich, contextual visualizations that enhance SEO and user engagement.

## Development Context

This repository contains n8n workflow JSON files that can be imported into n8n, along with reference documentation and planning artifacts. The n8n workflows are configured and hosted in the n8n cloud instance (instance ID visible in the JSON export: `6fd8f8d1d17cbfe8cfa75816e74e3409658dd3ddb93fc994f89d238a544040f3`).

### Working with n8n Workflows

**Workflow Structure:**
- `workflows/phase1/` - Phase 1 implementation (6 modular workflows)
- `reference/` - Original proof-of-concept and planning documents

**Making Changes to Workflows:**
1. Workflows are JSON files that can be imported into n8n
2. Edit workflows in the n8n visual editor
3. Export updated workflows and commit to this repository
4. Use n8n's built-in version control features when available

**Important Notes:**
- Workflow IDs in Execute Workflow nodes must be updated after import
- Credentials are NOT exported (must be reconfigured after import)
- Data Table references must be updated to match the target n8n instance
- Always test workflows individually before testing the complete system

**Development Workflow:**
1. Make changes in n8n visual editor
2. Test thoroughly in n8n
3. Export workflow as JSON
4. Replace corresponding file in `workflows/phase1/`
5. Update documentation if workflow structure changed
6. Commit to repository

The scope document (`classactionnews-scope-final-v2.md`) remains the source of truth for requirements.

### Phase 3 Implementation (COMPLETED ✅)

Phase 3 delivers the Operations Dashboard for content management and social media automation.

**Implementation Details:**
- Next.js 14 dashboard application deployed at ops.classactionnews.com
- Distinctive "Newsroom Command Center" design aesthetic
- Article management with type filtering and WordPress integration
- Social media queue with one-click publishing workflow
- Simple password authentication for internal use
- Mobile-responsive design for on-the-go publishing
- Hybrid data architecture (WordPress REST API + n8n Data Table)
- Complete source code in `ops-dashboard/` directory

**Key Features:**
- **Article Feed**: View all articles with type badges, filter by type/status, direct links to edit/live URLs
- **Social Queue**: Platform-specific drafts (LinkedIn/X/Facebook) with publish button triggering n8n webhook
- **Dashboard Stats**: Real-time overview of article counts, drafts, published, and pending social posts
- **Mock Data**: Built-in development data allows testing without API credentials

**To Deploy:**
1. See `ops-dashboard/README.md` for complete setup instructions
2. See `ops-dashboard/DEPLOYMENT.md` for Vercel deployment guide
3. See `ops-dashboard/QUICKSTART.md` for local development quick start
4. Configure environment variables for WordPress and n8n APIs
5. Update Phase 1 Publish & Distribute workflow to create social drafts
6. Connect social media APIs when accounts are ready

**Technology Stack:**
- Next.js 14 (App Router) with TypeScript
- Tailwind CSS with custom editorial design system
- WordPress REST API for article data
- n8n Data Table API for social draft storage
- Cookie-based authentication middleware
- Vercel deployment (recommended)

### Social Media Draft Generation (IMPLEMENTED & DEPLOYED ✅)

Social media draft generation has been fully implemented and is operational in the Publish & Distribute workflow.

**Implementation Status:**
- ✅ 4 n8n nodes integrated into Publish & Distribute workflow
- ✅ Claude Haiku 4.5 generates platform-specific drafts (LinkedIn, X/Twitter, Facebook)
- ✅ Tone varies by article type (investigation=urgent, settlement=deadline-focused, complaint=breaking news, news=brief update)
- ✅ Platform-specific formatting: LinkedIn 1,300 chars, X 280 chars, Facebook 500 chars
- ✅ Drafts stored in n8n "Social Media Drafts" Data Table
- ✅ n8n webhook API (`fetch-social-drafts`) for dashboard integration
- ✅ Operations dashboard displays drafts with platform/status filtering
- ✅ Complete documentation in `workflows/phase1/SOCIAL-MEDIA-*.md`

**Deployed Components:**
- `workflows/phase1/social-media-nodes.json` - 4-node workflow (Generate → Parse → Split → Store)
- `workflows/phase1/fetch-social-drafts-webhook-FIXED.json` - Dashboard API webhook
- `workflows/phase1/SOCIAL-MEDIA-DESIGN.md` - Complete design specification
- `workflows/phase1/SOCIAL-MEDIA-SETUP.md` - Step-by-step setup guide
- `workflows/phase1/SOCIAL-MEDIA-QUICK-REF.md` - One-page quick reference
- `ops-dashboard/lib/api.ts` - Dashboard integration via n8n webhook

**Production Usage:**
1. Every article published via Publish & Distribute automatically generates 3 social drafts
2. Drafts appear in Operations Dashboard Social Queue tab
3. Filter by platform (LinkedIn/X/Facebook) or status (pending/published/failed)
4. Ready for Phase 3.3 social publishing workflow when accounts are configured

**Cost per article:** ~$0.005 (Claude Haiku, 3 drafts)
**Performance:** Adds ~5 seconds to workflow execution

## Future Enhancement Considerations

Per the scope document, remaining Phase 2-3 deliverables:

- **Multi-CTA System**: Three CTA types (lead capture, case tracker, newsletter) injected based on article type via WordPress theme code - Pending Phase 2
- **Schema Markup**: NewsArticle + FAQPage schema for Settlement articles - Pending Phase 2
- **Infographic Generation**: ✅ IMPLEMENTED - AI-selected visualization types (statistics, timeline, process, eligibility, compensation tiers) for Settlement articles
- **PDF Embedding**: Court document viewers in Settlement and Complaint articles - Pending Phase 2
- **Operations Dashboard**: ✅ IMPLEMENTED - Next.js application at ops.classactionnews.com for content pipeline visibility and social media management
- **Social Media Draft Generation**: ✅ IMPLEMENTED - Platform-specific drafts (LinkedIn/X/Facebook) with tone matched to article type, automated generation, dashboard integration
- **Social Media Publishing Workflow**: Webhook-triggered publishing to LinkedIn, X, Facebook APIs with status sync - Pending Phase 3.3 (requires social media account credentials)

## Project Contact

**Client**: Stefan Coleman, Class Action News, LLC
**Developer**: Launch Layer Labs (Jim - jim@launchlayerlabs.com)
**Project Version**: 3.1 (Final) - January 2026
