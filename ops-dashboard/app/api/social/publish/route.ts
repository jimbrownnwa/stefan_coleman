import { NextRequest, NextResponse } from 'next/server';
import { publishSocialDraft } from '@/lib/api';

export async function POST(request: NextRequest) {
  try {
    const { draftId, platforms } = await request.json();

    if (!draftId || !platforms || !Array.isArray(platforms)) {
      return NextResponse.json(
        { error: 'Invalid request data' },
        { status: 400 }
      );
    }

    // Check if webhook is configured
    if (!process.env.N8N_SOCIAL_WEBHOOK_URL) {
      console.log('Social publishing webhook not configured - simulating success');
      return NextResponse.json({
        success: true,
        message: 'Social publishing webhook not yet configured. This is a mock response.',
        draftId,
        platforms,
      });
    }

    await publishSocialDraft(draftId, platforms);

    return NextResponse.json({
      success: true,
      draftId,
      platforms,
    });
  } catch (error) {
    console.error('Failed to publish social draft:', error);
    return NextResponse.json(
      { error: 'Failed to publish social draft' },
      { status: 500 }
    );
  }
}
