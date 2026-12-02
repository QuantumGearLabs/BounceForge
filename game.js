(()=>{
"use strict";
 
// BOUNCEFORGE 4.4
// CHRISTMAS DAWN

window.TIM?.destroy?.();

let betaTheme=true;
const themeColor=(classic,beta)=>beta;
const W=1000,H=600;
const KEY="TIM_MECHANICAL_43";
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const copy=v=>JSON.parse(JSON.stringify(v));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);

let progress={completed:[],achievements:[],last:0};
function allLevelsThreeStarred(){return Array.from({length:50},(_,i)=>Number(progress.stars?.[i]||0)>=3).every(Boolean);}
function refreshTeleportUnlock(){const unlocked=allLevelsThreeStarred();["portal","teleporter"].forEach(name=>{const b=toolButtons[name];if(b)b.style.display=unlocked?"":"none";});if(!unlocked&&(tool==="portal"||tool==="teleporter"))setTool("ramp");}

try{
 progress={...progress,...JSON.parse(localStorage.getItem(KEY)||"{}")};
}catch(e){}

const settings={
 gravity:.34,music:35,sfx:60,
 grid:true,crt:false,particles:true,snap:true
};

const parts=[
 ["ramp","#4488ff","line","Solid platform or slope."],
 ["bounce","#ff4488","line","Bouncy trampoline."],
 ["ice","#99eeff","line","Low friction surface."],
 ["belt","#ff9922","line","Motor-powered conveyor."],
 ["fan","#44ccff","line","Pushes balls with air."],
 ["cannon","#ffcc22","line","Launches balls."],
 ["door","#9944ee","line","Opens when a switch activates."],
 ["laser","#ff4444","point","Detects passing balls."],
 ["boost","#22dd88","line","Accelerates balls."],
 ["flipper","#ffaa22","point","Kicks balls upwards."],
 ["wheel","#aaaaaa","point","Hamster-powered wheel."],
 ["bumper","#ff22aa","point","Repels balls."],
 ["bomb","#ff4444","point","Creates a cartoon explosion."],
 ["mouse","#bbbbbb","point","Pushes nearby balls."],
 ["cat","#ffaa44","point","Reacts to nearby mice."],
 ["glove","#ff5555","point","Punches balls forwards."],
 ["magnet","#ee5555","point","Attracts nearby balls."],
 ["hole","#8833cc","point","Warps balls across its centre."],
 ["gravity","#bb44ee","point","Reverses gravity."],
 ["portal","#44ccff","pair","Teleports balls."],
 ["rope","#c49a65","line","Tethers nearby balls."],
 ["pulley","#ddddaa","point","Powered pulley wheel."],
 ["gear","#999999","point","Transfers rotational power."],
 ["motor","#ffaa00","point","Adjustable mechanical power source."],
 ["battery","#44dd44","point","Electrical power source."],
 ["switch","#ffcc44","point","Activates when touched."],
 ["bulb","#ffff66","point","Lights when powered."],
 ["balloon","#ff66aa","point","Pops when touched."],
 ["scissors","#dddddd","point","Cuts ropes and drive belts."],
 ["candle","#ff9933","point","Burns ropes and pops balloons."],
 ["domino","#eeeecc","point","Creates chain reactions."],
 ["seesaw","#bb8844","line","Launches balls."],
 ["spring","#66ddff","point","Powerful upward bounce."],
 ["bucket","#4488aa","point","Collects balls."],
 ["basketball","#ff8800","ball","Medium weight bouncy ball."],
 ["bowling ball","#777799","ball","Heavy ball."],
 ["tennis ball","#ccff33","ball","Lightweight bouncy ball."],
 ["rocket","#ff5533","line","High-speed launcher."],
 ["timer","#aa88ff","point","Activates after a delay."],
 ["moving platform","#33bbaa","line","Moving platform."],
 ["drive belt","#bb8844","drive","Wraps around two wheels."],
 ["crossed belt","#ddaa66","drive","Reverses wheel direction."],
 ["chain drive","#aaaaaa","drive","Metal chain transmission."],
 ["belt elevator","#44bb99","line","Powered vertical conveyor."],
 ["nuclear reactor", "#99ee44", "point", "Supplies fictional energy nearby."],
 ["tesla coil", "#66bbff", "point", "Relays power to nearby machines."],
 ["cooling tower", "#88ddff", "point", "Produces steam near an active reactor."],
 ["steam turbine", "#bbbbdd", "point", "Drives belts when near a steaming tower."],
 ["robotic arm", "#ff9933", "point", "Lifts and tosses nearby balls when powered."],
 ["teleporter", "#aa77ff", "pair", "Paired teleport gates."],
 ["laser emitter", "#ff3344", "point", "Powered beam activates switches above it."],
 ["energy cell", "#66ee88", "point", "Stores power until reset."],
 ["hydraulic piston", "#ddaa66", "point", "Powered horizontal push."],
 ["force field", "#55ccff", "point", "Powered circular barrier."],
 ["snow cannon", "#cceeff", "point", "Launches a snowball when hit by a ball."],
 ["fireworks", "#ffbb55", "point", "Powers up a ball and launches it with a fizzing spark trail."],
 ["mystery present", "#ff5577", "point", "Releases a surprise ball on contact."],
 ["electric christmas tree", "#33bb66", "point", "Lights up when powered."]
];

const types=Object.fromEntries(parts.map(
 ([name,color,kind,description])=>
 [name,{color,kind,description}]
));

const worlds=[
 "THE WORKSHOP",
 "THE FACTORY",
 "THE LABORATORY",
 "THE SPACE STATION",
 "THE IMPOSSIBLE MACHINE"
];

const names=[
 "FIRST INVENTION","THE GAP","HIGH JUMP",
 "CHAIN REACTION","POWER PLAY","THE WALL",
 "DOUBLE TROUBLE","THE LONG WAY",
 "GRAVITY TEST","FINAL MACHINE"
];

let objects=[],balls=[],particles=[];
let history=[],future=[],recording=[];
let spawn={x:100,y:80};
let goal={x:850,y:450,w:80,h:60};
let mode="campaign",level=0,objective="goal";
let running=false,won=false,frames=0,speed=1;
let tool="ramp",drag=null,pending=null;
let selected=null,mouse={x:0,y:0};
let nextId=1,zoom=1,page=null;
let raf,last=0,acc=0,replayIndex=-1;
let replayClock=0;
let muted=false,audioContext,musicURL;

function save(){
 queueCloud();
 try{
  localStorage.setItem(KEY,JSON.stringify(progress));
 }catch(e){}
}

const gameWording={};
const gameWordingKeys=new Set();
function wording(text){
 if(typeof text!=="string"||!text)return text;
 gameWordingKeys.add(text);
 return gameWording[text]??text;
}
function el(tag,text="",style={}){
 const e=document.createElement(tag);
 e.textContent=wording(text);
 Object.assign(e.style,style);
 return e;
}

const root=el("div","",{
 position:"fixed",inset:"0",
 zIndex:"2147483647",
 background:themeColor("#101020","#081725"),color:"#fff",
 fontFamily:"monospace",
 display:"flex",flexDirection:"column",
 overflow:"hidden",textAlign:"left"
});

root.id="tim-ultimate";
const festiveStyle=el('style');
festiveStyle.textContent=`#tim-ultimate button{border:1px solid #438c9e!important;border-radius:5px!important;box-shadow:0 0 7px #45d7ff33!important;text-shadow:0 1px 2px #000} #tim-ultimate button:hover{filter:brightness(1.3);outline:1px solid #baffff} #tim-ultimate input,#tim-ultimate textarea{color:#e8ffff;background:#172b40;border:1px solid #438c9e} #tim-ultimate .tim-festive{background:linear-gradient(110deg,#19344c,#102d40,#391a32);border:1px solid #70eaff;padding:10px;text-align:center;color:#d9ffff;letter-spacing:1px;box-shadow:0 0 15px #45d7ff44} @keyframes timPulse{50%{opacity:.45}} #tim-ultimate .tim-lights{animation:timPulse 2s infinite alternate}`;
root.appendChild(festiveStyle); festiveStyle.media=betaTheme?"all":"not all";
const CHRISTMAS_THEME_KEY="__bf_christmas_theme";
function applyChristmasTheme(enabled){
 const previous=betaTheme;
 betaTheme=Boolean(enabled);
 festiveStyle.media=betaTheme?"all":"not all";
 root.querySelectorAll(".tim-festive").forEach(e=>e.hidden=!betaTheme);
 const palette=[
  ["#101020","#081725"],["#202038","#102c40"],["#997744","#45d7dc"],
  ["#ffdd33","#a9faff"],["#19192d","#0c2030"],["#25253e","#153247"],
  ["#777766","#438c9e"]
 ];
 const normalize=c=>{const e=document.createElement("span");e.style.color=c;return e.style.color;};
 for(const e of [root,...root.querySelectorAll("*")]){
  for(const prop of ["backgroundColor","color","borderColor","borderBottomColor"]){
   for(const [classic,beta] of palette){
    const from=normalize(previous?beta:classic);
    if(e.style[prop]===from){e.style[prop]=betaTheme?beta:classic;break;}
   }
  }
 }
}
function newYearStatus(now=new Date()){
 const year=now.getFullYear();
 const thisNewYearStart=new Date(year,11,31,0,0,0,0);
 const thisNewYearEnd=new Date(year+1,0,2,0,0,0,0);
 const lastNewYearStart=new Date(year-1,11,31,0,0,0,0);
 const thisJanuaryEnd=new Date(year,0,2,0,0,0,0);
 if(now>=thisNewYearStart&&now<thisNewYearEnd)
  return {active:true,year:year+1,target:new Date(year+1,0,1,0,0,0,0),remaining:0};
 if(now>=lastNewYearStart&&now<thisJanuaryEnd)
  return {active:true,year,target:new Date(year,0,1,0,0,0,0),remaining:0};
 const target=new Date(year+1,0,1,0,0,0,0);
 return {active:false,year:year+1,target,remaining:Math.max(0,target-now)};
}
const newYearClocks=new Set();
function newYearClock(parent){
 const panel=el('div','',{marginTop:'8px'});
 panel.className='tim-festive';
 const heading=el('div','NEW YEAR COUNTDOWN');
 const clock=el('strong','');
 panel.append(heading,clock);
 parent.appendChild(panel);
 newYearClocks.add(clock);
 tickNewYear();
}
function tickNewYear(){
 const state=newYearStatus();
 const pad=n=>String(n).padStart(2,'0');
 const total=Math.ceil(state.remaining/1000);
 for(const clock of newYearClocks){
  if(!clock.isConnected){newYearClocks.delete(clock);continue;}
  clock.textContent=state.active
   ?'HAPPY NEW YEAR '+state.year+' - FIREWORKS LIVE'
   :Math.floor(total/86400)+'D : '+pad(Math.floor(total/3600)%24)+'H : '+pad(Math.floor(total/60)%60)+'M : '+pad(total%60)+'S';
 }
}
const festiveClocks=new Set();
function festiveClock(parent){const panel=el('div','');panel.className='tim-festive';panel.hidden=!betaTheme;const clock=el('strong');panel.append(el('div','CHRISTMAS LABORATORY // COUNTDOWN'),clock);parent.appendChild(panel);festiveClocks.add(clock);tickFestive();}
function tickFestive(){const now=new Date();let year=now.getFullYear();if(now.getMonth()===11&&now.getDate()>25)year++;const target=new Date(year,11,25);const seconds=Math.max(0,Math.ceil((target-now)/1000));const pad=n=>String(n).padStart(2,'0');for(const clock of festiveClocks){if(!clock.isConnected){festiveClocks.delete(clock);continue;}clock.textContent=seconds===0?'MERRY CHRISTMAS!':`${Math.floor(seconds/86400)}D : ${pad(Math.floor(seconds/3600)%24)}H : ${pad(Math.floor(seconds/60)%60)}M : ${pad(seconds%60)}S`;}}
const festiveTimer=setInterval(()=>{tickFestive();tickNewYear();},1000);
document.getElementById(root.id)?.remove();
document.body.appendChild(root);

function button(text,color,fn,parent){
 const b=el("button",text,{
  background:color,color:"#fff",
  border:"2px solid #000",
  borderRadius:"0",padding:"8px",
  fontFamily:"monospace",
  fontWeight:"bold",cursor:"pointer",
  boxShadow:"2px 2px #000"
 });
 b.onclick=fn;
 parent.appendChild(b);
 return b;
}

// AUDIO SYSTEM

const soundtrack=new Audio();
soundtrack.loop=true;
soundtrack.volume=.35;

const picker=el("input","",{display:"none"});
picker.type="file";
picker.accept="audio/*";
root.appendChild(picker);

picker.onchange=async()=>{
 if(!picker.files[0])return;
 soundtrack.pause();
 if(musicURL)URL.revokeObjectURL(musicURL);
 musicURL=URL.createObjectURL(picker.files[0]);
 soundtrack.src=musicURL;
 try{await soundtrack.play();}
 catch(e){say("PRESS MUSIC TO PLAY");}
};

function sound(f=440,d=.06){
 if(muted||!settings.sfx)return;
 try{
  audioContext ||= new AudioContext();
  audioContext.resume();
  const o=audioContext.createOscillator();
  const g=audioContext.createGain();
  o.type="square";
  o.frequency.value=f;
  g.gain.value=settings.sfx/3000;
  o.connect(g);
  g.connect(audioContext.destination);
  o.start();
  o.stop(audioContext.currentTime+d);
 }catch(e){}
}

// GAME INTERFACE

const header=el("div","",{
 background:themeColor("#202038","#102c40"),
 borderBottom:"4px solid #997744",
 padding:"10px",display:"flex",
 flexWrap:"wrap",gap:"10px"
});

const heading=el("strong","BOUNCEFORGE 4.4",{
 color:themeColor("#ffdd33","#a9faff"),fontSize:"18px"
});

const info=el("strong","",{
 color:"#33ee99",marginLeft:"auto"
});

header.append(heading,info);

const controls=el("div","",{
 display:"flex",flexWrap:"wrap",
 gap:"5px",padding:"6px",
 background:themeColor("#19192d","#0c2030")
});

const toolbar=el("div","",{
 display:"flex",flexWrap:"wrap",
 gap:"4px",padding:"6px",
 maxHeight:"140px",overflowY:"auto",
 background:themeColor("#25253e","#153247")
});

const status=el("div","READY",{
 padding:"7px",color:"#99bbff",
 fontSize:"12px"
});

const stage=el("div","",{
 flex:"1",minHeight:"0",
 position:"relative",overflow:"hidden"
});

const canvas=el("canvas","",{
 width:"100%",height:"100%",
 objectFit:"contain",display:"block",
 imageRendering:"pixelated",
 touchAction:"none"
});

canvas.width=W;
canvas.height=H;
stage.appendChild(canvas);

const crt=el("div","",{
 position:"absolute",inset:"0",
 pointerEvents:"none",display:"none",
 background:"repeating-linear-gradient(transparent 0px,transparent 3px,rgba(0,0,0,.2) 4px)"
});

stage.appendChild(crt);

root.append(
 header,controls,toolbar,status,stage,
 el("div","QUANTUMGEAR LABS | CHRISTMAS DAWN 4.4",{
  textAlign:"center",color:"#ff9955",
  background:themeColor("#202038","#102c40"),padding:"8px"
 })
);

festiveClock(header);
const ctx=canvas.getContext("2d");
ctx.imageSmoothingEnabled=false;

function say(t){status.textContent=wording(t);}

function update(){
 info.textContent=
 (mode==="campaign"?"LEVEL "+(level+1):mode.toUpperCase())+
 " | "+objects.length+" ITEMS | UNLIMITED | "+coinBalance()+" COINS";
 runButton.textContent=running?"PAUSE":"RUN";
}

function object(type,x,y,x2,y2,locked=false){
 return {
  id:nextId++,type,x,y,x2,y2,locked,
  size:1,angle:0,active:false,used:false,
  cooldown:0,delay:180,phase:0,touching:false,
  motorSpeed:1,reverse:false,enabled:true,
  cut:false,driveSpeed:0
 };
}

function makeBall(x,y,type="normal"){
 const data={
  normal:[12,1,.4],
  basketball:[16,1.5,.85],
  "bowling ball":[19,5,.15],
  "tennis ball":[9,.4,.8]
 }[type]||[12,1,.4];

 return {
  x,y,vx:0,vy:0,r:data[0],
  mass:data[1],bounce:data[2],
  gravity:1,warp:0,type,
  collected:false,trigger:null,
  travelled:0,objectiveArmed:false,
  fireworkTrail:0,fireworkColor:"#ffbb55"
 };
}

function snapshot(){
 return copy({
  objects,spawn,goal,objective,
  gravity:settings.gravity
 });
}

function checkpoint(){
 queueCloud();
 history.push(snapshot());
 if(history.length>100)history.shift();
 future=[];
}

function restore(s){
 objects=s.objects;
 spawn=s.spawn;
 goal=s.goal;
 objective=s.objective||"goal";
 settings.gravity=s.gravity??.34;
 selected=null;
 reset();
}

function undo(){
 if(!history.length)return;
 future.push(snapshot());
 restore(history.pop());
}

function redo(){
 if(!future.length)return;
 history.push(snapshot());
 restore(future.pop());
}

function reset(){
 queueCloud();
 if(raceRoom&&!roomSyncing)broadcastRoomState();
 running=false;
 won=false;
 frames=0;
 acc=0;
 particles=[];
 recording=[];
 replayIndex=-1;
 drag=pending=null;

 balls=[makeBall(spawn.x,spawn.y)];

 objects.forEach(o=>{
  o.active=false;
  o.used=false;
  o.cooldown=0;
  o.touching=false;
  o.angle=0;
  o.phase=0;
  o.cut=false;
  o.driveSpeed=0;
  if(types[o.type].kind==="ball")
   balls.push(makeBall(o.x,o.y,o.type));
 });

 update();
 say("BUILD MODE - UNLIMITED INVENTORY");
}

function closePage(){
 queueCloud();
 page?.remove();
 page=null;
}

function loadLevel(n){
 level=clamp(Number(n)||0,0,49);
 mode="campaign";
 zoom=1;
 settings.gravity=.34;

 const world=Math.floor(level/10);

 objective=[
  "goal","goal","bulb","balloon","bucket"
 ][world];

 spawn={x:80+(level%3)*25,y:70};

 goal={
  x:850,y:420-(level%4)*65,
  w:80,h:60
 };

 objects=[
  object("ramp",50,150,240,210,true),
  object("ramp",330,220,330,430,true)
 ];

 const variants=[
  "bounce","bumper","belt","fan","magnet",
  "door","laser","gear","gravity","hole"
 ];

 for(let j=0;j<world+1;j++){
  const t=variants[(level+j*3)%variants.length];
  const x=380+j*95;
  const y=180+(level+j*47)%220;
  objects.push(object(t,x,y,x+70,y+20,true));
 }

 if(objective==="bulb")
  objects.push(object("bulb",850,240,undefined,undefined,true));

 if(objective==="balloon")
  objects.push(object("balloon",850,200,undefined,undefined,true));

 if(objective==="bucket")
  objects.push(object("bucket",850,450,undefined,undefined,true));

 history=[];
 future=[];
 selected=null;
 progress.last=level;
 save();
 closePage();
 reset();

 say(worlds[world]+" / "+names[level%10]+
  " / OBJECTIVE: "+objective.toUpperCase());
}

function freeBuild(editor=false){
 mode=editor?"editor":"free build";
 objects=[];
 spawn={x:100,y:80};
 goal={x:850,y:450,w:80,h:60};
 objective="goal";
 settings.gravity=.34;
 zoom=1;
 history=[];
 future=[];
 selected=null;
 closePage();
 reset();
}

const OBJECTIVE_MIN_TRAVEL_X=180;
function toggleRun(){
 if(won)reset();
 replayIndex=-1;
 running=!running;
 drag=pending=null;
 if(running){
  if(activeBuildChallenge&&!buildChallengeStartedAt)buildChallengeStartedAt=Date.now();
  // Pre-placed balls must travel horizontally before they can complete
  // an objective. This prevents dropping a ball straight into a nearby goal.
  balls.forEach(b=>{
   b.runStartX=b.x;
   if(!Number.isFinite(b.travelled))b.travelled=0;
   if(mode!=="campaign")b.objectiveArmed=true;
  });
 }
 update();
 sound(running?660:330);
}

function achievement(name){
 if(progress.achievements.includes(name))return;
 progress.achievements.push(name);
 save();
 say("ACHIEVEMENT UNLOCKED: "+name);
 sound(880,.2);
}

function win(){
 if(won)return;
 won=true;
 running=false;

 if(mode==="campaign"){
  if(!progress.completed.includes(level))
   progress.completed.push(level);

  const count=objects.filter(o=>!o.locked).length;
   const points=1000+(frames<180?1000:frames<600?500:0)+(count<=1?1000:count<=6?300:0);
   progress.best ||= {};
   progress.best[level]=Math.max(progress.best[level]||0,points);
   const stars=1+Number(frames<600)+Number(count<=6);progress.stars ||= {};const previous=Number(progress.stars[level]||0);progress.stars[level]=Math.max(previous,stars);const earned=Math.max(0,stars-previous)*30;progress.coins=coinBalance()+earned;
   achievement("FIRST INVENTION");

  if(objects.filter(o=>!o.locked).length<=1)
   achievement("MINIMALIST");

  if(frames<180)
   achievement("SPEED DEMON");

  if(progress.completed.length===50)
   achievement("MASTER ENGINEER");

  save();
  refreshTeleportUnlock();
 }

 update();
 say(mode==="campaign"?"STAGE CLEAR! "+ (progress.stars?.[level]||1)+" STAR(S)"+" | "+coinBalance()+" COINS"+(allLevelsThreeStarred()?" | TELEPORTER UNLOCKED":" | THREE-STAR LEVELS: "+Array.from({length:50},(_,i)=>Number(progress.stars?.[i]||0)>=3).filter(Boolean).length+"/50"):"STAGE CLEAR!");
 if(activeBuildChallenge)submitBuildChallenge();
 if(mode==="campaign"&&raceRoom)submitRace().catch(e=>say("RACE: "+e.message));
 sound(880,.3);
}

function spark(x,y,color,n=12){
 if(!settings.particles)return;

 for(let i=0;i<n;i++){
  particles.push({
   x,y,color,
   vx:(Math.random()-.5)*8,
   vy:(Math.random()-.5)*8,
   life:30
  });
 }
}

// GAME CONTROLS

const runButton=button(
 "RUN","#008855",toggleRun,controls
);

button("RESET","#aa7700",reset,controls);
button("UNDO","#3355aa",undo,controls);
button("REDO","#3355aa",redo,controls);

const speedButton=button("1x","#444466",()=>{
 const speeds=[.25,.5,1,2,4];
 speed=speeds[(speeds.indexOf(speed)+1)%5];
 speedButton.textContent=speed+"x";
},controls);

button("STEP","#444466",()=>{
 running=false;
 physics();
 update();
},controls);

button("CLEAR","#aa3355",()=>{
 checkpoint();
 objects=objects.filter(o=>o.locked);
 reset();
},controls);

button("NEXT","#008855",()=>{
 loadLevel((level+1)%50);
},controls);

button("MENU","#335577",mainMenu,controls);
button("GUIDE","#227799",guide,controls);
button("SETTINGS","#664499",settingsPage,controls);
button("EDITOR","#008877",editorPage,controls);

button("SAVE CODE","#aa3377",()=>{
 prompt("COPY YOUR LEVEL CODE",
  btoa(JSON.stringify(snapshot()))
 );
},controls);
button("SHARE BUILD","#008855",shareBuildPage,controls);

button("LOAD CODE","#aa3377",()=>{
 const code=prompt("PASTE LEVEL CODE");
 if(!code)return;

 try{
  const d=JSON.parse(atob(code));

  if(!Array.isArray(d.objects)||
   !Number.isFinite(d.spawn?.x)||
   !Number.isFinite(d.spawn?.y)||
   !Number.isFinite(d.goal?.x)||
   !Number.isFinite(d.goal?.y))
   throw Error();

  if(d.objects.some(o=>
   !types[o.type]||
   !Number.isFinite(o.x)||
   !Number.isFinite(o.y)
  ))throw Error();

  freeBuild(true);
  restore(d);

  nextId=Math.max(
   0,...objects.map(o=>o.id||0)
  )+1;

 }catch(e){
  alert("INVALID LEVEL CODE");
 }
},controls);

button("LOAD OST","#8844bb",()=>{
 picker.click();
},controls);

button("MUSIC","#4466aa",()=>{
 if(!musicURL)picker.click();
 else if(soundtrack.paused)
  soundtrack.play().catch(()=>{});
 else soundtrack.pause();
},controls);

button("REPLAY","#446688",()=>{
 if(!recording.length){
  say("RUN A MACHINE FIRST");
  return;
 }
 running=false;
 replayIndex=0;
 update();
 say("REPLAYING MACHINE");
},controls);

button("EXIT","#aa2244",destroy,controls);

const toolButtons={};

function setTool(t){
 if((t==="portal"||t==="teleporter")&&!allLevelsThreeStarred()){say("PORTAL AND TELEPORTER LOCKED — EARN 3 STARS ON ALL 50 LEVELS");return;}
 tool=t;
 drag=pending=null;

 Object.entries(toolButtons).forEach(([k,b])=>{
  b.style.borderColor=k===t?"#fff":"#000";
 });

 say(t.toUpperCase()+" | "+
  (types[t]?.description||"BUILDING TOOL"));
}

["cursor","move","erase","duplicate",
 ...parts.map(p=>p[0])]
.forEach(t=>{
 toolButtons[t]=button(
  t.toUpperCase(),
  types[t]?.color||"#444466",
  ()=>setTool(t),toolbar
 );

 toolButtons[t].title=
  types[t]?.description||t;
});
refreshTeleportUnlock();

function snap(v){
 return settings.snap?Math.round(v/4)*4:v;
}

function position(e){
 const r=canvas.getBoundingClientRect();
 const s=Math.min(r.width/W,r.height/H);

 return {
  x:snap((e.clientX-r.left-
   (r.width-W*s)/2)/s/zoom),
  y:snap((e.clientY-r.top-
   (r.height-H*s)/2)/s/zoom)
 };
}

function nearest(p,o){
 const dx=(o.x2??o.x)-o.x;
 const dy=(o.y2??o.y)-o.y;

 const t=clamp(
  ((p.x-o.x)*dx+(p.y-o.y)*dy)/
  (dx*dx+dy*dy||1),0,1
 );

 return {
  x:o.x+dx*t,
  y:o.y+dy*t
 };
}

function isWheel(o){
 return ["motor","gear","wheel","pulley","steam turbine"]
 .includes(o.type);
}

function isDrive(o){
 return types[o.type].kind==="drive";
}

function radius(o){
 return 22*(o.size||1);
}

function endpoints(o){
 return [
  objects.find(a=>a.id===o.from),
  objects.find(a=>a.id===o.to)
 ];
}

function findWheel(p){
 return [...objects].reverse().find(o=>
  isWheel(o)&&dist(p,o)<radius(o)+15
 );
}

function hit(p){
 const wheel=findWheel(p);
 if(wheel)return wheel;

 return [...objects].reverse().find(o=>
  dist(p,o)<30*(o.size||1)||
  (
   ["line","drive"].includes(types[o.type].kind)&&
   dist(p,nearest(p,o))<20
  )||
  (
   o.type==="portal"&&
   dist(p,{x:o.x2,y:o.y2})<30
  )
 );
}

function ballPlacementBlocked(x,y,type){
 if(mode!=="campaign"||types[type]?.kind!=="ball")return false;
 const r=type==="bowling ball"?19:type==="basketball"?16:type==="tennis ball"?9:12;
 const left=goal.x-r-12;
 const right=goal.x+goal.w+r+12;
 const top=goal.y-220;
 const bottom=goal.y+goal.h+r+12;
 return x>=left&&x<=right&&y>=top&&y<=bottom;
}

function add(o){
 if(types[o.type]?.kind==="ball"&&ballPlacementBlocked(o.x,o.y,o.type)){
  say("BALL PLACEMENT BLOCKED - KEEP CLEAR OF THE GOAL");
  return false;
 }
 checkpoint();
 objects.push(o);

 if(objects.length>=100)
  achievement("MAD SCIENTIST");

 reset();
 sound(500);
}

function removeObject(o){
 if(o.locked)return;
 checkpoint();

 objects=objects.filter(a=>
  a!==o&&a.from!==o.id&&a.to!==o.id
 );

 selected=null;
 reset();
}

// CONSTRUCTION TOOLS

canvas.onpointerdown=e=>{
 if(running||e.button!==0)return;

 mouse=position(e);
 canvas.setPointerCapture(e.pointerId);

 const o=hit(mouse);

 if(tool==="cursor"){
  selected=o||null;
  return;
 }

 if(tool==="erase"){
  if(o)removeObject(o);
  return;
 }

 if(tool==="duplicate"){
  if(o&&!isDrive(o)){
   const n=copy(o);
   n.id=nextId++;
   n.locked=false;
   n.x+=24;
   n.y+=24;

   if(Number.isFinite(n.x2)){
    n.x2+=24;
    n.y2+=24;
   }

   add(n);
  }
  return;
 }

 if(tool==="move"){

  if(mode!=="campaign"&&dist(mouse,spawn)<25){
   checkpoint();
   drag={kind:"spawn"};

  }else if(mode!=="campaign"&&
   mouse.x>goal.x&&mouse.x<goal.x+goal.w&&
   mouse.y>goal.y&&mouse.y<goal.y+goal.h){

   checkpoint();
   drag={kind:"goal"};

  }else if(o&&!o.locked&&!isDrive(o)){

   checkpoint();
   drag={kind:"move",o,p:mouse};

  }
  return;
 }

 const t=types[tool];

 if(!t)return;

 if(t.kind==="drive"){

  const wheel=findWheel(mouse);

  if(!wheel){
   say("SELECT A MOTOR, GEAR, PULLEY OR WHEEL");
   return;
  }

  if(!pending){
   pending=wheel;
   say("SELECT SECOND WHEEL");
   return;
  }

  if(pending===wheel){
   pending=null;
   say("CONNECTION CANCELLED");
   return;
  }

  if(dist(pending,wheel)<
   radius(pending)+radius(wheel)+12){
   say("WHEELS TOO CLOSE FOR BELT");
   return;
  }

  const b=object(
   tool,pending.x,pending.y,wheel.x,wheel.y
  );

  b.from=pending.id;
  b.to=wheel.id;
  pending=null;
  add(b);
  say("MECHANICAL CONNECTION CREATED");
  return;
 }

 if(t.kind==="pair"){

  if(!pending){
   pending={...mouse};
   say("PLACE SECOND PORTAL");

  }else{

   const p=pending;
   pending=null;

   add(object(tool,p.x,p.y,mouse.x,mouse.y));
  }

 }else if(t.kind==="line"){

  drag={kind:"line",p:{...mouse}};

 }else{

  add(object(tool,mouse.x,mouse.y));

 }
};

canvas.onpointermove=e=>{
 mouse=position(e);

 if(!drag)return;

 if(drag.kind==="move"){

  const dx=mouse.x-drag.p.x;
  const dy=mouse.y-drag.p.y;

  const nextX=drag.o.x+dx;
  const nextY=drag.o.y+dy;
  if(types[drag.o.type]?.kind==="ball"&&
   ballPlacementBlocked(nextX,nextY,drag.o.type)){
   say("BALL PLACEMENT BLOCKED - KEEP CLEAR OF THE GOAL");
   return;
  }
  drag.o.x=nextX;
  drag.o.y=nextY;

  if(Number.isFinite(drag.o.x2)){
   drag.o.x2+=dx;
   drag.o.y2+=dy;
  }

  drag.p={...mouse};
 }

 if(drag.kind==="spawn"){
  spawn={...mouse};
  balls[0].x=spawn.x;
  balls[0].y=spawn.y;
 }

 if(drag.kind==="goal"){
  goal.x=mouse.x-40;
  goal.y=mouse.y-30;
 }
};

canvas.onpointerup=e=>{

 if(drag?.kind==="line"){

  const p=drag.p;
  const q=position(e);
  drag=null;

  if(dist(p,q)>8)
   add(object(tool,p.x,p.y,q.x,q.y));

 }else if(drag){

  reset();

 }

 drag=null;
};

canvas.onpointercancel=()=>{
 if(drag&&drag.kind!=="line")reset();
 drag=null;
};

canvas.oncontextmenu=e=>{
 e.preventDefault();

 const o=hit(position(e));

 if(o)properties(o);
};

// MECHANICAL POWER NETWORK

function syncBelts(){

 objects.filter(isDrive).forEach(o=>{

  const [a,b]=endpoints(o);

  if(!a||!b){
   o.cut=true;
   return;
  }

  o.x=a.x;
  o.y=a.y;
  o.x2=b.x;
  o.y2=b.y;

 });

}

function mechanicalNetwork(){

 const wheels=objects.filter(isWheel);

 const connections=objects.filter(o=>
  isDrive(o)&&!o.cut
 );

 const power=new Map();

 for(const o of wheels){

  if(o.type==="motor"&&o.enabled!==false){

   const switches=objects.filter(s=>
    s.type==="switch"&&dist(s,o)<90
   );

   if(!switches.length||
    switches.some(s=>s.active)){

    power.set(
     o.id,
     (o.motorSpeed??1)*
     (o.reverse?-1:1)*.08
    );

   }
  }

  if((o.type==="wheel"||o.type==="steam turbine")&&o.active)
   power.set(o.id,.08);
 }

 for(let pass=0;pass<wheels.length;pass++){

  let changed=false;

  function transfer(a,b,reverse){

   if(!a||!b)return;

   if(power.has(a.id)&&!power.has(b.id)){

    power.set(
     b.id,
     power.get(a.id)*
     radius(a)/radius(b)*
     (reverse?-1:1)
    );

    changed=true;
   }
  }

  for(const o of connections){

   const [a,b]=endpoints(o);

   if(!a||!b)continue;

   if(dist(a,b)<radius(a)+radius(b)+10)
    continue;

   transfer(a,b,o.type==="crossed belt");
   transfer(b,a,o.type==="crossed belt");
  }

  for(let i=0;i<wheels.length;i++){

   for(let j=i+1;j<wheels.length;j++){

    const a=wheels[i],b=wheels[j];

    if(a.type!=="gear"||b.type!=="gear")
     continue;

    if(Math.abs(
     dist(a,b)-radius(a)-radius(b)
    )<10){

     transfer(a,b,true);
     transfer(b,a,true);

    }
   }
  }

  if(!changed)break;
 }

 wheels.forEach(o=>{

  o.driveSpeed=power.get(o.id)||0;

  o.angle+=o.driveSpeed;

  if(o.type!=="wheel")
   o.active=power.has(o.id);

 });

 connections.forEach(o=>{

  const [a]=endpoints(o);

  if(a)
   o.phase+=(power.get(a.id)||0)*radius(a);

 });

 return power;
}

function localPower(o,power){

 let best=null;
 let gap=70;

 for(const wheel of objects.filter(isWheel)){

  if(!power.has(wheel.id))continue;

  const d=types[o.type].kind==="line"
   ?dist(wheel,nearest(wheel,o))
   :dist(wheel,o);

  if(d<gap){
   gap=d;
   best=wheel;
  }
 }

 return best?power.get(best.id):0;
}

function ballTouchesGoal(ball){
 const closestX=clamp(ball.x,goal.x,goal.x+goal.w);
 const closestY=clamp(ball.y,goal.y,goal.y+goal.h);
 return Math.hypot(ball.x-closestX,ball.y-closestY)<=ball.r;
}

// PHYSICS ENGINE

function physics(){

 if(won)return;

 frames++;
 syncBelts();

 for(const o of objects){

  if(o.cooldown>0)o.cooldown--;

  if(o.type==="timer"&&frames>=o.delay)
   o.active=true;

  if(o.type==="battery")
   o.active=true;

  if(o.type==="scissors"||o.type==="candle"){

   for(const r of objects){

    if((r.type==="rope"||isDrive(r))&&
     dist(o,nearest(o,r))<35){

     if(!r.cut)spark(o.x,o.y,"#ffaa44");

     r.cut=true;

    }

    if(o.type==="candle"&&
     r.type==="balloon"&&dist(o,r)<55)
     r.used=true;

   }
  }

  if(o.type==="domino"&&o.active){

   o.angle=Math.min(1.5,o.angle+.08);

   if(o.angle>1){

    objects.forEach(d=>{

     if(d.type==="domino"&&dist(o,d)<55)
      d.active=true;

    });

   }
  }
 }

 // Fictional energy network; recomputed each tick, with latched energy cells.
 const sources=objects.filter(o=>o.type==="battery"||o.type==="nuclear reactor"||o.type==="energy cell"&&o.active);
 for(const o of sources)o.active=true;
 const relays=objects.filter(o=>o.type==="tesla coil"||o.type==="energy cell");
 for(const o of relays)if(o.type==="tesla coil")o.active=false;
 for(let i=0;i<relays.length;i++)for(const o of relays)if(!o.active&&sources.some(a=>a!==o&&dist(a,o)<160)){o.active=true;sources.push(o);}
 const powered=o=>sources.some(a=>a!==o&&dist(a,o)<160);
 for(const o of objects){
 if(o.type==="cooling tower")o.active=objects.some(a=>a.type==="nuclear reactor"&&dist(a,o)<180);
 if(o.type==="steam turbine")o.active=objects.some(a=>a.type==="cooling tower"&&a.active&&dist(a,o)<180);
 if(["robotic arm","laser emitter","hydraulic piston","force field","electric christmas tree"].includes(o.type))o.active=powered(o);
 if(o.type==="laser emitter"&&o.active)for(const a of objects)if(a.type==="switch"&&Math.abs(a.x-o.x)<20&&a.y<o.y&&a.y>o.y-180)a.active=true;

 }
 const power=mechanicalNetwork();

 const switched=objects.some(o=>
  o.active&&["laser","switch","timer"].includes(o.type)
 );

 for(const o of objects){

  if(o.type==="bulb"){

   o.active=switched&&objects.some(b=>
    (b.type==="battery"||sources.includes(b))&&dist(o,b)<350
   );

  }

  if(types[o.type].kind==="line")
   o.driveSpeed=localPower(o,power);

  if(o.type==="belt"||o.type==="belt elevator")
   o.phase+=o.driveSpeed*90;

 }

 const cannonContacts=new Set();
 const fireworkContacts=new Set();

 for(let sub=0;sub<4;sub++){

  for(const b of balls){

   if(b.collected)continue;

   if(b.warp>0)b.warp--;

   const previousX=b.x,previousY=b.y;
   b.vy+=settings.gravity*b.gravity/4;
   b.vx*=.999;
   b.x+=b.vx/4;
   b.y+=b.vy/4;

   if(mode==="campaign"&&!b.objectiveArmed){
    b.travelled=(b.travelled||0)+Math.hypot(b.x-previousX,b.y-previousY);
    if(b.travelled>=OBJECTIVE_MIN_TRAVEL_X)b.objectiveArmed=true;
   }
   if(sub===0&&b.fireworkTrail>0){
    if(frames%2===0)spark(b.x,b.y+8,b.fireworkColor||"#ffbb55",3);
    b.fireworkTrail--;
   }

   for(const o of objects){

    const t=o.type;
    const kind=types[t].kind;
    if(mode==="campaign"&&!b.objectiveArmed&&
     t===objective&&o.locked)
     continue;

    if(kind==="ball"||kind==="drive")
     continue;

    if(o.used&&["bomb","balloon"].includes(t))
     continue;

    const dx=b.x-o.x,dy=b.y-o.y;
    const d=Math.hypot(dx,dy)||.001;
    const r=30*(o.size||1);

    if(t==="force field"&&o.active){if(d<r+b.r){b.x=o.x+dx/d*(r+b.r);b.y=o.y+dy/d*(r+b.r);const v=b.vx*dx/d+b.vy*dy/d;if(v<0){b.vx-=2*v*dx/d;b.vy-=2*v*dy/d;}}continue;}
    if(t==="robotic arm"||t==="hydraulic piston"){if(o.active&&!o.cooldown&&d<r+b.r){b.vx=t==="robotic arm"?8:18;b.vy=t==="robotic arm"?-15:-2;o.cooldown=30;}continue;}
    if(t==="mystery present"){if(!o.used&&d<r+b.r&&balls.length<100){o.used=true;const gift=makeBall(o.x+35,o.y-30,["basketball","bowling ball","tennis ball"][Math.floor(Math.random()*3)]);gift.vy=-7;gift.objectiveArmed=mode!=="campaign";balls.push(gift);spark(o.x,o.y,"#ff5577");}continue;}
    if(t==="fireworks"){
     if(d<r+b.r){
      fireworkContacts.add(o.id);
      if(!o.touching&&!o.cooldown){
       o.active=true;
       o.cooldown=110;
       b.vx=clamp(b.vx*.25+(b.x>=o.x?4:-4),-9,9);
       b.vy=-24;
       b.fireworkTrail=105;
       b.fireworkColor=["#ffbb55","#ff5b5b","#65e6ff","#b98cff","#78f08a"][Math.floor(Math.random()*5)];
       spark(b.x,b.y+8,b.fireworkColor,22);
       spark(o.x,o.y,b.fireworkColor,14);
       sound(880,.12);
      }
      o.touching=true;
     }
     continue;
    }
    if(t==="snow cannon"){
     if(d<r+b.r){
      cannonContacts.add(o.id);
      if(!o.touching&&!o.cooldown&&balls.length<100){
       o.active=true;
       o.cooldown=90;
       const shot=makeBall(o.x+35,o.y-20,"snowball");
       shot.vx=9;shot.vy=-8;
       shot.objectiveArmed=mode!=="campaign";
       balls.push(shot);
       spark(o.x,o.y,"#cceeff");
       sound(620,.06);
      }
      o.touching=true;
     }
     continue;
    }
    if(["nuclear reactor","tesla coil","cooling tower","steam turbine","energy cell","electric christmas tree","laser emitter"].includes(t))continue;
    if(t==="laser"){

     if(Math.abs(dx)<15&&dy>-120&&dy<15)
      o.active=true;

     continue;
    }

    if(t==="portal"||t==="teleporter"){

     if(!b.warp){

      if(d<25){

       b.x=o.x2;
       b.y=o.y2;
       b.warp=80;

      }else if(dist(b,{x:o.x2,y:o.y2})<25){

       b.x=o.x;
       b.y=o.y;
       b.warp=80;

      }
     }

     continue;
    }

    if(t==="magnet"||t==="hole"){

     if(d<160&&d>5){

      b.vx-=dx/d*.15;
      b.vy-=dy/d*.15;

     }

     if(t==="hole"&&d<20&&!b.warp){

      b.x=o.x-dx/d*45;
      b.y=o.y-dy/d*45;
      b.vx*=1.3;
      b.vy*=1.3;
      b.warp=80;

     }

     continue;
    }

    if(t==="rope"){

     if(o.cut)continue;

     const a=balls.find(v=>dist(v,o)<50);

     const end={x:o.x2,y:o.y2};

     const c=balls.find(v=>
      v!==a&&dist(v,end)<50
     );

     if(a&&c){

      const len=dist(o,end);
      const gap=dist(a,c);

      if(gap>len){

       const f=(gap-len)*.025;

       a.vx+=(c.x-a.x)/gap*f;
       a.vy+=(c.y-a.y)/gap*f;
       c.vx-=(c.x-a.x)/gap*f;
       c.vy-=(c.y-a.y)/gap*f;

      }
     }

     continue;
    }

    if(kind==="line"){

     if(t==="door"&&switched)continue;

     const lx=o.x2-o.x,ly=o.y2-o.y;
     const len=Math.hypot(lx,ly)||1;
     const ux=lx/len,uy=ly/len;

     if(t==="fan"){

      const p=dx*ux+dy*uy;

      if(p>0&&p<len+140&&
       Math.abs(-dx*uy+dy*ux)<45){

       const f=o.driveSpeed
        ?o.driveSpeed*3:.08;

       b.vx+=ux*f;
       b.vy+=uy*f;

      }

      continue;
     }

     if(t==="cannon"||t==="rocket"){

      if(d<r&&!o.cooldown){

       const force=t==="rocket"?26:19;

       b.vx=ux*force;
       b.vy=uy*force;
       o.cooldown=35;

       spark(o.x,o.y,"#ff9933");

      }

      continue;
     }

     if(t==="belt elevator"){

      const p=nearest(b,o);

      if(o.driveSpeed&&dist(b,p)<b.r+22){

       b.vx=ux*o.driveSpeed*100;
       b.vy=uy*o.driveSpeed*100;

       b.x+=(p.x-b.x)*.08;
       b.y+=(p.y-b.y)*.08;

      }

      continue;
     }

     let surface=o;

     if(t==="moving platform"){

      const shift=Math.sin(frames/60)*60;

      surface={
       ...o,x:o.x+shift,x2:o.x2+shift
      };

     }

     const p=nearest(b,surface);
     const nx=b.x-p.x,ny=b.y-p.y;
     const nd=Math.hypot(nx,ny);

     if(t==="boost"){

      if(nd<25&&!o.cooldown){

       b.vx=ux*20;
       b.vy=uy*20;
       o.cooldown=20;

      }

      continue;
     }

     if(nd<b.r+5){

      const ax=nd?nx/nd:-uy;
      const ay=nd?ny/nd:ux;

      b.x=p.x+ax*(b.r+5);
      b.y=p.y+ay*(b.r+5);

      const dot=b.vx*ax+b.vy*ay;

      const bounce=t==="bounce"?1.2:
       t==="ice" ? .1 : b.bounce;

      if(dot<0){

       b.vx-=(1+bounce)*dot*ax;
       b.vy-=(1+bounce)*dot*ay;

      }

      if(t==="belt"){

       const current=b.vx*ux+b.vy*uy;
       const target=o.driveSpeed*90;
       const correction=(target-current)*.18;

       b.vx+=ux*correction;
       b.vy+=uy*correction;

      }

      if(t==="seesaw"&&!o.cooldown){

       b.vy=-13;
       b.vx+=b.x<o.x+lx/2?-6:6;
       o.cooldown=25;

      }
     }

     continue;
    }

    if(d>r+b.r||o.cooldown)continue;

    switch(t){

     case "gravity":
      if(b.trigger!==o.id){
       b.gravity*=-1;
       b.trigger=o.id;
      }
      break;

     case "bumper":
      b.vx=dx/d*14;
      b.vy=dy/d*14;
      break;

     case "flipper":
     case "spring":
      b.vy=-16;
      b.vx+=4;
      break;

     case "pulley":
      if(o.driveSpeed)
       b.vy=-Math.abs(o.driveSpeed*120);
      break;

     case "wheel":
      o.active=true;
      b.vx=10;
      b.vy=-7;
      break;

     case "bomb":
      o.used=true;
      b.vy=-17;
      b.vx+=dx>=0?10:-10;
      spark(o.x,o.y,"#ff9933",40);
      break;

     case "mouse":
      b.vx+=8;
      b.vy=-7;
      break;

     case "cat":
      b.vx=objects.some(m=>
       m.type==="mouse"&&dist(m,o)<180
      )?12:-10;
      b.vy=-9;
      break;

     case "glove":
      b.vx=14;
      b.vy=-8;
      break;

     case "gear":
      if(o.driveSpeed){
       b.vx+=o.driveSpeed*90;
       b.vy=-5;
      }
      break;

     case "switch":
      o.active=true;
      break;

     case "balloon":
      o.used=true;
      spark(o.x,o.y,"#ff66aa");
      break;

     case "domino":
      o.active=true;
      b.vx*=.8;
      break;

     case "bucket":
      b.collected=true;
      o.active=true;
      break;

     default:
      continue;
    }

    o.cooldown=20;
    sound(440,.035);
   }

   if(b.trigger!==null){

    const trigger=objects.find(o=>o.id===b.trigger);

    if(!trigger||dist(b,trigger)>60)
     b.trigger=null;

   }

   b.vx=clamp(b.vx,-45,45);
   b.vy=clamp(b.vy,-45,45);

  }

  // MULTIPLE BALL COLLISIONS

  for(let i=0;i<balls.length;i++){

   for(let j=i+1;j<balls.length;j++){

    const a=balls[i],b=balls[j];

    if(a.collected||b.collected)continue;

    const dx=b.x-a.x,dy=b.y-a.y;
    const d=Math.hypot(dx,dy)||.001;
    const overlap=a.r+b.r-d;

    if(overlap<=0)continue;

    const nx=d>.001?dx/d:1;
    const ny=d>.001?dy/d:0;

    a.x-=nx*overlap/2;
    a.y-=ny*overlap/2;
    b.x+=nx*overlap/2;
    b.y+=ny*overlap/2;

    const relative=
     (b.vx-a.vx)*nx+(b.vy-a.vy)*ny;

    if(relative<0){

     const impulse=-1.7*relative/
      (1/a.mass+1/b.mass);

     a.vx-=impulse*nx/a.mass;
     a.vy-=impulse*ny/a.mass;
     b.vx+=impulse*nx/b.mass;
     b.vy+=impulse*ny/b.mass;

    }
   }
  }
 }

 objects.forEach(o=>{
  if(o.type==="snow cannon"&&!cannonContacts.has(o.id))o.touching=false;
  if(o.type==="fireworks"&&!fireworkContacts.has(o.id))o.touching=false;
 });

 if(frames%2===0&&recording.length<3600)
  recording.push(copy(balls));

 const targets=objects.filter(o=>
  o.type===objective&&o.locked
 );

 const eligible=o=>
  mode!=="campaign"||
  !targets.length||o.locked;

 if(objective==="goal"&&balls.some(b=>
  !b.collected&&(mode!=="campaign"||b.objectiveArmed)&&
  ballTouchesGoal(b)
 ))win();

 if(objective==="bulb"&&objects.some(o=>
  o.type==="bulb"&&o.active&&eligible(o)
 ))win();

 if(objective==="balloon"&&objects.some(o=>
  o.type==="balloon"&&o.used&&eligible(o)
 ))win();

 if(objective==="bucket"&&objects.some(o=>
  o.type==="bucket"&&o.active&&eligible(o)
 ))win();

 if(!won&&mode==="campaign"&&balls.every(b=>
  b.collected||b.x<-100||b.x>W+100||
  b.y<-100||b.y>H+100
 )){

  running=false;
  update();
  say("TRY AGAIN - PRESS RESET");

 }
}

// RETRO GRAPHICS

function rect(x,y,w,h,c){
 ctx.fillStyle=c;
 ctx.fillRect(
  Math.round(x/3)*3,
  Math.round(y/3)*3,w,h
 );
}

function text(t,x,y,c="#fff",s=14){
 ctx.fillStyle=c;
 ctx.font="bold "+s+"px monospace";
 ctx.fillText(t,x,y);
}

function pixelLine(x,y,x2,y2,c,w=10){

 const d=Math.hypot(x2-x,y2-y)||1;

 for(let i=0;i<=d;i+=3){

  rect(
   x+(x2-x)*i/d-w/2,
   y+(y2-y)*i/d-w/2,
   w,w,c
  );

 }
}

function drawDriveBelt(o){

 if(o.cut)return;

 const [a,b]=endpoints(o);

 if(!a||!b)return;

 const ra=radius(a)+5;
 const rb=radius(b)+5;

 const dx=b.x-a.x,dy=b.y-a.y;
 const d=Math.hypot(dx,dy);

 if(d<ra+rb)return;

 const angle=Math.atan2(dy,dx);
 const crossed=o.type==="crossed belt";

 ctx.save();
 ctx.beginPath();

 if(!crossed){

  const alpha=Math.acos(
   clamp((ra-rb)/d,-1,1)
  );

  const t1=angle+alpha;
  const t2=angle-alpha;

  ctx.moveTo(
   a.x+Math.cos(t1)*ra,
   a.y+Math.sin(t1)*ra
  );

  ctx.lineTo(
   b.x+Math.cos(t1)*rb,
   b.y+Math.sin(t1)*rb
  );

  ctx.arc(b.x,b.y,rb,t1,t2,true);

  ctx.lineTo(
   a.x+Math.cos(t2)*ra,
   a.y+Math.sin(t2)*ra
  );

  ctx.arc(a.x,a.y,ra,t2,t1,true);

 }else{

  const alpha=Math.acos(
   clamp((ra+rb)/d,-1,1)
  );

  const t1=angle+alpha;
  const t2=angle-alpha;

  ctx.moveTo(
   a.x+Math.cos(t1)*ra,
   a.y+Math.sin(t1)*ra
  );

  ctx.lineTo(
   b.x-Math.cos(t1)*rb,
   b.y-Math.sin(t1)*rb
  );

  ctx.arc(
   b.x,b.y,rb,
   t1+Math.PI,t2+Math.PI
  );

  ctx.lineTo(
   a.x+Math.cos(t2)*ra,
   a.y+Math.sin(t2)*ra
  );

  ctx.arc(a.x,a.y,ra,t2,t1,true);

 }

 ctx.closePath();

 ctx.lineWidth=10;

 ctx.strokeStyle=o.type==="chain drive"
  ?"#555566":themeColor("#775533","#275c71");

 ctx.stroke();

 ctx.lineWidth=5;

 ctx.strokeStyle=o.type==="chain drive"
  ?"#cccccc":themeColor("#ddaa66","#64e8ef");

 ctx.setLineDash(
  o.type==="chain drive"?[5,5]:[9,6]
 );

 ctx.lineDashOffset=-(o.phase||0);

 ctx.stroke();
 ctx.restore();
}

function sprite(o){

 const c=types[o.type].color;
 const x=o.x,y=o.y;
 const t=o.type;
 const kind=types[t].kind;

 if(kind==="ball"||kind==="drive")return;

 if(o.used&&["bomb","balloon"].includes(t))
  return;

 if(t==="rope"&&o.cut)return;

 if(t==="fireworks"){
  rect(x-13,y-13,26,26,"#3b304e");
  rect(x-9,y-9,18,18,o.active?"#fff1a8":"#ffbb55");
  rect(x-4,y-5,8,12,"#5a4366");
  pixelLine(x,y+12,x-5,y+25,o.active?"#fff1a8":"#ff8844",3);
  for(let i=0;i<5;i++){
   const a=frames*.12+i*Math.PI*2/5;
   rect(x+Math.cos(a)*19-2,y+Math.sin(a)*19-2,4,4,["#ff5b5b","#65e6ff","#b98cff","#78f08a","#ffd166"][i]);
  }
  return;
 }
 if(t==="laser emitter"&&o.active)rect(x-2,y-180,4,180,"#ff3344");
 if(t==="force field"&&o.active){ctx.beginPath();ctx.arc(x,y,30*(o.size||1),0,Math.PI*2);ctx.strokeStyle=c;ctx.lineWidth=3;ctx.stroke();}
 if(t==="electric christmas tree"){for(let i=0;i<3;i++){rect(x-8-i*7,y-30+i*13,16+i*14,13,"#228844");if(o.active)rect(x-4+i*4,y-25+i*13,6,6,i%2?"#ff4444":"#ffee55");}rect(x-4,y+9,8,12,"#885533");return;}
 if(t==="cooling tower"&&o.active)for(let i=0;i<3;i++)rect(x-10+i*8,y-25-(frames+i*9)%30,7,7,"#aadddd");
 if(t==="mystery present"&&o.used)return;
 if(t==="portal"||t==="teleporter"){

  rect(x-18,y-24,36,48,c);
  rect(x-10,y-16,20,32,themeColor("#101020","#081725"));

  rect(o.x2-18,o.y2-24,36,48,"#ff4488");
  rect(o.x2-10,o.y2-16,20,32,themeColor("#101020","#081725"));

  return;
 }

 if(kind==="line"){

  const shift=t==="moving platform"
   ?Math.sin(frames/60)*60:0;

  if(t==="door"&&objects.some(s=>
   s.active&&["switch","laser","timer"].includes(s.type)
  ))ctx.globalAlpha=.25;

  pixelLine(
   x+shift,y,o.x2+shift,o.y2,c,
   t==="rope"?4:
   t==="belt elevator"?18:12
  );

  ctx.globalAlpha=1;

  if(["belt","belt elevator","boost","fan","rocket"]
   .includes(t)){

   const d=dist(o,{x:o.x2,y:o.y2})||1;

   for(let i=0;i<d;i+=20){

    const p=(
     (i+(o.phase||0))%d+d
    )%d;

    rect(
     x+(o.x2-x)*p/d-4,
     y+(o.y2-y)*p/d-4,
     8,8,"#eeeecc"
    );

   }
  }

  if(t==="cannon"||t==="rocket"){

   rect(x-14,y-14,28,28,"#666677");
   rect(x-8,y-8,16,16,c);

  }

  if(t==="seesaw"){

   rect(
    (x+o.x2)/2-8,
    (y+o.y2)/2,16,24,"#aa8844"
   );

  }

  return;
 }

 ctx.save();
 ctx.translate(x,y);
 ctx.scale(o.size||1,o.size||1);

 if(isWheel(o)){

  ctx.rotate(o.angle||0);

  for(let i=0;i<8;i++){

   ctx.rotate(Math.PI/4);
   rect(-5,-24,10,12,c);

  }

  rect(-17,-17,34,34,c);
  rect(-10,-10,20,20,themeColor("#303048","#18394a"));

  for(let i=0;i<4;i++){

   ctx.rotate(Math.PI/2);
   rect(-3,0,6,15,c);

  }

  rect(-5,-5,10,10,"#dddddd");

 }else if(t==="cat"||t==="mouse"){

  rect(-18,-10,36,22,c);
  rect(-15,-20,12,12,c);
  rect(3,-20,12,12,c);
  rect(-10,-7,5,5,"#ffffff");
  rect(5,-7,5,5,"#ffffff");
  rect(-2,0,5,5,"#ff7799");

  const leg=Math.sin(frames/5)*4;

  rect(-12,10,7,8+leg,c);
  rect(7,10,7,8-leg,c);

 }else if(t==="bulb"){

  rect(-13,-19,26,26,
   o.active?"#ffff66":"#666655"
  );

  rect(-8,7,16,12,"#aaaaaa");

  if(o.active){

   rect(-26,-8,8,4,"#ffff66");
   rect(18,-8,8,4,"#ffff66");
   rect(-2,-32,4,8,"#ffff66");

  }

 }else if(t==="balloon"){

  const f=Math.sin(frames/20)*4;

  rect(-12,-20+f,24,28,c);
  rect(-7,-25+f,14,36,c);
  rect(-2,12+f,4,20,"#dddddd");
  rect(-7,-15+f,5,9,"#ffffff");

 }else if(t==="battery"){

  rect(-17,-13,34,26,c);
  rect(17,-6,5,12,"#dddddd");

  text("+",-12,5,"#000");
  text("-",5,5,"#000");

 }else if(t==="domino"){

  ctx.rotate(o.angle||0);

  rect(-8,-23,16,46,c);
  rect(-4,-15,6,6,"#111");
  rect(-4,9,6,6,"#111");

 }else if(t==="bucket"){

  rect(-20,-12,5,30,c);
  rect(15,-12,5,30,c);
  rect(-20,13,40,5,c);

  if(o.active)
   rect(-10,0,20,12,themeColor("#ffdd33","#a9faff"));

 }else if(t==="candle"){

  rect(-6,-5,12,25,"#eeeecc");
  rect(-3,-17,6,12,"#ff9933");
  rect(-2,-13,4,6,"#ffff66");

 }else{

  rect(-17,-17,34,34,c);
  rect(-10,-10,20,20,themeColor("#101020","#081725"));

  const symbols={
   bomb:"!",laser:"L",switch:"S",
   timer:"T",gravity:"G",magnet:"N",
   hole:"O",spring:"^",scissors:"X",
   glove:">",bumper:"+",flipper:"F","nuclear reactor":"R","tesla coil":"T","cooling tower":"C","steam turbine":"ST","robotic arm":"A","teleporter":"P","laser emitter":"L","energy cell":"E","hydraulic piston":"H","force field":"F","snow cannon":"S","mystery present":"?","electric christmas tree":"X"
  };

  text(
   symbols[t]||t[0].toUpperCase(),
   -5,5,c,15
  );

 }

 ctx.restore();

 if(t==="motor"){

  text(
   o.enabled===false?"OFF":"M",
   x-5,y+5,themeColor("#ffdd33","#a9faff"),12
  );

 }

 if(t==="laser")
  rect(x-2,y-120,4,105,
   o.active?"#33ee99":"#ff4444"
  );

 if(o.active&&["nuclear reactor", "tesla coil", "cooling tower", "steam turbine", "robotic arm", "teleporter", "laser emitter", "energy cell", "hydraulic piston", "force field", "snow cannon", "mystery present", "electric christmas tree"].includes(t))rect(x+12,y-22,6,6,"#aaff66");

 if(o.locked)
  rect(x-3,y-3,6,6,"#ff4444");

 if(selected===o){

  ctx.strokeStyle="#ffffff";
  ctx.lineWidth=2;
  ctx.strokeRect(x-28,y-28,56,56);

 }
}

function render(){

 ctx.fillStyle=themeColor("#101020","#081725");
 ctx.fillRect(0,0,W,H);

 ctx.save();
 ctx.scale(zoom,zoom);

 if(settings.grid){

  for(let x=0;x<W;x+=24){

   for(let y=0;y<H;y+=24)
    rect(x,y,2,2,themeColor("#303048","#18394a"));

  }
 }

 rect(goal.x-4,goal.y-4,
  goal.w+8,goal.h+8,"#006644"
 );

 rect(goal.x,goal.y,
  goal.w,goal.h,"#33ee99"
 );

 text("GOAL",goal.x+18,goal.y+34,"#000");

 syncBelts();

 objects.filter(isDrive).forEach(drawDriveBelt);
 objects.forEach(sprite);

 for(const b of balls){

  if(b.collected)continue;

  if(b.fireworkTrail>0){
   ctx.globalAlpha=.38;
   rect(b.x-b.r-5,b.y-b.r-5,(b.r+5)*2,(b.r+5)*2,b.fireworkColor||"#ffbb55");
   ctx.globalAlpha=1;
  }
  const c=(b.type==="normal"&&shopItems.find(x=>x[0]===progress.ballSkin&&x[4]==="ball")?.[3])||({
   snowball:"#e8faff",
   normal:themeColor("#ffdd33","#a9faff"),
   basketball:"#ff8800",
   "bowling ball":"#777799",
   "tennis ball":"#ccff33"
  }[b.type]||themeColor("#ffdd33","#a9faff"));

  rect(
   b.x-b.r*.7,b.y-b.r,
   b.r*1.4,b.r*2,c
  );

  rect(
   b.x-b.r,b.y-b.r*.7,
   b.r*2,b.r*1.4,c
  );

  rect(
   b.x-b.r*.5,b.y-b.r*.6,
   b.r*.6,4,"#ffffff"
  );
 }

 if(!running){

  ctx.globalAlpha=.5;

  if(drag?.kind==="line"){

   pixelLine(
    drag.p.x,drag.p.y,
    mouse.x,mouse.y,
    types[tool].color
   );

  }else if(pending){

   pixelLine(
    pending.x,pending.y,
    mouse.x,mouse.y,
    "#44ccff",4
   );

  }

  ctx.globalAlpha=1;
 }

 particles=particles.filter(p=>{

  p.x+=p.vx;
  p.y+=p.vy;
  p.vy+=.08;
  p.life--;

  ctx.globalAlpha=Math.max(0,p.life/30);

  rect(p.x,p.y,4,4,p.color);

  return p.life>0;
 });

 ctx.globalAlpha=1;
 ctx.restore();
 if(raceRoom&&roomMode==="compete"&&remoteRoomState?.objects){
  ctx.save();ctx.globalAlpha=.28;
  const localObjects=objects;objects=remoteRoomState.objects.filter(o=>types[o.type]);
  syncBelts();objects.filter(isDrive).forEach(drawDriveBelt);objects.forEach(sprite);
  objects=localObjects;ctx.restore();
 }
 if(remoteRoomBalls.length){ctx.save();ctx.globalAlpha=.8;for(const b of remoteRoomBalls)rect(b.x-b.r,b.y-b.r,b.r*2,b.r*2,"#ff66dd");ctx.restore();}
 text("TIME: "+(frames/60).toFixed(2),
  15,22,themeColor("#ffdd33","#a9faff")
 );

 text("OBJECTIVE: "+objective.toUpperCase(),
  700,22,"#99bbff"
 );

 if(won&&replayIndex<0){

  rect(240,210,520,160,"#33ee99");
  rect(248,218,504,144,themeColor("#202038","#102c40"));

  text("STAGE CLEAR!",365,265,"#33ee99",30);

  text("UNLIMITED ENGINEERING",
   360,305,themeColor("#ffdd33","#a9faff"),18
  );

  text("PRESS NEXT OR RESET",
   375,338,"#ffffff",14
  );

 }
}

function loop(now){

 const dt=last?Math.min((now-last)/1000,.1):0;
 last=now;

 if(running&&!page&&!won){

  acc+=dt*speed;

  while(acc>=1/60&&running){

   acc-=1/60;
   physics();

  }
 }

 if(replayIndex>=0&&!page){

  replayClock+=dt;

  if(replayClock>=1/30){

   replayClock=0;

   if(replayIndex<recording.length)
    balls=copy(recording[replayIndex++]);

   else{
    replayIndex=-1;
    say("REPLAY FINISHED");
   }

  }
 }

 if(!page)render();

 raf=requestAnimationFrame(loop);
}

// FULL SCREEN PAGES

function openPage(title){

 closePage();
 running=false;
 replayIndex=-1;
 update();

 page=el("div","",{
  position:"absolute",inset:"0",
  zIndex:"100",overflowY:"auto",
  background:themeColor("#101020","#081725"),padding:"24px",
  color:"#ffffff",boxSizing:"border-box"
 });

 root.appendChild(page);

 const top=el("div","",{
  position:"sticky",top:"0",
  background:themeColor("#202038","#102c40"),
  border:"3px solid #777766",
  padding:"14px",zIndex:"10"
 });

 page.appendChild(top);

 top.appendChild(el("h2",title,{
  color:themeColor("#ffdd33","#a9faff"),margin:"0 0 10px"
 }));

 button("<< BACK TO GAME",
  "#008855",closePage,top
 );

 button("MAIN MENU",
  "#335577",mainMenu,top
 );

 return page;
}

function section(parent,title){

 parent.appendChild(el("h2",title,{
  color:"#33ee99",
  borderBottom:"3px solid #555577",
  paddingBottom:"10px"
 }));

}

function paragraph(parent,t){

 parent.appendChild(el("p",t,{
  color:"#dddddd",lineHeight:"1.7"
 }));

}

// ========================================
// NEW ANIMATED MECHANICAL TITLE SCREEN
// VERSION 4.4
// ========================================

function mainMenu(){

 const newYearAtOpen=newYearStatus();
 const newYearLive=newYearAtOpen.active;
 const p=openPage(newYearLive?"NEW YEAR "+newYearAtOpen.year+" FIREWORKS UPDATE":"CHRISTMAS DAWN 4.4");
 const eventHeader=p.querySelector("h2");

 const center=el("div","",{
  maxWidth:"850px",
  margin:"20px auto",
  textAlign:"center",
  background:themeColor("#101020","#081725"),
  border:"5px solid #777766",
  padding:"24px",
  boxShadow:"8px 8px #000"
 });

 p.appendChild(center);
 if(betaTheme||newYearLive){
  center.style.background='radial-gradient(ellipse at top,#16475c,#081725 75%)';
  center.style.border='2px solid #70eaff';
  center.style.boxShadow='0 0 30px #45d7ff44';
  const lights=el('div',newYearLive?'NEW YEAR FIREWORKS':'CHRISTMAS LIGHTS',{color:newYearLive?'#ffe08a':'#ff627c',letterSpacing:'9px',marginBottom:'12px'});
  lights.className='tim-lights';center.appendChild(lights);
  center.appendChild(el('div',newYearLive?'NEW YEAR CELEBRATION // '+newYearAtOpen.year:'CHRISTMAS LABORATORY // DAWN PROTOCOL',{color:'#a9faff',letterSpacing:'2px',marginBottom:'12px'}));
  if(betaTheme)festiveClock(center);
 }
 newYearClock(center);

 center.appendChild(el(
  "div","QUANTUMGEAR LABS PRESENTS",{
   color:"#ffcc55",
   letterSpacing:"4px",
   fontSize:"15px",
   fontWeight:"bold"
  }
 ));

 center.appendChild(el(
  "h1","BOUNCEFORGE",{
   color:themeColor("#ffdd55","#a9faff"),
   fontSize:"clamp(30px,5vw,65px)",
   lineHeight:"1.05",
   margin:"22px 0",
   textShadow:"4px 4px #885522,7px 7px #000"
  }
 ));

 const seasonalBanner=el(
  "div",newYearLive?"NEW YEAR "+newYearAtOpen.year+" FIREWORKS EDITION":"CHRISTMAS DAWN",{
   background:themeColor("#994c20","#174c48"),
   color:"#ffffff",
   border:"4px solid #ffbb55",
   padding:"12px",
   fontSize:"24px",
   fontWeight:"bold",
   letterSpacing:"3px"
  }
 );
 center.appendChild(seasonalBanner);

 const machine=el("canvas","",{
  width:"100%",
  imageRendering:"pixelated",
  display:"block",
  margin:"16px auto"
 });

 machine.width=800;
 machine.height=220;

 center.appendChild(machine);

 const g=machine.getContext("2d");
 g.imageSmoothingEnabled=false;

 let angle=0;
 let fireworksFrame=0;
 const fireworkRockets=[];
 const fireworkSparks=[];
 const fireworkColors=["#ff5b5b","#ffd166","#65e6ff","#b98cff","#78f08a","#ff91d0"];
 function drawNewYearFireworks(){
  if(!newYearStatus().active)return;
  fireworksFrame++;
  if(fireworksFrame%46===0){
   const x=65+Math.random()*670;
   fireworkRockets.push({x,y:220,targetY:38+Math.random()*95,color:fireworkColors[Math.floor(Math.random()*fireworkColors.length)]});
  }
  g.save();
  for(let i=fireworkRockets.length-1;i>=0;i--){
   const rocket=fireworkRockets[i];
   rocket.y-=4.4;
   g.fillStyle=rocket.color;
   g.globalAlpha=.85;
   g.fillRect(rocket.x,rocket.y,3,7);
   if(rocket.y<=rocket.targetY){
    for(let j=0;j<30;j++){
     const a=Math.PI*2*j/30+Math.random()*.12;
     const speed=1.1+Math.random()*2.8;
     fireworkSparks.push({x:rocket.x,y:rocket.y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,life:34+Math.random()*22,maxLife:56,color:rocket.color});
    }
    fireworkRockets.splice(i,1);
   }
  }
  for(let i=fireworkSparks.length-1;i>=0;i--){
   const spark=fireworkSparks[i];
   spark.x+=spark.vx;spark.y+=spark.vy;spark.vy+=.045;spark.vx*=.985;spark.life--;
   g.globalAlpha=Math.max(0,spark.life/spark.maxLife);
   g.fillStyle=spark.color;
   g.fillRect(spark.x,spark.y,3,3);
   if(spark.life<=0)fireworkSparks.splice(i,1);
  }
  g.restore();
 }

 function drawGear(x,y,r,a,color){

  g.save();
  g.translate(x,y);
  g.rotate(a);

  g.fillStyle=color;

  for(let i=0;i<12;i++){

   g.rotate(Math.PI/6);
   g.fillRect(-7,-r-6,14,17);

  }

  g.beginPath();
  g.arc(0,0,r,0,Math.PI*2);
  g.fill();

  g.fillStyle="#242438";

  g.beginPath();
  g.arc(0,0,r-12,0,Math.PI*2);
  g.fill();

  g.fillStyle=color;

  for(let i=0;i<4;i++){

   g.rotate(Math.PI/2);
   g.fillRect(-5,0,10,r-8);

  }

  g.fillStyle="#dddddd";
  g.fillRect(-8,-8,16,16);

  g.fillStyle="#555555";
  g.fillRect(-4,-4,8,8);

  g.restore();

 }

 function drawMachine(){

  if(!machine.isConnected)return;

  angle+=.025;

  g.fillStyle=themeColor("#101020","#081725");
  g.fillRect(0,0,800,220);

  g.fillStyle=themeColor("#29293c","#163347");

  for(let x=0;x<800;x+=16){

   for(let y=0;y<220;y+=16){

    g.fillRect(x,y,2,2);

   }
  }

  // INDUSTRIAL FRAME

  g.fillStyle="#444455";
  g.fillRect(0,0,800,12);
  g.fillRect(0,208,800,12);

  for(let x=12;x<800;x+=40){

   g.fillStyle="#999999";
   g.fillRect(x,3,6,6);
   g.fillRect(x,211,6,6);

  }

  // MOTOR HOUSING

  g.fillStyle=themeColor("#775522","#235b6c");
  g.fillRect(32,65,100,90);

  g.fillStyle="#ffaa22";
  g.fillRect(38,71,88,78);

  g.fillStyle=themeColor("#996611","#267b89");

  for(let x=42;x<125;x+=12){

   g.fillRect(x,78,6,64);

  }

  // ANIMATED CONTINUOUS BELT

  g.beginPath();
  g.moveTo(100,52);
  g.lineTo(340,52);

  g.arc(
   340,110,58,
   -Math.PI/2,Math.PI/2
  );

  g.lineTo(100,168);

  g.arc(
   100,110,58,
   Math.PI/2,Math.PI*1.5
  );

  g.closePath();

  g.strokeStyle=themeColor("#775533","#275c71");
  g.lineWidth=14;
  g.stroke();

  g.strokeStyle=themeColor("#ddaa66","#64e8ef");
  g.lineWidth=6;
  g.setLineDash([12,8]);
  g.lineDashOffset=-angle*55;
  g.stroke();

  g.setLineDash([]);

  // INTERLOCKING GEARS

  drawGear(100,110,45,angle,"#ffaa22");
  drawGear(340,110,45,angle,"#aaaaaa");
  drawGear(430,110,34,-angle*1.32,"#bb9955");
  drawGear(500,110,25,angle*1.8,"#888899");
  drawGear(570,110,34,-angle*1.32,"#bb7733");
  drawGear(660,110,45,angle,"#aaaaaa");
  drawGear(745,110,29,-angle*1.55,"#ddaa44");

 if(betaTheme){
  // Decorative fictional power station: cooling towers and festive reactor.
  g.save();
  for(const x of [155,235]){
   g.fillStyle="#596b61";g.beginPath();g.moveTo(x,166);g.quadraticCurveTo(x+20,112,x+5,65);g.lineTo(x+55,65);g.quadraticCurveTo(x+40,112,x+60,166);g.closePath();g.fill();
   g.fillStyle="#a6b8ad";g.fillRect(x+5,63,50,6);
   for(let j=0;j<5;j++){g.globalAlpha=.22;g.fillStyle="#e8fff2";g.beginPath();g.arc(x+30+Math.sin(angle+j)*10,55-((angle*15+j*9)%40),8+j,0,Math.PI*2);g.fill();}g.globalAlpha=1;
  }
  g.fillStyle="#203746";g.fillRect(370,55,230,112);
  g.strokeStyle="#65eaff";g.lineWidth=3;g.strokeRect(370,55,230,112);
  g.shadowColor="#55ddff";g.shadowBlur=18;g.fillStyle="#85faff";g.beginPath();g.arc(485,108,30+Math.sin(angle*3)*3,0,Math.PI*2);g.fill();g.shadowBlur=0;
  g.fillStyle="#182619";g.font="bold 26px monospace";g.textAlign="center";g.fillText("CORE",485,117);g.textAlign="left";
  for(let j=0;j<12;j++){g.fillStyle=j%2?"#f04b55":"#6cff79";g.fillRect(377+j*18,61,7,6);g.fillStyle=j%2?"#6cff79":"#f04b55";g.fillRect(377+j*18,155,7,6);}
  for(let j=0;j<10;j++){g.fillStyle=j%2?"#151b16":"#e5c548";g.fillRect(385+j*20,174,20,6);}
  g.restore();

 }
  // SYSTEM STATUS

  g.fillStyle="#33ee99";
  g.fillRect(25,24,10,10);

  g.font="bold 12px monospace";
  g.fillText("SYSTEM ONLINE",43,33);

  g.fillStyle=themeColor("#ffdd55","#a9faff");
  g.fillText("MOTOR",77,195);

  g.fillStyle="#aaaaaa";
  g.fillText(betaTheme?"CHRISTMAS LAB // DAWN PROTOCOL":"MECHANICAL POWER NETWORK",370,195);
  if(betaTheme){
  for(let i=0;i<45;i++){const x=(i*137+Math.sin(angle+i)*12+800)%800;const y=(i*53+angle*24)%220;g.fillStyle=i%3===0?'#a9faff':'#ffffff';g.globalAlpha=.65;g.fillRect(x,y,2,2);}g.globalAlpha=1;
  for(let i=0;i<20;i++){g.fillStyle=i%2?'#ff526e':'#59ffad';g.fillRect(15+i*40,5,7,5);}
  }

  const liveEvent=newYearStatus();
  if(eventHeader)eventHeader.textContent=liveEvent.active?"NEW YEAR "+liveEvent.year+" FIREWORKS UPDATE":"CHRISTMAS DAWN 4.4";
  seasonalBanner.textContent=liveEvent.active?"NEW YEAR "+liveEvent.year+" FIREWORKS EDITION":"CHRISTMAS DAWN";
  drawNewYearFireworks();
  requestAnimationFrame(drawMachine);

 }

 drawMachine();

 center.appendChild(el(
  "div",
  "VERSION 4.4 | 57 COMPONENTS | 50 LEVELS",{
   color:"#99bbcc",
   fontSize:"13px",
   letterSpacing:"2px",
   margin:"12px 0"
  }
 ));

 center.appendChild(el(
  "div","UNLIMITED INVENTORY",{
   color:"#33ee99",
   fontWeight:"bold",
   marginBottom:"20px"
  }
 ));

 const menu=el("div","",{
  maxWidth:"440px",
  margin:"auto",
  display:"grid",
  gap:"9px"
 });

 center.appendChild(menu);

 const entries=[

  ["CONTINUE GAME",
   ()=>loadLevel(progress.last),
   "#225544"],

  ["CAMPAIGN",
   campaign,"#303044"],

  ["FREE BUILD",
   ()=>freeBuild(),"#303044"],

  ["LEVEL CREATOR",
   ()=>freeBuild(true),"#303044"],

  ["MECHANICAL TRAINING",
   tutorials,"#664422"],

  ["ONLINE LEADERBOARD",leaderboardPage,"#225544"],
  ["DEVELOPER LOG",developerLog,"#664422"],
 ["COIN SHOP",coinShop,"#886622"],
 ["MULTIPLAYER",multiplayerPage,"#226677"],
 ["QUICK START TUTORIAL",quickStart,"#226677"],
 ["WEEKLY COMMUNITY BUILD CHALLENGE",weeklyChallenge,"#664422"],
 ["SHARE BUILD / CHALLENGE A FRIEND",shareBuildPage,"#335577"],
 ["SHARE BOUNCEFORGE",shareGame,"#335577"],
 ["COMMUNITY WORKSHOP",workshopPage,"#225544"],
 ["ENGINEER PROFILE",engineerProfile,"#225544"],
 ["DAILY CHALLENGE",dailyPuzzle,"#664422"],
 ...(session?.user?.id===LOG_ADMIN?[["EDIT GAME WORDING",wordingEditor,"#883333"],["DEVELOPER CONTROL PANEL",developerPanel,"#883333"]]:[]),
   ["PLAYER PROFILE",accountPage,"#225544"],
   ["CLOUD SAVES",cloudPage,"#225544"],
   ["ACHIEVEMENTS",
   achievementsPage,"#303044"],

  ["PLAYER'S MANUAL",
   guide,"#303044"],

  ["SETTINGS",
   settingsPage,"#303044"],

  ["LOAD ORIGINAL SOUNDTRACK",
   ()=>picker.click(),"#443366"],

  ["EXIT GAME",
   destroy,"#662233"]

 ];

 entries.forEach(([name,fn,color])=>{

  const b=button(name,color,fn,menu);

  Object.assign(b.style,{

   width:"100%",
   padding:"14px",
   fontSize:"16px",
   letterSpacing:"2px",
   color:"#ffdd88",
   border:"3px solid #777766",
   boxShadow:"4px 4px #000",
   transition:"background .1s"

  });

  b.onmouseenter=()=>{

   b.style.background="#996622";
   b.style.borderColor=themeColor("#ffdd55","#a9faff");
   b.style.color="#ffffff";

   sound(330,.025);

  };

  b.onmouseleave=()=>{

   b.style.background=color;
   b.style.borderColor=themeColor("#777766","#438c9e");
   b.style.color="#ffdd88";

  };

  b.onclick=()=>{

   sound(660,.08);
   fn();

  };

 });

 center.appendChild(el(
  "h3","",{
   color:"#ff9955",
   letterSpacing:"3px",
   marginTop:"28px"
  }
 ));

 center.appendChild(el(
  "div",
  "UNLIMITED ENGINEERING. ENDLESS POSSIBILITIES.",{
   color:"#999999",
   fontSize:"11px",
   letterSpacing:"2px"
  }
 ));

}

// CAMPAIGN SELECTOR

function campaign(){

 const p=openPage("SELECT WORLD");

 worlds.forEach((world,i)=>{

  section(p,world);

  const row=el("div","",{
   display:"flex",flexWrap:"wrap",
   gap:"10px"
  });

  p.appendChild(row);

  for(let j=0;j<10;j++){

   const n=i*10+j;
   const done=progress.completed.includes(n);

   button(
    String(n+1).padStart(2,"0")+
    " "+names[j]+(done?" [CLEAR]":""),
    done?"#008855":"#444466",
    ()=>loadLevel(n),row
   );

  }
 });

 section(p,"SECRET WORKSHOP");

 button("MOON LAB","#664499",()=>{

  freeBuild();
  settings.gravity=.06;
  say("SECRET LEVEL: MOON GRAVITY");

 },p);
}

// FULL PLAYER'S MANUAL

function guide(){

 const p=openPage("OFFICIAL PLAYER'S MANUAL");

 paragraph(p,
  "Build machines with unlimited components. "+
  "Select a tool, place it on the construction "+
  "area and press RUN."
 );

 const search=el("input","",{
  width:"100%",boxSizing:"border-box",
  background:themeColor("#202038","#102c40"),color:"#fff",
  border:"3px solid #777799",
  padding:"14px",fontFamily:"monospace"
 });

 search.placeholder="SEARCH ALL 57 COMPONENTS...";
 p.appendChild(search);

 const grid=el("div","",{
  display:"grid",
  gridTemplateColumns:
   "repeat(auto-fit,minmax(230px,1fr))",
  gap:"12px",marginTop:"20px"
 });

 p.appendChild(grid);

 const cards=[];

 parts.forEach(([name,color,kind,description])=>{

  const card=el("div","",{
   border:"3px solid "+color,
   background:themeColor("#202038","#102c40"),
   padding:"16px"
  });

  grid.appendChild(card);

  card.appendChild(el("h3",name.toUpperCase(),{
   color,marginTop:"0"
  }));

  const preview=el("canvas","",{
   width:"120px",height:"72px",
   imageRendering:"pixelated",
   background:themeColor("#101020","#081725")
  });

  preview.width=60;
  preview.height=36;

  card.appendChild(preview);

  const g=preview.getContext("2d");
  g.fillStyle=color;

  if(kind==="drive"){

   g.fillRect(10,5,40,4);
   g.fillRect(10,27,40,4);

   g.fillRect(5,9,5,18);
   g.fillRect(50,9,5,18);

   g.fillStyle="#aaaaaa";
   g.fillRect(10,10,16,16);
   g.fillRect(34,10,16,16);

  }else if(kind==="line"){

   for(let i=0;i<8;i++)
    g.fillRect(i*7,5+i*3,8,7);

  }else{

   g.fillRect(18,5,24,24);
   g.fillStyle=themeColor("#101020","#081725");
   g.fillRect(23,10,14,14);
   g.fillStyle=color;
   g.font="bold 12px monospace";

   g.fillText(
    name[0].toUpperCase(),26,21
   );

  }

  paragraph(card,"USAGE: "+(
   kind==="line"?"CLICK AND DRAG":
   kind==="pair"?"CLICK TWO LOCATIONS":
   kind==="drive"?"CLICK TWO WHEELS":
   "CLICK TO PLACE"
  ));

  paragraph(card,description);

  cards.push({
   card,text:(name+" "+description).toLowerCase()
  });

 });

 search.oninput=()=>{

  cards.forEach(c=>{

   c.card.style.display=c.text.includes(
    search.value.toLowerCase()
   )?"":"none";

  });
 };

 section(p,"MECHANICAL DRIVE SYSTEMS");

 [
  "MOTOR: Automatically supplies rotational power.",
  "DRIVE BELT: Connect a motor and a gear. Both rotate in the same direction.",
  "CROSSED BELT: Connect wheels rotating in opposite directions.",
  "CHAIN DRIVE: Transfers power using a metal chain.",
  "GEAR MESHING: Place two gears with their edges touching.",
  "GEAR RATIOS: Smaller connected wheels rotate faster.",
  "MOTOR SETTINGS: Right-click a motor to change speed, direction or power.",
  "MOTOR SWITCH: Place a switch within 90 pixels of a motor. A ball activates it.",
  "CONVEYOR: Draw a belt near a powered wheel.",
  "BELT ELEVATOR: Draw a belt upwards near a powered wheel.",
  "SCISSORS: Place scissors near a belt to cut the connection.",
  "MULTIPLE GEARS: Connect several wheels using separate belts."
 ].forEach(t=>paragraph(p,t));

 section(p,"BUILDING TOOLS");

 [
  "CURSOR: Select an object.",
  "MOVE: Drag unlocked objects.",
  "ERASE: Delete unlocked objects.",
  "DUPLICATE: Copy objects.",
  "RIGHT CLICK: Open object properties.",
  "EDITOR: Change gravity, objectives and zoom.",
  "SAVE CODE: Export your machine.",
  "LOAD CODE: Import a machine.",
  "REPLAY: Replay recorded ball movement.",
  "FREE BUILD: Unlimited construction.",
  "CAMPAIGN: 50 challenges with unlimited inventory."
 ].forEach(t=>paragraph(p,t));

 section(p,"KEYBOARD SHORTCUTS");

 paragraph(p,
  "SPACE = Run/Pause | R = Reset | "+
  "Z = Undo | Y = Redo | M = Mute | "+
  "ESC = Close page or cancel tool"
 );

 section(p,"ELECTRICITY");

 paragraph(p,
  "Place a battery near a bulb. "+
  "Activate a switch, laser or timer to turn on the bulb."
 );

 section(p,"ORIGINAL SOUNDTRACK");

 paragraph(p,
  "Press LOAD OST and select your original "+
  "Incredible Machine MP3. Adjust music "+
  "and sound effects independently in Settings."
 );

}

// SETTINGS

function settingsPage(){

 const p=openPage("GAME SETTINGS");
 if(session?.user?.id===LOG_ADMIN){
  const themeMessage=el("p","This changes the shared theme for all players.",{color:"#a9faff"});
  p.appendChild(themeMessage);
  const themeToggle=button("CHRISTMAS LABORATORY: "+(betaTheme?"ON":"OFF"),"#446655",async()=>{
   try{
    if(session?.user?.id!==LOG_ADMIN)throw Error("Administrator sign-in required.");
    themeToggle.disabled=true;
    themeMessage.textContent="SAVING SHARED THEME...";
    const rows=await request("/rest/v1/bf_game_wording?select=translations&id=eq.true");
    const translations={...(rows?.[0]?.translations||{})};
    const next=!betaTheme;
    translations[CHRISTMAS_THEME_KEY]=next;
    const t=await token();
    await request("/rest/v1/bf_game_wording?on_conflict=id","POST",{
     id:true,translations,updated_at:new Date().toISOString()
    },t,"resolution=merge-duplicates,return=minimal");
    applyChristmasTheme(next);
    themeToggle.textContent="CHRISTMAS LABORATORY: "+(betaTheme?"ON":"OFF");
    themeMessage.textContent="SAVED. The shared theme is now "+(betaTheme?"ON":"OFF")+". Players will see it when they load or refresh the game.";
   }catch(e){
    themeMessage.textContent="THEME SAVE FAILED: "+e.message;
   }finally{
    themeToggle.disabled=false;
   }
  },p);
  paragraph(p,"Only the administrator account can change the shared Christmas Laboratory theme.");
 }else{
  paragraph(p,"Christmas Laboratory is controlled by the administrator for all players.");
 }

 function slider(name,min,max,value,fn,step=1){

  const label=el("p",name+": "+value,{
   color:themeColor("#ffdd33","#a9faff")
  });

  const input=el("input");

  input.type="range";
  input.min=min;
  input.max=max;
  input.step=step;
  input.value=value;
  input.style.width="min(400px,100%)";

  input.oninput=()=>{

   const n=Number(input.value);
   label.textContent=name+": "+n;
   fn(n);

  };

  p.append(label,input);
 }

 slider("MUSIC VOLUME",0,100,settings.music,n=>{

  settings.music=n;
  soundtrack.volume=n/100;

 });

 slider("SOUND EFFECTS",0,100,settings.sfx,n=>{
  settings.sfx=n;
 });

 slider("GRAVITY",0,1,settings.gravity,n=>{
  settings.gravity=n;
 },.01);

 [
  ["CRT MONITOR","crt"],
  ["CONSTRUCTION GRID","grid"],
  ["PARTICLE EFFECTS","particles"],
  ["GRID SNAPPING","snap"]
 ].forEach(([name,key])=>{

  const row=el("label","",{
   display:"block",padding:"12px"
  });

  const check=el("input");

  check.type="checkbox";
  check.checked=settings[key];

  check.onchange=()=>{

   settings[key]=check.checked;
   crt.style.display=settings.crt?"block":"none";

  };

  row.append(
   check,document.createTextNode(" "+name)
  );

  p.appendChild(row);
 });

 section(p,"SOUNDTRACK");

 button("LOAD MP3","#8844bb",()=>{
  picker.click();
 },p);

 button("PLAY / PAUSE","#335577",()=>{

  if(!musicURL)picker.click();

  else if(soundtrack.paused)
   soundtrack.play().catch(()=>{});

  else soundtrack.pause();

 },p);

 slider("TRACK POSITION",0,100,0,n=>{

  if(Number.isFinite(soundtrack.duration))
   soundtrack.currentTime=
    soundtrack.duration*n/100;

 });
}

// OBJECT PROPERTIES

function properties(o){

 const p=openPage("OBJECT PROPERTIES");

 section(p,o.type.toUpperCase());
 paragraph(p,types[o.type].description);

 if(!o.locked&&!isDrive(o)){

  button("ROTATE 45 DEGREES","#335577",()=>{

   checkpoint();

   if(Number.isFinite(o.x2)){

    const dx=o.x2-o.x;
    const dy=o.y2-o.y;
    const a=Math.PI/4;

    o.x2=o.x+dx*Math.cos(a)-dy*Math.sin(a);
    o.y2=o.y+dx*Math.sin(a)+dy*Math.cos(a);

   }else o.angle+=Math.PI/4;

   broadcastRoomState();
   closePage();

  },p);

  button("INCREASE SIZE","#335577",()=>{

   checkpoint();
   o.size=Math.min(3,(o.size||1)+.25);
   broadcastRoomState();
   closePage();

  },p);

  button("DECREASE SIZE","#335577",()=>{

   checkpoint();
   o.size=Math.max(.5,(o.size||1)-.25);
   broadcastRoomState();
   closePage();

  },p);
 }

 if(mode!=="campaign"){

  button(o.locked?"UNLOCK":"LOCK","#aa7700",()=>{

   checkpoint();
   o.locked=!o.locked;
   broadcastRoomState();
   closePage();

  },p);
 }

 if(o.type==="motor"){

  section(p,"MOTOR CONTROLS");

  const label=el("p",
   "MOTOR SPEED: "+(o.motorSpeed??1)+"x",
   {color:themeColor("#ffdd33","#a9faff")}
  );

  const slider=el("input");

  slider.type="range";
  slider.min=".25";
  slider.max="5";
  slider.step=".25";
  slider.value=o.motorSpeed??1;
  slider.style.width="300px";

  slider.oninput=()=>{

   o.motorSpeed=Number(slider.value);
   broadcastRoomState();

   label.textContent=
    "MOTOR SPEED: "+o.motorSpeed+"x";

  };

  p.append(label,slider);

  const reverseButton=button(
   o.reverse?"REVERSE":"FORWARD",
   "#335577",()=>{

    o.reverse=!o.reverse;
    broadcastRoomState();

    reverseButton.textContent=
     o.reverse?"REVERSE":"FORWARD";

   },p
  );

  const powerButton=button(
   o.enabled===false?"MOTOR OFF":"MOTOR ON",
   "#008855",()=>{

    o.enabled=o.enabled===false;
    broadcastRoomState();

    powerButton.textContent=
     o.enabled?"MOTOR ON":"MOTOR OFF";

   },p
  );

  paragraph(p,
   "A nearby switch can control this motor. "+
   "Connect drive belts to transmit its rotation."
  );
 }

 if(o.type==="timer"){

  paragraph(p,"DELAY IN SECONDS");

  const input=el("input");

  input.type="number";
  input.min="0";
  input.value=o.delay/60;

  input.onchange=()=>{

   o.delay=Math.max(0,Number(input.value)*60);
   broadcastRoomState();

  };

  p.appendChild(input);
 }

 if(!o.locked){

  button("DELETE OBJECT","#aa2244",()=>{

   removeObject(o);
   closePage();

  },p);
 }
}

// LEVEL EDITOR

function editorPage(){

 const p=openPage("LEVEL CREATOR");

 paragraph(p,
  "Create your own machine, customize "+
  "its objective and share it using SAVE CODE."
 );

 section(p,"OBJECTIVE");

 [
  ["REACH GOAL","goal"],
  ["LIGHT A BULB","bulb"],
  ["POP A BALLOON","balloon"],
  ["FILL A BUCKET","bucket"]
 ].forEach(([name,value])=>{

  button(name,"#335577",()=>{

   checkpoint();
   objective=value;
   broadcastRoomState();
   closePage();

  },p);

 });

 section(p,"GRAVITY");

 [
  ["EARTH",.34],
  ["MOON",.06],
  ["ZERO GRAVITY",0],
  ["HEAVY GRAVITY",.7]
 ].forEach(([name,value])=>{

  button(name,"#664499",()=>{

   settings.gravity=value;
   broadcastRoomState();
   closePage();

  },p);

 });

 section(p,"ZOOM");

 [.75,1,1.25,1.5].forEach(n=>{

  button(n+"x","#444466",()=>{

   zoom=n;
   closePage();

  },p);

 });

 button("NEW EMPTY LEVEL","#008855",()=>{

  freeBuild(true);

 },p);
}

// MECHANICAL TRAINING

function tutorials(){

 const p=openPage("MECHANICAL TRAINING CENTRE");

 const lessons=[

  ["01 / RAMPS",
   "Place a ramp under the ball.",
   ()=>[]],

  ["02 / TRAMPOLINES",
   "Use a trampoline to reach the goal.",
   ()=>[
    object("ramp",60,170,230,220)
   ]],

  ["03 / ELECTRICITY",
   "Place a battery near the bulb and activate a switch.",
   ()=>[
    object("bulb",500,250)
   ]],

  ["04 / PORTALS",
   "Connect two portals across the wall.",
   ()=>[
    object("ramp",450,50,450,550)
   ]],

  ["05 / MULTIPLE BALLS",
   "Experiment with balls of different weights.",
   ()=>[
    object("bowling ball",300,80),
    object("tennis ball",400,80),
    object("ramp",60,300,600,380)
   ]],

  ["06 / DRIVE BELTS",
   "Connect the motor and gear with a drive belt.",
   ()=>[
    object("motor",250,300),
    object("gear",650,300)
   ]],

  ["07 / GEAR RATIOS",
   "Connect differently sized gears and compare their speeds.",
   ()=>{

    const motor=object("motor",200,300);
    const gear=object("gear",500,300);

    motor.size=2;
    gear.size=.75;

    return [motor,gear];

   }],

  ["08 / BELT ELEVATOR",
   "Draw an upward belt elevator near the powered motor.",
   ()=>[
    object("motor",200,350),
    object("ramp",50,220,200,300)
   ]]

 ];

 lessons.forEach(([name,description,build],i)=>{

  section(p,name);
  paragraph(p,description);

  button("START TUTORIAL","#008855",()=>{

   freeBuild();
   objects=build();
   objective=i===2?"bulb":"goal";
   reset();
   say(description);

  },p);

 });
}

// ACHIEVEMENTS

function achievementsPage(){

 const p=openPage("ACHIEVEMENTS");

 const achievements=[

  ["FIRST INVENTION","Complete a campaign level."],
  ["MINIMALIST","Complete a level using one item or fewer."],
  ["SPEED DEMON","Complete a level in under three seconds."],
  ["MAD SCIENTIST","Place 100 objects."],
  ["MASTER ENGINEER","Complete all 50 campaign levels."]

 ];

 achievements.forEach(([name,description])=>{

  const unlocked=progress.achievements.includes(name);

  const card=el("div","",{
   background:themeColor("#202038","#102c40"),
   border:"3px solid "+
    (unlocked?"#33ee99":"#555577"),
   padding:"16px",margin:"12px 0"
  });

  p.appendChild(card);

  card.appendChild(el("h3",
   (unlocked?"[UNLOCKED] ":"[LOCKED] ")+name,
   {color:unlocked?"#33ee99":"#999999"}
  ));

  paragraph(card,description);

 });

 paragraph(p,
  "CAMPAIGN PROGRESS: "+
  progress.completed.length+" / 50"
 );
}

// KEYBOARD SHORTCUTS

function keyboard(e){

 if(page){

  if(e.key==="Escape")closePage();

  return;
 }

 if(["INPUT","TEXTAREA","SELECT"].includes(
  e.target?.tagName
 ))return;

 const k=e.key.toLowerCase();

 if([" ","r","z","y","m","escape"].includes(k))
  e.preventDefault();

 if(k===" ")toggleRun();
 if(k==="r")reset();
 if(k==="z")undo();
 if(k==="y")redo();

 if(k==="m"){

  muted=!muted;
  soundtrack.muted=muted;

  say(muted?"SOUND MUTED":"SOUND ON");

 }

 if(k==="escape")setTool("cursor");
}

window.addEventListener("keydown",keyboard);

// CLEANUP

function destroy(){
 disposed=true;clearTimeout(cloudTimer);clearInterval(festiveTimer);
 if(typeof leaveRoomChannel==="function")leaveRoomChannel().catch(()=>{});

 cancelAnimationFrame(raf);

 soundtrack.pause();
 soundtrack.removeAttribute("src");
 soundtrack.load();

 if(musicURL)
  URL.revokeObjectURL(musicURL);

 audioContext?.close().catch(()=>{});

 window.removeEventListener("keydown",keyboard);

 root.remove();

 if(window.TIM?.destroy===destroy)
  delete window.TIM;

}

window.TIM={
 destroy,reset,undo,redo,
 loadLevel,guide,mainMenu,
 run:toggleRun
};

// ONLINE SERVICES 4.3
const API='https://ffzynqmwfwgtjajjxrcb.supabase.co';
const PUBLIC_KEY='sb_publishable_d7uzVks0qYIbIYsHRIIh0g_46yIt4si';
const AUTH_KEY='TIM43_AUTH';
let loadingCloud=true;
let session=null, username='', cloudTimer, cloudBusy=false, dirty=false, disposed=false;
try{session=JSON.parse(localStorage.getItem(AUTH_KEY)||'null');username=session?.username||'';}catch(e){}
function storeSession(s){session=s;try{localStorage.setItem(AUTH_KEY,JSON.stringify(s));}catch(e){}}
async function request(path,method='GET',body,token,prefer){
 const headers={apikey:PUBLIC_KEY,'Content-Type':'application/json'};
 if(token)headers.Authorization='Bearer '+token;
 if(prefer)headers.Prefer=prefer;
 const r=await fetch(API+path,{method,headers,...(body===undefined?{}:{body:JSON.stringify(body)})});
 const t=await r.text();let data;try{data=JSON.parse(t);}catch(e){data=t;}
 if(!r.ok)throw Error(data?.msg||data?.message||data?.error_description||data?.error||('HTTP '+r.status));
 return data;
}
async function token(){
 if(!session)throw Error('Sign in first.');
 if(session.expires_at>Date.now()/1000+60)return session.access_token;
 const old=session;
 const s=await request('/auth/v1/token?grant_type=refresh_token','POST',{refresh_token:old.refresh_token});
 if(session!==old)throw Error('Account changed.');
 storeSession({...s,username});return s.access_token;
}
function scoreTotal(){return Object.values(progress.best||{}).reduce((a,b)=>a+Number(b||0),0);}
function queueCloud(){if(!session||disposed||loadingCloud)return;dirty=true;clearTimeout(cloudTimer);cloudTimer=setTimeout(()=>syncCloud().catch(e=>say('CLOUD SAVE FAILED: '+e.message)),1200);}
async function syncCloud(){
 if(!session||disposed)return;
 if(cloudBusy)throw Error("Save already in progress; try again.");
 cloudBusy=true;dirty=false;
 try{
 const t=await token(),id=session.user.id;
 const data={progress:copy(progress),settings:copy(settings),machine:snapshot(),mode,level};
 await request('/rest/v1/cloud_saves?on_conflict=player_id','POST',{player_id:id,save_data:data,updated_at:new Date().toISOString()},t,'resolution=merge-duplicates,return=minimal');
 await request('/rest/v1/leaderboard?on_conflict=player_id','POST',{player_id:id,username,score:scoreTotal(),levels_completed:progress.completed.length,updated_at:new Date().toISOString()},t,'resolution=merge-duplicates,return=minimal');
 }finally{cloudBusy=false;if(dirty)queueCloud();}
}
async function readCloud(){const t=await token();return (await request('/rest/v1/cloud_saves?select=save_data&player_id=eq.'+session.user.id,'GET',undefined,t))[0]?.save_data;}
function applyCloud(d){
 if(!d?.progress||!Array.isArray(d.machine?.objects)||d.machine.objects.some(o=>!types[o.type]))throw Error('Invalid cloud save');
 progress={completed:[],achievements:[],last:0,best:{},...d.progress};
 refreshTeleportUnlock();
 Object.assign(settings,d.settings||{});mode=d.mode||'campaign';level=clamp(Number(d.level)||0,0,49);
 history=[];future=[];restore(d.machine);nextId=Math.max(0,...objects.map(o=>o.id||0))+1;
 soundtrack.volume=clamp(settings.music/100,0,1);crt.style.display=settings.crt?'block':'none';
 applyCosmetic();save();closePage();say('CLOUD SAVE LOADED');
}
function accountPage(){
 const p=openPage('PLAYER PROFILE / ONLINE ACCOUNT');
 const msg=el('p',session?'SIGNED IN AS '+username:'OFFLINE - SIGN IN TO COMPETE',{color:'#33ee99'});p.appendChild(msg);
 function field(placeholder,type='text'){const i=el('input','',{display:'block',margin:'10px 0',padding:'12px',width:'min(360px,90%)',background:themeColor('#202038','#102c40'),color:'#fff'});i.placeholder=placeholder;i.type=type;p.appendChild(i);return i;}
 const name=field('Player name (1-24 characters)');name.maxLength=24;name.value=username;
 const email=field('Email','email'),password=field('Password (at least 6 characters)','password');
 async function login(kind){
 try{
 if(cloudBusy)throw Error('Wait for the current save to finish.');
 const n=name.value.trim();if(!n||n.length>24)throw Error('Enter a player name.');
 msg.textContent='CONNECTING...';
 const body=kind==='guest'?{data:{username:n}}:{email:email.value.trim(),password:password.value,...(kind==='signup'?{data:{username:n}}:{})};
 const s=await request(kind==='signin'?'/auth/v1/token?grant_type=password':'/auth/v1/signup','POST',body);
 if(!s.access_token){msg.textContent='Check your email to confirm registration, then sign in.';return;}
 clearTimeout(cloudTimer);username=s.user?.user_metadata?.username||n;storeSession({...s,username});
 const d=await readCloud();
 if(d){applyCloud(d);}else{progress={completed:[],achievements:[],last:0,best:{}};loadLevel(0);await syncCloud();}
 accountPage();if(pendingRaceResult)await submitRace();
 }catch(e){msg.textContent='ERROR: '+e.message;}
 }
 if(!session){button('QUICK PLAY (GUEST)','#008855',()=>login('guest'),p);button('REGISTER','#335577',()=>login('signup'),p);button('SIGN IN','#335577',()=>login('signin'),p);paragraph(p,'Guest accounts stay on this browser. Use a registered account for cross-device access. New accounts start a fresh campaign.');}
 else{button('SIGN OUT','#aa2244',async()=>{try{await syncCloud();clearTimeout(cloudTimer);storeSession(null);username='';progress={completed:[],achievements:[],last:0,best:{}};loadLevel(0);accountPage();}catch(e){msg.textContent=e.message;}},p);button('RENAME PLAYER','#335577',async()=>{try{const n=name.value.trim();if(!n||n.length>24)throw Error('Invalid name');username=n;storeSession({...session,username});await syncCloud();accountPage();}catch(e){msg.textContent=e.message;}},p);}
}
async function leaderboardPage(){
 const p=openPage('HALL OF ENGINEERS - ONLINE LEADERBOARD');
 paragraph(p,'Public scores use player display names. Sign-in is optional for viewing.');
 const msg=el('p','LOADING...');p.appendChild(msg);
 try{const rows=await request('/rest/v1/leaderboard?select=username,score,levels_completed&order=score.desc,levels_completed.desc&limit=100','GET');msg.textContent='RANK | PLAYER | LEVELS | SCORE';rows.forEach((r,i)=>{const safeName=String(r.username||'Engineer').slice(0,24);const row=el('div',`${String(i+1).padStart(2,'0')} | ${safeName} | ${r.levels_completed}/50 | ${Number(r.score||0).toLocaleString()}`,{padding:'14px',borderBottom:'2px solid #555577',color:i===0?themeColor('#ffdd55','#a9faff'):'#33ee99',background:themeColor('#202038','#102c40')});p.appendChild(row);});if(!rows.length)paragraph(p,'No saved scores yet. Sign in and complete campaign levels to appear here.');}catch(e){msg.textContent='ERROR: '+e.message;}
 if(!session)button('SIGN IN TO SAVE SCORES','#008855',accountPage,p);
 button('REFRESH','#335577',leaderboardPage,p);
}
function cloudPage(){const p=openPage('CLOUD SAVES');const msg=el('p',session?'SIGNED IN AS '+username:'SIGN IN FIRST');p.appendChild(msg);if(!session){button('PLAYER PROFILE','#008855',accountPage,p);return;}button('SAVE NOW','#008855',async()=>{try{await syncCloud();msg.textContent='CLOUD SAVE COMPLETE';}catch(e){msg.textContent=e.message;}},p);button('LOAD CLOUD SAVE','#335577',async()=>{try{if(cloudBusy)throw Error('Save in progress');clearTimeout(cloudTimer);const d=await readCloud();if(!d)throw Error('No cloud save found');applyCloud(d);}catch(e){msg.textContent=e.message;}},p);paragraph(p,'Campaign wins and machine edits autosave while signed in. Save manually before closing the tab.');}

const LOG_ADMIN='edb1f6d3-6c62-4e50-822e-21a78055ca74';
async function loadGameWording(){
 try{
  const rows=await request('/rest/v1/bf_game_wording?select=translations&id=eq.true');
  const saved=rows?.[0]?.translations;
  if(saved&&typeof saved==='object'&&!Array.isArray(saved)){
   if(typeof saved[CHRISTMAS_THEME_KEY]==="boolean")applyChristmasTheme(saved[CHRISTMAS_THEME_KEY]);
   Object.entries(saved).forEach(([key,value])=>{
    if(key!==CHRISTMAS_THEME_KEY)gameWording[key]=value;
   });
  }
 }catch(e){console.warn('Shared game settings could not be loaded:',e.message);}
}
function wordingEditor(){
 if(session?.user?.id!==LOG_ADMIN)return;
 const p=openPage('EDIT ALL GAME WORDING');
 paragraph(p,'Change the text used throughout BounceForge. Your saved wording is shared with every player. Leave a replacement blank to show the original wording.');
 const msg=el('p','');p.appendChild(msg);
 const list=el('div','');p.appendChild(list);
 const entries=[...gameWordingKeys].sort((a,b)=>a.localeCompare(b));
 entries.forEach(original=>{
  const wrap=el('label',original,{display:'block',margin:'12px 0',color:'#ffdd88'});
  const input=el('textarea','',{display:'block',width:'100%',minHeight:'48px',boxSizing:'border-box',marginTop:'5px',padding:'9px'});
  input.value=gameWording[original]??'';
  input.dataset.original=original;
  wrap.appendChild(input);list.appendChild(wrap);
 });
 button('SAVE CHANGES','#008855',async()=>{
  try{
   if(session?.user?.id!==LOG_ADMIN)throw Error('Owner sign-in required.');
   msg.textContent='SAVING...';
   const translations={};
   list.querySelectorAll('textarea').forEach(input=>{const value=input.value.trim();if(value&&value!==input.dataset.original)translations[input.dataset.original]=value;});
   const existingRows=await request('/rest/v1/bf_game_wording?select=translations&id=eq.true');
   const savedTheme=existingRows?.[0]?.translations?.[CHRISTMAS_THEME_KEY];
   if(typeof savedTheme==="boolean")translations[CHRISTMAS_THEME_KEY]=savedTheme;
   const t=await token();
   await request('/rest/v1/bf_game_wording?on_conflict=id','POST',{id:true,translations,updated_at:new Date().toISOString()},t,'resolution=merge-duplicates,return=minimal');
   Object.keys(gameWording).forEach(k=>delete gameWording[k]);Object.assign(gameWording,translations);
   msg.textContent='SAVED. Reloading the game wording...';
   setTimeout(()=>{if(page===p)mainMenu();},250);
  }catch(e){msg.textContent='SAVE FAILED: '+e.message;}
 },p);
 button('CANCEL','#555577',mainMenu,p);
}

async function developerLog(){
 const p=openPage('DEVELOPER LOG');
 const msg=el('p','LOADING...');p.appendChild(msg);
 const admin=session?.user?.id===LOG_ADMIN;
 const endpoint='/rest/v1/developer_log';
 button('REFRESH','#335577',developerLog,p);
 async function edit(row){
  if(session?.user?.id!==LOG_ADMIN)return;
  const panel=el('div','',{padding:'14px',background:themeColor('#202038','#102c40'),margin:'12px 0'});p.appendChild(panel);
  const title=el('input','',{display:'block',width:'95%',padding:'10px',margin:'8px 0'});title.placeholder='Title';title.value=row?.title||'';panel.appendChild(title);
  const body=el('textarea','',{display:'block',width:'95%',minHeight:'150px',padding:'10px',margin:'8px 0'});body.placeholder='Announcement or update';body.value=row?.content||'';panel.appendChild(body);
  button('PUBLISH','#008855',async()=>{try{
   if(session?.user?.id!==LOG_ADMIN)throw Error('Developer sign-in required');
   if(!title.value.trim()||!body.value.trim())throw Error('Enter a title and message');
   const t=await token();await request(endpoint+(row?'?id=eq.'+row.id:''),row?'PATCH':'POST',{title:title.value.trim(),content:body.value.trim(),updated_at:new Date().toISOString()},t,'return=minimal');developerLog();
  }catch(e){msg.textContent='ERROR: '+e.message;}},panel);
  button('CANCEL','#555577',()=>panel.remove(),panel);title.focus();
 }
 if(admin)button('NEW ENTRY','#008855',()=>edit(),p);
 try{
  const rows=await request(endpoint+'?select=id,title,content,created_at,updated_at&order=created_at.desc','GET',undefined,session?await token():undefined);
  msg.textContent=rows.length?'LATEST UPDATES':'NO ENTRIES YET';
  for(const row of rows){
   const card=el('div','',{padding:'16px',margin:'12px 0',background:themeColor('#202038','#102c40'),border:'2px solid #555577'});p.appendChild(card);
   const h=el('h3','',{color:themeColor('#ffdd33','#a9faff')});h.textContent=row.title;card.appendChild(h);
   const date=el('p','');date.textContent=new Date(row.updated_at||row.created_at).toLocaleString();card.appendChild(date);
   const content=el('div','',{whiteSpace:'pre-wrap',overflowWrap:'anywhere'});content.textContent=row.content;card.appendChild(content);
   if(admin){button('EDIT','#335577',()=>edit(row),card);button('DELETE','#883333',async()=>{if(!confirm('Delete this entry?'))return;try{if(session?.user?.id!==LOG_ADMIN)throw Error('Developer sign-in required');await request(endpoint+'?id=eq.'+row.id,'DELETE',undefined,await token(),'return=minimal');developerLog();}catch(e){msg.textContent='ERROR: '+e.message;}},card);}
  }
 }catch(e){msg.textContent='ERROR: '+e.message;}
}

function coinBalance(){return Math.max(0,Math.floor(Number(progress.coins)||0));}
const shopItems=[
["cyan","Cyan laboratory",60,"#70eaff","lab"],["gold","Golden laboratory",120,"#ffcc55","lab"],["rose","Rose laboratory",180,"#ff82b0","lab"],["violet","Violet laboratory",240,"#bba0ff","lab"],["emerald","Emerald reactor lab",300,"#45ed91","lab"],["inferno","Inferno lab",360,"#ff5733","lab"],
["ice","Frozen ball",90,"#b5edff","ball"],["ruby","Ruby ball",120,"#ff315c","ball"],["lime","Radioactive ball",150,"#9dff24","ball"],["sun","Solar ball",210,"#ffb52e","ball"],["void","Void ball",300,"#8866ee","ball"],["diamond","Diamond ball",450,"#eaffff","ball"],
["grid","Precision grid",90,"#335577","tool"],["counter","Parts inspector",120,"#335577","tool"],["blueprint","Blueprint exporter",180,"#335577","tool"],["slow","Slow-motion camera",240,"#335577","tool"]];
function applyCosmetic(){const item=shopItems.find(x=>x[0]===progress.equipped&&x[4]==="lab");root.style.outline=item?"5px solid "+item[3]:"none";root.style.outlineOffset="-5px";heading.style.color=item?item[3]:"";root.style.background=item?item[3]+"22":themeColor("#101020","#081725");}
function useShopTool(id){if(id==="grid"){settings.snap=!settings.snap;say("PRECISION SNAP "+(settings.snap?"ON":"OFF"));}if(id==="counter"){const counts={};for(const o of objects)counts[o.type]=(counts[o.type]||0)+1;alert(Object.entries(counts).map(([k,v])=>k+": "+v).join("\\n")||"No parts");}if(id==="blueprint"){const blob=new Blob([JSON.stringify(snapshot(),null,2)],{type:"application/json"});const u=URL.createObjectURL(blob);const a=document.createElement("a");a.href=u;a.download="bounceforge-blueprint.json";a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}if(id==="slow"){speed=.25;speedButton.textContent="0.25x";say("SLOW MOTION ENABLED");}save();}
function coinShop(){const p=openPage("COIN SHOP");paragraph(p,"Balance: "+coinBalance()+" coins | 30 coins per new campaign star. Free Build awards nothing.");progress.owned ||= [];for(const [category,title] of [["lab","LABORATORY SKINS"],["ball","BALL SKINS"],["tool","ENGINEERING TOOLS"]]){section(p,title);for(const [id,name,price,color,kind] of shopItems.filter(x=>x[4]===category)){const owned=progress.owned.includes(id);button(name+" | "+(owned?(kind==="tool"?"USE":"EQUIP"):price+" coins"),color,()=>{if(!owned){if(coinBalance()<price){paragraph(p,"Not enough coins.");return;}progress.coins=coinBalance()-price;progress.owned.push(id);}if(kind==="lab")progress.equipped=id;if(kind==="ball")progress.ballSkin=id;applyCosmetic();save();if(kind==="tool"){closePage();useShopTool(id);}else coinShop();},p);}}button("DEFAULT SKINS","#335577",()=>{progress.equipped=null;progress.ballSkin=null;applyCosmetic();save();coinShop();},p);}
let raceRoom=null,pendingRaceResult=null;
let activeBuildChallenge=null,buildChallengeStartedAt=0;
let roomMode="compete",roomChannel=null,roomClient=null,roomClientId=crypto.randomUUID(),roomPeers=[],remoteRoomState=null,remoteRoomBalls=[];
let roomSyncing=false,roomStateTimer=null,roomMotionTimer=null;
let roomPlayerName="Player";
let realtimeLoadPromise=null;
function loadRealtimeClient(){
 if(window.supabase?.createClient)return Promise.resolve(window.supabase);
 if(realtimeLoadPromise)return realtimeLoadPromise;
 realtimeLoadPromise=new Promise((resolve,reject)=>{
  let script=document.querySelector('script[data-bf-supabase]');
  if(script&&script.dataset.bfLoaded==="1"){
   realtimeLoadPromise=null;
   reject(Error("Realtime library did not initialize; refresh and try again"));
   return;
  }
  if(!script){
   script=document.createElement("script");
   script.src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";
   script.dataset.bfSupabase="1";
   document.head.appendChild(script);
  }
  const finish=()=>{
   if(window.supabase?.createClient){
    script.dataset.bfLoaded="1";
    resolve(window.supabase);
   }else{
    realtimeLoadPromise=null;
    reject(Error("Realtime library failed to initialize"));
   }
  };
  script.addEventListener("load",finish,{once:true});
  script.addEventListener("error",()=>{
   realtimeLoadPromise=null;
   reject(Error("Could not load realtime library"));
  },{once:true});
  if(script.readyState==="complete")finish();
 });
 return realtimeLoadPromise;
}
async function leaveRoomChannel(){
 clearTimeout(roomStateTimer);clearInterval(roomMotionTimer);roomStateTimer=roomMotionTimer=null;
 if(roomChannel&&roomClient)try{await roomClient.removeChannel(roomChannel);}catch(e){}
 roomChannel=null;roomPeers=[];remoteRoomState=null;remoteRoomBalls=[];
}
async function persistRoomState(){
 if(!raceRoom||roomSyncing)return;
 try{
  if(roomMode==="collaborate"){
   await request("/rest/v1/bf_race_rooms?code=eq."+encodeURIComponent(raceRoom.code),"PATCH",{build_state:snapshot()},undefined,"return=minimal");
  }else{
   const rows=await request("/rest/v1/bf_race_rooms?code=eq."+encodeURIComponent(raceRoom.code)+"&select=player_states","GET");
   const states=rows[0]?.player_states||{};
   states[roomClientId]={name:roomPlayerName,state:snapshot(),updated_at:new Date().toISOString()};
   await request("/rest/v1/bf_race_rooms?code=eq."+encodeURIComponent(raceRoom.code),"PATCH",{player_states:states},undefined,"return=minimal");
  }
 }catch(e){say("ROOM SAVE: "+e.message);}
}
function broadcastRoomState(){
 if(!raceRoom||!roomChannel||roomSyncing)return;
 clearTimeout(roomStateTimer);
 roomStateTimer=setTimeout(async()=>{
  await persistRoomState();
  roomChannel?.send({type:"broadcast",event:"build",payload:{client:roomClientId,mode:roomMode,name:roomPlayerName,state:snapshot()}});
 },250);
}
async function startRoomChannel(){
 if(!raceRoom)return;
 roomPlayerName=username||"Player";
 await leaveRoomChannel();
 try{
  const sdk=await loadRealtimeClient();roomClient=sdk.createClient(API,PUBLIC_KEY);
  roomChannel=roomClient.channel("bounceforge-room-"+raceRoom.code,{config:{broadcast:{self:false},presence:{key:roomClientId}}});
  roomChannel.on("broadcast",{event:"build"},({payload})=>{
   if(!payload?.state||payload.client===roomClientId)return;
   const valid=Array.isArray(payload.state.objects)&&payload.state.objects.length<=500&&payload.state.objects.every(o=>o&&types[o.type])&&payload.state.spawn&&payload.state.goal;
   if(!valid)return;
   if(roomMode==="collaborate"&&payload.mode==="collaborate"){
    roomSyncing=true;history=[];future=[];restore(payload.state);roomSyncing=false;say((payload.name||"Player")+" updated the shared machine");
   }else if(roomMode==="compete"&&payload.mode==="compete"){remoteRoomState=payload.state;}
  });
  roomChannel.on("broadcast",{event:"motion"},({payload})=>{if(payload?.client!==roomClientId)remoteRoomBalls=payload?.balls||[];});
  roomChannel.on("presence",{event:"sync"},()=>{
   roomPeers=Object.values(roomChannel.presenceState()).flat().filter(x=>x.client!==roomClientId);
   const line=page?.querySelector("[data-bf-peers]");if(line)line.textContent="ONLINE: "+(roomPeers.length+1)+" | "+roomPeers.map(x=>x.name||"Player").join(", ");
  });
  await new Promise((resolve,reject)=>roomChannel.subscribe(async status=>{
   if(status==="SUBSCRIBED"){await roomChannel.track({client:roomClientId,name:roomPlayerName,mode:roomMode});resolve();}
   else if(status==="CHANNEL_ERROR"||status==="TIMED_OUT")reject(Error("Realtime connection failed: "+status));
  }));
  if(roomMode==="collaborate"&&Array.isArray(raceRoom.build_state?.objects)){
   roomSyncing=true;restore(raceRoom.build_state);roomSyncing=false;
  }else if(roomMode==="compete"){
   const other=Object.entries(raceRoom.player_states||{}).find(([id])=>id!==roomClientId);
   remoteRoomState=other?.[1]?.state||null;
  }
  roomMotionTimer=setInterval(()=>{if(roomChannel&&running)roomChannel.send({type:"broadcast",event:"motion",payload:{client:roomClientId,balls:balls.filter(b=>!b.collected).map(b=>({x:b.x,y:b.y,r:b.r,type:b.type}))}});},120);
 }catch(e){
  say("LIVE ROOM ERROR: "+e.message);
  clearInterval(roomMotionTimer);roomMotionTimer=null;
  if(roomChannel&&roomClient)try{await roomClient.removeChannel(roomChannel);}catch(cleanupError){}
  roomChannel=null;roomPeers=[];remoteRoomState=null;remoteRoomBalls=[];
 }
}
async function submitRace(){const room=raceRoom;if(!room)return;const result=pendingRaceResult||(room.level===level?{room:room.code,frames,parts:objects.filter(o=>!o.locked).length}:null);if(!result)return;if(!session){pendingRaceResult=result;say("SIGN IN TO SAVE YOUR RACE SCORE");accountPage();return;}await request("/rest/v1/bf_race_results?on_conflict=room,player_id","POST",{room:result.room,player_id:session.user.id,player:username,frames:result.frames,parts:result.parts},await token(),"resolution=merge-duplicates,return=minimal");pendingRaceResult=null;say("RACE RESULT SUBMITTED");}
function multiplayerPage(){
 const p=openPage("BOUNCEFORGE MULTIPLAYER");
 paragraph(p,"Create or join a room with a code. Neither player needs an account. Sign in only to save campaign race scores.");
 const msg=el("p","");p.appendChild(msg);
 const modeSelect=el("select","",{display:"block",padding:"12px",margin:"10px 0",background:"#102c40",color:"#fff"});
 [["collaborate","COLLABORATE — one shared machine"],["compete","COMPETE — separate machines"]].forEach(([v,t])=>{const o=el("option",t);o.value=v;modeSelect.appendChild(o);});
 modeSelect.value=roomMode;p.appendChild(modeSelect);
 const input=el("input");input.placeholder="Room code";input.maxLength=12;p.appendChild(input);
 async function join(code){
  try{const rows=await request("/rest/v1/bf_race_rooms?code=eq."+encodeURIComponent(code),"GET");
   if(!rows.length)throw Error("Room not found");
   raceRoom=rows[0];roomMode=raceRoom.mode||"compete";await startRoomChannel();multiplayerPage();
  }catch(e){msg.textContent=e.message;}
 }
 button("CREATE ROOM","#008855",async()=>{
  try{await leaveRoomChannel();roomMode=modeSelect.value;
   const code=crypto.randomUUID().replace(/-/g,"").slice(0,10).toLowerCase();
   const room={code,level:Math.floor(Math.random()*50),owner_id:session?.user?.id||null,mode:roomMode,build_state:{objects:[],spawn:{x:100,y:80},goal:{x:850,y:450,w:80,h:60},objective:"goal",gravity:.34},player_states:{}};
   await request("/rest/v1/bf_race_rooms","POST",room,session?await token():undefined,"return=minimal");
   raceRoom=room;await startRoomChannel();multiplayerPage();
  }catch(e){msg.textContent="CREATE FAILED: "+e.message;}
 },p);
 button("JOIN ROOM","#335577",()=>join(input.value.trim().toLowerCase()),p);
 if(raceRoom){
  paragraph(p,"ROOM "+raceRoom.code+" | "+roomMode.toUpperCase()+" | LEVEL "+(raceRoom.level+1));
  const peers=el("p","ONLINE: "+(roomPeers.length+1)+" | "+roomPeers.map(x=>x.name||"Player").join(", "));peers.dataset.bfPeers="1";p.appendChild(peers);
  button("COPY ROOM CODE","#335577",()=>shareLink(raceRoom.code),p);
  button("OPEN BUILD BOARD","#008855",()=>{
   if(roomMode==="compete")freeBuild(true);
   else{mode="editor";history=[];future=[];closePage();reset();}
   say(roomMode==="collaborate"?"SHARED MACHINE — BOTH PLAYERS CAN BUILD":"COMPETE — BUILD YOUR OWN MACHINE; WATCH THE OTHER BUILD");
  },p);
  button("RACE CAMPAIGN LEVEL","#226677",()=>loadLevel(raceRoom.level),p);
  button("REFRESH RESULTS","#335577",async()=>{try{const rows=await request("/rest/v1/bf_race_results?room=eq."+raceRoom.code+"&select=player,frames,parts&order=frames.asc,parts.asc","GET");msg.textContent=rows.map((x,i)=>(i+1)+". "+x.player+" | "+x.frames+" frames | "+x.parts+" parts").join(" / ")||"No results yet";}catch(e){msg.textContent=e.message;}},p);
  if(!session)button("SIGN IN TO SAVE YOUR SCORE","#335577",accountPage,p);
  button("LEAVE ROOM","#883333",async()=>{await leaveRoomChannel();raceRoom=null;multiplayerPage();},p);
 }
}
function shareLink(url){if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(url).then(()=>say("LINK COPIED")).catch(()=>prompt("Copy this link:",url));}else prompt("Copy this link:",url);}
function shareGame(){shareLink(new URL("./",location.href).href);}
function currentWeekStart(){
 const d=new Date();d.setUTCHours(0,0,0,0);d.setUTCDate(d.getUTCDate()-((d.getUTCDay()+6)%7));return d.toISOString().slice(0,10);
}
function validSharedMachine(m){
 return !!m&&Array.isArray(m.objects)&&m.objects.length<=500&&m.objects.every(o=>o&&types[o.type])&&m.spawn&&Number.isFinite(m.spawn.x)&&Number.isFinite(m.spawn.y)&&m.goal&&Number.isFinite(m.goal.x)&&Number.isFinite(m.goal.y)&&Number.isFinite(m.goal.w)&&Number.isFinite(m.goal.h);
}
async function publishCurrentBuild(weekly=false){
 const title=prompt(weekly?'Give your weekly challenge build a title (1–80 characters):':'Give your build a title (1–80 characters):','My BounceForge Build');
 if(title===null)return;
 if(!title.trim()||title.trim().length>80)throw Error('Title must be 1–80 characters.');
 const result=await request('/rest/v1/bf_shared_builds','POST',{
  title:title.trim(),author:'Guest Builder',machine:snapshot(),
  weekly_challenge_week:weekly?currentWeekStart():null
 },undefined,'return=representation');
 const row=result?.[0];if(!row?.id)throw Error('Build saved but no share ID was returned.');
 const url=new URL('./play.html',location.href);url.searchParams.set('build',row.id);
 if(weekly)url.searchParams.set('weekly','1');
 shareLink(url.href);
 say(weekly?'WEEKLY ENTRY PUBLISHED — LINK COPIED':'BUILD PUBLISHED — SHARE LINK COPIED');
 return row;
}
function shareBuildPage(){
 const p=openPage('SHARE YOUR BUILD');
 paragraph(p,'Publish a snapshot of your current machine. Anyone with the link can play it, and no account is needed.');
 button('PUBLISH & COPY BUILD LINK','#008855',async()=>{try{await publishCurrentBuild(false);}catch(e){say('SHARE FAILED: '+e.message);}},p);
 button('CHALLENGE A FRIEND','#335577',async()=>{try{const row=await publishCurrentBuild(false);if(row){const u=new URL('./play.html',location.href);u.searchParams.set('build',row.id);u.searchParams.set('challenge','1');shareLink(u.href);say('CHALLENGE LINK COPIED — SEND IT TO A FRIEND');}}catch(e){say('CHALLENGE FAILED: '+e.message);}},p);
}
async function loadSharedBuild(id,isChallenge=false){
 const p=openPage(isChallenge?'FRIEND CHALLENGE':'SHARED BUILD');
 try{
  if(!/^[0-9a-f-]{36}$/i.test(id))throw Error('That build link is not valid.');
  const rows=await request('/rest/v1/bf_shared_builds?select=id,title,author,machine&id=eq.'+encodeURIComponent(id),'GET');
  if(!rows.length)throw Error('Build not found. The link may have expired or been removed.');
  const b=rows[0];if(!validSharedMachine(b.machine))throw Error('This build contains invalid data.');
  paragraph(p,'BUILD: '+b.title+' | '+(isChallenge?'Try to beat your friend’s result!':'Shared by a community builder.'));
  button(isChallenge?'ACCEPT CHALLENGE & PLAY':'PLAY SHARED BUILD','#008855',()=>{
   activeBuildChallenge=isChallenge?b.id:null;buildChallengeStartedAt=0;
   mode='community';history=[];future=[];restore(copy(b.machine));
   nextId=Math.max(0,...objects.map(o=>Number(o.id)||0))+1;closePage();
   say(isChallenge?'FRIEND CHALLENGE — PRESS RUN AND REACH THE GOAL':'SHARED BUILD LOADED');
  },p);
  if(isChallenge){
   const results=await request('/rest/v1/bf_build_attempts?select=player_name,frames,parts&build_id=eq.'+encodeURIComponent(b.id)+'&order=frames.asc,parts.asc&limit=10','GET');
   paragraph(p,results.length?'BEST ATTEMPTS':'No attempts yet — set the first score!');
   results.forEach((a,i)=>paragraph(p,(i+1)+'. '+a.player_name+' — '+a.frames+' frames, '+a.parts+' parts'));
  }
 }catch(e){paragraph(p,'ERROR: '+e.message);}
}
async function submitBuildChallenge(){
 const id=activeBuildChallenge;if(!id)return;
 activeBuildChallenge=null;
 try{
  const result=await request('/rest/v1/bf_build_attempts','POST',{
   build_id:id,player_name:'Guest Builder',frames:Math.max(1,Math.floor(frames)),parts:objects.filter(o=>!o.locked).length
  },undefined,'return=minimal');
  say('CHALLENGE RESULT SAVED — SHARE THE LINK WITH YOUR FRIEND');
 }catch(e){say('CHALLENGE SCORE NOT SAVED: '+e.message);}
}
async function weeklyChallenge(){
 const p=openPage('WEEKLY COMMUNITY BUILD CHALLENGE');
 paragraph(p,'This week’s theme: build a clever machine that gets the ball to the goal. Publish your current machine as an entry. No account required. Display names are kept generic.');
 button('SUBMIT CURRENT BUILD','#008855',async()=>{try{await publishCurrentBuild(true);weeklyChallenge();}catch(e){msg.textContent='SUBMISSION FAILED: '+e.message;}},p);
 const msg=el('p','LOADING THIS WEEK’S BUILDS...');p.appendChild(msg);
 try{
  const rows=await request('/rest/v1/bf_shared_builds?select=id,title,author,created_at&weekly_challenge_week=eq.'+currentWeekStart()+'&order=created_at.desc&limit=50','GET');
  msg.textContent=rows.length?'COMMUNITY ENTRIES THIS WEEK':'No entries yet. Be the first builder!';
  rows.forEach((b,i)=>{const c=el('div','',{padding:'12px',border:'2px solid #555577',margin:'8px 0'});p.appendChild(c);paragraph(c,(i+1)+'. '+b.title+' — '+b.author);button('VIEW ENTRY','#335577',()=>loadSharedBuild(b.id,false),c);});
 }catch(e){msg.textContent='COULD NOT LOAD ENTRIES: '+e.message;}
}
function quickStart(){const p=openPage("QUICK START TUTORIAL");paragraph(p,"1. Select a ramp from the inventory. 2. Drag on the board to draw a slope. 3. Press RUN to test your machine. 4. Reset and adjust your design until the ball reaches the goal.");button("TRY A PRACTICE MACHINE","#008855",()=>{freeBuild();goal={x:750,y:450,w:100,h:70};objects=[object("ramp",70,160,350,240,true)];reset();setTool("ramp");say("PRACTICE: draw a ramp toward the goal, then press RUN.");},p);button("START CAMPAIGN","#335577",()=>loadLevel(0),p);}

function playWorkshopMachine(m){const s=copy(m);if(!Array.isArray(s.objects)||s.objects.length>500||s.objects.some(o=>!types[o.type])||!s.spawn||!s.goal)throw Error("Invalid machine");mode="community";history=[];future=[];restore(s);nextId=Math.max(0,...objects.map(o=>Number(o.id)||0))+1;closePage();}
async function openSharedMachine(id){await loadSharedBuild(id,false);}
async function workshopPage(){
 const p=openPage('COMMUNITY WORKSHOP');const msg=el('p','LOADING...');p.appendChild(msg);
 const ep='/rest/v1/tim_workshop';
 button('REFRESH','#335577',workshopPage,p);
 if(session)button('PUBLISH CURRENT MACHINE','#008855',async()=>{try{const title=prompt('Machine title (1-80 characters)');if(!title)return;if(!title.trim()||title.length>80)throw Error('Invalid title');await request(ep,'POST',{title:title.trim(),author:username,machine:snapshot()},await token(),'return=minimal');workshopPage();}catch(e){msg.textContent=e.message;}},p);
 try{const t=session?await token():undefined;const rows=await request(ep+'?select=id,owner_id,author,title,machine,created_at,tim_ratings(stars)&order=created_at.desc&limit=50','GET',undefined,t);msg.textContent=rows.length?'LATEST COMMUNITY MACHINES':'NO MACHINES YET';
 for(const r of rows){const c=el('div','',{padding:'12px',border:'2px solid #555577',margin:'8px 0'});p.appendChild(c);const ratings=r.tim_ratings||[];paragraph(c,r.title+' — '+r.author+' | '+(ratings.length?(ratings.reduce((a,b)=>a+b.stars,0)/ratings.length).toFixed(1)+' / 5 ('+ratings.length+')':'Not rated'));
 button('PLAY / EDIT','#008855',()=>{try{const s=copy(r.machine);if(!Array.isArray(s.objects)||s.objects.length>500||s.objects.some(o=>!types[o.type])||!s.spawn||!s.goal)throw Error('Invalid machine');mode='community';history=[];future=[];restore(s);nextId=Math.max(0,...objects.map(o=>Number(o.id)||0))+1;closePage();}catch(e){msg.textContent=e.message;}},c);
 button("COPY LEVEL LINK","#335577",()=>{const u=new URL("./play.html",location.href);u.searchParams.set("level",r.id);shareLink(u.href);},c);
 if(session){for(let stars=1;stars<=5;stars++)button(String(stars)+' STAR','#665522',async()=>{try{await request('/rest/v1/tim_ratings?on_conflict=level_id,player_id','POST',{level_id:r.id,player_id:session.user.id,stars},await token(),'resolution=merge-duplicates,return=minimal');workshopPage();}catch(e){msg.textContent=e.message;}},c);if(session.user.id===r.owner_id||session.user.id===LOG_ADMIN)button('REMOVE','#883333',async()=>{if(!confirm('Remove this machine?'))return;try{await request(ep+'?id=eq.'+r.id,'DELETE',undefined,await token(),'return=minimal');workshopPage();}catch(e){msg.textContent=e.message;}},c);}
 }
 }catch(e){msg.textContent='ERROR: '+e.message;}
}
function engineerProfile(){const p=openPage('ENGINEER PROFILE');const xp=scoreTotal();const ranks=['Apprentice','Mechanic','Technician','Inventor','Engineer','Master Engineer','Mechanical Legend'];const thresholds=[0,5000,15000,30000,60000,100000,150000];let rank=0;thresholds.forEach((n,i)=>{if(xp>=n)rank=i;});paragraph(p,(username||'Offline player')+' | '+ranks[rank]);paragraph(p,'XP: '+xp+' | Campaign: '+progress.completed.length+'/50');paragraph(p,'Next rank: '+(rank===6?'Maximum rank':thresholds[rank+1]+' XP'));button('ACHIEVEMENTS','#335577',achievementsPage,p);}
function dailyPuzzle(){const p=openPage('DAILY CHALLENGE');const day=Math.floor(Date.now()/86400000);const n=day%50;paragraph(p,'UTC daily campaign selection: level '+(n+1));button('PLAY TODAY','#008855',()=>loadLevel(n),p);}
function developerPanel(){const p=openPage('DEVELOPER CONTROL PANEL');if(session?.user?.id!==LOG_ADMIN){paragraph(p,'Developer sign-in required');return;}button('ANNOUNCEMENTS','#335577',developerLog,p);button('MODERATE WORKSHOP','#883333',workshopPage,p);button('VIEW LEADERBOARD','#335577',leaderboardPage,p);}

// START GAME

loadLevel(progress.last);
clearTimeout(cloudTimer);
if(session)readCloud().then(d=>{if(d&&!disposed){applyCloud(d);mainMenu();}else if(!disposed)accountPage();}).catch(e=>say("CLOUD LOAD FAILED: "+e.message)).finally(()=>{loadingCloud=false;});else loadingCloud=false;
setTool("ramp");
applyCosmetic();
loadGameWording().finally(()=>{if(!disposed)mainMenu();});
const pageParams=new URLSearchParams(location.search);
const sharedLevel=pageParams.get("level");if(sharedLevel)openSharedMachine(sharedLevel);
const sharedBuild=pageParams.get("build");if(sharedBuild)loadSharedBuild(sharedBuild,pageParams.get("challenge")==="1");
raf=requestAnimationFrame(loop);

console.log(
 "%c BOUNCEFORGE 4.4 ",
 "background:#ffdd55;color:#000;font-weight:bold"
);

console.log("CHRISTMAS DAWN");
console.log("57 COMPONENTS");
console.log("50 CAMPAIGN LEVELS");
console.log("UNLIMITED INVENTORY");
console.log("ANIMATED TITLE SCREEN INSTALLED");

})();

