import { NextResponse } from 'next/server';
import { fetchArticles, getMockArticles } from '@/lib/api';

export async function GET() {
  try {
    // Use mock data if WordPress credentials not configured
    const usesMockData = !process.env.WORDPRESS_API_URL || !process.env.WORDPRESS_USERNAME;

    if (usesMockData) {
      console.log('Using mock article data (WordPress credentials not configured)');
      return NextResponse.json(getMockArticles());
    }

    const articles = await fetchArticles();
    return NextResponse.json(articles);
  } catch (error) {
    console.error('Failed to fetch articles:', error);
    // Fallback to mock data on error
    return NextResponse.json(getMockArticles());
  }
}
