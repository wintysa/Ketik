import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  let next = searchParams.get('next') ?? '/';
  if (!next.startsWith('/') || next.startsWith('//')) next = '/';
  if (code) {
    // Login Google (PKCE)
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}${next}`);
    return NextResponse.redirect(`${origin}/login?error=1&next=${encodeURIComponent(next)}`);
  }
  // Link email: token ada di bagian "#" alamat, yang hanya bisa dibaca browser.
  const html = '<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Masuk…</title></head>'
    + '<body style="margin:0;height:100vh;display:grid;place-items:center;background:#4f463e;color:#f4ede2;font:16px system-ui,sans-serif">Sedang masuk…'
    + '<script>location.replace("/auth/finish"+location.search+location.hash)</script></body></html>';
  return new NextResponse(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
}
