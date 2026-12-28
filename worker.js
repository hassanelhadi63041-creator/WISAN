// Cloudflare Worker. Secrets: ANTHROPIC_API_KEY, ACCESS_CODE
const ORIGIN = 'https://hassanelhadi63041-creator.github.io';
export default { async fetch(req, env) {
  const h = { 'access-control-allow-origin': ORIGIN, 'access-control-allow-headers': 'content-type,x-code', 'access-control-allow-methods': 'POST' };
  if (req.method === 'OPTIONS') return new Response(null, { headers: h });
  if (req.method !== 'POST' || req.headers.get('x-code') !== env.ACCESS_CODE) return new Response('no', { status: 403, headers: h });
  const { text } = await req.json();
  const r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: 'claude-haiku-5-5', max_tokens: 1000,
      system: 'Parse an Arabic or Moroccan Darija money sentence. Reply with JSON only: {"kind":"tx"|"debt"|"deposit_vac","amount":number,"type":"income"|"expense","category":"food"|"healthy_food"|"transport"|"vacation"|"other_exp"|"salary"|"freelance"|"other_inc","debtType":"owe"|"owed","person":string}. owe = the user owes. deposit_vac = saving for vacation.',
      messages: [{ role: 'user', content: String(text).slice(0, 300) }] }) });
  if (!r.ok) return new Response('api', { status: 502, headers: h });
  const d = await r.json(), out = (d.content.find(b => b.type === 'text') || {}).text || '';
  return new Response((out.match(/\{[\s\S]*\}/) || ['{}'])[0], { headers: { ...h, 'content-type': 'application/json' } });
} };
