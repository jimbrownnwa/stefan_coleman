# Phase 1 System Architecture

## Visual Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                        ARTICLE ROUTER                                │
│                     (Main Entry Workflow)                            │
│                                                                      │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐          │
│  │ Form Trigger │ => │ Extract PDF  │ => │ Switch Node  │          │
│  │              │    │              │    │ (Route Type) │          │
│  └──────────────┘    └──────────────┘    └──────┬───────┘          │
└────────────────────────────────────────────────┼──────────────────┘
                                                  │
                    ┌─────────────────────────────┼──────────────────┐
                    │                             │                  │
                    ▼                             ▼                  ▼
         ┌──────────────────┐          ┌──────────────────┐
         │  INVESTIGATION   │          │   SETTLEMENT     │  (+ Complaint, News)
         │   SUB-WORKFLOW   │          │   SUB-WORKFLOW   │
         └────────┬─────────┘          └────────┬─────────┘
                  │                             │
                  │  1. Webhook Trigger         │  1. Webhook Trigger
                  │  2. Generate Article        │  2. Generate Article
                  │  3. Prepare Payload         │  3. Select Infographic
                  │  4. Execute P&D             │  4. Prepare Payload
                  │  5. Respond                 │  5. Execute P&D
                  │                             │  6. Respond
                  │                             │
                  └──────────────┬──────────────┘
                                 │
                                 ▼
              ┌────────────────────────────────────────┐
              │    PUBLISH & DISTRIBUTE SUB-WORKFLOW   │
              │         (Shared by All Types)          │
              └────────────────────────────────────────┘
                                 │
                 ┌───────────────┴───────────────┐
                 │                               │
                 ▼                               ▼
        ┌────────────────┐            ┌────────────────┐
        │ Needs Internal │ YES        │ Pass Through   │ NO
        │   Linking?     │ ────────>  │  (No Linking)  │
        │ (IF Node)      │            └───────┬────────┘
        └────────┬───────┘                    │
                 │                            │
                 ▼                            │
        Get Previous Articles                 │
                 │                            │
                 ▼                            │
        Find Linking Opportunities            │
        (Claude Sonnet)                       │
                 │                            │
                 ▼                            │
        Insert Internal Links                 │
        (Claude Sonnet)                       │
                 │                            │
                 ▼                            │
        Cleanup HTML Output                   │
                 │                            │
                 └────────────┬───────────────┘
                              │
                              ▼
                      ┌───────────────┐
                      │  MERGE PATHS  │
                      └───────┬───────┘
                              │
          ┌───────────────────┴───────────────────┐
          │                                       │
          ▼                                       ▼
    Generate Title                      Create WordPress Draft
    (Claude Haiku)                      (WordPress Node)
          │                                       │
          └───────────────────┬───────────────────┘
                              │
                              ▼
                    Generate Featured Image
                        (DALL-E 3)
                              │
                              ▼
                    Upload Image to WordPress
                      (HTTP Request)
                              │
                              ▼
                      Set Featured Image
                      (HTTP Request)
                              │
                              ▼
                    Generate SEO Metadata
                        (GPT-4o)
                              │
                              ▼
                      Set SEO Meta Tags
                    (HTTP Request - Yoast)
                              │
                              ▼
                    Update Articles Database
                      (Data Table Node)
                              │
                              ▼
                      Respond Success
                    (Webhook Response)
```

## Workflow Interaction Flow

### User Journey

```
User → Article Router Form
  ↓
Selects Article Type (Investigation/Settlement/Complaint/News)
  ↓
Uploads PDF Document
  ↓
Enters Case Details (Defendant, Case Number)
  ↓
Submits Form
  ↓
Article Router extracts PDF text
  ↓
Routes to appropriate sub-workflow via webhook
  ↓
Sub-workflow generates article with AI
  ↓
Calls Publish & Distribute via webhook
  ↓
Article published to WordPress as draft
  ↓
User receives success response
```

### Data Flow: Investigation Article

```
Form Submit
  → [PDF: binary] + [Defendant: string] + [Case Number: string]
  → Extract PDF
  → [text: string (extracted content)]
  → Investigation Sub-Workflow (webhook POST)
  → Generate Investigation Article (Claude Sonnet)
  → [articleHtml: string]
  → Prepare Payload
  → {
      articleHtml: string,
      articleType: "investigation",
      defendant: string,
      caseNumber: string,
      ctaType: "lead_capture",
      pdfUrl: null,
      metaData: {...}
    }
  → Publish & Distribute (webhook POST)
  → [Conditional: Skip internal linking for investigations]
  → Generate Title (Claude Haiku)
  → [title: string]
  → Create WordPress Draft
  → [postId: number, postUrl: string]
  → Generate Featured Image (DALL-E)
  → [image: binary]
  → Upload & Set Featured Image
  → Generate SEO Meta (GPT-4o)
  → [metaTitle: string, metaDescription: string]
  → Set SEO Tags (Yoast)
  → Update Database
  → Success Response
```

### Data Flow: Settlement Article (with Internal Linking)

```
Form Submit
  → Extract PDF
  → Settlement Sub-Workflow (webhook POST)
  → Generate Settlement Article (Claude Sonnet)
  → [articleHtml: string (1,200-1,800 words with structured sections)]
  → Select Infographic Type (Claude Haiku)
  → [infographic: {type, title, description}]
  → Prepare Payload
  → {
      articleHtml: string,
      articleType: "settlement",
      ctaType: "email_signup",
      infographic: {...},
      metaData: {...}
    }
  → Publish & Distribute (webhook POST)
  → [Conditional: Settlement needs internal linking]
  → Get Previous Articles (Data Table)
  → [articles: [{postTitle, postURL}, ...]]
  → Find Linking Opportunities (Claude Sonnet)
  → [links: [{anchor_text, url, context_sentence}, ...]]
  → Insert Internal Links (Claude Sonnet)
  → [articleHtml: string (with <a> tags inserted)]
  → Cleanup HTML
  → [articleHtml: string (sanitized)]
  → [Merge with non-linking path]
  → [Continue with title generation, image, SEO, etc.]
```

## Node-by-Node Breakdown

### Article Router Workflow

| Node | Type | Purpose | Output |
|------|------|---------|--------|
| Article Submission Form | Form Trigger | User entry point, collect case info | Form data + PDF binary |
| Extract PDF Text | Extract from File | Extract text from uploaded PDF | Extracted text string |
| Route by Article Type | Switch | Route to appropriate sub-workflow | Routes to 1 of 4 outputs |
| Execute [Type] Workflow | Execute Workflow (x4) | Trigger article-specific generation | Webhook call to sub-workflow |

### Investigation Sub-Workflow

| Node | Type | Purpose | Output |
|------|------|---------|--------|
| Webhook Trigger | Webhook | Receive data from router | Form data + PDF text |
| Generate Investigation Article | Anthropic (Claude Sonnet) | Generate 300-600 word article | Article HTML |
| Prepare Payload | Code (JavaScript) | Format data for Publish & Distribute | Standardized payload object |
| Execute Publish & Distribute | Execute Workflow | Trigger publishing workflow | Webhook call |
| Respond to Webhook | Respond to Webhook | Return success to router | Success response JSON |

### Settlement Sub-Workflow

| Node | Type | Purpose | Output |
|------|------|---------|--------|
| Webhook Trigger | Webhook | Receive data from router | Form data + PDF text |
| Generate Settlement Article | Anthropic (Claude Sonnet) | Generate 1,200-1,800 word article | Article HTML with structured sections |
| Select Infographic Type | Anthropic (Claude Haiku) | AI-select best infographic type | Infographic metadata JSON |
| Prepare Payload | Code (JavaScript) | Format data including infographic | Standardized payload object |
| Execute Publish & Distribute | Execute Workflow | Trigger publishing workflow | Webhook call |
| Respond to Webhook | Respond to Webhook | Return success to router | Success response JSON |

### Complaint Sub-Workflow

| Node | Type | Purpose | Output |
|------|------|---------|--------|
| Webhook Trigger | Webhook | Receive data from router | Form data + PDF text |
| Generate Complaint Article | Anthropic (Claude Sonnet) | Generate 400-800 word news article | Article HTML (news-style) |
| Prepare Payload | Code (JavaScript) | Format data for publishing | Standardized payload object |
| Execute Publish & Distribute | Execute Workflow | Trigger publishing workflow | Webhook call |
| Respond to Webhook | Respond to Webhook | Return success to router | Success response JSON |

### News Sub-Workflow

| Node | Type | Purpose | Output |
|------|------|---------|--------|
| Webhook Trigger | Webhook | Receive data from router | Form data + PDF text |
| Get Articles Database | Data Table | Retrieve previous articles for linking | Article metadata array |
| Generate News Article | Anthropic (Claude Sonnet) | Generate 300-500 word brief with related links | Article HTML |
| Prepare Payload | Code (JavaScript) | Format data for publishing | Standardized payload object |
| Execute Publish & Distribute | Execute Workflow | Trigger publishing workflow | Webhook call |
| Respond to Webhook | Respond to Webhook | Return success to router | Success response JSON |

### Publish & Distribute Sub-Workflow

| Node | Type | Purpose | Output |
|------|------|---------|--------|
| Webhook Trigger | Webhook | Receive payload from sub-workflow | Article payload object |
| Needs Internal Linking? | IF | Check if Settlement or Complaint | Boolean split |
| **Linking Path (TRUE):** | | | |
| Get Previous Articles | Data Table | Get article metadata for linking | Article metadata array |
| Find Linking Opportunities | Anthropic (Claude Sonnet) | Identify 2-3 relevant internal links | Links JSON array |
| Insert Internal Links | Anthropic (Claude Sonnet) | Insert `<a>` tags into HTML | Modified article HTML |
| Cleanup HTML (Linking) | Code (JavaScript) | Remove markdown artifacts | Clean HTML |
| **Non-Linking Path (FALSE):** | | | |
| Pass Through | Code (JavaScript) | Pass original HTML unchanged | Original article HTML |
| **Merged Path:** | | | |
| Merge Paths | Merge | Combine linking/non-linking outputs | Single article HTML |
| Generate Title | Anthropic (Claude Haiku) | Create 60-char SEO title | Title string |
| Create WordPress Draft | WordPress | Create draft post with content | Post ID + URL |
| Generate Featured Image | OpenAI (DALL-E 3) | Generate contextual cover image | Image binary |
| Upload Image to WordPress | HTTP Request | Upload image to media library | Media ID |
| Set Featured Image | HTTP Request | Assign image to post | Success |
| Generate SEO Metadata | OpenAI (GPT-4o) | Create meta title + description | SEO metadata JSON |
| Set SEO Meta Tags | HTTP Request | Apply Yoast SEO fields | Success |
| Update Articles Database | Data Table | Store article metadata for future linking | Database entry |
| Respond Success | Respond to Webhook | Return success to sub-workflow | Success JSON |

## Token Usage by Path

### Investigation Article (No Internal Linking)

```
Investigation Sub-Workflow:
  - Generate Article (Claude Sonnet): ~2,000 tokens

Publish & Distribute:
  - Pass Through (no linking): 0 tokens
  - Generate Title (Claude Haiku): ~500 tokens
  - Generate SEO (GPT-4o): ~1,000 tokens

Total: ~3,500 tokens ($0.0105 at Claude Sonnet rates)
```

### Settlement Article (With Internal Linking)

```
Settlement Sub-Workflow:
  - Generate Article (Claude Sonnet): ~4,000 tokens
  - Select Infographic (Claude Haiku): ~1,000 tokens

Publish & Distribute:
  - Find Linking Opportunities (Claude Sonnet): ~3,000 tokens
  - Insert Internal Links (Claude Sonnet): ~4,000 tokens
  - Generate Title (Claude Haiku): ~500 tokens
  - Generate SEO (GPT-4o): ~1,500 tokens

Total: ~14,000 tokens ($0.042 at Claude Sonnet rates)

Note: Without token optimization (using full article content for linking),
this would be ~50,000 tokens. Optimization saves 80%.
```

## Architectural Benefits

### 1. Isolation & Maintainability

**Problem Solved:** Monolithic workflows become unmaintainable as complexity grows.

**How This Solves It:**
- Each article type is 5-8 nodes (not 40+)
- Changes to Settlement prompts don't affect Investigation
- Debugging "FAQ generation issues" = open one 8-node workflow
- Testing focuses on specific functionality

### 2. Reusability

**Problem Solved:** Duplicate logic for publishing, images, SEO across article types.

**How This Solves It:**
- Publish & Distribute improvements benefit all article types
- WordPress API changes need updates in only one place
- SEO meta generation logic is centralized
- Featured image pipeline is shared

### 3. Extensibility

**Problem Solved:** Adding new article types requires surgery on existing workflows.

**How This Solves It:**
- Add new article type = create one new sub-workflow
- Add one case to router switch
- No modifications to existing article workflows
- No risk of breaking existing functionality

### 4. Token Optimization

**Problem Solved:** Internal linking consumes excessive tokens.

**How This Solves It:**
- Articles database stores only metadata (title, URL, excerpt)
- Linking AI analyzes metadata, not full content
- 80% reduction in token consumption
- Cost savings scale with article volume

### 5. Conditional Logic Clarity

**Problem Solved:** Complex conditionals scattered throughout workflow.

**How This Solves It:**
- Internal linking decision is one clear IF node
- Article type differences are in separate workflows
- No nested conditionals
- Easy to understand flow at a glance

## Integration Points

### WordPress REST API

**Endpoints Used:**
- `POST /wp-json/wp/v2/posts` - Create draft posts
- `POST /wp-json/wp/v2/media` - Upload images
- `POST /wp-json/wp/v2/posts/{id}` - Update post (set featured image, meta tags)

**Authentication:** WordPress Application Password (HTTP Basic Auth)

### Anthropic API

**Models Used:**
- `claude-sonnet-4-5-20250929` - Article generation, internal linking
- `claude-haiku-4-5-20251001` - Title generation, infographic selection

**Endpoints:** Anthropic Messages API via n8n's Anthropic node

### OpenAI API

**Models Used:**
- `gpt-4o-latest` - SEO metadata generation (with json_object mode)
- `dall-e-3` - Featured image generation (1024x1024, natural style)

**Endpoints:**
- OpenAI Chat Completions API
- OpenAI Images API

### n8n Data Table

**Table Name:** New Class Action

**Operations:**
- `GET` - Retrieve all articles for internal linking analysis
- `CREATE` - Add new article metadata after publishing

**Purpose:** Stores lightweight article metadata for token-optimized internal linking

## Security Considerations

### Credentials Management

- All API credentials stored in n8n credential management
- Credentials are NOT exported with workflow JSON
- WordPress uses Application Passwords (not admin password)
- API keys have appropriate scope limitations

### Webhook Security

- All sub-workflows use webhook triggers with unique paths
- Webhook URLs should be kept private (not publicly documented)
- Consider adding authentication to webhook triggers in production

### Data Handling

- PDF content is extracted and processed, not stored permanently
- Article metadata in Data Table is public information (post titles/URLs)
- No sensitive data (user info, API keys) stored in workflows

## Performance Characteristics

### Typical Execution Times

| Workflow | Average Duration | Factors |
|----------|------------------|---------|
| Investigation | 15-25 seconds | Article generation (~10s), Publishing (~10s) |
| Settlement | 45-60 seconds | Article generation (~15s), Infographic (~5s), Linking (~10s), Publishing (~10s) |
| Complaint | 20-30 seconds | Article generation (~12s), Publishing (~10s) |
| News | 20-35 seconds | Database fetch (~2s), Article generation (~12s), Publishing (~10s) |
| Publish & Distribute (with linking) | 35-45 seconds | Linking (~15s), Title (~3s), WP Draft (~2s), Image (~8s), SEO (~5s), Database (~2s) |
| Publish & Distribute (no linking) | 20-25 seconds | Title (~3s), WP Draft (~2s), Image (~8s), SEO (~5s), Database (~2s) |

**Note:** Times vary based on API response times and PDF complexity.

## Error Handling

### Built-in Error Paths

- Each sub-workflow has error trigger capability
- WordPress API failures return error details
- AI generation failures can be retried
- Database errors are logged in execution history

### Recommended Monitoring

- Monitor n8n execution history for failures
- Set up alerts for repeated failures
- Review WordPress drafts for generation quality
- Track token usage for cost monitoring

## Future Architecture Considerations

### Phase 2 Integration

- Multi-CTA system will read `articleType` from post metadata
- Schema markup can be generated in Publish & Distribute
- Article styling is CSS-only (no workflow changes)

### Phase 3 Integration

- Social media draft generation can be added to Publish & Distribute
- Operations dashboard will call workflows via webhook URLs
- Publishing automation will update workflow execution status

### Scalability

Current architecture supports:
- ~100 articles/day without performance issues
- Parallel execution of multiple articles
- Easy horizontal scaling (add more n8n instances)

---

**This architecture provides a maintainable, scalable foundation for the ClassActionNews.com article automation system.**
