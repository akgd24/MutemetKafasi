import { takvim, ics } from '../data/takvim';
export function GET() {
  return new Response(ics(takvim(), import.meta.env.SITE), {
    headers: { 'Content-Type': 'text/calendar; charset=utf-8', 'Content-Disposition': 'attachment; filename="mutemetkafasi-maas-takvimi.ics"' },
  });
}
