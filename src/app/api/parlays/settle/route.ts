import { NextResponse } from 'next/server';
import { getServiceSupabase } from '@/lib/supabase';

export async function POST(req: Request) {
  try {
    const { parlayId, allLegsHit } = await req.json();
    const supabase = getServiceSupabase();

    if (!supabase) {
      return NextResponse.json({
        mode: 'demo',
        status: allLegsHit ? 'WIN' : 'ACTIVE',
        message: 'Configure Supabase keys in .env.local for persistent DB settlement.',
      });
    }

    if (!allLegsHit) return NextResponse.json({ status: 'ACTIVE' });

    const { data: parlay, error } = await supabase.from('parlays').select('*').eq('id', parlayId).single();
    if (error || !parlay || parlay.status !== 'ACTIVE') {
      return NextResponse.json({ error: 'Parlay not eligible for settlement' }, { status: 400 });
    }

    await supabase.from('parlays').update({ status: 'WIN', settled_at: new Date().toISOString() }).eq('id', parlayId);
    const { data: profile } = await supabase.from('profiles').select('virtual_balance').eq('id', parlay.user_id).single();
    if (profile) {
      await supabase.from('profiles').update({ virtual_balance: profile.virtual_balance + parlay.potential_payout }).eq('id', parlay.user_id);
    }

    return NextResponse.json({ status: 'WIN', credited: parlay.potential_payout });
  } catch {
    return NextResponse.json({ error: 'Settlement failed' }, { status: 500 });
  }
}
