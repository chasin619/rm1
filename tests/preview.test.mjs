import test from 'node:test';import assert from 'node:assert/strict';import {protectedRoute} from '../lib/preview-auth.js';
const env={REALMIND_PREVIEW_PASSWORD:'strong-test-password-only'};
const auth='Basic '+Buffer.from('realmind:'+env.REALMIND_PREVIEW_PASSWORD).toString('base64');
test('unconfigured preview is closed',async()=>assert.equal((await protectedRoute(new Request('https://app.test/'), '/', {})).status,503));
test('spoofed platform identity still fails auth',async()=>assert.equal((await protectedRoute(new Request('https://app.test/',{headers:{'oai-authenticated-user-id':'attacker'}}),'/',env)).status,401));
test('protected root and status render for owner',async()=>{let r=await protectedRoute(new Request('https://app.test/',{headers:{authorization:auth}}),'/',env);assert.equal(r.status,200);assert.match(await r.text(),/blank canvas/);r=await protectedRoute(new Request('https://app.test/api/status',{headers:{authorization:auth}}),'/api/status',env);assert.equal((await r.json()).ready,false)});
test('owner request with cross origin cannot generate',async()=>{const r=await protectedRoute(new Request('https://app.test/api/creator',{method:'POST',headers:{authorization:auth,origin:'https://other.test','content-type':'application/json'},body:'{}'}),'/api/creator',env);assert.equal(r.status,403)});
