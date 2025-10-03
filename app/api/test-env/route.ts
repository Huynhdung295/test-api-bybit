import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    hasApiKey: !!process.env.BYBIT_API_KEY,
    hasApiSecret: !!process.env.BYBIT_API_SECRET,
    apiKeyLength: process.env.BYBIT_API_KEY?.length || 0,
    apiKeyPreview: process.env.BYBIT_API_KEY?.substring(0, 5) + '...',
  });
}
