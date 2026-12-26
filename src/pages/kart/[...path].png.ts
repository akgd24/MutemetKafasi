import type { APIRoute } from 'astro';
import { renderKart, pngResponse, type Kart } from '../../lib/kart';
import { tumKartlar } from '../../lib/kartlar';

export async function getStaticPaths() {
  return (await tumKartlar()).map(({ path, kart }) => ({ params: { path }, props: { kart } }));
}
export const GET: APIRoute = async ({ props }) => pngResponse(await renderKart(props.kart as Kart, 'kare'));
