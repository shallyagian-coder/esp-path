/* ESP Path – Circuit Lab: build circuits on an ESP board and run Arduino code on them. */
window.Lab=(()=>{
const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
const PINS={"8266":[["D0",16],["D1",5],["D2",4],["D3",0],["D4",2],["D5",14],["D6",12],["D7",13],["D8",15],["A0",17]],
 esp32:[2,4,5,13,14,15,16,17,18,19,21,22,23,25,26,27,32,33,34,35],
 s2:[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,21,33,34,35],
 s3:[1,2,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,21,38,39,40,41,42],
 c3:[0,1,2,3,4,5,6,7,8,9,10,20,21],c6:[0,1,2,3,4,5,6,7,8,9,18,19,20,21,22,23],h2:[0,1,2,3,4,5,10,11,12,13,14,22,25]};
const ADC={"8266":[17],esp32:[32,33,34,35,36,39,0,2,4,12,13,14,15,25,26,27],s2:range(1,20),s3:range(1,20),c3:[0,1,2,3,4],c6:[0,1,2,3,4,5,6],h2:[1,2,3,4,5]};
const INONLY={esp32:[34,35,36,39]};
const BUILTIN={"8266":{pin:2,low:true},esp32:{pin:2},s2:{pin:15},c3:{pin:8,low:true}};
const OUTS={"8266":[14,12,13,5,4],esp32:[18,19,21,22,23,25],s2:[16,17,18,21,33,34],s3:[4,5,6,7,15,16],c3:[10,3,4,5,6,7],c6:[4,5,6,7,18,19],h2:[10,11,12,22,4,5]};
const CPU={"8266":[80,1],esp32:[240,2],s2:[240,1],s3:[240,2],c3:[160,1],c6:[160,1],h2:[96,1]};
const LEDC={red:["#ff3b3b",2.0],yellow:["#ffd43b",2.1],green:["#40c057",2.2],blue:["#4dabf7",3.0],white:["#f8f9fa",3.0]};
const RVALS=[100,220,330,470,1000,2200,4700,10000,47000,100000];
const DEF={
 led:{name:"LED",terms:{A:[12,58,0,1,"+"],K:[28,58,0,1,"−"]},props:{color:"red"}},
 res:{name:"Resistor",terms:{"1":[0,14,-1,0,""],"2":[84,14,1,0,""]},props:{ohms:220}},
 btn:{name:"Push button",terms:{"1":[9,56,0,1,""],"2":[37,56,0,1,""]},props:{latch:false}},
 pot:{name:"Potentiometer",terms:{A:[10,64,0,1,"A"],W:[30,64,0,1,"W"],B:[50,64,0,1,"B"]},props:{pos:0.5}},
 ldr:{name:"Light sensor (LDR)",terms:{"1":[10,54,0,1,""],"2":[30,54,0,1,""]},props:{light:0.6}},
 buz:{name:"Buzzer",terms:{P:[14,54,0,1,"+"],N:[30,54,0,1,"−"]},props:{}},
 servo:{name:"Servo",terms:{S:[12,58,0,1,"SIG"],V:[32,58,0,1,"V+"],G:[52,58,0,1,"GND"]},props:{}},
 oled:{name:"OLED 128×64 (I2C)",terms:{G:[30,104,0,1,"GND"],V:[60,104,0,1,"VCC"],C:[90,104,0,1,"SCL"],D:[120,104,0,1,"SDA"]},props:{}}
};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmtR=r=>r>=1000?(+(r/1000).toFixed(1))+"k":r+"";
const RC=["#111","#7a4a1e","#d3262e","#f07f1a","#f5d21c","#2f9e44","#1f6fd1","#7c3aed","#8a8a8a","#f4f4f4"];
function bands(o){const s=String(o),d1=+s[0],d2=+(s[1]||0),m=s.length-2;return [RC[d1],RC[d2],RC[Math.max(0,m)]]}

/* ---------- glyphs for the OLED (rendered once from a canvas font) ---------- */
const GL={};let gctx=null;
function glyph(ch){if(GL[ch])return GL[ch];
 try{if(!gctx){const c=document.createElement("canvas");c.width=12;c.height=16;gctx=c.getContext("2d")}}catch(e){}
 if(!gctx)return GL[ch]=null;
 gctx.clearRect(0,0,12,16);gctx.fillStyle="#fff";gctx.font="8px monospace";gctx.textBaseline="top";gctx.fillText(ch,0,0);
 const d=gctx.getImageData(0,0,6,8).data,g=new Uint8Array(48);for(let i=0;i<48;i++)g[i]=d[i*4+3]>90?1:0;return GL[ch]=g}

/* ---------- presets ---------- */
function preset(name,B,bid){
 const O=OUTS[bid],P=(id,type,x,y,props)=>({id,type,x,y,props:Object.assign({},DEF[type].props,props||{})}),W=(a,b)=>({a,b});
 const pin=p=>"B."+p,L2=+B.LED2,BT=+B.BTN,AD=B.ADC==="A0"?17:+B.ADC,BZ=+B.BUZ;
 const ledOn=(n,id,x,p,color)=>({parts:[P("r"+id,"res",x-20,40+n*0,{ohms:220}),P("l"+id,"led",x+80,20,{color})],wires:[W(pin(p),"r"+id+".1"),W("r"+id+".2","l"+id+".A"),W("l"+id+".K","B.GND")]});
 const merge=(...cs)=>({parts:cs.flatMap(c=>c.parts),wires:cs.flatMap(c=>c.wires)});
 const shift=(c,dy)=>({parts:c.parts.map(p=>Object.assign({},p,{y:p.y+dy})),wires:c.wires});
 const extraLed=!BUILTIN[bid]?shift(ledOn(0,"b",420,+B.LED,"green"),170):{parts:[],wires:[]};
 switch(name){
  case "blank":return {parts:[],wires:[]};
  case "led":return merge(ledOn(0,"1",240,L2,"red"),extraLed);
  case "led3v3":return {parts:[P("r1","res",220,60,{ohms:220}),P("l1","led",340,40)],wires:[W("B.3V3","r1.1"),W("r1.2","l1.A"),W("l1.K","B.GND")]};
  case "button":return merge(ledOn(0,"1",240,L2,"red"),{parts:[P("b1","btn",300,200)],wires:[W(pin(BT),"b1.1"),W("b1.2","B.GND")]},extraLed.parts.length?shift(extraLed,150):extraLed);
  case "pot":return merge(ledOn(0,"1",240,L2,"red"),{parts:[P("p1","pot",300,200)],wires:[W("B.3V3","p1.A"),W(pin(AD),"p1.W"),W("p1.B","B.GND")]});
  case "ldr":return merge(ledOn(0,"1",240,L2,"yellow"),{parts:[P("d1","ldr",280,210),P("r9","res",380,240,{ohms:10000})],wires:[W("B.3V3","d1.1"),W("d1.2",pin(AD)),W(pin(AD),"r9.1"),W("r9.2","B.GND")]});
  case "buzzer":return {parts:[P("z1","buz",300,60),P("b1","btn",300,200)],wires:[W(pin(BZ),"z1.P"),W("z1.N","B.GND"),W(pin(BT),"b1.1"),W("b1.2","B.GND")]};
  case "servo":return {parts:[P("s1","servo",320,50),P("p1","pot",320,210)],wires:[W(pin(L2),"s1.S"),W("B.5V","s1.V"),W("s1.G","B.GND"),W("B.3V3","p1.A"),W(pin(AD),"p1.W"),W("p1.B","B.GND")]};
  case "oled":return {parts:[P("o1","oled",300,40),P("b1","btn",320,240)],wires:[W("B.GND","o1.G"),W("B.3V3","o1.V"),W(pin(B.SCL),"o1.C"),W(pin(B.SDA),"o1.D"),W(pin(BT),"b1.1"),W("b1.2","B.GND")]};
  case "traffic":return merge(...[["red",0],["yellow",1],["green",2]].map(([c,i])=>shift(ledOn(0,"t"+i,240+i*0,O[i],c),i*120)));
  case "binary":return merge(...[0,1,2,3].map(i=>({parts:[P("r"+i,"res",230,30+i*110,{ohms:220}),P("l"+i,"led",340+i*60,10+i*110,{color:"blue"})],wires:[W(pin(O[i]),"r"+i+".1"),W("r"+i+".2","l"+i+".A"),W("l"+i+".K","B.GND")]})));
  case "rgb":return merge(...["red","green","blue"].map((c,i)=>shift(ledOn(0,"c"+i,240,O[i],c),i*120)));
 }
 return {parts:[],wires:[]}}
const PRESETS=[["blank","Empty board"],["led","LED + resistor"],["button","Button + LED"],["pot","Potentiometer + LED"],["ldr","Light sensor + LED"],["buzzer","Buzzer + button"],["servo","Servo + potentiometer"],["oled","OLED display + button"],["traffic","Traffic light (3 LEDs)"],["binary","4 LEDs"],["rgb","Red, green, blue LEDs"]];
function guessPreset(code){if(/SSD1306|display\./.test(code))return "oled";if(/Servo/.test(code))return "servo";if(/tone\s*\(/.test(code))return "buzzer";if(/analogRead/.test(code))return "pot";if(/digitalRead|touchRead/.test(code))return "button";if(/RED|GREEN|YELLOW|traffic/i.test(code))return "traffic";return "led"}

/* ---------- The Lab instance ---------- */
function mount(host,opt){
 const bid=opt.board(),B=opt.boards[bid];
 const pinList=PINS[bid].map(p=>Array.isArray(p)?p:["GPIO "+p,p]);
 const BX=16,BY=16,BW=150,PY=BY+58,PS=24;
 const rails=[["GND","GND"],["3V3","3V3"],["5V","5V"]];
 const boardTerms=[...rails.map(r=>({id:"B."+r[0],label:r[1]})),...pinList.map(p=>({id:"B."+p[1],label:p[0],gpio:p[1]}))];
 boardTerms.forEach((t,i)=>{t.x=BX+BW;t.y=PY+i*PS});
 const BH=PY+boardTerms.length*PS-BY+10;
 const VH=Math.max(470,BH+BY+20),VW=720;
 const consts={LED_BUILTIN:BUILTIN[bid]?BUILTIN[bid].pin:+B.LED,SDA:+B.SDA,SCL:+B.SCL};
 if(bid==="8266"){pinList.forEach(([l,g])=>{if(/^D\d$/.test(l))consts[l]=g});consts.A0=17}else{consts.A0=+(B.ADC)}
 let circ=opt.circuit||{parts:[],wires:[]};
 let code=opt.code||"";
 let sel=null,pending=null,drag=null,run=null,raf=0,audio=null,osc=null,dirty=true,sol=null,pinState={},servos=[],oledObj=null,wireCfg=null,warn=new Map(),obs=null,lastVarDraw=0,tab="serial",serialTxt="",errLine=0,adcMax=+B.ADCMAX||1023,pwmMax=255,toneSt=null,ptr={x:0,y:0};
 const uid=()=>"p"+Math.random().toString(36).slice(2,7);
 host.innerHTML=`<div class="lab">
 <div class="lab-tools" role="toolbar" aria-label="Add parts">${Object.entries(DEF).map(([k,d])=>`<button class="tbtn" data-add="${k}">+ ${esc(d.name.replace(/ \(.*\)/,""))}</button>`).join("")}
  <label class="psel">Start from <select data-r="preset"><option value="">choose…</option>${PRESETS.map(p=>`<option value="${p[0]}">${p[1]}</option>`).join("")}</select></label></div>
 <div class="lab-main">
  <div class="lab-left"><div class="cwrap"><svg class="circ" data-r="svg" viewBox="0 0 ${VW} ${VH}" role="img" aria-label="Circuit workspace"></svg></div>
   <p class="small lab-help">Click a <b>pin dot</b>, then another, to draw a wire. Drag parts to move them. Click a part or wire to select it, then press Delete. Hold a button to press it.</p>
   <div class="selpanel" data-r="selp"></div></div>
  <div class="lab-right">
   <div class="runbar"><button class="btn" data-act="run">▶ Run</button><button class="btn ghost" data-act="stop" disabled>■ Stop</button><button class="btn ghost" data-act="pause" disabled>Pause</button><button class="btn ghost" data-act="step">Step</button>
    <label class="spd">Speed <select data-r="speed"><option value="0">Full</option><option value="250">Slow: see each line</option><option value="700">Very slow</option></select></label><span class="rstat" data-r="stat">Ready</span></div>
   <div class="ced"><div class="gut" data-r="gut"></div><div class="hl" data-r="hl"></div><div class="hl err" data-r="hle"></div><textarea data-r="ed" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Sketch code"></textarea></div>
   <div class="acbar" data-r="ac"></div>
   <div class="ltabs" role="tablist">${["serial","vars","pins","problems"].map(t=>`<button role="tab" data-tab="${t}">${({serial:"Serial monitor",vars:"Variables",pins:"Pins",problems:"Problems"})[t]}<span class="badge" data-r="b-${t}"></span></button>`).join("")}</div>
   <div class="tabbody" data-r="tb"></div>
   <form class="sin" data-r="sinf"><input data-r="sin" placeholder="Send text to Serial…" aria-label="Send to Serial"><button class="btn ghost">Send</button></form>
  </div></div>
 ${opt.goals?`<div class="goals"><h3>Goals</h3><ul data-r="goals"></ul><div class="row"><button class="btn" data-act="checkc">Check my circuit</button><button class="btn ghost" data-act="answer">Show answer &amp; fix my mistakes</button></div><div data-r="fix"></div></div>`:`<div class="goals"><div class="row"><button class="btn" data-act="checkc">Check my circuit</button></div><div data-r="fix"></div></div>`}
 </div>`;
 const $=r=>host.querySelector(`[data-r="${r}"]`),svg=$("svg"),ed=$("ed");
 ed.value=code;
 if(opt.attachAC)opt.attachAC(ed,$("ac"));
 const save=()=>{opt.save&&opt.save({circuit:circ,code:ed.value})};

 /* ---- geometry ---- */
 const part=id=>circ.parts.find(p=>p.id===id);
 function tpos(t){if(t.startsWith("B.")){const b=boardTerms.find(x=>x.id===t);return b?{x:b.x,y:b.y,dx:1,dy:0}:null}
  const [pid,tn]=t.split(".");const p=part(pid);if(!p)return null;const d=DEF[p.type].terms[tn];if(!d)return null;return {x:p.x+d[0],y:p.y+d[1],dx:d[2],dy:d[3]}}
 function wpath(w){const a=tpos(w.a),b=tpos(w.b);if(!a||!b)return "";const k=Math.max(30,Math.min(90,Math.hypot(b.x-a.x,b.y-a.y)/3));return `M${a.x},${a.y} C${a.x+a.dx*k},${a.y+a.dy*k} ${b.x+b.dx*k},${b.y+b.dy*k} ${b.x},${b.y}`}
 function wcolor(w){const s=[w.a,w.b];if(s.includes("B.GND"))return "#2b2b2b";if(s.includes("B.3V3")||s.includes("B.5V"))return "#e03131";const pal=["#f59f00","#1c7ed6","#2f9e44","#ae3ec9","#e8590c","#0c8599"];let h=0;for(const ch of w.a+w.b)h=(h*31+ch.charCodeAt(0))>>>0;return pal[h%pal.length]}

 /* ---- drawing ---- */
 function partSvg(p){const t=p.type,pr=p.props;let b="";
  if(t==="led"){const [c]=LEDC[pr.color]||LEDC.red;b=`<line x1="12" y1="30" x2="12" y2="58" class="leg"/><line x1="28" y1="30" x2="28" y2="52" class="leg"/><line x1="28" y1="52" x2="28" y2="58" class="leg"/><circle cx="20" cy="16" r="24" fill="${c}" opacity="0" class="glow" data-glow="${p.id}"/><path d="M5,31 V16 a15,15 0 0 1 30,0 V31 Z" fill="${c}" fill-opacity=".55" stroke="${c}" stroke-width="2" class="dome" data-dome="${p.id}"/><rect x="3" y="29" width="34" height="4" rx="1" fill="${c}"/><line x1="31" y1="6" x2="31" y2="30" stroke="#0003" stroke-width="2"/>`}
  else if(t==="res"){const bb=bands(pr.ohms);b=`<line x1="0" y1="14" x2="84" y2="14" class="leg"/><rect x="18" y="4" width="48" height="20" rx="9" fill="#e5d3b3" stroke="#a88f6a"/>${bb.map((c,i)=>`<rect x="${26+i*9}" y="4" width="5" height="20" fill="${c}"/>`).join("")}<rect x="56" y="4" width="4" height="20" fill="#c9a227"/><text x="42" y="40" class="plabel">${fmtR(pr.ohms)}Ω</text>`}
  else if(t==="btn"){b=`<line x1="9" y1="40" x2="9" y2="56" class="leg"/><line x1="37" y1="40" x2="37" y2="56" class="leg"/><rect x="0" y="0" width="46" height="42" rx="6" fill="#4a4453"/><circle cx="23" cy="21" r="13" class="cap" data-cap="${p.id}" fill="#3b82f6" stroke="#1d4ed8" stroke-width="3"/>`}
  else if(t==="pot"){const a=-135+pr.pos*270;b=`${[10,30,50].map(x=>`<line x1="${x}" y1="44" x2="${x}" y2="64" class="leg"/>`).join("")}<rect x="2" y="36" width="56" height="12" rx="3" fill="#4a4453"/><circle cx="30" cy="24" r="22" fill="#2f2a38" class="knob" data-knob="${p.id}"/><g transform="rotate(${a} 30 24)" class="knob" data-knob="${p.id}"><circle cx="30" cy="24" r="15" fill="#c9c5d0"/><rect x="28" y="9" width="4" height="12" rx="2" fill="#2156d9"/></g>`}
  else if(t==="ldr"){b=`<line x1="10" y1="28" x2="10" y2="54" class="leg"/><line x1="30" y1="28" x2="30" y2="54" class="leg"/><circle cx="20" cy="18" r="15" fill="#f1e3c0" stroke="#b9a271"/><path d="M10,12 h20 M10,18 h20 M10,24 h20" stroke="#b5462f" stroke-width="2"/><text x="20" y="-6" class="plabel">light ${Math.round(pr.light*100)}%</text>`}
  else if(t==="buz"){b=`<line x1="14" y1="36" x2="14" y2="54" class="leg"/><line x1="30" y1="36" x2="30" y2="54" class="leg"/><circle cx="22" cy="20" r="19" fill="#26222b"/><circle cx="22" cy="20" r="5" fill="#4a4453"/><text x="8" y="12" class="plabel" fill="#fff" style="fill:#fff">+</text><g class="waves" data-waves="${p.id}" opacity="0"><path d="M44,8 q8,12 0,24 M50,3 q12,17 0,34" stroke="#3b82f6" stroke-width="2.5" fill="none"/></g>`}
  else if(t==="servo"){b=`${[[12,"#f08c00"],[32,"#e03131"],[52,"#5c3b1e"]].map(([x,c])=>`<line x1="${x}" y1="40" x2="${x}" y2="58" stroke="${c}" stroke-width="3"/>`).join("")}<rect x="0" y="0" width="76" height="42" rx="6" fill="#3b5bdb"/><g data-horn="${p.id}" transform="rotate(0 52 21)"><rect x="49" y="-6" width="6" height="34" rx="3" fill="#f1f3f5"/><circle cx="52" cy="21" r="7" fill="#f1f3f5"/></g><text x="22" y="26" class="plabel" style="fill:#fff">SG90</text><text x="38" y="-8" class="plabel" data-ang="${p.id}">90°</text>`}
  else if(t==="oled"){b=`${[30,60,90,120].map(x=>`<line x1="${x}" y1="92" x2="${x}" y2="104" class="leg"/>`).join("")}<rect x="0" y="0" width="150" height="94" rx="6" fill="#1d3557"/><rect x="11" y="8" width="128" height="64" fill="#000"/><image data-oimg="${p.id}" x="11" y="8" width="128" height="64" style="image-rendering:pixelated"/><text x="75" y="86" class="plabel" style="fill:#cfd8e3">SSD1306 · 0x3C</text>`}
  const terms=Object.entries(DEF[t].terms).map(([k,d])=>`<circle class="term" data-t="${p.id}.${k}" cx="${d[0]}" cy="${d[1]}" r="6"/>${d[4]?`<text x="${d[0]}" y="${d[1]+(d[3]?18:-10)}" class="tlabel">${d[4]}</text>`:""}`).join("");
  return `<g class="part${sel&&sel.p===p.id?" sel":""}" data-id="${p.id}" transform="translate(${p.x},${p.y})">${b}${terms}<g class="pwarn" data-pw="${p.id}"></g></g>`}
 function boardSvg(){
  const bi=BUILTIN[bid];
  let s=`<g class="board"><rect x="${BX}" y="${BY}" width="${BW}" height="${BH}" rx="10" fill="#0f2a66"/><rect x="${BX+30}" y="${BY+10}" width="${BW-60}" height="30" rx="4" fill="#1f3a7a"/><text x="${BX+BW/2}" y="${BY+30}" class="btitle">${esc(B.NAME)}</text>`;
  boardTerms.forEach(t=>{const used=circ.wires.some(w=>w.a===t.id||w.b===t.id);
   s+=`<text x="${t.x-14}" y="${t.y+4}" class="blabel" text-anchor="end">${esc(t.label)}</text><circle cx="${t.x-50-((t.label.length>5)?18:0)}" cy="${t.y}" r="4" class="pind" data-pind="${t.gpio??""}" fill="#1f3a7a"/><circle class="term${used?" used":""}" data-t="${t.id}" cx="${t.x}" cy="${t.y}" r="7"/>`;
   if(bi&&t.gpio===bi.pin)s+=`<rect x="${BX+8}" y="${t.y-5}" width="14" height="10" rx="2" fill="#6ea8fe" opacity=".25" data-bled="1"/>`});
  return s+"</g>"}
 function render(){
  const ws=circ.wires.map((w,i)=>`<path class="wire${sel&&sel.w===i?" sel":""}" data-w="${i}" d="${wpath(w)}" stroke="${wcolor(w)}"/>`).join("");
  svg.innerHTML=`${boardSvg()}<g class="wires">${ws}</g>${circ.parts.map(partSvg).join("")}<path class="rubber" data-r="rub" d=""/>`;
  drawSel();dirty=true;updateVisuals();checkGoals();
 }
 function drawSel(){const sp=$("selp");
  if(sel&&sel.p){const p=part(sel.p);if(!p){sp.innerHTML="";return}const d=DEF[p.type];let c="";
   if(p.type==="res")c=`<label>Value <select data-prop="ohms">${RVALS.map(v=>`<option value="${v}"${v==p.props.ohms?" selected":""}>${fmtR(v)} Ω</option>`).join("")}</select></label>`;
   if(p.type==="led")c=`<label>Colour <select data-prop="color">${Object.keys(LEDC).map(k=>`<option${k===p.props.color?" selected":""}>${k}</option>`).join("")}</select></label>`;
   if(p.type==="pot")c=`<label>Knob <input type="range" min="0" max="1" step="0.01" value="${p.props.pos}" data-prop="pos"></label>`;
   if(p.type==="ldr")c=`<label>Light <input type="range" min="0" max="1" step="0.01" value="${p.props.light}" data-prop="light"></label>`;
   if(p.type==="btn")c=`<label class="chk"><input type="checkbox" data-prop="latch"${p.props.latch?" checked":""}> Click to toggle instead of hold</label>`;
   sp.innerHTML=`<b>${esc(d.name)}</b> ${c}<button class="btn ghost sm" data-act="del">Delete</button>`}
  else if(sel&&sel.w!=null){const w=circ.wires[sel.w];sp.innerHTML=w?`<b>Wire</b> ${esc(tname(w.a))} → ${esc(tname(w.b))} <button class="btn ghost sm" data-act="del">Delete</button>`:""}
  else sp.innerHTML=`<span class="small">Nothing selected.</span>`}
 function tname(t){if(t.startsWith("B.")){const b=boardTerms.find(x=>x.id===t);return b?b.label:t}const [pid,tn]=t.split(".");const p=part(pid);if(!p)return t;const d=DEF[p.type].terms[tn];return DEF[p.type].name.replace(/ \(.*\)/,"")+(d&&d[4]?" "+d[4]:" pin "+tn)}

 /* ---- electrical model ---- */
 let SOL=null;
 function nets(withButtons){
  const par={};const f=x=>{while(par[x]&&par[x]!==x){par[x]=par[par[x]]||par[x];x=par[x]}return x};const u=(a,b)=>{const ra=f(a),rb=f(b);if(ra!==rb)par[ra]=rb};
  boardTerms.forEach(t=>par[t.id]=t.id);circ.parts.forEach(p=>Object.keys(DEF[p.type].terms).forEach(k=>par[p.id+"."+k]=p.id+"."+k));
  par["I.a"]="I.a";par["I.k"]="I.k";
  circ.wires.forEach(w=>{if(par[w.a]&&par[w.b])u(w.a,w.b)});
  if(withButtons)circ.parts.forEach(p=>{if(p.type==="btn"&&p.pressed)u(p.id+".1",p.id+".2")});
  return f}
 function solve(){
  const f=nets(true);const idx={};let n=0;const id=t=>{const r=f(t);if(!(r in idx))idx[r]=n++;return idx[r]};
  const G=id("B.GND"),V3=id("B.3V3"),V5=id("B.5V");
  const fixed={};let short=false;fixed[G]=0;if(V3===G||V5===G)short=true;if(V3!==G)fixed[V3]=3.3;if(V5!==G&&V5!==V3)fixed[V5]=5;
  const el=[],srcs=[],diodes=[];
  const bi=BUILTIN[bid];
  if(bi){const pn=id("B."+bi.pin);if(bi.low){el.push({a:V3,b:id("I.a"),g:1/470});diodes.push({a:id("I.a"),k:pn,vf:2.9,on:false,builtin:true})}else{el.push({a:pn,b:id("I.a"),g:1/470});diodes.push({a:id("I.a"),k:G,vf:2.9,on:false,builtin:true})}}
  for(const p of circ.parts){const T=k=>id(p.id+"."+k);
   if(p.type==="res")el.push({a:T(1),b:T(2),g:1/p.props.ohms,res:1});
   else if(p.type==="pot"){const R=10000;el.push({a:T("A"),b:T("W"),g:1/Math.max(1,R*p.props.pos),res:1},{a:T("W"),b:T("B"),g:1/Math.max(1,R*(1-p.props.pos)),res:1})}
   else if(p.type==="ldr")el.push({a:T(1),b:T(2),g:1/(1000+99000*(1-p.props.light)**2.2),res:1});
   else if(p.type==="led")diodes.push({a:T("A"),k:T("K"),vf:(LEDC[p.props.color]||LEDC.red)[1],on:false,part:p});
   else if(p.type==="buz")el.push({a:T("P"),b:T("N"),g:1/200,buz:p});
  }
  for(const [pin,s] of Object.entries(pinState)){const nn=id("B."+pin);if(!(("B."+pin) in {}) && !boardTerms.find(t=>t.id==="B."+pin))continue;
   if(s.mode===1)srcs.push({n:nn,g:1/25,v:(s.pwm!=null?s.pwm>0:s.val)?3.3:0,pin:+pin});
   else if(s.mode===2)srcs.push({n:nn,g:1/45000,v:3.3,pull:1});else if(s.mode===3)srcs.push({n:nn,g:1/45000,v:0,pull:1})}
  let Vn=new Array(n).fill(0);
  for(let it=0;it<8;it++){
   const unk=[];const map={};for(let i=0;i<n;i++)if(!(i in fixed)){map[i]=unk.length;unk.push(i)}
   const m=unk.length,A=Array.from({length:m},()=>new Float64Array(m+1));
   const stamp=(a,b,g,cur)=>{const ia=map[a],ib=map[b];
    if(ia!==undefined){A[ia][ia]+=g;if(ib!==undefined)A[ia][ib]-=g;else A[ia][m]+=g*fixed[b]}
    if(ib!==undefined){A[ib][ib]+=g;if(ia!==undefined)A[ib][ia]-=g;else A[ib][m]+=g*fixed[a]}
    if(cur){if(ia!==undefined)A[ia][m]+=cur;if(ib!==undefined)A[ib][m]-=cur}};
   el.forEach(e=>stamp(e.a,e.b,e.g));
   srcs.forEach(s=>{const i=map[s.n];if(i!==undefined){A[i][i]+=s.g;A[i][m]+=s.g*s.v}});
   diodes.forEach(d=>{if(d.on){const g=1/12;stamp(d.a,d.k,g,g*d.vf)}else stamp(d.a,d.k,1e-9)});
   for(let i=0;i<m;i++)A[i][i]+=1e-9;
   for(let c=0;c<m;c++){let pv=c;for(let r=c+1;r<m;r++)if(Math.abs(A[r][c])>Math.abs(A[pv][c]))pv=r;[A[c],A[pv]]=[A[pv],A[c]];const d=A[c][c]||1e-12;for(let r=0;r<m;r++){if(r===c)continue;const fct=A[r][c]/d;if(!fct)continue;for(let k=c;k<=m;k++)A[r][k]-=fct*A[c][k]}}
   Vn=new Array(n).fill(0);for(const i in fixed)Vn[i]=fixed[i];unk.forEach((u,k)=>Vn[u]=A[k][m]/(A[k][k]||1e-12));
   let ch=false;diodes.forEach(d=>{const vd=Vn[d.a]-Vn[d.k];const on=d.on?(vd-d.vf)>-1e-6:vd>d.vf;if(on!==d.on){d.on=on;ch=true}});if(!ch)break}
  /* floating detection */
  const adj=Array.from({length:n},()=>[]);el.forEach(e=>{adj[e.a].push(e.b);adj[e.b].push(e.a)});diodes.forEach(d=>{if(d.on){adj[d.a].push(d.k);adj[d.k].push(d.a)}});
  const anch=new Set(Object.keys(fixed).map(Number));srcs.forEach(s=>anch.add(s.n));const seen=new Set(anch),q=[...anch];while(q.length){const x=q.shift();for(const y of adj[x])if(!seen.has(y)){seen.add(y);q.push(y)}}
  const leds={};diodes.forEach(d=>{const I=d.on?(Vn[d.a]-Vn[d.k]-d.vf)*12/144*12:0;const cur=d.on?(Vn[d.a]-Vn[d.k]-d.vf)/12:0;const rev=!d.on&&(Vn[d.k]-Vn[d.a])>d.vf;if(d.part)leds[d.part.id]={I:Math.max(0,cur),rev,a:d.a,k:d.k};else if(d.builtin)leds.__b={I:Math.max(0,cur)}});
  const pinI={};srcs.forEach(s=>{if(s.pin!=null)pinI[s.pin]=Math.abs(s.v-Vn[s.n])*s.g});
  const buz={};el.forEach(e=>{if(e.buz)buz[e.buz.id]={I:(Vn[e.a]-Vn[e.b])*e.g,a:e.a,b:e.b}});
  SOL={f,id,Vn,seen,short,leds,pinI,buz,fixed,el};dirty=false;return SOL}
 const S=()=>dirty||!SOL?solve():SOL;
 const netV=t=>{const s=S();return s.Vn[s.id(t)]};
 const floating=t=>{const s=S();return !s.seen.has(s.id(t))};
 function pwmFactor(pid){const s=S();const L=s.leds[pid];if(!L)return 1;
  const adj={};s.el.forEach(e=>{(adj[e.a]=adj[e.a]||[]).push(e.b);(adj[e.b]=adj[e.b]||[]).push(e.a)});
  const reach=new Set([L.a,L.k]),q=[L.a,L.k];while(q.length){const x=q.shift();for(const y of adj[x]||[])if(!reach.has(y)&&!(y in s.fixed)){reach.add(y);q.push(y)}}
  let fct=1;for(const [pin,st] of Object.entries(pinState))if(st.mode===1&&st.pwm!=null&&reach.has(s.id("B."+pin)))fct=Math.min(fct,st.pwm/pwmMax);return fct}
 const ledLevel=pid=>{const L=S().leds[pid];if(!L||L.I<0.00005)return 0;return Math.min(1,Math.pow(L.I/0.006,0.6))*pwmFactor(pid)};

 /* ---- warnings ---- */
 function addWarn(key,msg,line){if(!warn.has(key)){warn.set(key,{msg,line});drawTab()}}
 function liveWarnings(){const s=S(),out=[];
  if(s.short)out.push("Short circuit: 3V3 or 5V is wired straight to GND! That can damage the board or USB port.");
  const lim=bid==="8266"?0.012:0.02;
  for(const [pid,L] of Object.entries(s.leds)){if(pid==="__b")continue;
   if(L.I>0.025)out.push(`An LED draws ${Math.round(L.I*1000)} mA: far too much. It would burn out. Add a resistor (220 Ω) in series.`);
   if(L.rev)out.push("An LED is backwards: the long leg (+) must point towards the pin/3V3, the short leg (−) towards GND.")}
  for(const [pin,I] of Object.entries(s.pinI)){if(I>0.06)out.push(`GPIO ${pin} is shorted (${Math.round(I*1000)} mA)! An output pin is wired directly to GND or 3V3.`);else if(I>lim)out.push(`GPIO ${pin} supplies ${Math.round(I*1000)} mA, more than the safe ~${lim*1000} mA. Use a bigger resistor.`)}
  return out}

 /* ---- visuals ---- */
 function updateVisuals(){
  S();
  circ.parts.forEach(p=>{
   if(p.type==="led"){const lv=ledLevel(p.id),g=svg.querySelector(`[data-glow="${p.id}"]`),d=svg.querySelector(`[data-dome="${p.id}"]`);if(g)g.setAttribute("opacity",(lv*0.75).toFixed(2));if(d)d.setAttribute("fill-opacity",(0.45+lv*0.55).toFixed(2));
    if(obs){const on=lv>0.2,prev=obs.led[p.id];if(prev===undefined||prev!==on){obs.led[p.id]=on;(obs.ledHist[p.id]=obs.ledHist[p.id]||[]).push([performance.now(),on]);obs.everLit[p.id]=obs.everLit[p.id]||on}
     if(lv>0.05)obs.levels.add(Math.round(lv*10))}}
   if(p.type==="servo"){const s=servos.find(o=>o.pin!=null&&servoOk(p,o.pin));const h=svg.querySelector(`[data-horn="${p.id}"]`),t=svg.querySelector(`[data-ang="${p.id}"]`);if(s&&h){h.setAttribute("transform",`rotate(${s.angle-90} 52 21)`);if(t)t.textContent=s.angle+"°";if(obs)obs.angles.add(s.angle)}}
   if(p.type==="buz"){const w=svg.querySelector(`[data-waves="${p.id}"]`);const on=!!(toneSt&&buzOk(p,toneSt.pin));if(w)w.setAttribute("opacity",on?1:0)}
   if(p.type==="btn"){const c=svg.querySelector(`[data-cap="${p.id}"]`);if(c){c.setAttribute("r",p.pressed?11:13);c.setAttribute("fill",p.pressed?"#1d4ed8":"#3b82f6")}}
  });
  const bl=svg.querySelector("[data-bled]");if(bl){const L=SOL.leds.__b;bl.setAttribute("opacity",L&&L.I>0.0005?1:.25);bl.setAttribute("fill",L&&L.I>0.0005?"#74c0fc":"#6ea8fe")}
  svg.querySelectorAll("[data-pind]").forEach(c=>{const g=c.dataset.pind;if(g===""){return}const st=pinState[g];let col="#1f3a7a";if(st&&st.mode===1)col=(st.pwm!=null?st.pwm>0:st.val)?"#8cc2ff":"#3a5594";c.setAttribute("fill",col)});
  const ws=liveWarnings();circ.parts.forEach(p=>{const g=svg.querySelector(`[data-pw="${p.id}"]`);if(!g)return;let bad=false;if(p.type==="led"){const L=SOL.leds[p.id];bad=L&&(L.I>0.025||L.rev)}g.innerHTML=bad?`<circle cx="-4" cy="-4" r="9" fill="#e03131"/><text x="-4" y="0" class="wbang">!</text>`:""});
  const bp=$("b-problems");const cnt=ws.length+warn.size+(errLine?1:0);bp.textContent=cnt?cnt:"";
 }
 const servoOk=(p,pin)=>{const f=nets(false);return f(p.id+".S")===f("B."+pin)&&(f(p.id+".V")===f("B.5V")||f(p.id+".V")===f("B.3V3"))&&f(p.id+".G")===f("B.GND")};
 const buzOk=(p,pin)=>{const f=nets(false);return f(p.id+".P")===f("B."+pin)&&f(p.id+".N")===f("B.GND")};
 function oledOk(p){const f=nets(false);const sda=wireCfg?wireCfg.sda:+B.SDA,scl=wireCfg?wireCfg.scl:+B.SCL;
  return {power:f(p.id+".V")===f("B.3V3")||f(p.id+".V")===f("B.5V"),gnd:f(p.id+".G")===f("B.GND"),sda:f(p.id+".D")===f("B."+sda),scl:f(p.id+".C")===f("B."+scl),swapped:f(p.id+".D")===f("B."+scl)&&f(p.id+".C")===f("B."+sda),sdaPin:sda,sclPin:scl}}
 const canvas=(()=>{try{const c=document.createElement("canvas");c.width=128;c.height=64;return c}catch(e){return null}})();
 function drawOled(o){circ.parts.filter(p=>p.type==="oled").forEach(p=>{const img=svg.querySelector(`[data-oimg="${p.id}"]`);if(!img)return;const ok=oledOk(p);
  if(!(ok.power&&ok.gnd&&ok.sda&&ok.scl)){img.removeAttribute("href");return}
  if(!canvas||!canvas.getContext)return;const cx=canvas.getContext("2d");if(!cx)return;const id=cx.createImageData(128,64);
  for(let i=0;i<128*64;i++){const on=o.buf[i]^(o.inv?1:0);id.data[i*4]=on?140:0;id.data[i*4+1]=on?200:0;id.data[i*4+2]=on?255:0;id.data[i*4+3]=255}
  cx.putImageData(id,0,0);img.setAttribute("href",canvas.toDataURL());if(obs&&o.text)obs.oled.add(o.text.trim())})}

 /* ---- hardware API for the simulator ---- */
 const validPin=(p,line)=>{if(p===consts.LED_BUILTIN&&BUILTIN[bid])return;if(!boardTerms.find(t=>t.gpio===p))addWarn("pin"+p,`GPIO ${p} isn't one of the pins on this ${B.NAME} board. Check the pin number.`,line)};
 const hw={
  pinMode(p,m,line){validPin(p,line);if(m===1&&(INONLY[bid]||[]).includes(p))addWarn("io"+p,`GPIO ${p} is input-only on the ESP32, so it can't be an OUTPUT.`,line);pinState[p]={mode:m,val:0,pwm:null};dirty=true},
  digitalWrite(p,v,line){validPin(p,line);const s=pinState[p];if(!s||s.mode!==1){addWarn("dw"+p,`digitalWrite(${p}, …) but pinMode(${p}, OUTPUT) was never called, so nothing happens. Add it in setup().`,line);return}s.val=v;s.pwm=null;dirty=true;if(obs)obs.writes++},
  digitalRead(p,line){validPin(p,line);const s=pinState[p];if(s&&s.mode===1)return s.val;
   if(floating("B."+p)){addWarn("fl"+p,`GPIO ${p} is floating (connected to nothing that sets its level), so digitalRead() returns random values. Use INPUT_PULLUP or add a pull resistor.`,line);return Math.random()<.5?1:0}
   const v=netV("B."+p);if(obs)obs.reads++;return v>2.0?1:v<0.9?0:(Math.random()<.5?1:0)},
  analogVolts(p,line){if(!ADC[bid].includes(p)){addWarn("adc"+p,`GPIO ${p} can't read analog values on the ${B.NAME}. Use an ADC pin, like ${B.ADC}.`,line);return 0}
   if(floating("B."+p)){addWarn("afl"+p,`Analog pin ${p} is floating, so it reads random noise. Connect something to it.`,line);return Math.random()*3.3}return Math.max(0,Math.min(3.3,netV("B."+p)))},
  analogRead(p,line){const v=hw.analogVolts(p,line);if(obs)obs.adc++;return Math.round(v/3.3*adcMax)},
  analogWrite(p,v,line){validPin(p,line);v=Math.max(0,Math.min(pwmMax,Math.round(v)));pinState[p]={mode:1,val:v>0?1:0,pwm:v};dirty=true;if(obs)obs.pwm.add(v)},
  adcBits(b){adcMax=2**b-1},pwmRange(r){pwmMax=r},
  tone(p,fq,d,line){const z=circ.parts.find(q=>q.type==="buz"&&buzOk(q,p));if(!z)addWarn("tn"+p,`tone() plays on GPIO ${p}, but no buzzer is wired from GPIO ${p} (+) to GND (−).`,line);
   toneSt={pin:p,f:fq,until:d?performance.now()+d:0};if(obs)obs.tones.add(Math.round(fq));if(z)beep(fq)},
  noTone(){toneSt=null;beep(0)},
  wire(sda,scl){if(sda!=null)wireCfg={sda,scl}},
  i2cProbe(a){return a===0x3C&&circ.parts.some(p=>{if(p.type!=="oled")return false;const o=oledOk(p);return o.power&&o.gnd&&o.sda&&o.scl})},
  servo(o,line){if(!servos.includes(o))servos.push(o);if(o.pin!=null&&!circ.parts.some(p=>p.type==="servo"&&servoOk(p,o.pin)))addWarn("sv"+o.pin,`The servo is attached to GPIO ${o.pin}, but no servo is wired there with SIG → GPIO ${o.pin}, V+ → 5V and GND → GND.`,line)},
  oled(o,ev,line){oledObj=o;if(ev==="begin"){const p=circ.parts.find(q=>q.type==="oled");if(!p)addWarn("ol0","display.begin() was called, but there's no OLED in the circuit. Add one.",line);else{const k=oledOk(p);if(k.swapped)addWarn("ol1",`The OLED's SDA and SCL wires are swapped. SDA → GPIO ${k.sdaPin}, SCL → GPIO ${k.sclPin}.`,line);else if(!(k.sda&&k.scl))addWarn("ol2",`The OLED isn't on the I2C pins. Wire SDA → GPIO ${k.sdaPin} and SCL → GPIO ${k.sclPin}${wireCfg?" (from your Wire.begin)":""}.`,line);if(!(k.power&&k.gnd))addWarn("ol3","The OLED needs power: VCC → 3V3 and GND → GND.",line)}}
   if(ev==="show")drawOled(o)},
  serial(s){serialTxt+=s;if(serialTxt.length>20000)serialTxt=serialTxt.slice(-15000);if(obs)obs.serial+=s;if(tab==="serial")drawTab()},
  glyph,cpuMHz:CPU[bid][0],cores:CPU[bid][1],chipName:B.NAME};

 /* ---- audio ---- */
 function beep(fq){try{if(!audio)return;if(osc){osc.stop();osc=null}if(fq>0){osc=audio.createOscillator();const g=audio.createGain();g.gain.value=0.04;osc.type="square";osc.frequency.value=fq;osc.connect(g).connect(audio.destination);osc.start()}}catch(e){}}

 /* ---- run control ---- */
 function setStat(t){$("stat").textContent=t}
 function btns(running,paused){host.querySelector('[data-act="run"]').textContent=running?"↻ Restart":"▶ Run";host.querySelector('[data-act="stop"]').disabled=!running;const pb=host.querySelector('[data-act="pause"]');pb.disabled=!running;pb.textContent=paused?"Resume":"Pause"}
 function reset(){cancelAnimationFrame(raf);run=null;pinState={};servos=[];oledObj=null;wireCfg=null;toneSt=null;beep(0);adcMax=+B.ADCMAX||1023;pwmMax=255;dirty=true;
  circ.parts.forEach(p=>{if(p.type==="oled"){const img=svg.querySelector(`[data-oimg="${p.id}"]`);if(img)img.removeAttribute("href")}});updateVisuals()}
 function start(){
  reset();warn.clear();errLine=0;serialTxt="";obs={led:{},ledHist:{},everLit:{},levels:new Set(),angles:new Set(),tones:new Set(),pwm:new Set(),oled:new Set(),serial:"",presses:[],writes:0,reads:0,adc:0,light:[],t0:performance.now()};
  try{if(!audio&&window.AudioContext)audio=new AudioContext();else if(audio&&audio.state==="suspended")audio.resume()}catch(e){}
  try{run=Sim.create(ed.value,hw,consts)}catch(e){showErr(e);btns(false);return}
  run.R.stepMs=+$("speed").value;btns(true,false);setStat("Running");save();
  const frame=()=>{if(!run)return;run.R.stepMs=+$("speed").value;run.tick(12);
   if(toneSt&&toneSt.until&&performance.now()>toneSt.until){toneSt=null;beep(0)}
   if(dirty)updateVisuals();trackPatterns();
   highlight(run.R.line);
   if(obs){const l=circ.parts.find(p=>p.type==="ldr");if(l)obs.light.push([l.props.light,Object.values(obs.led).some(Boolean)])}
   if(performance.now()-lastVarDraw>150){lastVarDraw=performance.now();if(tab!=="serial")drawTab();checkGoals()}
   if(run.R.error){showErr(run.R.error);stop(true);return}
   if(run.R.done){setStat("Finished");stop(true);return}
   setStat(run.R.pausedAt!=null?"Paused":run.R.stepMs?"Running slowly":"Running");
   raf=requestAnimationFrame(frame)};
  raf=requestAnimationFrame(frame)}
 function stop(keepErr){cancelAnimationFrame(raf);const had=!!run;run=null;toneSt=null;beep(0);btns(false);if(!keepErr){setStat("Stopped");highlight(0)}pinState={};servos=[];dirty=true;updateVisuals();checkGoals();return had}
 function showErr(e){errLine=e.line||0;const isSim=e instanceof Sim.SimErr;warn.set("err",{msg:(isSim?"":"Simulator error: ")+e.message,line:e.line,err:true});tab="problems";drawTab();setStat(errLine?`Error on line ${errLine}`:"Error");highlight(0);hlErr(errLine)}

 /* ---- editor: gutter + highlight ---- */
 const LH=21;
 function gutter(){const n=ed.value.split("\n").length;$("gut").innerHTML=Array.from({length:n},(_,i)=>`<div>${i+1}</div>`).join("");$("gut").style.transform=`translateY(${-ed.scrollTop}px)`}
 function highlight(l){const h=$("hl");if(!l){h.style.display="none";return}h.style.display="block";h.style.top=(10+(l-1)*LH-ed.scrollTop)+"px";
  if(run&&run.R.stepMs){const top=(l-1)*LH;if(top<ed.scrollTop||top>ed.scrollTop+ed.clientHeight-40){ed.scrollTop=top-60;gutter()}}}
 function hlErr(l){const h=$("hle");if(!l){h.style.display="none";return}h.style.display="block";h.style.top=(10+(l-1)*LH-ed.scrollTop)+"px"}
 ed.addEventListener("scroll",()=>{gutter();highlight(run?run.R.line:0);hlErr(errLine)});
 ed.addEventListener("input",()=>{gutter();if(errLine){errLine=0;hlErr(0);warn.delete("err");drawTab()}save();if(run)setStat("Code changed: press Restart")});
 ed.addEventListener("keydown",e=>{if(e.key==="Tab"&&!e.shiftKey){e.preventDefault();ed.setRangeText("  ",ed.selectionStart,ed.selectionEnd,"end");gutter();save()}});

 /* ---- tabs ---- */
 function fmtVal(v,ty){if(!v)return "–";if(v.t==="a")return "["+v.cells.slice(0,12).map(c=>fmtVal(c.val)).join(", ")+(v.cells.length>12?", …":"")+"]";if(v.t==="s")return JSON.stringify(v.v);if(v.t==="f")return Number.isNaN(v.v)?"nan":(+v.v.toFixed(3)).toString();if(v.t==="c")return `'${String.fromCharCode(v.v)}' (${v.v})`;if(v.t==="b")return v.v?"true":"false";if(v.t==="o")return v.cls==="Servo"?`Servo on GPIO ${v.pin??"–"}, ${v.angle}°`:v.cls==="OLED"?"OLED display":v.cls;return String(v.v)}
 function drawTab(){host.querySelectorAll("[data-tab]").forEach(b=>b.setAttribute("aria-selected",b.dataset.tab===tab));const tb=$("tb");
  $("sinf").style.display=tab==="serial"?"flex":"none";
  if(tab==="serial"){tb.innerHTML=`<pre class="serial">${esc(serialTxt)||'<span class="small">Serial output appears here. Start with Serial.begin(115200) in setup().</span>'}</pre>`;const pre=tb.firstChild;pre.scrollTop=pre.scrollHeight;return}
  if(tab==="vars"){const gl=run?run.globals():[];tb.innerHTML=gl.length?`<table class="vt"><tbody>${gl.map(c=>`<tr><td><b>${esc(c.name)}</b></td><td class="small">${esc(c.ty.name||"")}</td><td>${esc(fmtVal(c.val))}</td></tr>`).join("")}</tbody></table>${run?`<p class="small">Running line ${run.R.line} · loop() has run ${run.R.loops} times · millis() = ${Math.floor(run.R.now())}</p>`:""}`:`<p class="small">Global variables show here while the sketch runs. Use "Slow" speed to watch them change line by line.</p>`;return}
  if(tab==="pins"){const rows=Object.entries(pinState);tb.innerHTML=rows.length?`<table class="vt"><tbody>${rows.map(([p,s])=>{const v=netV("B."+p);return `<tr><td><b>GPIO ${p}</b></td><td>${["INPUT","OUTPUT","INPUT_PULLUP","INPUT_PULLDOWN"][s.mode]}</td><td>${s.mode===1?(s.pwm!=null?`PWM ${s.pwm}/${pwmMax}`:s.val?"HIGH":"LOW"):""}</td><td class="small">${v.toFixed(2)} V</td></tr>`}).join("")}</tbody></table>`:`<p class="small">Pins appear here once your code calls pinMode().</p>`;return}
  const ws=liveWarnings();const list=[...[...warn.values()].map(w=>({msg:w.msg,line:w.line,err:w.err})),...ws.map(m=>({msg:m}))];
  tb.innerHTML=list.length?`<ul class="probs">${list.map(w=>`<li class="${w.err?"e":""}">${w.line?`<button class="lnk" data-line="${w.line}">Line ${w.line}</button> `:""}${esc(w.msg)}</li>`).join("")}</ul>`:`<p class="small">No problems found.</p>`}

 /* ---- structural checks (used by "Check my circuit" and answers) ---- */
 function graph(){const f=nets(false);const adj={};const add=(a,b)=>{(adj[a]=adj[a]||[]).push(b);(adj[b]=adj[b]||[]).push(a)};
  circ.parts.forEach(p=>{if(p.type==="res"||p.type==="ldr")add(f(p.id+".1"),f(p.id+".2"))});
  const via=(a,b)=>{a=f(a);b=f(b);if(a===b)return 0;const d={[a]:0},q=[a];while(q.length){const x=q.shift();for(const y of adj[x]||[])if(!(y in d)){d[y]=d[x]+1;if(y===b)return d[y];q.push(y)}}return -1};
  return {f,via}}
 function checkLed(pin,used){const {f,via}=graph();const P="B."+pin,G="B.GND";const leds=circ.parts.filter(p=>p.type==="led"&&!used.has(p.id));const nm=pin==="3V3"?"3V3":"GPIO "+pin;
  if(!leds.length)return `Add an LED for ${nm}.`;
  for(const l of leds){const ra=via(l.id+".A",P),rk=via(l.id+".K",G);if(ra>=0&&rk>=0){used.add(l.id);return ra+rk>=1?null:`The LED on ${nm} has no resistor. Without one it draws too much current and burns. Put a 220 Ω resistor between ${nm} and the LED.`}}
  for(const l of leds){if(via(l.id+".K",P)>=0&&via(l.id+".A",G)>=0){used.add(l.id);return `The LED on ${nm} is backwards. Its + leg (long) must face ${nm} and its − leg (short) must go to GND.`}}
  for(const l of leds){const ra=via(l.id+".A",P),rk=via(l.id+".K",G);if(ra>=0)return `The LED's + side reaches ${nm}, but its − side isn't connected to GND.`;if(rk>=0)return `The LED's − side goes to GND, but its + side doesn't reach ${nm} (through a resistor).`}
  return `Wire an LED from ${nm} → resistor → LED + … LED − → GND.`}
 function checkButton(pin){const {f}=graph();const P=f("B."+pin),G=f("B.GND"),V=f("B.3V3");const bs=circ.parts.filter(p=>p.type==="btn");if(!bs.length)return "Add a push button.";
  for(const b of bs){const s=[f(b.id+".1"),f(b.id+".2")];if(s.includes(P)&&s.includes(G))return null;if(s.includes(P)&&s.includes(V))return `The button goes from GPIO ${pin} to 3V3. With INPUT_PULLUP the other side must go to GND instead.`;if(s.includes(P))return `One side of the button is on GPIO ${pin}. Wire the other side to GND.`;if(s.includes(G))return `The button is on GND. Wire its other side to GPIO ${pin}.`}
  return `Wire the button between GPIO ${pin} and GND.`}
 function checkPot(pin){const {f}=graph();const P=f("B."+pin);const ps=circ.parts.filter(p=>p.type==="pot");if(!ps.length)return "Add a potentiometer.";
  for(const p of ps){const w=f(p.id+".W"),ends=[f(p.id+".A"),f(p.id+".B")].sort().join(),want=[f("B.3V3"),f("B.GND")].sort().join();
   if(w===P&&ends===want)return null;if(w!==P&&(f(p.id+".A")===P||f(p.id+".B")===P))return `The potentiometer's middle pin (W) must go to GPIO ${pin}, not an outer pin.`;if(w===P)return "The potentiometer's outer pins (A and B) go to 3V3 and GND.";}
  return `Wire the potentiometer: A → 3V3, W (middle) → GPIO ${pin}, B → GND.`}
 function checkLdr(pin){const {f,via}=graph();const P=f("B."+pin);const ls=circ.parts.filter(p=>p.type==="ldr");if(!ls.length)return "Add a light sensor (LDR).";
  for(const l of ls){const s=[f(l.id+".1"),f(l.id+".2")];if(s.includes(P)&&(s.includes(f("B.3V3"))||s.includes(f("B.GND")))){const other=s.includes(f("B.3V3"))?"B.GND":"B.3V3";if(circ.parts.some(r=>r.type==="res"&&[f(r.id+".1"),f(r.id+".2")].includes(P)&&[f(r.id+".1"),f(r.id+".2")].includes(f(other))))return null;return `The LDR needs a partner resistor (10 kΩ) from GPIO ${pin} to ${other.slice(2)} to form a voltage divider.`}}
  return `Wire the LDR from 3V3 to GPIO ${pin}, and a 10 kΩ resistor from GPIO ${pin} to GND.`}
 function checkBuzzer(pin){const {f}=graph();const zs=circ.parts.filter(p=>p.type==="buz");if(!zs.length)return "Add a buzzer.";for(const z of zs){if(f(z.id+".P")===f("B."+pin)&&f(z.id+".N")===f("B.GND"))return null;if(f(z.id+".N")===f("B."+pin)&&f(z.id+".P")===f("B.GND"))return "The buzzer is backwards: + goes to the GPIO, − to GND."}return `Wire the buzzer: + → GPIO ${pin}, − → GND.`}
 function checkServo(pin){const s=circ.parts.filter(p=>p.type==="servo");if(!s.length)return "Add a servo.";const {f}=graph();for(const p of s){if(servoOk(p,pin)){return f(p.id+".V")===f("B.3V3")?"The servo works on 3V3 here, but real servos need 5V: move V+ to 5V.":null}}return `Wire the servo: SIG → GPIO ${pin}, V+ → 5V, GND → GND.`}
 function checkOled(){const o=circ.parts.find(p=>p.type==="oled");if(!o)return "Add an OLED display.";const k=oledOk(o);if(k.swapped)return `SDA and SCL are swapped. SDA → GPIO ${k.sdaPin}, SCL → GPIO ${k.sclPin}.`;const m=[];if(!k.gnd)m.push("GND → GND");if(!k.power)m.push("VCC → 3V3");if(!k.scl)m.push(`SCL → GPIO ${k.sclPin}`);if(!k.sda)m.push(`SDA → GPIO ${k.sdaPin}`);return m.length?"OLED wiring: "+m.join(", ")+".":null}
 function runExpect(list){const used=new Set(),out=[];for(const [k,pin] of list||[]){const m=k==="led"?checkLed(pin,used):k==="button"?checkButton(pin):k==="pot"?checkPot(pin):k==="ldr"?checkLdr(pin):k==="buzzer"?checkBuzzer(pin):k==="servo"?checkServo(pin):k==="oled"?checkOled():null;if(m)out.push(m)}return out}
 function generic(){const out=[...liveWarnings()];const {f}=graph();
  circ.parts.forEach(p=>{const ts=Object.keys(DEF[p.type].terms);const conn=ts.filter(k=>circ.wires.some(w=>w.a===p.id+"."+k||w.b===p.id+"."+k));if(conn.length===0)out.push(`The ${DEF[p.type].name} isn't connected to anything.`);else if(conn.length<ts.length&&p.type!=="pot")out.push(`The ${DEF[p.type].name} has an unconnected leg (${ts.filter(k=>!conn.includes(k)).map(k=>DEF[p.type].terms[k][4]||k).join(", ")}).`)});
  circ.parts.filter(p=>p.type==="led").forEach(l=>{if(f(l.id+".A")===f(l.id+".K"))out.push("Both legs of an LED are on the same connection, so it can't light.")});
  return [...new Set(out)]}

 /* ---- goals ---- */
 const ctx={
  lit:()=>circ.parts.some(p=>p.type==="led"&&ledLevel(p.id)>0.2),
  everLit:(n=1)=>obs&&Object.values(obs.everLit).filter(Boolean).length>=n,
  toggles:n=>obs&&Object.values(obs.ledHist).some(h=>h.length>=n),
  safe:()=>!liveWarnings().length,
  followsButton:()=>obs&&obs.presses.filter(x=>x.follow).length>=2,
  togglesOnPress:()=>obs&&obs.presses.filter(x=>x.toggled).length>=2,
  pwm:n=>obs&&obs.pwm.size>=n&&obs.adc>0,
  tones:n=>obs&&obs.tones.size>=n,
  angles:n=>obs&&obs.angles.size>=n,
  oled:n=>obs&&obs.oled.size>=n,
  serialHas:re=>obs&&re.test(obs.serial),
  night:()=>obs&&obs.light.some(([l,on])=>l<0.3&&on)&&obs.light.some(([l,on])=>l>0.7&&!on),
  patterns:n=>{if(!obs)return false;return (obs.pat||new Set()).size>=n},
  wired:list=>!runExpect(list).length,
  reads:()=>obs&&obs.reads>0
 };
 function trackPatterns(){if(!obs)return;const ls=circ.parts.filter(p=>p.type==="led").sort((a,b)=>a.id<b.id?-1:1);const key=ls.map(p=>ledLevel(p.id)>0.2?1:0).join("");obs.pat=obs.pat||new Set();obs.pat.add(key)}
 function checkGoals(){if(!opt.goals)return;trackPatterns();const ul=$("goals");if(!ul)return;opt._state=opt._state||{};
  ul.innerHTML=opt.goals.map((g,i)=>{let ok=opt._state[i];if(!ok){try{ok=!!g.f(ctx)}catch(e){ok=false}if(ok)opt._state[i]=true}return `<li class="${ok?"y":"n"}">${esc(g.t)}</li>`}).join("");
  if(opt.goals.every((g,i)=>opt._state[i])&&!opt._passed){opt._passed=true;opt.onPass&&opt.onPass()}}

 /* ---- answer & fix ---- */
 function diff(a,b){const A=a.replace(/\s+$/,"").split("\n"),Bv=b.replace(/\s+$/,"").split("\n"),n=A.length,m=Bv.length,norm=s=>s.trim().replace(/\s+/g," ");
  const L=Array.from({length:n+1},()=>new Int32Array(m+1));for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)L[i][j]=norm(A[i])===norm(Bv[j])?L[i+1][j+1]+1:Math.max(L[i+1][j],L[i][j+1]);
  const out=[];let i=0,j=0;while(i<n&&j<m){if(norm(A[i])===norm(Bv[j])){out.push([" ",Bv[j]]);i++;j++}else if(L[i+1][j]>=L[i][j+1])out.push(["-",A[i++]]);else out.push(["+",Bv[j++]])}while(i<n)out.push(["-",A[i++]]);while(j<m)out.push(["+",Bv[j++]]);return out}
 function answer(){const fx=$("fix");const ans=opt.answer;if(!ans)return;
  const cIssues=[...runExpect(opt.expect),...generic()];
  const compileErr=Sim.check(ed.value);
  const d=diff(ed.value,ans.code);const changed=d.some(x=>x[0]!==" ");
  fx.innerHTML=`<div class="fixbox"><h4>Your circuit</h4>${cIssues.length?`<ul class="probs">${cIssues.map(m=>`<li>${esc(m)}</li>`).join("")}</ul>`:`<p>Your wiring looks right.</p>`}<div class="row"><button class="btn ghost sm" data-act="loadc">Load the correct circuit</button></div>
   <h4>Your code</h4>${compileErr?`<p class="ebad">Line ${compileErr.line}: ${esc(compileErr.message)}</p>`:""}${changed?`<p class="small">Lines marked <b class="dm">−</b> are in your code but not the answer. Lines marked <b class="dp">+</b> are what the answer has instead.</p><pre class="diff">${d.map(([k,t])=>`<span class="d${k==="+"?"p":k==="-"?"m":"s"}">${k} ${esc(t)}</span>`).join("\n")}</pre>`:`<p>Your code matches the answer.</p>`}
   ${ans.why?`<div class="tip">${ans.why}</div>`:""}<div class="row"><button class="btn ghost sm" data-act="loadcode">Use the answer code</button></div></div>`}
 function checkCircuit(){const fx=$("fix");const issues=[...runExpect(opt.expect),...generic()];fx.innerHTML=`<div class="fixbox">${issues.length?`<h4>Things to fix</h4><ul class="probs">${issues.map(m=>`<li>${esc(m)}</li>`).join("")}</ul>`:`<p><b>The circuit looks good.</b> Press Run to test it with your code.</p>`}</div>`}

 /* ---- pointer interaction ---- */
 const pt=e=>{const m=svg.getScreenCTM();if(!m)return {x:0,y:0};const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const r=p.matrixTransform(m.inverse());return {x:r.x,y:r.y}};
 svg.addEventListener("pointerdown",e=>{const t=e.target;ptr=pt(e);
  if(t.classList.contains("term")){e.preventDefault();const id=t.dataset.t;
   if(!pending){pending=id;t.classList.add("pend")}
   else{if(pending!==id&&!circ.wires.some(w=>(w.a===pending&&w.b===id)||(w.a===id&&w.b===pending))){circ.wires.push({a:pending,b:id});save()}pending=null;render()}
   return}
  const cap=t.closest("[data-cap]");if(cap){const p=part(cap.dataset.cap);if(p){if(p.props.latch)p.pressed=!p.pressed;else{p.pressed=true;svg.setPointerCapture(e.pointerId);drag={btn:p}}onPress(p);dirty=true;updateVisuals()}return}
  const kn=t.closest("[data-knob]");if(kn){const p=part(kn.dataset.knob);drag={knob:p,x0:ptr.x,y0:ptr.y,v0:p.props.pos};svg.setPointerCapture(e.pointerId);sel={p:p.id};drawSel();return}
  const g=t.closest(".part");if(g){const p=part(g.dataset.id);sel={p:p.id};drag={part:p,dx:ptr.x-p.x,dy:ptr.y-p.y,moved:false};svg.setPointerCapture(e.pointerId);svg.querySelectorAll(".part.sel").forEach(x=>x.classList.remove("sel"));g.classList.add("sel");drawSel();return}
  const w=t.closest(".wire");if(w){sel={w:+w.dataset.w};pending=null;render();return}
  sel=null;if(pending){pending=null}render()});
 svg.addEventListener("pointermove",e=>{const p=pt(e);ptr=p;
  if(pending){const a=tpos(pending);const rb=svg.querySelector('[data-r="rub"]');if(a&&rb)rb.setAttribute("d",`M${a.x},${a.y} L${p.x},${p.y}`)}
  if(!drag)return;
  if(drag.part){const P=drag.part;P.x=Math.round(Math.max(BX+BW+20,Math.min(VW-40,p.x-drag.dx)));P.y=Math.round(Math.max(10,Math.min(VH-60,p.y-drag.dy)));drag.moved=true;
   const g=svg.querySelector(`[data-id="${P.id}"]`);if(g)g.setAttribute("transform",`translate(${P.x},${P.y})`);
   svg.querySelectorAll(".wire").forEach(el=>{const w=circ.wires[+el.dataset.w];if(w&&(w.a.startsWith(P.id+".")||w.b.startsWith(P.id+".")))el.setAttribute("d",wpath(w))})}
  if(drag.knob){const P=drag.knob;P.props.pos=Math.max(0,Math.min(1,drag.v0+(p.x-drag.x0)/120-(p.y-drag.y0)/120));const g=svg.querySelector(`[data-id="${P.id}"]`);if(g)g.outerHTML=partSvg(P);dirty=true;updateVisuals();const r=host.querySelector('[data-prop="pos"]');if(r)r.value=P.props.pos}});
 svg.addEventListener("pointerup",()=>{if(drag&&drag.btn){drag.btn.pressed=false;onRelease(drag.btn);dirty=true;updateVisuals()}if(drag&&(drag.part&&drag.moved||drag.knob))save();drag=null});
 function onPress(p){if(!obs)return;const before=Object.values(obs.led).some(Boolean);obs.presses.push({t:performance.now(),before,p:p.id});setTimeout(()=>{if(!obs)return;const x=obs.presses[obs.presses.length-1];if(x){x.during=circ.parts.some(q=>q.type==="led"&&ledLevel(q.id)>0.2)}},180)}
 function onRelease(p){if(!obs)return;const x=obs.presses[obs.presses.length-1];if(!x)return;setTimeout(()=>{if(!obs)return;const after=circ.parts.some(q=>q.type==="led"&&ledLevel(q.id)>0.2);x.after=after;x.follow=x.during&&!after&&!x.before;x.toggled=x.during!==x.before&&after===x.during;checkGoals()},250)}

 /* ---- controls ---- */
 host.addEventListener("click",e=>{const t=e.target.closest("button");if(!t)return;
  if(t.dataset.add){const type=t.dataset.add;const n=circ.parts.length;const p={id:uid(),type,x:240+(n%5)*120,y:40+Math.floor(n/5)%4*130,props:Object.assign({},DEF[type].props)};circ.parts.push(p);sel={p:p.id};render();save();return}
  if(t.dataset.tab){tab=t.dataset.tab;drawTab();return}
  if(t.dataset.line){const l=+t.dataset.line;ed.focus();const lines=ed.value.split("\n");let pos=0;for(let i=0;i<l-1;i++)pos+=lines[i].length+1;ed.setSelectionRange(pos,pos+(lines[l-1]||"").length);ed.scrollTop=(l-4)*LH;gutter();hlErr(errLine);return}
  const a=t.dataset.act;if(!a)return;
  if(a==="run")start();
  else if(a==="stop")stop();
  else if(a==="pause"){if(!run)return;if(run.R.pausedAt!=null){run.resume();btns(true,false)}else{run.pause();btns(true,true);setStat("Paused")}}
  else if(a==="step"){if(!run){start();if(run){run.pause();btns(true,true)}}if(run){run.step();highlight(run.R.line);dirty=true;updateVisuals();drawTab();if(run.R.error){showErr(run.R.error);stop(true)}else setStat(`Paused on line ${run.R.line}`)}}
  else if(a==="del"){if(sel&&sel.p){circ.parts=circ.parts.filter(p=>p.id!==sel.p);circ.wires=circ.wires.filter(w=>!w.a.startsWith(sel.p+".")&&!w.b.startsWith(sel.p+"."))}else if(sel&&sel.w!=null)circ.wires.splice(sel.w,1);sel=null;render();save()}
  else if(a==="checkc")checkCircuit();
  else if(a==="answer")answer();
  else if(a==="loadc"){if(opt.answer&&opt.answer.circuit){circ=JSON.parse(JSON.stringify(opt.answer.circuit));sel=null;render();save();answer()}}
  else if(a==="loadcode"){if(opt.answer){ed.value=opt.answer.code;gutter();save();answer()}}
 });
 host.addEventListener("input",e=>{const t=e.target;if(t.dataset.prop&&sel&&sel.p){const p=part(sel.p);const k=t.dataset.prop;p.props[k]=t.type==="checkbox"?t.checked:k==="color"?t.value:+t.value;const g=svg.querySelector(`[data-id="${p.id}"]`);if(g)g.outerHTML=partSvg(p);dirty=true;updateVisuals();save()}});
 host.addEventListener("change",e=>{const t=e.target;if(t.dataset.r==="preset"&&t.value){if(circ.parts.length&&!confirmReplace())return;circ=preset(t.value,B,bid);sel=null;t.value="";render();save()}});
 function confirmReplace(){return true}
 $("sinf").addEventListener("submit",e=>{e.preventDefault();const i=$("sin");if(run){run.send(i.value+"\n");serialTxt+="> "+i.value+"\n";drawTab()}i.value=""});
 const keyH=e=>{if((e.key==="Delete"||e.key==="Backspace")&&sel&&document.activeElement&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)&&host.isConnected){e.preventDefault();host.querySelector('[data-act="del"]')?.click()}if(e.key==="Escape"&&pending){pending=null;render()}};
 document.addEventListener("keydown",keyH);

 render();gutter();drawTab();checkGoals();
 return {destroy(){stop();document.removeEventListener("keydown",keyH);try{audio&&audio.close()}catch(e){}},setCode(c){ed.value=c;gutter()},get circuit(){return circ},get code(){return ed.value},running:()=>!!run,_ctx:ctx,_solve:solve,_hw:hw,_start:start,_stop:stop,_expect:runExpect,_generic:generic,_answer:answer};
}
return {mount,preset,guessPreset,PRESETS,OUTS,BUILTIN};
})();
