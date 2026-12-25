import { areas } from '../../data/areas';
export function GET() {
  const q = (s: string) => `"${s.replace(/"/g, '""')}"`;
  const rows = areas.flatMap((a) => (a.prices?.rows ?? []).map((r) => [a.name, a.region, r.type, r.size, r.price, a.prices!.checked, a.prices!.src.name, a.prices!.src.url].map(q).join(',')));
  return new Response('\uFEFF' + ['Area,Region,Home type,Size,Asking price,Month,Source,Source link', ...rows].join('\r\n') + '\r\n', { headers: { 'Content-Type': 'text/csv; charset=utf-8' } });
}
