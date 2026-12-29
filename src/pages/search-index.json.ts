import { pages } from '../lib/index-data'; export const GET = () => new Response(JSON.stringify(pages), { headers: { 'Content-Type': 'application/json' } });
