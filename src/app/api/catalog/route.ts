import { NextRequest, NextResponse } from 'next/server';
import { catalog, getStore } from '@/lib/store';
import { isSupabaseConfigured } from '@/lib/supabase';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get('category');
  const citySlug = searchParams.get('city') ?? 'lagos';
  const city = catalog.cities.find((c) => c.slug === citySlug) ?? catalog.cities[0];

  const routes = catalog.routes.filter((r) => {
    if (r.cityId !== city.id) return false;
    if (category && category !== 'all' && r.modeCategory !== category) return false;
    return true;
  });

  const stops = catalog.stops.filter((s) => s.cityId === city.id);
  const store = getStore();
  const positions = store.vehiclePositions.filter((p) => {
    if (p.cityId !== city.id) return false;
    if (category && category !== 'all' && p.modeCategory !== category) return false;
    return true;
  });

  return NextResponse.json({
    mode: isSupabaseConfigured() ? 'supabase_configured' : 'demo_reference',
    city,
    cities: catalog.cities,
    modes: catalog.modes,
    stops,
    routes,
    vehiclePositions: positions,
    integrations: catalog.integrations,
  });
}
