import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  const { data, error } = await supabaseAdmin()
    .from("settings")
    .select("key, value")
    .in("key", ["court_price_offpeak", "court_price_peak"]);

  if (error) {
    return NextResponse.json({ offpeak: 10000, peak: 25000 });
  }

  const map: Record<string, number> = {};
  data?.forEach((s) => { map[s.key] = Number(s.value); });

  return NextResponse.json({
    offpeak: map.court_price_offpeak ?? 10000,
    peak: map.court_price_peak ?? 25000,
  });
}
