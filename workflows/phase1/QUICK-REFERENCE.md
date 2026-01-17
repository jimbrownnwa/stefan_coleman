# Phase 1 Quick Reference Guide

## Workflow Import Checklist

- [ ] Import 06-publish-distribute-subworkflow.json **FIRST**
- [ ] Note Publish & Distribute workflow ID: `_________________`
- [ ] Import 02-investigation-subworkflow.json
- [ ] Note Investigation workflow ID: `_________________`
- [ ] Import 03-settlement-subworkflow.json
- [ ] Note Settlement workflow ID: `_________________`
- [ ] Import 04-complaint-subworkflow.json
- [ ] Note Complaint workflow ID: `_________________`
- [ ] Import 05-news-subworkflow.json
- [ ] Note News workflow ID: `_________________`
- [ ] Import 01-article-router.json **LAST**
- [ ] Configure all Execute Workflow nodes with correct IDs
- [ ] Configure all API credentials
- [ ] Configure Data Table nodes
- [ ] Test each workflow individually
- [ ] Test complete system
- [ ] Activate Article Router workflow

## Credential Requirements

### WordPress API
- **Node Type:** WordPress, HTTP Request
- **Required Fields:**
  - Site URL: `https://classactionnews.com`
  - Username: [WordPress admin username]
  - Application Password: [Generate in WordPress User Profile]
- **Where Used:** Publish & Distribute workflow (4 nodes)

### Anthropic API
- **Node Type:** Anthropic (Claude)
- **Required Fields:**
  - API Key: [From Anthropic Console]
- **Models Used:**
  - Claude Sonnet 4.5 (`claude-sonnet-4-5-20250929`)
  - Claude Haiku 4.5 (`claude-haiku-4-5-20251001`)
- **Where Used:** All article sub-workflows + Publish & Distribute (7 nodes total)

### OpenAI API
- **Node Type:** OpenAI
- **Required Fields:**
  - API Key: [From OpenAI Platform]
- **Models Used:**
  - GPT-4o (`chatgpt-4o-latest`) - SEO metadata
  - DALL-E 3 - Image generation
- **Where Used:** Publish & Distribute workflow (2 nodes)

## Data Table Schema

**Table Name:** New Class Action

**Required Columns:**
| Column Name | Type | Description |
|-------------|------|-------------|
| postID | number | WordPress post ID |
| postTitle | string | Article title |
| postURL | string | Full WordPress URL |
| metaTitle | string | SEO meta title |
| metaDescription | string | SEO meta description |

**Where Configured:**
- Publish & Distribute: "Get Previous Articles" node
- Publish & Distribute: "Update Articles Database" node
- News Sub-Workflow: "Get Articles Database" node

## Execute Workflow Node Updates

### In Article Router (01-article-router.json):

| Node Name | Update Field | Value |
|-----------|--------------|-------|
| Execute Investigation Workflow | workflowId | [Investigation workflow ID] |
| Execute Settlement Workflow | workflowId | [Settlement workflow ID] |
| Execute Complaint Workflow | workflowId | [Complaint workflow ID] |
| Execute News Workflow | workflowId | [News workflow ID] |

### In All Sub-Workflows (02-05):

| Node Name | Update Field | Value |
|-----------|--------------|-------|
| Execute Publish & Distribute | workflowId | [Publish & Distribute workflow ID] |

## Article Type Specifications

| Type | Word Count | Tone | Key Features | CTA Type |
|------|------------|------|--------------|----------|
| **Investigation** | 300-600 | Urgent, action-oriented | Eligibility bullets, no-obligation | Lead capture form |
| **Settlement** | 1,200-1,800 | Informative, authoritative | Key Facts box, TOC, FAQ, infographic, PDF | Email signup |
| **Complaint** | 400-800 | News-style, factual | Case Info box, allegations, PDF | Case tracker |
| **News** | 300-500 | Brief, factual | Related coverage links, concise | Newsletter signup |

## Testing Payloads

### Test Publish & Distribute (Webhook POST):

```json
{
  "articleHtml": "<h1>Test Article</h1><p>This is a test article for verification.</p>",
  "articleType": "investigation",
  "defendant": "Test Corporation",
  "caseNumber": "1:24-cv-12345",
  "ctaType": "lead_capture",
  "pdfUrl": null,
  "metaData": {
    "defendant": "Test Corporation",
    "articleType": "investigation"
  }
}
```

### Test Article Sub-Workflow (Webhook POST):

```json
{
  "text": "This is sample extracted text from a legal document. The defendant, Test Corporation, allegedly engaged in deceptive business practices affecting consumers nationwide. The lawsuit claims violations of consumer protection laws and seeks damages for affected class members. Plaintiffs purchased products between January 2020 and December 2023.",
  "Defendant_Name": "Test Corporation",
  "Case_Number": "1:24-cv-12345",
  "Custom_Instructions": "Emphasize consumer protection angle and eligibility criteria."
}
```

## Common Commands

### Get Form URL (Article Router):
1. Open Article Router workflow
2. Click "Execute Workflow" button
3. Copy the form URL from the execution output
4. Share URL with content team

### View Execution Logs:
1. Click "Executions" in left sidebar
2. Select workflow from dropdown
3. Click on execution to view details
4. Review each node's input/output

### Test Node Individually:
1. Open workflow
2. Click "Execute Workflow"
3. Select "Execute Previous Node" mode
4. Click on a node
5. Click "Test step" to run just that node

## Token Usage Estimates

| Workflow | Avg Tokens | Cost (Claude Sonnet @ $3/MTok) |
|----------|------------|--------------------------------|
| Investigation | ~2,000 | $0.006 |
| Settlement | ~5,000 | $0.015 |
| Complaint | ~3,000 | $0.009 |
| News | ~2,500 | $0.0075 |
| Publish & Distribute (with linking) | ~10,000 | $0.030 |
| Publish & Distribute (no linking) | ~3,000 | $0.009 |

**Note:** Token optimization reduces linking cost from ~50,000 to ~10,000 tokens (80% reduction)

## Error Troubleshooting

| Error Message | Likely Cause | Solution |
|---------------|--------------|----------|
| "Workflow not found" | Execute Workflow node has wrong ID | Update workflowId field with correct ID |
| "Credential not found" | Credential not configured | Add credential in node settings |
| "401 Unauthorized" | Invalid API key or WordPress password | Verify credential values |
| "404 Not Found" | Wrong WordPress URL | Check site URL (no trailing slash) |
| "Data table not found" | Wrong table selected | Select correct Data Table from dropdown |
| "Connection refused" | Webhook URL incorrect | Verify webhook path matches workflow |
| Image generation fails | OpenAI quota exceeded | Check OpenAI billing and limits |
| Title too long | Generated title >60 chars | Haiku should handle this; check prompt |

## Workflow Activation Status

| Workflow | Should Be Active? | Why |
|----------|-------------------|-----|
| Article Router | ✅ YES | Main entry point with form trigger |
| Investigation Sub | ❌ NO | Webhook-triggered by router |
| Settlement Sub | ❌ NO | Webhook-triggered by router |
| Complaint Sub | ❌ NO | Webhook-triggered by router |
| News Sub | ❌ NO | Webhook-triggered by router |
| Publish & Distribute | ❌ NO | Webhook-triggered by sub-workflows |

## Phase 1 Completion Criteria

- [ ] All 6 workflows imported successfully
- [ ] All Execute Workflow nodes configured with correct IDs
- [ ] All credentials configured and tested
- [ ] Data Table created and configured
- [ ] Publish & Distribute tested standalone (creates WP draft)
- [ ] Each article sub-workflow tested standalone
- [ ] Complete system test via Article Router form
- [ ] Investigation article generated and published
- [ ] Settlement article generated with internal linking
- [ ] Complaint article generated with PDF reference
- [ ] News article generated with related coverage
- [ ] WordPress drafts have featured images
- [ ] SEO meta tags applied correctly
- [ ] Database updates after each publish
- [ ] Article Router workflow activated

## Contact & Next Steps

**Phase 1 Status:** Implementation Complete ✓

**Phase 2 Tasks:**
- WordPress theme development (multi-CTA system)
- Article styling (CSS for all components)
- Schema markup integration

**Phase 3 Tasks:**
- Operations dashboard development
- Social media draft generation
- Publishing workflow integration

---

**Quick tip:** Keep this reference open while configuring workflows. Check off items as you complete them!
