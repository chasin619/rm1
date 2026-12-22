import { createHash, timingSafeEqual } from 'node:crypto';
import app from './creator.js';
const hash=s=>createHash('sha256').update(s,'utf8').digest();
const reply=(message,status,extra={})=>new Response(message,{status,headers:{'content-type':'text/plain; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff',...extra}});
export async function protectedRoute(request,route,env=process.env){
 const password=env.REALMIND_PREVIEW_PASSWORD;
 if(typeof password!=='string'||password.length<16)return reply('Private preview is not configured. Set REALMIND_PREVIEW_PASSWORD (16+ characters) in server environment settings.',503);
 const authorization=request.headers.get('authorization')||'';
 const expected='Basic '+Buffer.from('realmind:'+password,'utf8').toString('base64');
 if(!timingSafeEqual(hash(authorization),hash(expected)))return reply('Owner sign-in required.',401,{'www-authenticate':'Basic realm="RealMind private preview", charset="UTF-8"'});
 const url=new URL(request.url);
 if(route==='/api/creator'){
  if(request.method!=='POST')return reply('Method not allowed',405);
  if(request.headers.get('origin')!==url.origin)return reply('Invalid request origin',403);
  if(!request.headers.get('content-type')?.toLowerCase().startsWith('application/json'))return reply('Expected JSON',415);
 }
 // Strip every client-supplied identity header. Only this verified private gateway supplies identity.
 const headers=new Headers(request.headers);
 for (const key of [...headers.keys()]) if(key.startsWith('oai-authenticated-'))headers.delete(key);
 headers.delete('authorization');
 headers.set('oai-authenticated-user-id','private-owner-preview');
 const upstream=new Request(new URL(route,url.origin),{method:request.method,headers,...(['GET','HEAD'].includes(request.method)?{}:{body:await request.text()})});
 const result=await app.fetch(upstream,env); 
 const outHeaders=new Headers(result.headers);
 outHeaders.set('cache-control','no-store');outHeaders.set('x-frame-options','DENY');outHeaders.set('referrer-policy','no-referrer');outHeaders.set('x-robots-tag','noindex, nofollow');
 outHeaders.set('permissions-policy','camera=(), microphone=(), geolocation=(), payment=()');
 return new Response(result.body,{status:result.status,headers:outHeaders});
}
