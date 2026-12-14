import { NextResponse } from 'next/server';
import { fetchLiveSportsData } from '@/lib/sportsApi';

export async function GET() {
  const data = await fetchLiveSportsData();
  return NextResponse.json(data);
}
