import { createHash, timingSafeEqual } from 'node:crypto';
import app from './creator.js';

// One-click adult-owner testing link: the public repo stores only its SHA-256 hash.
const DEFAULT_HASH='1a789ce25c123f1fff468126dcf53ada0d654c1fdfc8c351d716b755dcf0aff9';
const DEFAULT_EXPIRY='2026-12-29T21:00:00Z';
const COOKIE='__Host-realmind-preview';
const hash=s=>createHash('sha256').update(s,'utf8').digest();
const reply=(message,status,extra={})=>new Response(message,{status,headers:{'content-type':'text/plain; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff','x-robots-tag':'noindex, nofollow','referrer-policy':'no-referrer',...extra}});
const gate=()=>reply(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>RealMind Preview</title><body style="background:#0b1020;color:#f5f7fe;font:18px system-ui;padding:3rem"><h1>RealMind</h1><p id="status">Open your private testing link to start. No username or password needed.</p><script>
(async()=>{const token=new URLSearchParams(location.hash.slice(1)).get('preview');if(!token)return;history.replaceState(null,'',location.pathname+location.search);const s=document.getElementById('status');s.textContent='Opening your preview…';try{const r=await fetch('/api/index',{method:'POST',headers:{'Content-Type':'text/plain'},body:token});if(!r.ok)throw Error();location.replace('/')}catch{ s.textContent='This testing link is invalid or expired. Please request a new one.'}})()
</script></body></html>`,200,{'content-type':'text/html; charset=utf-8','content-security-policy':"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'"});
export async function protectedRoute(request,route,env=process.env){
 const url=new URL(request.url);
 const expiry=Date.parse(env.REALMIND_PREVIEW_EXPIRES||DEFAULT_EXPIRY);
 const expected=env.REALMIND_PREVIEW_TOKEN_HASH||DEFAULT_HASH;
 const valid=(token)=>typeof token==='string'&&/^[A-Za-z0-9_-]{43}$/.test(token)&&/^[a-f0-9]{64}$/.test(expected)&&Date.now()<expiry&&timingSafeEqual(hash(token),Buffer.from(expected,'hex'));
 const cookie=(request.headers.get('cookie')||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(COOKIE+'='))?.slice(COOKIE.length+1);
 if(route==='/'&&request.method==='POST'){
  if(request.headers.get('origin')!==url.origin)return reply('Invalid request origin',403);
  if(request.headers.get('content-type')?.split(';')[0]!=='text/plain')return reply('Expected plain text',415);
  const token=await request.text();
  if(!valid(token))return reply('Invalid or expired testing link.',403);
  const seconds=Math.max(0,Math.floor((expiry-Date.now())/1000));
  return reply('Preview opened.',200,{'set-cookie':COOKIE+'='+token+'; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age='+seconds});
 }
 if(!valid(cookie))return route==='/'&&request.method==='GET'?gate():reply(JSON.stringify({error:'Private testing link required.'}),403,{'content-type':'application/json; charset=utf-8'});
 if(route==='/api/creator'){
  if(request.method!=='POST')return reply('Method not allowed',405);
  if(request.headers.get('origin')!==url.origin)return reply('Invalid request origin',403);
  if(!request.headers.get('content-type')?.toLowerCase().startsWith('application/json'))return reply('Expected JSON',415);
 }
 const headers=new Headers(request.headers);
 for (const key of [...headers.keys()]) if(key.startsWith('oai-authenticated-'))headers.delete(key);
 headers.delete('authorization');headers.delete('cookie');
 headers.set('oai-authenticated-user-id','private-owner-preview');
 const upstream=new Request(new URL(route,url.origin),{method:request.method,headers,...(['GET','HEAD'].includes(request.method)?{}:{body:await request.text()})});
 const result=await app.fetch(upstream,env);
 const outHeaders=new Headers(result.headers);
 outHeaders.set('cache-control','no-store');outHeaders.set('x-frame-options','DENY');outHeaders.set('referrer-policy','no-referrer');outHeaders.set('x-robots-tag','noindex, nofollow');
 outHeaders.set('permissions-policy','camera=(), microphone=(), geolocation=(), payment=()');
 return new Response(result.body,{status:result.status,headers:outHeaders});
}
