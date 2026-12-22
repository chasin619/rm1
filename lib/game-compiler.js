// The AI writes a game specification, not untrusted executable code.
// Each mechanic has its own deterministic, tested game logic. The compiler
// creates a new self-contained HTML file containing the chosen rules and world.
export const MODES=['maze','platformer','runner','aim','collect','memory'];
const palettes={
 forest:['#102b27','#24775a','#b6f27d','#ffd36b'],
 space:['#111638','#343d95','#93edff','#ffcb75'],
 candy:['#3c2256','#e06ca9','#fce5ac','#acffe6'],
 ocean:['#092c49','#247abc','#8ceee7','#ffe09b'],
 city:['#19243e','#687eb6','#f7d067','#6ef0c9'],
 sport:['#123824','#459761','#f3f0d4','#ffd166'],
 desert:['#482d32','#b66e42','#ffde91','#7ee6ca']
};
export function normalizeGameSpec(raw){
 if(!raw||!MODES.includes(raw.mode))throw Error('Choose an available game mechanic.');
 const txt=(s,max)=>typeof s==='string'&&s.trim()&&s.length<=max?s.trim():null;
 const title=txt(raw.title,80),story=txt(raw.story,200),character=txt(raw.character,16),item=txt(raw.item,16);
 if(!title||!story||!character||!item||!Object.hasOwn(palettes,raw.palette))throw Error('Game needs a title, world, character, collectible and palette.');
 const int=(v,low,high,fallback)=>Number.isInteger(v)?Math.max(low,Math.min(high,v)):fallback;
 return {mode:raw.mode,title,story,character,item,palette:raw.palette,
  seed:int(raw.seed,1,2147483646,12345),difficulty:int(raw.difficulty,1,3,1),
  target:int(raw.target,3,15,6),points:int(raw.points,1,20,1),timeLimit:int(raw.timeLimit,0,180,0),
  moving:raw.moving===true,obstacles:raw.obstacles===true,extraLives:int(raw.extraLives,1,5,3),maxTries:raw.mode==="memory"&&Number.isInteger(raw.maxTries)&&raw.maxTries>0?Math.max(8,Math.min(30,raw.maxTries)):0,
  memorySymbols:Array.isArray(raw.memorySymbols)?[...new Set(raw.memorySymbols.filter(x=>typeof x==='string'&&x.length>0&&x.length<=16))].slice(0,8):[]};
}
export function randomFor(seed){let state=seed>>>0;return ()=>{state=(state*1664525+1013904223)>>>0;return state/4294967296;}}
export function mazeLayout(seed,difficulty){
 const size=7+2*difficulty,grid=Array.from({length:size},()=>Array(size).fill(1)),rng=randomFor(seed),stack=[[1,1]];grid[1][1]=0;
 while(stack.length){const [x,y]=stack[stack.length-1];const possibles=[[2,0],[-2,0],[0,2],[0,-2]].filter(([dx,dy])=>x+dx>0&&y+dy>0&&x+dx<size-1&&y+dy<size-1&&grid[y+dy][x+dx]===1);if(!possibles.length){stack.pop();continue;}const [dx,dy]=possibles[Math.floor(rng()*possibles.length)];grid[y+dy/2][x+dx/2]=0;grid[y+dy][x+dx]=0;stack.push([x+dx,y+dy]);}
 return grid;
}
export function platformLayout(seed,difficulty,moving){
 const rng=randomFor(seed),rows=[{x:275,y:350,w:150,moving:false,origin:275}];
 for(let i=1;i<=5;i++){
  const prev=rows[i-1],w=150-difficulty*10,x=Math.max(28,Math.min(672-w,prev.x+Math.round((rng()-.5)*150)));
  rows.push({x,y:350-i*57,w,origin:x,moving:moving&&i>1&&i%2===0});
 }
 return rows;
}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeJSON=s=>JSON.stringify(s).replace(/</g,'\\u003c').replace(/>/g,'\\u003e').replace(/&/g,'\\u0026').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
export function specFromHTML(html){
 const m=typeof html==='string'&&html.match(/\/\* RM_SPEC_BEGIN \*\/([\s\S]*?)\/\* RM_SPEC_END \*\//);if(!m)return null;
 try{return normalizeGameSpec(JSON.parse(m[1]));}catch{return null;}
}
export function compileGame(input){
 const spec=normalizeGameSpec(input),colors=palettes[spec.palette],meta={...spec,colors};
 const title=esc(spec.title),story=esc(spec.story);
 const script=[randomFor,mazeLayout,platformLayout,playGame].map(fn=>fn.toString()).join('\n')+'\nconst spec=/* RM_SPEC_BEGIN */'+safeJSON(spec)+'/* RM_SPEC_END */;\nplayGame('+safeJSON(meta)+');';
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+title+'</title><style>'+STYLE+'</style></head><body><main><header><div><h1>'+title+'</h1><p>'+story+'</p></div><button id="restart">Restart</button></header><div class="hud" aria-live="polite"><span id="score">Score: 0</span><span id="goal">Goal</span><span id="time"></span><span id="lives"></span></div><div id="board"><canvas id="canvas" width="700" height="400" aria-label="Game board" tabindex="0"></canvas><div id="screen"><h2 id="screenTitle">Ready?</h2><p id="screenText">Your game is ready to play.</p><button id="start">Start game</button></div></div><div id="moves"><button data-key="ArrowLeft" aria-label="Move left">◀</button><button data-key="ArrowUp" aria-label="Move up">▲</button><button data-key="ArrowDown" aria-label="Move down">▼</button><button data-key="ArrowRight" aria-label="Move right">▶</button><button data-key="Space" aria-label="Action">●</button></div><p id="instructions"></p></main><script>'+script+'</script></body></html>';
}
const STYLE='*{box-sizing:border-box}body{margin:0;padding:12px;background:#101625;color:#fff;font:14px/1.3 system-ui,sans-serif;touch-action:manipulation}main{max-width:760px;margin:auto}header{display:flex;justify-content:space-between;gap:8px;align-items:center}h1{font-size:clamp(16px,3.5vw,24px);margin:0;line-height:1.15}p{margin:4px 0 8px;color:#d7e2f6}button{background:#f0f4ff;color:#17204a;font:700 13px system-ui;border:0;border-radius:10px;padding:10px 13px;cursor:pointer;touch-action:none}button:focus-visible{outline:3px solid #fbd44e;outline-offset:2px}.hud{display:flex;gap:7px;flex-wrap:wrap;margin:8px 0;justify-content:space-between;font-size:13px;font-weight:750}.hud span{background:#232d45;border-radius:8px;padding:5px 9px}#board{position:relative;overflow:hidden;border-radius:14px;border:1px solid #ffffff30;background:#17213a;max-height:56vh}canvas{display:block;width:100%;height:auto;max-height:56vh;object-fit:contain;touch-action:none}#screen{position:absolute;inset:0;background:#11182dd4;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;padding:14px}#screen[hidden]{display:none}#screen h2{font-size:clamp(16px,4vw,32px);margin:0 0 8px}#screen p{max-width:360px}#start{background:#d1fca2;font-size:15px}#moves{display:flex;justify-content:center;gap:7px;margin:10px 0 4px}#moves button{font-size:18px;min-width:48px;min-height:38px;padding:6px 12px}#instructions{text-align:center;font-size:12px;margin:3px 0}@media(max-width:430px){body{padding:6px}#moves button{min-width:40px;padding:6px 9px}header p{font-size:11px}.hud{font-size:11px}.hud span{padding:4px 6px}}';
function playGame(S){
 const canvas=document.getElementById('canvas'),ctx=canvas.getContext('2d'),W=700,H=400;
 const $=id=>document.getElementById(id),[bg,mid,light,accent]=S.colors;
 const modes={maze:'Find every collectible, then reach the exit.',platformer:'Move and bounce up the platforms. Reach the highest platform.',runner:'Change lanes, collect items, and dodge obstacles.',aim:'Aim and hit the targets. Use pointer, or arrows and action.',collect:'Explore the field, collect the items, and avoid obstacles.',memory:'Flip two cards to find matching symbols.'};
 const keys=new Set();let state='ready',last=0,elapsed=0,score=0,collected=0,lives=S.extraLives,p=null,grid=null,tokens=[],platforms=[],hazards=[],lane=1,spawn=0,aim=null,cards=[],first=-1,second=-1,flipWait=0,matched=0,attempts=0,rng=randomFor(S.seed),lastStep=0,frameId=0;
 const goalCount=S.mode==='memory'?Math.min(8,S.target):S.mode==='platformer'?Math.min(5,Math.max(3,S.target)):S.target;
 const timeLimit=S.timeLimit?Math.max(S.timeLimit,S.mode==='maze'?45:25):0;
 const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 function hud(){ $('score').textContent='Score: '+score;$('goal').textContent=(S.mode==='platformer'?'Platforms: ':S.mode==='memory'?'Pairs: ':S.mode==='aim'?'Hits: ':'Collected: ')+Math.min(collected,goalCount)+' / '+goalCount;$('time').textContent=timeLimit?'Time: '+Math.max(0,Math.ceil(timeLimit-elapsed))+'s':'';$('time').hidden=!timeLimit;$('lives').textContent='Lives: '+lives;$('lives').hidden=!['platformer','runner','collect'].includes(S.mode);if(S.mode==='memory'&&S.maxTries){$('lives').hidden=false;$('lives').textContent='Tries: '+attempts+' / '+S.maxTries;}}
 function round(x,y,w,h,r=9,color=mid){ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();}
 function label(t,x,y,size=18,color='#fff',align='center'){ctx.font='700 '+size+'px system-ui';ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(String(t),x,y);}
 function icon(t,x,y,size=26){ctx.font=size+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(t,x,y);}
 function dot(x,y,r,color=accent){ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();}
 function background(){const g=ctx.createLinearGradient(0,0,W,H);g.addColorStop(0,bg);g.addColorStop(1,mid);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);ctx.globalAlpha=.14;for(let i=0;i<24;i++){const x=(i*137+S.seed%91)%W,y=(i*73+19)%H;dot(x,y,2+i%4,light);}ctx.globalAlpha=.16;if(S.palette==='forest'){for(let i=0;i<9;i++){const x=35+i*80;round(x,H-85-i%3*9,13,90,3,accent);dot(x+6,H-84-i%3*9,31,light);}}else if(S.palette==='city'){for(let i=0;i<12;i++){const hh=40+(i*31+S.seed%30)%85;round(i*63,H-hh,55,hh,3,'#000');for(let j=0;j<3;j++)round(i*63+7+j*13,H-hh+12,7,13,2,accent);}}else if(S.palette==='ocean'){for(let i=0;i<7;i++){ctx.strokeStyle=light;ctx.lineWidth=3;ctx.beginPath();for(let x=0;x<W;x+=20){const y=H-18-i*16+Math.sin(x*.025+i+elapsed*.4)*6;if(x===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);}ctx.stroke();}}else if(S.palette==='space'){dot(W-78,65,49,accent);dot(W-92,49,10,mid);dot(W-60,82,7,mid);}else if(S.palette==='candy'){for(let i=0;i<9;i++){dot(40+i*78,H-22-i%3*12,33,light);}}else if(S.palette==='sport'){ctx.strokeStyle=light;ctx.lineWidth=3;ctx.strokeRect(90,40,W-180,H-80);ctx.beginPath();ctx.arc(W/2,H/2,60,0,Math.PI*2);ctx.stroke();}else if(S.palette==='desert'){for(let i=0;i<6;i++){dot(i*140,H+45,115,accent);}}ctx.globalAlpha=1;round(8,8,W-16,H-16,10,'#00000013');}
 function award(){collected++;score+=S.points;hud();}
 function damage(){lives--;hud();if(lives<=0)finish(false);}
 function finish(win){state=win?'won':'lost';keys.clear();$('screenTitle').textContent=win?'Mission complete!':'Try again!';$('screenText').textContent=win?'You earned '+score+' points. Nice work!':'You earned '+score+' points. Restart and try a different strategy.';$('start').textContent='Play again';$('screen').hidden=false;}
 function shuffled(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
 function newAim(){aim={x:100+rng()*500,y:60+rng()*245,r:Math.max(29,48-S.difficulty*5),vx:(S.moving?1:0)*(55+S.difficulty*25)*(rng()<.5?-1:1),vy:(S.moving?1:0)*35};}
 function reset(){rng=randomFor(S.seed);keys.clear();state='ready';score=0;collected=0;elapsed=0;lastStep=0;lives=S.extraLives;matched=0;attempts=0;spawn=0;lane=1;tokens=[];hazards=[];cards=[];first=-1;second=-1;flipWait=0;
  if(S.mode==='maze'){grid=mazeLayout(S.seed,S.difficulty);p={x:1,y:1};const spaces=[];for(let y=1;y<grid.length-1;y++)for(let x=1;x<grid.length-1;x++)if(grid[y][x]===0&&(x!==1||y!==1)&&(x!==grid.length-2||y!==grid.length-2))spaces.push({x,y});tokens=shuffled(spaces).slice(0,goalCount);}
  if(S.mode==='platformer'){platforms=platformLayout(S.seed,S.difficulty,S.moving).slice(0,goalCount+1);p={x:platforms[0].x+platforms[0].w/2,y:platforms[0].y-15,vx:0,vy:0,on:true,highest:0,platform:0};}
  if(S.mode==='runner'){p={x:W/2,y:H-52};}
  if(S.mode==='aim'){p={x:W/2,y:H/2};newAim();if(S.obstacles)hazards=[{x:W/2,y:H/2}];}
  if(S.mode==='collect'){p={x:W/2,y:H/2};for(let i=0;i<goalCount;i++){let a=2*Math.PI*i/goalCount;tokens.push({x:W/2+Math.cos(a)*(165+rng()*70),y:H/2+Math.sin(a)*145});}if(S.obstacles)for(let i=0;i<Math.min(3,S.difficulty+1);i++)hazards.push({x:100+i*235,y:100+i%2*190,vx:60+S.difficulty*20,phase:i});}
  if(S.mode==='memory'){const defaults=['⭐','🌙','🍄','🌈','🚀','🍀','🔷','🎵'],sym=[...new Set([...S.memorySymbols,...defaults])].slice(0,goalCount);cards=shuffled([...sym,...sym].map((symbol,index)=>({symbol,id:index,up:false,matched:false})));p={index:0};}
  $('screenTitle').textContent='Ready to play?';$('screenText').textContent=modes[S.mode];$('start').textContent='Start game';$('screen').hidden=false;hud();draw();}
 function begin(){reset();state='playing';$('screen').hidden=true;canvas.focus();last=performance.now();}
 function mazeStep(key){const dirs={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};if(!dirs[key])return;const [dx,dy]=dirs[key],x=p.x+dx,y=p.y+dy;if(grid[y]?.[x]!==0)return;p.x=x;p.y=y;const i=tokens.findIndex(t=>t.x===x&&t.y===y);if(i>=0){tokens.splice(i,1);award();}if(collected>=goalCount&&p.x===grid.length-2&&p.y===grid.length-2)finish(true);}
 function chooseCard(index){if(index<0||index>=cards.length||second>=0||cards[index].matched||cards[index].up)return;cards[index].up=true;if(first<0){first=index;return;}second=index;attempts++;if(cards[first].symbol===cards[second].symbol){cards[first].matched=cards[second].matched=true;first=second=-1;matched++;award();if(matched>=goalCount)finish(true);else if(S.maxTries&&attempts>=S.maxTries)finish(false);}else{flipWait=.8;if(S.maxTries&&attempts>=S.maxTries)finish(false);}hud();}
 function discrete(key){if(state!=='playing')return;
  if(S.mode==='maze')mazeStep(key);
  if(S.mode==='runner'){if(key==='ArrowLeft')lane=Math.max(0,lane-1);if(key==='ArrowRight')lane=Math.min(2,lane+1);}
  if(S.mode==='aim'&&key==='Space')shoot(p.x,p.y);
  if(S.mode==='platformer'&&(key==='Space'||key==='ArrowUp')&&p.on){p.vy=-410;p.on=false;}
  if(S.mode==='memory'){const cols=4;if(key==='ArrowLeft')p.index=Math.max(0,p.index-1);if(key==='ArrowRight')p.index=Math.min(cards.length-1,p.index+1);if(key==='ArrowUp')p.index=Math.max(0,p.index-cols);if(key==='ArrowDown')p.index=Math.min(cards.length-1,p.index+cols);if(key==='Space')chooseCard(p.index);}
 }
 function shoot(x,y){if(state!=='playing')return;if(S.obstacles&&hazards.some(a=>Math.abs(x-a.x)<38&&Math.abs(y-a.y)<22)){score=Math.max(0,score-1);hud();return;}if(Math.hypot(x-aim.x,y-aim.y)<aim.r+10){award();if(collected>=goalCount)finish(true);else newAim();}else{score=Math.max(0,score-1);hud();}}
 function coords(e){const r=canvas.getBoundingClientRect(),scale=Math.min(r.width/W,r.height/H),offX=(r.width-W*scale)/2,offY=(r.height-H*scale)/2;return {x:clamp((e.clientX-r.left-offX)/scale,0,W),y:clamp((e.clientY-r.top-offY)/scale,0,H)};}
 function pointer(e){if(state!=='playing')return;e.preventDefault();const a=coords(e);canvas.focus();
  if(S.mode==='aim'){p=a;shoot(a.x,a.y);}
  if(S.mode==='runner')lane=clamp(Math.round((a.x-180)/170),0,2);
  if(S.mode==='maze'){const size=grid.length,cell=340/size,off=(W-340)/2,x=Math.floor((a.x-off)/cell),y=Math.floor((a.y-30)/cell);if(Math.abs(x-p.x)+Math.abs(y-p.y)===1){mazeStep(x<p.x?'ArrowLeft':x>p.x?'ArrowRight':y<p.y?'ArrowUp':'ArrowDown');}}
  if(S.mode==='collect'){p.target=a;}
  if(S.mode==='platformer'&&p.on){p.vy=-410;p.on=false;}
  if(S.mode==='memory'){const x=Math.floor((a.x-138)/108),y=Math.floor((a.y-38)/80);if(x>=0&&x<4&&y>=0)chooseCard(y*4+x);}
 }
 function tick(dt){if(state!=='playing')return;elapsed+=dt;if(timeLimit&&elapsed>=timeLimit){finish(false);return;}
  const dx=(keys.has('ArrowRight')?1:0)-(keys.has('ArrowLeft')?1:0),dy=(keys.has('ArrowDown')?1:0)-(keys.has('ArrowUp')?1:0);
  if(S.mode==='maze'){lastStep+=dt;if(lastStep>.17){for(const key of ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'])if(keys.has(key)){mazeStep(key);break;}lastStep=0;}}
  if(S.mode==='platformer'){
   for(let i=1;i<platforms.length;i++){const q=platforms[i];if(q.moving)q.x=clamp(q.origin+Math.sin(elapsed*1.4+i)*35,5,W-q.w-5);}
   p.x=clamp(p.x+dx*240*dt,12,W-12);const oldY=p.y+15;p.vy+=680*dt;p.y+=p.vy*dt;p.on=false;
   for(let i=0;i<platforms.length;i++){const q=platforms[i];if(p.vy>=0&&oldY<=q.y+.5&&p.y+15>=q.y&&p.x+12>q.x&&p.x-12<q.x+q.w){p.y=q.y-15;p.vy=0;p.on=true;p.platform=i;if(i>p.highest){p.highest=i;collected=i;score=i*S.points;hud();}if(i===platforms.length-1){finish(true);return;}break;}}
   if(p.on&&(keys.has('Space')||keys.has('ArrowUp'))){p.vy=-410;p.on=false;}
   if(p.y>H+30){damage();if(state==='playing'){const q=platforms[p.platform]||platforms[0];p.x=q.x+q.w/2;p.y=q.y-15;p.vy=0;p.on=true;}}
  }
  if(S.mode==='runner'){
   const x=180+lane*170;p.x+=(x-p.x)*Math.min(1,dt*12);spawn+=dt;
   if(spawn>=1.25-0.12*S.difficulty){spawn=0;const good=Math.floor(rng()*3),other=(good+1+Math.floor(rng()*2))%3;tokens.push({x:180+good*170,y:-25});if(S.obstacles||S.difficulty>1)hazards.push({x:180+other*170,y:-35});}
   const velocity=115+S.difficulty*28;for(const t of tokens)t.y+=velocity*dt;for(const a of hazards)a.y+=velocity*dt;
   tokens=tokens.filter(t=>{if(dist(t,p)<37){award();if(collected>=goalCount)finish(true);return false;}return t.y<H+40;});
   hazards=hazards.filter(t=>{if(dist(t,p)<37){damage();return false;}return t.y<H+40;});
  }
  if(S.mode==='aim'){p.x=clamp(p.x+dx*240*dt,12,W-12);p.y=clamp(p.y+dy*240*dt,12,H-12);aim.x+=aim.vx*dt;aim.y+=aim.vy*dt;if(S.obstacles)hazards[0].x=W/2+Math.sin(elapsed*1.4)*240;if(aim.x<aim.r||aim.x>W-aim.r){aim.vx*=-1;aim.x=clamp(aim.x,aim.r,W-aim.r);}if(aim.y<aim.r||aim.y>H-aim.r){aim.vy*=-1;aim.y=clamp(aim.y,aim.r,H-aim.r);}}
  if(S.mode==='collect'){
   if(dx||dy){p.target=null;p.x+=dx*185*dt;p.y+=dy*185*dt;}else if(p.target){const d=dist(p,p.target);if(d<5)p.target=null;else{p.x+=(p.target.x-p.x)/d*185*dt;p.y+=(p.target.y-p.y)/d*185*dt;}}
   p.x=clamp(p.x,18,W-18);p.y=clamp(p.y,18,H-18);tokens=tokens.filter(t=>{if(dist(t,p)<32){award();if(collected>=goalCount)finish(true);return false;}return true;});
   for(const a of hazards){a.x+=a.vx*dt;if(a.x<32||a.x>W-32){a.vx*=-1;a.x=clamp(a.x,32,W-32);}if(dist(a,p)<34&&!(p.safe>0)){damage();p.safe=1.4;}}
   p.safe=Math.max(0,(p.safe||0)-dt);
  }
  if(S.mode==='memory'&&flipWait>0){flipWait-=dt;if(flipWait<=0){cards[first].up=cards[second].up=false;first=second=-1;}}
  hud();
 }
 function draw(){
  background();
  if(S.mode==='maze'){
   const size=grid.length,cell=340/size,off=(W-340)/2;
   for(let y=0;y<size;y++)for(let x=0;x<size;x++){round(off+x*cell+1,30+y*cell+1,cell-2,cell-2,Math.min(5,cell/4),grid[y][x]?'#11192a':mid);}
   const center=(t)=>[off+(t.x+.5)*cell,30+(t.y+.5)*cell];for(const t of tokens){const [x,y]=center(t);dot(x,y,cell*.29,accent);icon(S.item,x,y,cell*.5);}
   const [ex,ey]=center({x:size-2,y:size-2});round(ex-cell*.4,ey-cell*.4,cell*.8,cell*.8,5,collected>=goalCount?light:'#596274');label(collected>=goalCount?'EXIT':'🔒',ex,ey,cell*.29,bg);
   const [px,py]=center(p);dot(px,py,cell*.37,light);icon(S.character,px,py,cell*.57);
  }
  if(S.mode==='platformer'){
   platforms.forEach((q,i)=>{round(q.x,q.y,q.w,13,6,i===platforms.length-1?accent:i%2?light:mid);round(q.x+8,q.y+8,q.w-16,7,4,'#00000050');if(i>0){icon(i===platforms.length-1?'🏁':S.item,q.x+q.w/2,q.y-14,21);}});
   dot(p.x,p.y,15,accent);icon(S.character,p.x,p.y,23);label('Goal ↑',W-55,22,15,light);
  }
  if(S.mode==='runner'){
   for(let i=0;i<3;i++){const x=180+i*170;round(x-76,15,152,H-25,12,'#101a33');for(let y=10;y<H;y+=45)round(x-2,(y+elapsed*90)%H,4,24,2,'#ffffff30');}
   for(const t of tokens){dot(t.x,t.y,18,accent);icon(S.item,t.x,t.y,24);}
   for(const t of hazards){round(t.x-26,t.y-18,52,36,9,'#f26e6b');label('!',t.x,t.y,24);}
   round(p.x-29,p.y-21,58,42,12,light);icon(S.character,p.x,p.y,31);
  }
  if(S.mode==='aim'){
   dot(aim.x,aim.y,aim.r+8,light);dot(aim.x,aim.y,aim.r,mid);dot(aim.x,aim.y,aim.r*.65,accent);icon(S.item,aim.x,aim.y,28);for(const a of hazards){round(a.x-38,a.y-22,76,44,12,'#ef7777');label('SHIELD',a.x,a.y,12);}
   ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(p.x,p.y,12,0,Math.PI*2);ctx.moveTo(p.x-17,p.y);ctx.lineTo(p.x+17,p.y);ctx.moveTo(p.x,p.y-17);ctx.lineTo(p.x,p.y+17);ctx.stroke();
  }
  if(S.mode==='collect'){
   for(const t of tokens){dot(t.x,t.y,18,accent);icon(S.item,t.x,t.y,24);}
   for(const a of hazards){round(a.x-23,a.y-23,46,46,12,'#f27c7c');label('!',a.x,a.y,24);}
   dot(p.x,p.y,18,p.safe>0?'#ffffff99':light);icon(S.character,p.x,p.y,27);
  }
  if(S.mode==='memory'){
   cards.forEach((c,i)=>{const x=138+(i%4)*108,y=38+Math.floor(i/4)*80;round(x,y,100,70,10,c.matched?'#1a936f':c.up?light:'#1c2b49');if(c.up||c.matched)icon(c.symbol,x+50,y+35,30);else label('?',x+50,y+35,25,accent);if(i===p.index){ctx.strokeStyle=accent;ctx.lineWidth=3;ctx.strokeRect(x+2,y+2,96,66);}});
  }
 }
 function loop(t){const dt=Math.min(.04,Math.max(0,(t-last)/1000));last=t;if(state==='playing')tick(dt);draw();frameId=requestAnimationFrame(loop);}
 $('instructions').textContent=modes[S.mode];
 $('start').addEventListener('click',begin);$('restart').addEventListener('click',reset);
 window.addEventListener('keydown',e=>{const key=e.code==='Space'?'Space':e.key;if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(key))return;if(e.target.tagName==='BUTTON'&&key==='Space')return;e.preventDefault();if(!keys.has(key))discrete(key);keys.add(key);});
 window.addEventListener('keyup',e=>{keys.delete(e.code==='Space'?'Space':e.key);});window.addEventListener('blur',()=>keys.clear());
 document.querySelectorAll('[data-key]').forEach(b=>{const key=b.dataset.key;b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(key);discrete(key);});const stop=()=>keys.delete(key);b.addEventListener('pointerup',stop);b.addEventListener('pointercancel',stop);b.addEventListener('lostpointercapture',stop);b.addEventListener('click',e=>{if(e.detail===0)discrete(key);});});
 canvas.addEventListener('pointerdown',pointer);canvas.addEventListener('pointermove',e=>{if(S.mode==='aim'&&state==='playing')p=coords(e);});reset();last=performance.now();frameId=requestAnimationFrame(loop);
}
