# ClassActionNews.com
## Article Automation Upgrade — Scope of Work

**Prepared for:** Stefan Coleman, Class Action News, LLC  
**Prepared by:** Launch Layer Labs  
**Date:** January 2026  
**Version:** 3.1 (Final)

---

## Executive Summary

This document outlines the scope of work to upgrade your existing n8n article generation workflow from a proof-of-concept to a production-ready content automation system.

The upgraded system will:

- Support **four distinct article types** (Investigation, Settlement, New Complaint, News/Update), each with tailored structure, word counts, and calls-to-action
- Use a **modular workflow architecture** that keeps each article type isolated and independently editable
- Produce **SEO-optimized content** with structured components (Key Facts boxes, FAQ sections, infographics) where appropriate
- **Embed court documents** directly in articles
- **Generate social media drafts** automatically, tailored to each article type
- Provide a **dedicated operations dashboard** for managing your content marketing workflow

I recommend a phased approach that delivers core improvements immediately while staging social media automation for when your third-party accounts are established.

---

## Article Types Overview

The workflow will support four article templates, selectable via dropdown at submission:

| Article Type | Word Count | Purpose | Primary CTA |
|--------------|------------|---------|-------------|
| **Investigation** | 300-600 | Lead generation for active investigations | Lead capture form |
| **Settlement** | 1,200-1,800 | SEO traffic, email capture | Email signup + claim info |
| **New Complaint** | 400-800 | News coverage, case tracking signups | Case tracker signup |
| **News/Update** | 300-500 | Site freshness, SEO authority | Newsletter signup |

Each template has specific required sections, exclusions, and CTAs detailed in the implementation phases below.

---

## System Architecture

### Modular Sub-Workflow Design

Rather than building one complex workflow with conditional logic throughout, I will implement a modular architecture using a trigger workflow and dedicated sub-workflows for each article type:

```
┌────────────────────────────────────────────────────────────────────┐
│                      TRIGGER WORKFLOW                               │
│                   "Article Router"                                  │
├────────────────────────────────────────────────────────────────────┤
│                                                                     │
│   [Form Submit] ──► [Switch on Article Type]                        │
│                              │                                      │
│          ┌───────────────────┼───────────────────┐                 │
│          ▼                   ▼                   ▼                 │
│    ┌──────────┐       ┌──────────┐        ┌──────────┐            │
│    │Investment│       │Settlement│        │Complaint │   ...       │
│    │Sub-Flow  │       │Sub-Flow  │        │Sub-Flow  │            │
│    └────┬─────┘       └────┬─────┘        └────┬─────┘            │
│         │                  │                   │                   │
│         └──────────────────┴───────────────────┘                   │
│                            │                                        │
│                            ▼                                        │
│                  ┌──────────────────┐                              │
│                  │ Publish & Distro │                              │
│                  │    Sub-Flow      │                              │
│                  └──────────────────┘                              │
│                                                                     │
└────────────────────────────────────────────────────────────────────┘
```

### Workflow Components

| Workflow | Purpose |
|----------|---------|
| **Article Router** | Form intake, PDF handling, routes to appropriate sub-workflow |
| **Sub: Investigation** | 300-600 word generation, lead form CTA, minimal structure |
| **Sub: Settlement** | Full article generation, infographic, FAQ, PDF embed |
| **Sub: Complaint** | News-style generation, case info box, PDF embed |
| **Sub: News** | Brief article generation, minimal structure |
| **Sub: Publish & Distribute** | WordPress publish, image, SEO, social drafts (shared) |

### Why This Architecture

**Independent Editing:**  
Each article type lives in its own workflow. When you want to adjust the Settlement template—change the prompt, add a section, tweak the tone—you open one focused workflow with ~8-10 nodes, not a sprawling 40-node system.

**Isolation:**  
Changes to one article type cannot accidentally break another. The Investigation workflow knows nothing about Settlement logic, and vice versa.

**Simplified Debugging:**  
When something fails, the error points to a specific sub-workflow. "Settlement articles are generating weird FAQs" → open the Settlement workflow, the problem is contained there.

**Reusability:**  
The Publish & Distribute workflow is shared by all article types. Improvements to image generation, SEO, or social drafts benefit all templates automatically.

**Future-Proof:**  
Adding a fifth article type next year means creating one new sub-workflow and adding a case to the router switch. No surgery on existing templates.

---

## Phase 1: Multi-Template Article System

### 1.1 Router Workflow & Form

**Requirement:**  
The submission form should allow selection of article type, which routes to the appropriate sub-workflow.

**Proposed Solution:**  
I will create the Article Router workflow with:

- Updated form including article type dropdown
- PDF extraction (shared across all types)
- Switch node routing to appropriate sub-workflow
- Standardized handoff to Publish workflow

| Dropdown Value | Routes To |
|----------------|-----------|
| `investigation` | Sub: Investigation |
| `settlement` | Sub: Settlement |
| `complaint` | Sub: Complaint |
| `news` | Sub: News |

**Deliverables:**
- Article Router workflow
- Updated submission form

---

### 1.2 Investigation Sub-Workflow

**Article Specs:**
- **Word Count:** 300-600 words
- **Tone:** Direct, urgent, action-oriented
- **Purpose:** Generate leads for active investigations

**Required Sections:**
- Headline (what happened, who's affected)
- Lead paragraph (2-3 sentences)
- "Do You Qualify?" section (bulleted eligibility criteria)
- "What We're Investigating" (1-2 paragraphs)
- No-obligation statement

**Exclusions:**
- No Table of Contents
- No FAQ section
- No infographic
- No embedded PDF

**CTA:** Lead capture form (prominent, repeated at bottom)

**Deliverables:**
- Investigation sub-workflow
- Editable prompt template

---

### 1.3 Settlement Sub-Workflow

**Article Specs:**
- **Word Count:** 1,200-1,800 words
- **Tone:** Informative, helpful, authoritative
- **Purpose:** SEO traffic, email capture

**Required Sections:**
- Headline (defendant name, settlement amount, "class action settlement")
- Key Facts box (defendant, amount, deadline, proof required, payout estimate)
- Table of Contents with anchor links
- "What Is This Settlement About?" (2-3 paragraphs)
- "Who Qualifies?" (eligible vs. not eligible split view)
- "How Much Can You Get?" (payment tiers)
- "How to File a Claim" (step-by-step)
- "Important Deadlines" (timeline with highlights)
- FAQ section (5-7 questions with schema markup)
- Embedded court document (PDF viewer)

**Includes:**
- Infographic (AI-selected type: statistics, timeline, process, eligibility, or compensation tiers)
- Schema markup (Article + FAQ)

**CTA:** Email signup (after section 2 and before FAQ)

**Deliverables:**
- Settlement sub-workflow
- Editable prompt template
- Infographic generation nodes

---

### 1.4 Complaint Sub-Workflow

**Article Specs:**
- **Word Count:** 400-800 words
- **Tone:** News-style, factual, forward-looking
- **Purpose:** News coverage, case tracking signups

**Required Sections:**
- Headline (defendant name + "hit with class action" or similar)
- Case Info box (defendant, plaintiff firm(s), court, case number, date filed)
- "What the Lawsuit Alleges" (2-3 paragraphs)
- "Who May Be Affected" (potential class definition)
- "What Happens Next" (litigation timeline explanation)
- Embedded complaint (PDF viewer)

**Exclusions:**
- No FAQ (case too new)
- No eligibility determination (class not certified)
- No infographic

**CTA:** Case tracker signup (email to receive updates on this specific case)

**Deliverables:**
- Complaint sub-workflow
- Editable prompt template

---

### 1.5 News Sub-Workflow

**Article Specs:**
- **Word Count:** 300-500 words
- **Tone:** Brief, factual news reporting
- **Purpose:** Site freshness, SEO authority

**Required Sections:**
- News-style headline
- Lead paragraph (who, what, when, where, why)
- Body (2-3 paragraphs with context)
- Related coverage links (internal links to related articles)

**Exclusions:**
- No Key Facts box
- No Table of Contents
- No FAQ
- No infographic
- No embedded documents

**CTA:** Newsletter signup (end of article)

**Deliverables:**
- News sub-workflow
- Editable prompt template

---

### 1.6 Token Optimization

**Requirement:**  
Internal linking should use lightweight metadata, not full article content.

**Proposed Solution:**  
I will enhance your existing n8n data table to include article excerpts and type. The linking logic (used by Settlement and Complaint workflows) will reference title + excerpt only, reducing token consumption by ~80%.

**Deliverables:**
- Modified data table schema
- Updated linking prompt
- Integration into relevant sub-workflows

---

## Phase 2: WordPress Integration & Publishing

### 2.1 Publish & Distribute Sub-Workflow

**Requirement:**  
All article types need shared publishing logic for WordPress, images, SEO, and social drafts.

**Proposed Solution:**  
I will create a shared Publish & Distribute workflow that receives a standardized payload from any article sub-workflow:

```javascript
{
  articleHtml: "...",           // Final HTML content
  title: "...",                 // Generated title
  articleType: "settlement",    // For category assignment
  excerpt: "...",               // For data table + linking
  pdfUrl: "..." | null,         // If PDF was embedded
  ctaType: "email_signup",      // For theme CTA injection
  metaData: {                   // For schema generation
    defendant: "...",
    settlementAmount: "...",
    deadline: "..."
  }
}
```

**Workflow Steps:**
1. Create WordPress draft with content
2. Generate and upload featured image
3. Set featured image on post
4. Generate and apply schema markup (type-appropriate)
5. Set SEO meta tags
6. Update n8n data table (with excerpt, type)
7. Generate social media drafts
8. Store social drafts for dashboard

**Deliverables:**
- Publish & Distribute sub-workflow
- Standardized payload interface

---

### 2.2 Multi-CTA Theme Integration

**Requirement:**  
Three distinct CTA types, automatically injected based on article type.

**Proposed Solution:**  
WordPress theme code will detect article type (via category or custom field) and inject the appropriate CTA:

| CTA Type | Used By | Fields | Placement |
|----------|---------|--------|-----------|
| **Lead Capture Form** | Investigation | Name, email, phone, description, state | After lead paragraph + bottom |
| **Case Tracker Signup** | Complaint | Email + case reference | After "What Happens Next" |
| **Newsletter Signup** | Settlement, News | Email only | Settlement: 2 placements / News: end |

**Deliverables:**
- Three CTA component templates
- Article-type detection logic
- Form submission routing
- CSS styling for all CTA types

---

### 2.3 Article Styling

**Requirement:**  
All article components need consistent, professional styling.

**Proposed Solution:**  
Comprehensive WordPress CSS covering:

- Key Facts box (Settlement)
- Case Info box (Complaint)
- Table of Contents (Settlement)
- Eligibility split view (Settlement)
- Case timeline (Settlement)
- FAQ section (Settlement)
- All three CTA types
- PDF viewer section
- Infographic containers
- Responsive breakpoints

**Deliverables:**
- WordPress CSS stylesheet
- Mobile-responsive design

---

### 2.4 Schema Markup

**Requirement:**  
Articles need structured data for Google, varying by article type.

**Proposed Solution:**

| Article Type | Schema Applied |
|--------------|----------------|
| Investigation | NewsArticle |
| Settlement | NewsArticle + FAQPage |
| Complaint | NewsArticle |
| News | NewsArticle |

Plus a scheduled workflow generating Google News sitemap daily.

**Deliverables:**
- Schema generation in Publish workflow
- News sitemap workflow
- Validation testing

---

## Phase 3: Operations Dashboard & Social Automation

### 3.1 Marketing Operations Dashboard

**Requirement:**  
Visibility into content pipeline and social media management without digging through WordPress admin or n8n logs.

**Proposed Solution:**  
A dedicated dashboard at **ops.classactionnews.com** (or your preferred subdomain):

| Feature | Description |
|---------|-------------|
| **Article Feed** | View all articles by type with status indicators |
| **Type Filtering** | Filter by Investigation, Settlement, Complaint, News |
| **Social Queue** | Pending social drafts organized by platform |
| **One-Click Publish** | Select platforms and publish directly |
| **Status Tracking** | Draft vs. published indicators with timestamps |
| **Mobile-Friendly** | Responsive design for publishing on the go |

**Deliverables:**
- Operations dashboard application
- Secure authentication
- Subdomain configuration guidance
- User documentation

---

### 3.2 Social Media Draft Generation

**Requirement:**  
Automatic platform-specific social drafts with tone varying by article type.

**Proposed Solution:**  
Social generation in the Publish workflow, with tone matched to article type:

| Article Type | Social Tone |
|--------------|-------------|
| Investigation | Urgent, qualifying ("Were you affected by...?") |
| Settlement | Informative, deadline-focused ("Claim deadline approaching...") |
| Complaint | News-breaking ("JUST FILED: Company X faces class action...") |
| News | Brief update ("Update: Settlement approved...") |

**Platform Specs:**
- **LinkedIn:** Professional, 1,300 char max
- **X/Twitter:** Concise, 280 char max
- **Facebook:** Conversational, ~500 chars

**Deliverables:**
- Social generation prompt (type-aware)
- Dashboard integration

---

### 3.3 Social Publishing Workflow

**Requirement:**  
Simple, trackable social publishing from the dashboard.

**Proposed Solution:**  
Dashboard triggers n8n webhook → posts to selected platforms → status syncs back.

**Deliverables:**
- Social publish webhook workflow
- Platform API integrations (LinkedIn, X, Facebook)
- Status synchronization

---

## Phase Summary

| Phase | Scope | Timeline |
|-------|-------|----------|
| **Phase 1** | Router workflow, four article sub-workflows, token optimization | Week 1 |
| **Phase 2** | Publish sub-workflow, WordPress CTAs, styling, schema | Week 1-2 |
| **Phase 3** | Operations dashboard, social draft generation, social publishing | Week 2-3 |

*Note: Phase 3 timing depends on social account availability. Dashboard can be delivered first with draft management; publishing integrations added when accounts are ready.*

---

## Questions Requiring Your Input

| Question | Impact |
|----------|--------|
| **PDF handling:** Same PDF for extraction AND embedding, or separate upload option? | Form design |
| **Lead form endpoint:** Where should investigation lead forms submit? | Form routing |
| **Email signup URL:** Kit signup page URL? Single or category-specific? | CTA configuration |
| **Case tracker:** Tag subscribers by case, or separate list per case? | Email system design |
| **Publish status:** Continue as drafts for review, or auto-publish? | Workflow config |
| **Dashboard subdomain:** Is `ops.classactionnews.com` acceptable? | DNS setup |
| **Dashboard auth:** Single shared password or individual accounts? | Authentication |
| **Social account timeline:** When will LinkedIn, X, Facebook be ready? | Phase 3 scheduling |

---

## What's Included

- Article Router workflow
- Four article-type sub-workflows (Investigation, Settlement, Complaint, News)
- Publish & Distribute sub-workflow (shared)
- WordPress theme code (three CTA types, all styling)
- Operations dashboard application with hosting guidance
- PDF embedding for applicable article types
- Schema markup (type-appropriate)
- News sitemap workflow
- Social draft generation and publishing workflow
- Testing and validation
- Documentation for ongoing maintenance
- One round of revisions per phase

## What's Not Included

- Third-party account setup (Kit, LinkedIn, X, Facebook)
- API credential configuration (you provide, I configure)
- Domain/subdomain DNS configuration (instructions provided)
- Dashboard hosting costs (typically free tier eligible)
- Ongoing content generation or workflow execution costs
- Major scope changes after phase approval

---

## Next Steps

1. Review this scope document
2. Provide answers to open questions
3. Confirm phase priorities and timeline
4. Kick off Phase 1

I'm excited to help you scale ClassActionNews.com's content operation. Please let me know if you have any questions.

---

**Launch Layer Labs**  
Jim  
jim@launchlayerlabs.com
