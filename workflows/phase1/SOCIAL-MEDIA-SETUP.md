# Social Media Draft Generation - Setup Guide

**Version:** 1.0
**Date:** January 2026
**Estimated Time:** 1-2 hours

---

## Overview

This guide walks you through adding social media draft generation to the **Publish & Distribute** workflow. After completion, every published article will automatically generate LinkedIn, X/Twitter, and Facebook drafts that appear in your operations dashboard.

---

## Prerequisites

- [ ] n8n cloud instance access
- [ ] Anthropic API credentials configured in n8n
- [ ] Publish & Distribute workflow (`06-publish-distribute-subworkflow-FIXED.json`) imported and working
- [ ] Operations dashboard deployed (for viewing social drafts)

---

## Step 1: Create Social Media Drafts Data Table

### 1.1 Create New Data Table

1. Log into your n8n instance
2. Navigate to **Data Tables** in the left sidebar
3. Click **Create Data Table**
4. Name it: `Social Media Drafts`
5. Click **Create**

### 1.2 Define Table Schema

Add the following columns (in order):

| Column Name | Type | Required | Notes |
|------------|------|----------|-------|
| `id` | Auto-increment | Yes | Primary key (auto-created) |
| `articleId` | Number | Yes | WordPress post ID |
| `articleTitle` | String | Yes | Article headline |
| `articleUrl` | String | Yes | Published article URL |
| `articleType` | String | Yes | investigation/settlement/complaint/news |
| `platform` | String | Yes | linkedin/x/facebook |
| `content` | String | Yes | Social media post text |
| `hashtags` | String | No | JSON array of hashtags |
| `status` | String | Yes | pending/published/failed |
| `createdAt` | String | Yes | ISO timestamp |
| `publishedAt` | String | No | ISO timestamp (empty until published) |

**Steps to Add Columns:**
1. Click **Add Column**
2. Enter column name
3. Select data type
4. Check "Required" if specified above
5. Click **Save**
6. Repeat for all columns

### 1.3 Note the Table ID

After creating the table:
1. Click on the table name in the list
2. Look at the URL: `https://app.n8n.cloud/projects/XXXXX/datatables/[TABLE_ID]`
3. **Copy the TABLE_ID** - you'll need it in Step 3

---

## Step 2: Import Social Media Nodes

### 2.1 Download Node Configuration

The social media nodes are in: `workflows/phase1/social-media-nodes.json`

### 2.2 Open Publish & Distribute Workflow

1. In n8n, navigate to **Workflows**
2. Open **sub: Publish and Distribute**
3. You should see the existing workflow canvas

### 2.3 Import Nodes (Manual Method)

Since n8n doesn't support partial workflow imports, you'll add nodes manually:

**Option A: Copy from JSON (Recommended)**
1. Open `social-media-nodes.json` in a text editor
2. In n8n workflow editor, click the **⋮** menu (top right)
3. Select **Import from clipboard**
4. Paste the JSON content
5. The 4 nodes will appear on the canvas
6. Drag them to position after "Update Articles Database"

**Option B: Create Nodes Manually**
If import fails, create each node using the specifications in `SOCIAL-MEDIA-DESIGN.md`

---

## Step 3: Configure Node Credentials and IDs

### 3.1 Generate Social Media Drafts Node

1. Click on the **Generate Social Media Drafts** node
2. Under **Credentials**, select your **Anthropic API** credential
3. If not configured:
   - Click **+ Create New Credential**
   - Enter your Anthropic API key
   - Name it "Anthropic account"
   - Click **Save**
4. Verify model is set to `claude-haiku-4-5-20251001`
5. Verify temperature is `0.7` and max tokens is `2000`

### 3.2 Parse Social Drafts Node

No configuration needed - this is pure JavaScript code.

### 3.3 Split Into Separate Items Node

No configuration needed - this is pure JavaScript code.

### 3.4 Store Social Draft Node

1. Click on the **Store Social Draft** node
2. Under **Data Table**, click **Select Data Table**
3. Select **Social Media Drafts** from the dropdown
4. Verify all field mappings are correct:
   - `articleId` → `={{ $json.articleId }}`
   - `articleTitle` → `={{ $json.articleTitle }}`
   - `articleUrl` → `={{ $json.articleUrl }}`
   - `articleType` → `={{ $json.articleType }}`
   - `platform` → `={{ $json.platform }}`
   - `content` → `={{ $json.content }}`
   - `hashtags` → `={{ JSON.stringify($json.hashtags) }}`
   - `status` → `={{ $json.status }}`
   - `createdAt` → `={{ $json.createdAt }}`

---

## Step 4: Connect Nodes to Workflow

### 4.1 Locate "Update Articles Database" Node

Find the **Update Articles Database** node at the end of the current workflow.

### 4.2 Create Connection

1. Drag a connection line from **Update Articles Database** output to **Generate Social Media Drafts** input
2. The nodes should connect with a line
3. Verify the chain:
   ```
   Update Articles Database
        ↓
   Generate Social Media Drafts
        ↓
   Parse Social Drafts
        ↓
   Split Into Separate Items
        ↓
   Store Social Draft
   ```

### 4.3 Adjust Node Positions (Optional)

Drag nodes to align them vertically or horizontally for visual clarity.

---

## Step 5: Test the Workflow

### 5.1 Test with Mock Data

1. Click on **When Executed by Another Workflow** trigger node
2. Click **Test Step**
3. In the test data panel, paste this mock payload:

```json
{
  "articleHtml": "<h1>Test Settlement Article</h1><p>Equifax has agreed to pay up to $425 per person in a data breach settlement.</p>",
  "articleType": "settlement",
  "defendant": "Equifax Inc.",
  "caseNumber": "1:17-cv-12345",
  "ctaType": "email_signup",
  "pdfUrl": null,
  "customInstructions": "",
  "infographic": null,
  "metaData": {
    "defendant": "Equifax Inc.",
    "caseNumber": "1:17-cv-12345",
    "articleType": "settlement",
    "hasInfographic": false,
    "hasFAQ": true,
    "hasPDF": false
  }
}
```

4. Click **Execute Workflow**

### 5.2 Verify Execution

1. Watch the workflow execute node by node
2. Each node should turn green on success
3. If any node fails:
   - Click on the failed node
   - Check the error message in the output panel
   - Common issues:
     - Missing credentials (Generate Social Media Drafts)
     - Incorrect Data Table ID (Store Social Draft)
     - Missing field in Data Table schema

### 5.3 Check Data Table

1. Navigate to **Data Tables** → **Social Media Drafts**
2. You should see **3 new rows** (LinkedIn, X, Facebook)
3. Verify data:
   - `articleId` has a number
   - `platform` is "linkedin", "x", or "facebook"
   - `content` has generated social media text
   - `status` is "pending"
   - `createdAt` has a timestamp

### 5.4 Review Generated Content

1. Click on a row to view full content
2. Check:
   - **LinkedIn** post is professional, ~1,300 chars
   - **X** post is concise, under 280 chars
   - **Facebook** post is conversational, ~500 chars
   - Tone matches article type (settlement = deadline-focused)
   - Hashtags are appropriate

---

## Step 6: Test with Each Article Type

Run the workflow with test data for each article type to verify tone variation:

### Investigation Test Data

```json
{
  "articleHtml": "<h1>Apple Butterfly Keyboard Investigation</h1><p>Were you affected by keyboard defects on your MacBook?</p>",
  "articleType": "investigation",
  "defendant": "Apple Inc.",
  "caseNumber": "1:18-cv-54321",
  "ctaType": "lead_capture",
  "metaData": {
    "articleType": "investigation"
  }
}
```

**Expected Tone:** Urgent, qualifying ("Were you affected...?")

---

### Complaint Test Data

```json
{
  "articleHtml": "<h1>Facebook Biometric Privacy Lawsuit</h1><p>Facebook faces new class action over facial recognition violations.</p>",
  "articleType": "complaint",
  "defendant": "Meta Platforms Inc.",
  "caseNumber": "1:20-cv-98765",
  "ctaType": "case_tracker",
  "metaData": {
    "articleType": "complaint"
  }
}
```

**Expected Tone:** Breaking news ("JUST FILED:", "New lawsuit")

---

### News Test Data

```json
{
  "articleHtml": "<h1>Amazon Ring Settlement Approved</h1><p>Court gives final approval to Ring privacy settlement.</p>",
  "articleType": "news",
  "defendant": "Amazon.com Inc.",
  "caseNumber": "1:19-cv-11111",
  "ctaType": "newsletter",
  "metaData": {
    "articleType": "news"
  }
}
```

**Expected Tone:** Brief update ("Update:", "Latest:")

---

## Step 7: Test Full Integration

### 7.1 Test via Article Router

1. Open the **Article Router** workflow
2. Submit a test article through the form trigger
3. Let it route to an article sub-workflow
4. Verify it executes Publish & Distribute
5. Check that social drafts appear in Data Table

### 7.2 Verify End-to-End

After submitting a test article:
- [ ] WordPress draft is created
- [ ] Featured image is generated and uploaded
- [ ] SEO metadata is set
- [ ] Article database is updated
- [ ] **3 social media drafts are created** (new!)
- [ ] Drafts appear in Data Table with correct data

---

## Step 8: Connect to Operations Dashboard

### 8.1 Update Dashboard Environment Variables

In your operations dashboard `.env.local` file, add:

```env
# n8n API for Social Drafts
N8N_API_URL=https://YOUR-N8N-INSTANCE.app.n8n.cloud/api/v1
N8N_API_KEY=your-n8n-api-key
```

**To get your n8n API key:**
1. In n8n, click your profile icon (bottom left)
2. Select **Settings**
3. Click **API**
4. Click **Create API Key**
5. Name it "Operations Dashboard"
6. Copy the key
7. Paste into `.env.local`

### 8.2 Update fetchSocialDrafts Function

In `ops-dashboard/lib/api.ts`, update the `fetchSocialDrafts()` function to call the n8n Data Table API:

```typescript
export async function fetchSocialDrafts(): Promise<SocialDraft[]> {
  try {
    const response = await fetch(
      `${N8N_API_URL}/data-tables/YOUR_TABLE_ID/rows`,
      {
        headers: {
          'X-N8N-API-KEY': N8N_API_KEY,
        },
        cache: 'no-store',
      }
    );

    if (!response.ok) {
      throw new Error(`n8n API error: ${response.status}`);
    }

    const data = await response.json();

    return data.rows.map((row: any) => ({
      id: row.id,
      articleId: row.articleId,
      articleTitle: row.articleTitle,
      platform: row.platform,
      content: row.content,
      status: row.status,
      publishedAt: row.publishedAt,
      createdAt: row.createdAt,
    }));
  } catch (error) {
    console.error('Failed to fetch social drafts:', error);
    return [];
  }
}
```

Replace `YOUR_TABLE_ID` with your Social Media Drafts table ID from Step 1.3.

### 8.3 Test Dashboard

1. Restart the operations dashboard dev server
2. Navigate to the **Social Queue** tab
3. You should see the social drafts you created in testing
4. Verify:
   - Drafts are displayed with article title
   - Platform badges show correct icons
   - Content is displayed correctly
   - Filters work (by platform, by status)

---

## Step 9: Activate Workflow

### 9.1 Final Check

- [ ] All nodes are connected
- [ ] All credentials are configured
- [ ] Data Table schema is correct
- [ ] Test executions succeeded
- [ ] Dashboard displays social drafts

### 9.2 Activate

1. In the **sub: Publish and Distribute** workflow
2. Click the **Inactive** toggle (top right)
3. It should change to **Active**
4. The workflow is now live

### 9.3 Monitor First Live Execution

1. Submit a real article through the Article Router form
2. Watch the execution in **Executions** tab
3. Verify social drafts are created
4. Check dashboard to see them appear

---

## Troubleshooting

### Issue: "Generate Social Media Drafts" node fails with auth error

**Solution:**
- Verify Anthropic API credentials are configured
- Check API key is valid in Anthropic dashboard
- Ensure you have API credits available

---

### Issue: "Store Social Draft" node fails with "Table not found"

**Solution:**
- Verify Data Table ID in node settings matches your table
- Check table name is exactly "Social Media Drafts"
- Ensure all required columns exist in table schema

---

### Issue: Social drafts have generic content, not article-specific

**Solution:**
- Check that "Generate Social Media Drafts" node has access to:
  - `$('Generate Title').item.json.content[0].text`
  - `$('When Executed by Another Workflow').item.json`
  - `$('Create WordPress Draft').item.json`
- Verify nodes are executed in correct order (after title generation, WordPress creation)

---

### Issue: AI returns markdown code blocks instead of JSON

**Solution:**
- This is handled by the "Parse Social Drafts" code node
- Check the code includes `.replace(/```json\s*/gi, '')` cleanup
- If still failing, the fallback JSON should be used

---

### Issue: Dashboard shows "No social drafts found"

**Solution:**
- Check `N8N_API_URL` and `N8N_API_KEY` in dashboard `.env.local`
- Verify n8n API key has permissions to read Data Tables
- Check Data Table ID in `fetchSocialDrafts()` function
- Test n8n API endpoint directly with Postman/curl

---

### Issue: Character limits are exceeded

**Solution:**
- AI prompt specifies character limits, but add validation if needed
- Add a Code node after "Parse Social Drafts" to truncate:
  ```javascript
  const drafts = $input.item.json;

  // Truncate if needed
  if (drafts.linkedin.content.length > 1300) {
    drafts.linkedin.content = drafts.linkedin.content.substring(0, 1297) + '...';
  }
  if (drafts.x.content.length > 280) {
    drafts.x.content = drafts.x.content.substring(0, 277) + '...';
  }
  if (drafts.facebook.content.length > 500) {
    drafts.facebook.content = drafts.facebook.content.substring(0, 497) + '...';
  }

  return { json: drafts };
  ```

---

## Performance Notes

### Token Usage
- Each article generates ~2,300 tokens (input + output)
- Cost: ~$0.005 per article with Claude Haiku
- Monthly cost (100 articles): ~$0.50

### Execution Time
- Social media generation adds ~5-6 seconds to workflow
- Total workflow time: ~20-25 seconds (vs ~15-20 before)
- Not on critical path (article is already published)

---

## Next Steps

After social media draft generation is working:

1. **Review Generated Content Quality**
   - Run 10-20 test articles
   - Check tone variation by type
   - Adjust AI prompt if needed

2. **Phase 3.3: Social Publishing Workflow** (Future)
   - Build webhook workflow for publishing drafts
   - Integrate LinkedIn, X, Facebook APIs
   - Add status sync back to Data Table
   - Connect dashboard "Publish" button

3. **Analytics & Optimization**
   - Track which social posts perform best
   - Refine AI prompts based on engagement
   - A/B test different tones and hashtags

---

## Support

**Issues or Questions:**
- Check troubleshooting section above
- Review `SOCIAL-MEDIA-DESIGN.md` for detailed specs
- Contact: jim@launchlayerlabs.com

**Files in this Package:**
- `SOCIAL-MEDIA-DESIGN.md` - Complete design specification
- `SOCIAL-MEDIA-SETUP.md` - This setup guide
- `social-media-nodes.json` - Importable n8n node configuration

---

**Setup Complete!** 🎉

Your article workflow now automatically generates platform-specific social media drafts for every published article. Check the operations dashboard to see them in action.
