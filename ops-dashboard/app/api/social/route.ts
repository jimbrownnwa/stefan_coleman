import { NextResponse } from 'next/server';
import { fetchSocialDrafts, getMockSocialDrafts } from '@/lib/api';

export async function GET() {
  try {
    // Use mock data if n8n credentials not configured
    const usesMockData = !process.env.N8N_API_URL || !process.env.N8N_API_KEY;

    if (usesMockData) {
      console.log('Using mock social draft data (n8n credentials not configured)');
      return NextResponse.json(getMockSocialDrafts());
    }

    const drafts = await fetchSocialDrafts();
    return NextResponse.json(drafts);
  } catch (error) {
    console.error('Failed to fetch social drafts:', error);
    // Fallback to mock data on error
    return NextResponse.json(getMockSocialDrafts());
  }
}
