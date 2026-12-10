import { cleanSettings, computeLook, PAPER_TEXTURE } from '@/lib/look.js';

// Latar meja gelap bertekstur, dipakai di semua halaman selain editor.
export default function Desk({ settings }: { settings?: Record<string, unknown> }) {
  const L = computeLook(cleanSettings(settings || {}));
  return (
    <>
      <div className="desk" style={{ background: L.desk }} aria-hidden="true" />
      <div className="desk-tex" style={{ backgroundImage: PAPER_TEXTURE }} aria-hidden="true" />
      <div className="desk-vig" aria-hidden="true" />
    </>
  );
}

export const SHEET_TEXTURE = { ['--tex' as string]: PAPER_TEXTURE } as React.CSSProperties;
