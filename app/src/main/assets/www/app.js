{
const BOARDS={
"8266":{NAME:"ESP8266",EX:"NodeMCU, Wemos D1 mini, ESP-01",tags:["8266","wifi"],SEL:"NodeMCU 1.0 (ESP-12E Module) (or LOLIN(WEMOS) D1 R2 & mini)",PKG:"http://arduino.esp8266.com/stable/package_esp8266com_index.json",PKGNAME:"esp8266 by ESP8266 Community",
 LED:"2",LEDON:"LOW",LEDOFF:"HIGH",LEDNOTE:"built-in LED on GPIO2 (D4), active LOW",LED2:"14",BTN:"13",BUZ:"12",SDA:"4",SCL:"5",DHT:"13",ADC:"A0",ADCMAX:"1023",ADCSETUP:"// ESP8266 already reads 0–1023",TOUCH:"",BOOT:"GPIO0 (FLASH button)",
 WIFI_H:"ESP8266WiFi.h",WS_H:"ESP8266WebServer.h",WS:"ESP8266WebServer",HTTP_H:"ESP8266HTTPClient.h",MDNS_H:"ESP8266mDNS.h",CHIPID:"ESP.getChipId()",TZFN:"configTime",FSBEGIN:"LittleFS.begin()",SERVO_H:"Servo.h",
 SAFE:"4, 5, 12, 13, 14 (D2, D1, D6, D7, D5)",STRAP:"0 (D3) and 2 (D4) must be HIGH at boot, 15 (D8) must be LOW",AVOID:"6–11 (flash). 1 and 3 are the USB serial TX/RX. 16 (D0) has no PWM or interrupts.",USB:"USB-serial chip (CP2102 or CH340): install its driver if no port shows up.",OLED:"Built-in-OLED NodeMCU boards often wire the screen to SDA 14, SCL 12.",GPIOMAP:"D0=16, D1=5, D2=4, D3=0, D4=2, D5=14, D6=12, D7=13, D8=15, RX=3, TX=1"},
"esp32":{NAME:"ESP32",EX:"DevKit V1, DevKitC, WROOM-32",tags:["32","wifi","ble","touch","dac"],SEL:"ESP32 Dev Module",PKG:"https://espressif.github.io/arduino-esp32/package_esp32_index.json",PKGNAME:"esp32 by Espressif Systems",
 LED:"2",LEDON:"HIGH",LEDOFF:"LOW",LEDNOTE:"built-in LED on GPIO2 on most DevKit V1 boards (DevKitC has none: add an external LED + 220 Ω)",LED2:"18",BTN:"4",BUZ:"19",SDA:"21",SCL:"22",DHT:"16",ADC:"34",ADCMAX:"4095",ADCSETUP:"analogReadResolution(12);   // 0–4095",TOUCH:"32",BOOT:"GPIO0 (BOOT button)",
 WIFI_H:"WiFi.h",WS_H:"WebServer.h",WS:"WebServer",HTTP_H:"HTTPClient.h",MDNS_H:"ESPmDNS.h",CHIPID:"(uint32_t)ESP.getEfuseMac()",TZFN:"configTzTime",FSBEGIN:"LittleFS.begin(true)",SERVO_H:"ESP32Servo.h",
 SAFE:"4, 13, 16–19, 21–23, 25–27, 32, 33",STRAP:"0, 2, 5, 12, 15 (they set the boot mode, so don't hold them HIGH/LOW with buttons at power-up)",AVOID:"6–11 (flash). 34–39 are input only. ADC2 pins (e.g. 4, 12–15, 25–27) can't read analog while WiFi is on.",USB:"USB-serial chip (CP2102 or CH340). If upload hangs on 'Connecting...', hold BOOT.",OLED:"",GPIOMAP:""},
"s2":{NAME:"ESP32-S2",EX:"LOLIN S2 Mini, Saola-1",tags:["32","wifi","touch","dac","usb"],SEL:"ESP32S2 Dev Module (or LOLIN S2 Mini)",PKG:"https://espressif.github.io/arduino-esp32/package_esp32_index.json",PKGNAME:"esp32 by Espressif Systems",
 LED:"15",LEDON:"HIGH",LEDOFF:"LOW",LEDNOTE:"LED on GPIO15 on the S2 Mini (Saola-1 has an RGB LED: use an external LED)",LED2:"16",BTN:"5",BUZ:"17",SDA:"8",SCL:"9",DHT:"7",ADC:"1",ADCMAX:"4095",ADCSETUP:"analogReadResolution(12);   // 0–4095",TOUCH:"3",BOOT:"GPIO0 (BOOT/0 button)",
 WIFI_H:"WiFi.h",WS_H:"WebServer.h",WS:"WebServer",HTTP_H:"HTTPClient.h",MDNS_H:"ESPmDNS.h",CHIPID:"(uint32_t)ESP.getEfuseMac()",TZFN:"configTzTime",FSBEGIN:"LittleFS.begin(true)",SERVO_H:"ESP32Servo.h",
 SAFE:"1–14, 16–18, 21, 33–40",STRAP:"0, 45, 46",AVOID:"26–32 (flash/PSRAM). 19 and 20 are the USB pins.",USB:"Native USB: turn on Tools → USB CDC On Boot to see Serial. If the port vanishes, hold 0/BOOT, tap RST, then upload.",OLED:"",GPIOMAP:""},
"s3":{NAME:"ESP32-S3",EX:"DevKitC-1, XIAO ESP32S3",tags:["32","wifi","ble","touch","usb"],SEL:"ESP32S3 Dev Module (or your board's name)",PKG:"https://espressif.github.io/arduino-esp32/package_esp32_index.json",PKGNAME:"esp32 by Espressif Systems",
 LED:"4",LEDON:"HIGH",LEDOFF:"LOW",LEDNOTE:"external LED on GPIO4 (the DevKitC-1 only has an RGB LED: drive it with rgbLedWrite(RGB_BUILTIN, r, g, b))",LED2:"5",BTN:"6",BUZ:"7",SDA:"8",SCL:"9",DHT:"10",ADC:"1",ADCMAX:"4095",ADCSETUP:"analogReadResolution(12);   // 0–4095",TOUCH:"2",BOOT:"GPIO0 (BOOT button)",
 WIFI_H:"WiFi.h",WS_H:"WebServer.h",WS:"WebServer",HTTP_H:"HTTPClient.h",MDNS_H:"ESPmDNS.h",CHIPID:"(uint32_t)ESP.getEfuseMac()",TZFN:"configTzTime",FSBEGIN:"LittleFS.begin(true)",SERVO_H:"ESP32Servo.h",
 SAFE:"1, 2, 4–18, 21, 38–42",STRAP:"0, 3, 45, 46",AVOID:"26–32 (flash). 33–37 on boards with octal PSRAM. 19 and 20 are USB.",USB:"Two USB ports on many boards (UART and native USB). On native USB, turn on Tools → USB CDC On Boot for Serial.",OLED:"",GPIOMAP:""},
"c3":{NAME:"ESP32-C3",EX:"C3 SuperMini, DevKitM-1, XIAO ESP32C3",tags:["32","wifi","ble","usb"],SEL:"ESP32C3 Dev Module (or your board's name)",PKG:"https://espressif.github.io/arduino-esp32/package_esp32_index.json",PKGNAME:"esp32 by Espressif Systems",
 LED:"8",LEDON:"LOW",LEDOFF:"HIGH",LEDNOTE:"blue LED on GPIO8, active LOW, on the SuperMini (DevKitM-1 has an RGB LED there: use an external LED)",LED2:"10",BTN:"4",BUZ:"3",SDA:"6",SCL:"7",DHT:"1",ADC:"0",ADCMAX:"4095",ADCSETUP:"analogReadResolution(12);   // 0–4095",TOUCH:"",BOOT:"GPIO9 (BOOT button)",
 WIFI_H:"WiFi.h",WS_H:"WebServer.h",WS:"WebServer",HTTP_H:"HTTPClient.h",MDNS_H:"ESPmDNS.h",CHIPID:"(uint32_t)ESP.getEfuseMac()",TZFN:"configTzTime",FSBEGIN:"LittleFS.begin(true)",SERVO_H:"ESP32Servo.h",
 SAFE:"0, 1, 3–7, 10, 20, 21",STRAP:"2, 8, 9",AVOID:"11–17 (flash on most modules). 18 and 19 are USB.",USB:"Built-in USB serial: turn on Tools → USB CDC On Boot to see Serial.",OLED:"",GPIOMAP:""},
"c6":{NAME:"ESP32-C6",EX:"DevKitC-1, XIAO ESP32C6",tags:["32","wifi","ble","usb","thread"],SEL:"ESP32C6 Dev Module (or your board's name)",PKG:"https://espressif.github.io/arduino-esp32/package_esp32_index.json",PKGNAME:"esp32 by Espressif Systems",
 LED:"5",LEDON:"HIGH",LEDOFF:"LOW",LEDNOTE:"external LED on GPIO5 (the DevKitC-1 has an RGB LED on GPIO8)",LED2:"4",BTN:"3",BUZ:"2",SDA:"6",SCL:"7",DHT:"18",ADC:"0",ADCMAX:"4095",ADCSETUP:"analogReadResolution(12);   // 0–4095",TOUCH:"",BOOT:"GPIO9 (BOOT button)",
 WIFI_H:"WiFi.h",WS_H:"WebServer.h",WS:"WebServer",HTTP_H:"HTTPClient.h",MDNS_H:"ESPmDNS.h",CHIPID:"(uint32_t)ESP.getEfuseMac()",TZFN:"configTzTime",FSBEGIN:"LittleFS.begin(true)",SERVO_H:"ESP32Servo.h",
 SAFE:"0–7, 18–23",STRAP:"8, 9, 15",AVOID:"24–30 (flash). 12 and 13 are USB.",USB:"Built-in USB serial: turn on Tools → USB CDC On Boot to see Serial.",OLED:"",GPIOMAP:""},
"h2":{NAME:"ESP32-H2",EX:"DevKitM-1",tags:["32","ble","usb","thread","nowifi"],SEL:"ESP32H2 Dev Module",PKG:"https://espressif.github.io/arduino-esp32/package_esp32_index.json",PKGNAME:"esp32 by Espressif Systems",
 LED:"10",LEDON:"HIGH",LEDOFF:"LOW",LEDNOTE:"external LED on GPIO10 (the DevKitM-1 has an RGB LED on GPIO8)",LED2:"11",BTN:"12",BUZ:"22",SDA:"4",SCL:"5",DHT:"0",ADC:"1",ADCMAX:"4095",ADCSETUP:"analogReadResolution(12);   // 0–4095",TOUCH:"",BOOT:"GPIO9 (BOOT button)",
 WIFI_H:"WiFi.h",WS_H:"WebServer.h",WS:"WebServer",HTTP_H:"HTTPClient.h",MDNS_H:"ESPmDNS.h",CHIPID:"(uint32_t)ESP.getEfuseMac()",TZFN:"configTzTime",FSBEGIN:"LittleFS.begin(true)",SERVO_H:"ESP32Servo.h",
 SAFE:"0, 1, 4, 5, 10–12, 22",STRAP:"2, 3, 8, 9, 25",AVOID:"15–21 (flash). 26 and 27 are USB.",USB:"Built-in USB serial: turn on Tools → USB CDC On Boot to see Serial.",OLED:"",GPIOMAP:""}
};
const NEED={wifi:"has no WiFi radio (it does Bluetooth LE, Thread and Zigbee instead). Read along, or switch boards above to try this one.",ble:"has no Bluetooth. Read along, or switch boards above.",touch:"has no touch pins. Read along, or switch boards above.","32":"doesn't use FreeRTOS tasks in the Arduino core. This one is for the ESP32 family."};

const CHIPS=[["ESP8266","1× 80/160 MHz","WiFi 4","~80 KB RAM, 1 analog pin. Cheap and well-known."],["ESP32","2× 240 MHz","WiFi 4, BT Classic + BLE","520 KB RAM, touch, DAC, lots of pins. The all-rounder."],["ESP32-S2","1× 240 MHz","WiFi 4","Native USB, touch, no Bluetooth."],["ESP32-S3","2× 240 MHz","WiFi 4, BLE 5","Native USB, AI/vector instructions, camera projects."],["ESP32-C2","1× 120 MHz RISC-V","WiFi 4, BLE 5","Very low cost, small memory."],["ESP32-C3","1× 160 MHz RISC-V","WiFi 4, BLE 5","Cheap, low power, USB serial built in."],["ESP32-C5","1× 240 MHz RISC-V","Dual-band WiFi 6 (2.4 + 5 GHz), BLE 5, Thread/Zigbee","One of the few with 5 GHz WiFi."],["ESP32-C6","1× 160 MHz RISC-V","WiFi 6, BLE 5, Thread/Zigbee","Smart-home (Matter) friendly."],["ESP32-H2","1× 96 MHz RISC-V","BLE 5, Thread/Zigbee, no WiFi","Low-power mesh and BLE devices."],["ESP32-P4","2× 400 MHz RISC-V","None (paired with a C6 for WiFi)","High-performance: displays, cameras, video."]];
const CHIPMAP={"8266":"ESP8266",esp32:"ESP32",s2:"ESP32-S2",s3:"ESP32-S3",c3:"ESP32-C3",c6:"ESP32-C6",h2:"ESP32-H2"};

/* ---------- Data wiring ---------- */
const TIERS=[["elec","cpp"],["comp","espf","lab","cpp2"],["sense","wifi","radio"],["iot","pro"],["proj"]];
const PBY=Object.fromEntries(PATHS.map(p=>[p.id,p]));
const LP={};PATHS.forEach(p=>p.ls.forEach((id,i)=>{LP[id]={p:p.id,i}}));
const TOTAL=Object.keys(LP).length;
const KEY="esp-path-v2";
let state={labs:{},fix:{},cur:null,board:"8266",done:{},quiz:{},hints:{},sol:{},code:{},res:{},calc:{},awards:{},days:[],unlockAll:false,lastPath:"elec"};
const load=()=>{try{const s=JSON.parse(localStorage.getItem(KEY)||"null");if(s)state=Object.assign(state,s)}catch(e){}};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(state))}catch(e){}};
const $=i=>document.getElementById(i);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const B=()=>{const b=BOARDS[state.board]||BOARDS["8266"];const o=(Lab.OUTS[state.board]||[]);const x=Object.assign({},b);o.forEach((v,i)=>x["O"+i]=String(v));return x};
function fill(s,html){
 if(!s)return s;const b=B(),tags=[...b.tags,state.board];
 s=s.replace(/\{\{#(\w+)\}\}\n?([\s\S]*?)\{\{\/\1\}\}\n?/g,(m,t,inner)=>tags.includes(t)?inner:"");
 return s.replace(/\{\{(\w+)\}\}/g,(m,k)=>k in b?(html?esc(b[k]):b[k]):m);
}
const lacks=l=>l.need&&!B().tags.includes(l.need);
const pDone=p=>p.ls.filter(id=>state.done[id]).length;
const unlocked=id=>{if(state.unlockAll)return true;const {p,i}=LP[id];return i===0||!!state.done[PBY[p].ls[i-1]]};
const today=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
function streak(){const set=new Set(state.days);const d=new Date();if(!set.has(today()))d.setDate(d.getDate()-1);let n=0;for(;;){const k=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");if(!set.has(k))break;n++;d.setDate(d.getDate()-1)}return n}
const xp=()=>Object.values(state.awards).reduce((a,b)=>a+b,0);
const level=()=>1+Math.floor(xp()/250);
function award(key,pts){if(state.awards[key])return;state.awards[key]=pts;toast("+"+pts+" XP")}
let toastT;function toast(t){const e=$("toast");e.textContent=t;e.classList.add("on");clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove("on"),1600)}
function nextIn(p){return p.ls.find(id=>!state.done[id])}

/* ---------- Header ---------- */
function renderBar(){
 const d=Object.keys(state.done).filter(id=>state.done[id]&&LP[id]).length,x=xp(),lv=level();
 $("stats").innerHTML=`<span title="Experience points"><b>${x}</b> XP</span><span title="Level">Level <b>${lv}</b></span><span title="Days in a row">Streak <b>${streak()}</b></span><span>${d}/${TOTAL} lessons</span>`;
 $("lvbar").style.width=((x%250)/250*100)+"%";
 $("boardBtn").textContent=B().NAME+" · Settings ▾";
 $("boards").innerHTML=Object.entries(BOARDS).map(([k,b])=>`<button class="chip${k===state.board?" on":""}" data-board="${k}" aria-pressed="${k===state.board}">${esc(b.NAME)}<small>${esc(b.EX.split(",")[0])}</small></button>`).join("");
 $("unlockAll").checked=!!state.unlockAll;
}

/* ---------- Tree ---------- */
function renderTree(){
 const next=(()=>{const lp=PBY[state.lastPath]||PATHS[0];const n=nextIn(lp);if(n)return n;for(const t of TIERS)for(const id of t){const m=nextIn(PBY[id]);if(m)return m}return null})();
 let h=`<section class="hero"><div class="in"><h1>Your learning tree</h1><p>${PATHS.length} paths, ${TOTAL} lessons. Start at the top: electronics and C++ can be learned side by side, then they meet in ESP Fundamentals and branch out. Code examples are shown for your <b>${esc(B().NAME)}</b>.</p>${next?`<button class="btn light" data-go="${next}">Continue: ${esc(LESSONS[next].t)}</button>`:""}</div></section>`;
 const wdone=!!state.awards["review:"+today()];
 h+=`<section class="treewrap"><div class="warm${wdone?" done":""}"><div><b>Daily warm-up</b><span>${wdone?"Done for today. See you tomorrow!":"3 quick questions from what you've learned · +15 XP"}</span></div>${wdone?"<span class=\"wchk\">✓</span>":`<button class="btn" data-go="review">Start</button>`}</div><div class="tree" id="tree"><svg class="links" id="links" aria-hidden="true"></svg>`;
 TIERS.forEach((tier,ti)=>{h+=`<div class="tier">${tier.map(id=>{const p=PBY[id],d=pDone(p),n=p.ls.length,pct=Math.round(d/n*100),needsLeft=p.needs.filter(x=>pDone(PBY[x])<PBY[x].ls.length);
  const status=d===n?"Complete":d>0?"In progress":needsLeft.length?"Suggested after "+needsLeft.map(x=>PBY[x].name).join(" + "):"Start here";
  return `<button class="pcard${d===n?" full":""}" id="pc-${id}" data-path="${id}" style="--pc:${p.color}"><span class="ring" style="--p:${pct}"><span class="ico">${esc(p.icon)}</span></span><span class="pt"><b>${esc(p.name)}</b><small>${d} / ${n} lessons</small><span class="pbar"><i style="width:${pct}%"></i></span><em>${esc(status)}</em></span></button>`}).join("")}</div>`});
 h+=`</div><p class="small center">Every path is open. The lines show a good order, so it's fine to jump ahead if you already know something.</p></section>`;
 $("view").innerHTML=h;
 drawLinks();
}
function drawLinks(){
 const tree=$("tree"),svg=$("links");if(!tree||!svg)return;
 const r0=tree.getBoundingClientRect();svg.setAttribute("width",r0.width);svg.setAttribute("height",r0.height);svg.setAttribute("viewBox",`0 0 ${r0.width} ${r0.height}`);
 let s="";PATHS.forEach(p=>p.needs.forEach(n=>{const a=$("pc-"+n),b=$("pc-"+p.id);if(!a||!b)return;const ra=a.getBoundingClientRect(),rb=b.getBoundingClientRect();
  const x1=ra.left+ra.width/2-r0.left,y1=ra.bottom-r0.top,x2=rb.left+rb.width/2-r0.left,y2=rb.top-r0.top,my=(y1+y2)/2;
  const full=pDone(PBY[n])===PBY[n].ls.length;
  s+=`<path d="M${x1},${y1} C${x1},${my} ${x2},${my} ${x2},${y2}" class="${full?"lk on":"lk"}"/>`}));
 svg.innerHTML=s;
}

/* ---------- Path trail ---------- */
function renderPath(pid){
 const p=PBY[pid];state.lastPath=pid;save();
 const d=pDone(p),n=p.ls.length,cur=p.ls.find(id=>!state.done[id]);
 let h=`<section class="phead" style="--pc:${p.color}"><div class="in"><button class="back" data-home>← Learning tree</button><div class="phrow"><span class="bigico">${esc(p.icon)}</span><div><h1>${esc(p.name)}</h1><p>${esc(p.desc)}</p></div></div><div class="pstat"><span class="pbar wide"><i style="width:${d/n*100}%"></i></span><span>${d} of ${n} lessons</span></div></div></section>`;
 h+=`<section class="trail" id="trail" style="--pc:${p.color}"><svg class="tline" id="tline" aria-hidden="true"></svg>`;
 p.ls.forEach((id,i)=>{const l=LESSONS[id],done=!!state.done[id],open=unlocked(id),isCur=id===cur,off=Math.round(Math.sin(i*0.95)*100);
  const cls=done?"done":isCur?"cur":open?"open":"locked";
  h+=`<div class="node ${cls}" style="--off:${off}"><button class="nbtn" ${open?`data-go="${id}"`:"disabled"} id="nd-${id}" aria-label="${esc(l.t)}${done?" (done)":open?"":" (locked)"}">${done?"✓":open?(i+1):'<svg viewBox="0 0 24 24" width="22" height="22"><rect x="5" y="11" width="14" height="10" rx="2" fill="currentColor"/><path d="M8 11V8a4 4 0 0 1 8 0v3" stroke="currentColor" stroke-width="2.4" fill="none"/></svg>'}</button>${isCur&&open?'<span class="startlbl">Start</span>':""}<span class="nlbl">${esc(l.t)}<small>${l.min} min${lacks(l)?" · not on "+esc(B().NAME):""}</small></span></div>`});
 h+=`<div class="node end ${d===n?"done":"locked"}" style="--off:0"><span class="nbtn trophy">${d===n?"★":"?"}</span><span class="nlbl">${d===n?"Path complete!":"Finish every lesson"}</span></div></section>`;
 const kids=PATHS.filter(x=>x.needs.includes(pid));
 if(kids.length)h+=`<section class="after"><h3>Where this leads</h3><div class="kids">${kids.map(k=>`<button class="pcard small" data-path="${k.id}" style="--pc:${k.color}"><span class="ring" style="--p:${Math.round(pDone(k)/k.ls.length*100)}"><span class="ico">${esc(k.icon)}</span></span><span class="pt"><b>${esc(k.name)}</b><small>${k.ls.length} lessons</small></span></button>`).join("")}</div></section>`;
 $("view").innerHTML=h;drawTrail();
}
function drawTrail(){
 const t=$("trail"),svg=$("tline");if(!t||!svg)return;const r0=t.getBoundingClientRect();
 svg.setAttribute("width",r0.width);svg.setAttribute("height",r0.height);svg.setAttribute("viewBox",`0 0 ${r0.width} ${r0.height}`);
 const pts=[...t.querySelectorAll(".nbtn")].map(b=>{const r=b.getBoundingClientRect();return [r.left+r.width/2-r0.left,r.top+r.height/2-r0.top]});
 let d="";pts.forEach((p,i)=>{if(!i){d=`M${p[0]},${p[1]}`;return}const q=pts[i-1],my=(q[1]+p[1])/2;d+=` C${q[0]},${my} ${p[0]},${my} ${p[0]},${p[1]}`});
 svg.innerHTML=`<path d="${d}" class="tl"/>`;
}

/* ---------- Tools ---------- */
function tool(k){
 const c=state.calc,b=B();
 if(k==="ohm")return `<div class="tool"><h4>Ohm's law calculator: fill any two</h4><div class="fields"><div><label for="cV">Voltage (V)</label><input id="cV" inputmode="decimal" value="${esc(c.cV??"3.3")}"></div><div><label for="cI">Current (mA)</label><input id="cI" inputmode="decimal" value="${esc(c.cI??"")}"></div><div><label for="cR">Resistance (Ω)</label><input id="cR" inputmode="decimal" value="${esc(c.cR??"330")}"></div></div><div class="out" id="ohmOut"></div></div>`;
 if(k==="led")return `<div class="tool"><h4>LED resistor calculator</h4><div class="fields"><div><label for="lS">Supply (V)</label><input id="lS" inputmode="decimal" value="${esc(c.lS??"3.3")}"></div><div><label for="lF">LED forward voltage (V)</label><input id="lF" inputmode="decimal" value="${esc(c.lF??"2.0")}"></div><div><label for="lI">Current (mA)</label><input id="lI" inputmode="decimal" value="${esc(c.lI??"8")}"></div></div><div class="out" id="ledOut"></div></div>`;
 if(k==="rcode"){const opts=(sel,list)=>list.map((n,i)=>`<option value="${i}"${String(i)===String(sel)?" selected":""}>${n}</option>`).join("");
  return `<div class="tool"><h4>Colour code decoder</h4><div class="fields"><div><label for="rc1">Band 1</label><select id="rc1">${opts(c.rc1??1,RC)}</select></div><div><label for="rc2">Band 2</label><select id="rc2">${opts(c.rc2??0,RC)}</select></div><div><label for="rc3">Multiplier</label><select id="rc3">${opts(c.rc3??2,RC.slice(0,8))}</select></div><div><label for="rc4">Tolerance</label><select id="rc4">${opts(c.rc4??0,["gold ±5%","silver ±10%","brown ±1%"])}</select></div></div><div class="bands" id="rcBands"></div><div class="out" id="rcOut"></div></div>`}
 if(k==="chips")return `<div class="tool"><h4>The ESP family at a glance</h4><table class="stack"><thead><tr><th>Chip</th><th>CPU</th><th>Radio</th><th>Good to know</th></tr></thead><tbody>${CHIPS.map(r=>`<tr class="${r[0]===CHIPMAP[state.board]?"me":""}"><td><b>${r[0]}</b></td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join("")}</tbody></table><p class="small" style="margin:10px 0 0">Highlighted: your board. C2, C5 and P4 are newer or specialised, so check Arduino core support before buying.</p></div>`;
 if(k==="pins"){const rows=[["Main LED",b.LED,b.LEDNOTE],["Second LED (external)",b.LED2,"through 220 Ω to GND"],["Button",b.BTN,"to GND, INPUT_PULLUP"],["Buzzer",b.BUZ,"passive buzzer"],["I2C SDA / SCL",b.SDA+" / "+b.SCL,b.OLED||"any free pins work with Wire.begin(SDA, SCL)"],["DHT22 / 1-Wire data",b.DHT,"with pull-up"],["Analog input",b.ADC,"0–"+b.ADCMAX],["Touch",b.TOUCH||"none",b.TOUCH?"touchRead()":"this chip has no touch"],["Boot button",b.BOOT,"usable as input after boot"]];
  return `<div class="tool"><h4>${esc(b.NAME)} pins used in this course</h4><table class="stack"><thead><tr><th>Role</th><th>GPIO</th><th>Notes</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${esc(r[0])}</td><td><b>${esc(r[1])}</b></td><td>${esc(r[2])}</td></tr>`).join("")}</tbody></table><div class="plist"><div><b>Safe to use:</b> ${esc(b.SAFE)}</div><div><b>Boot (strapping):</b> ${esc(b.STRAP)}</div><div><b>Avoid:</b> ${esc(b.AVOID)}</div>${b.GPIOMAP?`<div><b>Labels → GPIO:</b> ${esc(b.GPIOMAP)}</div>`:""}</div><p class="small" style="margin:10px 0 0">Boards differ, so check a pinout picture for your exact model. Several lessons reuse the same pins: wire one lesson at a time.</p></div>`}
 return "";
}
const RC=["black","brown","red","orange","yellow","green","blue","violet","grey","white"];
const RCC=["#111","#7a4a1e","#d3262e","#f07f1a","#f5d21c","#2f9e44","#1f6fd1","#7c3aed","#8a8a8a","#f4f4f4"];
const STD=[10,12,15,18,22,27,33,39,47,56,68,82];
function nextStd(r){if(!(r>0))return null;let d=1;while(d*100<=r)d*=10;for(const m of[d/10,d,d*10])for(const s of STD){const v=s*m/10;if(v>=r-1e-9)return v}return null}
const fmtR=r=>r>=1e6?(+(r/1e6).toFixed(2))+" MΩ":r>=1000?(+(r/1000).toFixed(2))+" kΩ":(+r.toFixed(1))+" Ω";
function calc(){
 const n=id=>{const e=$(id);if(!e)return NaN;state.calc[id]=e.value;return parseFloat(String(e.value).replace(",","."))};
 if($("ohmOut")){const V=n("cV"),I=n("cI")/1000,R=n("cR");let t="Fill in two values";
  if(V>0&&R>0&&!(I>0))t="I = "+(+(V/R*1000).toFixed(2))+" mA · P = "+(+(V*V/R*1000).toFixed(1))+" mW";
  else if(V>0&&I>0&&!(R>0))t="R = "+fmtR(V/I)+" (use "+fmtR(nextStd(V/I))+")";
  else if(I>0&&R>0&&!(V>0))t="V = "+(+(I*R).toFixed(2))+" V";
  else if(V>0&&I>0&&R>0)t="Clear one field to solve for it";
  $("ohmOut").textContent=t}
 if($("ledOut")){const S=n("lS"),F=n("lF"),I=n("lI")/1000;let t="Fill in all three";
  if(S>0&&F>0&&I>0){if(S<=F)t="Supply must be higher than the LED's voltage";else{const r=(S-F)/I,s=nextStd(r);t="R = "+fmtR(r)+" → use "+fmtR(s)+" ("+(+((S-F)/s*1000).toFixed(1))+" mA)"}}
  $("ledOut").textContent=t}
 if($("rcOut")){const a=n("rc1"),b=n("rc2"),m=n("rc3"),tol=n("rc4");const v=(a*10+b)*10**m;
  $("rcOut").textContent=fmtR(v)+" "+["±5%","±10%","±1%"][tol];
  const cols=[RCC[a],RCC[b],RCC[m],["#c9a227","#b8b8b8","#7a4a1e"][tol]];
  $("rcBands").innerHTML=`<svg viewBox="0 0 240 60" width="240" height="60" role="img" aria-label="Resistor with the chosen bands"><line x1="0" y1="30" x2="240" y2="30" stroke="#999" stroke-width="4"/><rect x="40" y="12" width="160" height="36" rx="14" fill="#d9c8a8"/>${cols.map((c,i)=>`<rect x="${[62,84,106,168][i]}" y="12" width="12" height="36" fill="${c}"/>`).join("")}</svg>`}
}
const strip=c=>c.replace(/\/\*[\s\S]*?\*\//g,"").replace(/\/\/.*$/gm,"");
function runChecks(l){
 const code=state.code[l.id]??fill(l.ex.st||"");const s=strip(code);
 const out=l.ex.chk.map(([re,label,must=true])=>({label,ok:re.test(s)===must}));
 const bal=(a,b)=>s.split(a).length===s.split(b).length;
 out.push({label:"Braces { } and brackets ( ) are balanced",ok:bal("{","}")&&bal("(",")")});
 state.res[l.id]=out;if(out.every(r=>r.ok))award("code:"+l.id,15);save();
}
function codebox(id){return `<div class="codebox"><div class="cbtns"><button class="cp2" data-lab="${id}">▶ Run in Lab</button><button class="cp2" data-copy="${id}">Copy</button></div><pre><code id="${id}"></code></pre></div>`}

/* ---------- Lab ---------- */
let curLab=null;
function dropLab(){if(curLab){curLab.destroy();curLab=null}}
function labExpect(cfg){return (cfg.expect||[]).map(([k,p])=>{if(p==="3V3"||p===0)return [k,p];const v=fill(String(p));return [k,v==="A0"?17:+v]})}
function mountLab(host,key,cfg,fresh){
 dropLab();state.labs=state.labs||{};const sk=key+"@"+state.board,b=B();
 const saved=fresh?null:state.labs[sk];let circuit=saved&&saved.circuit,code=saved?saved.code:null;
 if(!circuit){circuit=Lab.preset(cfg.start||"blank",b,state.board);
  if(cfg.unwired)circuit.wires=[];
  if(cfg.broken){circuit.parts=circuit.parts.filter(p=>p.id==="r1"||p.id==="l1");circuit.wires=[{a:"B."+b.LED2,b:"l1.K"},{a:"l1.A",b:"B.GND"}]}}
 if(code==null)code=fill(cfg.code||"");
 const exp=labExpect(cfg);
 curLab=Lab.mount(host,{attachAC,board:()=>state.board,boards:{[state.board]:b},circuit,code,expect:exp,
  save:d=>{state.labs[sk]=d;save()},
  goals:cfg.goals&&cfg.goals.map(g=>({t:fill(g.t),f:c=>g.k==="wired"?c.wired(exp):g.k==="litSafe"?c.lit()&&c.safe():c[g.k](g.n)})),
  answer:cfg.answer&&{circuit:Lab.preset(cfg.answer.preset,b,state.board),code:fill(cfg.answer.code),why:fill(cfg.answer.why||"")},
  onPass:()=>{if(!state.awards["lab:"+key]){award("lab:"+key,30);toast("All goals done! +30 XP")}save();renderBar()}});
}
function renderLabPage(){
 let h=`<section class="phead" style="--pc:#4f46e5"><div class="in"><button class="back" data-home>← Learning tree</button><div class="phrow"><span class="bigico">LAB</span><div><h1>Circuit Lab</h1><p>Your sandbox: build any circuit on the ${esc(B().NAME)}, write code and run it. Use "Slow" speed to watch each line light up as it runs. For guided tasks, open the <button class="inl" data-path="lab">Circuit Lab path</button>.</p></div></div></div></section><div class="labpage" id="labHost"></div>`;
 $("view").innerHTML=h;
 if(state.labFree){const code=state.labFree.code;delete state.labFree;state.labs=state.labs||{};state.labs["free@"+state.board]={circuit:Lab.preset(Lab.guessPreset(code),B(),state.board),code};save()}
 mountLab($("labHost"),"free",{start:"led",code:"const int LED = "+B().LED2+";\n\nvoid setup() {\n  pinMode(LED, OUTPUT);\n}\n\nvoid loop() {\n  digitalWrite(LED, HIGH);\n  delay(500);\n  digitalWrite(LED, LOW);\n  delay(500);\n}\n"});
}
function diffLines(a,b){const A=a.replace(/\s+$/,"").split("\n"),Bv=b.replace(/\s+$/,"").split("\n"),n=A.length,m=Bv.length,norm=x=>x.trim().replace(/\s+/g," ");
 const L=Array.from({length:n+1},()=>new Int32Array(m+1));for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)L[i][j]=norm(A[i])===norm(Bv[j])?L[i+1][j+1]+1:Math.max(L[i+1][j],L[i][j+1]);
 const out=[];let i=0,j=0;while(i<n&&j<m){if(norm(A[i])===norm(Bv[j])){out.push([" ",Bv[j]]);i++;j++}else if(L[i+1][j]>=L[i][j+1])out.push(["-",A[i++]]);else out.push(["+",Bv[j++]])}while(i<n)out.push(["-",A[i++]]);while(j<m)out.push(["+",Bv[j++]]);return out}
function fixBox(l){const e=l.ex,id=l.id,code=state.code[id]??fill(e.st||"");let h=`<div class="fixbox"><h4>Answer &amp; corrections</h4>`;
 if(e.chk){const s=strip(code);const bad=e.chk.filter(([re,label,must=true])=>re.test(s)!==must);h+=bad.length?`<p>What's still missing or wrong:</p><ul class="probs">${bad.map(([,label,must=true])=>`<li>${must?"Missing: ":"Remove: "}${esc(label)}</li>`).join("")}</ul>`:`<p>All the key pieces are there.</p>`;
  const err=Sim.check(code);if(err)h+=`<p class="ebad">Line ${err.line}: ${esc(err.message)}</p>`}
 if(e.sol){const d=diffLines(code,fill(e.sol));h+=`<p class="small">Compared with the answer: <b class="dm">−</b> lines are yours to remove or change, <b class="dp">+</b> lines are what the answer has.</p><pre class="diff">${d.map(([k,t])=>`<span class="d${k==="+"?"p":k==="-"?"m":"s"}">${k} ${esc(t)}</span>`).join("\n")}</pre><div class="row">${e.chk?`<button class="btn ghost sm" data-usesol>Use the answer code</button>`:""}<button class="btn ghost sm" data-lab="solCode2">Run the answer in the Lab</button></div><pre hidden id="solCode2"></pre>`}
 if(e.ans)h+=`<div class="body">${fill(e.ans)}</div>`;
 return h+`</div>`}

/* ---------- Lesson ---------- */
/* ---------- Practice (generated from each lesson's code) ---------- */
function rng(seed){let x=0;for(const c of seed)x=(x*31+c.charCodeAt(0))>>>0;return ()=>{x=(x*1664525+1013904223)>>>0;return x/4294967296}}
const GROUPS=[["pinMode","digitalWrite","digitalRead","analogRead","analogWrite","delay","millis","tone"],["HIGH","LOW","OUTPUT","INPUT","INPUT_PULLUP"],["int","float","bool","String","unsigned long","byte"],["for","while","if","return","switch"],["Serial.begin","Serial.print","Serial.println","Serial.printf"],["==","!=","<=",">=","+=","++"]];
const reEsc=w=>w.replace(/[.+*?^$()|[\]\\]/g,"\\$&");
function simpleBody(lines){
 const starts=[];lines.forEach((ln,i)=>{const m=ln.match(/^(?:void|int|float|bool|String)\s+(\w+)\s*\([^)]*\)\s*\{\s*$/);if(m)starts.push({i,fn:m[1]})});
 starts.sort((x,y)=>(y.fn==="loop")-(x.fn==="loop")||(y.fn==="setup")-(x.fn==="setup"));
 for(const st of starts){const body=[];let ok=true;
  for(let k=st.i+1;k<lines.length;k++){const ln=lines[k];if(/^\}\s*$/.test(ln))break;const t=ln.trim();if(!t||t.startsWith("//"))continue;
   if(!/^  \S/.test(ln)||/[{}]\s*(\/\/.*)?$/.test(t)&&!/;\s*\}?\s*(\/\/.*)?$/.test(t)){ok=false;break}body.push(t.replace(/\s*\/\/.*$/,""))}
  if(ok&&body.length>=3&&body.length<=7){body.fn=st.fn;return body}}
 return null}
function pracItems(l){
 const pth=LP[l.id]&&LP[l.id].p;if(pth==="lab"||pth==="proj")return [];
 const src=l.code?fill(l.code):(l.ex&&l.ex.sol?fill(l.ex.sol):null);if(!src)return [];
 const R=rng(l.id),lines=src.split("\n"),items=[];
 const cand=[];lines.forEach((ln,i)=>{if(/^\s*(\/\/|#)/.test(ln))return;const code=ln.replace(/\/\/.*$/,"");GROUPS.forEach((g,gi)=>g.forEach(w=>{if(new RegExp("(^|[^\\w.])"+reEsc(w)+"(?![\\w])").test(code))cand.push({i,w,gi})}))});
 if(cand.length){const pri=cand.filter(c=>c.gi<=1);const pool=pri.length?pri:cand;const c=pool[Math.floor(R()*pool.length)];
  const opts=[c.w,...GROUPS[c.gi].filter(x=>x!==c.w).map(x=>[R(),x]).sort((p,q)=>p[0]-q[0]).map(p=>p[1]).slice(0,3)].map(x=>[R(),x]).sort((p,q)=>p[0]-q[0]).map(p=>p[1]);
  const from=Math.max(0,c.i-2),to=Math.min(lines.length,c.i+3);items.push({type:"blank",lines:lines.slice(from,to),at:c.i-from,word:c.w,opts})}
 const body=simpleBody(lines);
 if(body){let sh=body.map((t,i)=>i);for(let k=0;k<8;k++){sh=sh.map(v=>[R(),v]).sort((p,q)=>p[0]-q[0]).map(p=>p[1]);if(sh.some((v,i)=>body[v]!==body[i]))break}items.push({type:"order",fn:body.fn,lines:[...body],shuffled:sh})}
 return items}
function pracHtml(l,it,k){const key=l.id+":"+k,st=(state.pr=state.pr||{})[key]||{};
 if(it.type==="blank"){const ans=st.pick;
  const code=it.lines.map((ln,j)=>{if(j!==it.at)return esc(ln);const m=ln.match(new RegExp("(^|[^\\w.])"+reEsc(it.word)+"(?![\\w])"));const p=m.index+m[1].length;return esc(ln.slice(0,p))+(ans!=null?`<span class="blank ${it.opts[ans]===it.word?"ok":"bad"}">${esc(it.word)}</span>`:`<span class="blank">______</span>`)+esc(ln.slice(p+it.word.length))}).join("\n");
  return `<h3>Fill in the blank</h3><p>Which one completes this code?</p><pre class="pcode">${code}</pre><div class="popts">${it.opts.map((o,j)=>`<button class="opt${ans!=null?(o===it.word?" right":j===ans?" wrong":""):""}" data-pblank="${k}" data-o="${j}" ${ans!=null?"disabled":""}><code>${esc(o)}</code></button>`).join("")}</div>${ans!=null?`<p class="why"><b>${it.opts[ans]===it.word?"Correct.":"Not quite."}</b> The answer is <code>${esc(it.word)}</code>. <button class="btn ghost sm" data-pretry="${k}">Try again</button></p>`:""}`}
 const seq=st.seq||[],left=it.shuffled.filter(i=>!seq.includes(i));
 return `<h3>Put the lines in order</h3><p>Rebuild the inside of <code>${esc(it.fn)}()</code>: tap the lines in the right order. Tap a placed line to remove it.</p>
 <div class="ordbox"><div class="small">${esc(it.fn)}() {</div>${seq.map((i,n)=>`<button class="ordl placed${st.res?(it.lines[i]===it.lines[n]?" ok":" bad"):""}" data-unplace="${k}" data-i="${i}"><span>${n+1}</span><code>${esc(it.lines[i])}</code></button>`).join("")||`<p class="small" style="margin:6px 0">Tap lines below…</p>`}<div class="small">}</div></div>
 <div class="ordpool">${left.map(i=>`<button class="ordl" data-place="${k}" data-i="${i}"><code>${esc(it.lines[i])}</code></button>`).join("")}</div>
 <div class="row"><button class="btn" data-pchk="${k}" ${seq.length<it.lines.length?"disabled":""}>Check order</button><button class="btn ghost sm" data-preset="${k}">Reset</button>${st.res==="bad"?`<button class="btn ghost sm" data-pshow="${k}">Show the right order</button>`:""}</div>
 ${st.res==="ok"?`<p class="why"><b>Correct!</b> That's the order the code runs in.</p>`:st.res==="bad"?`<p class="why"><b>Not yet.</b> The red lines are in the wrong place. Think about what has to happen first.</p>`:""}`}

/* ---------- Autocomplete ---------- */
const ACFN=["pinMode","digitalWrite","digitalRead","analogRead","analogWrite","analogReadResolution","delay","delayMicroseconds","millis","micros","tone","noTone","map","constrain","random","abs","min","max","sizeof","Serial.begin","Serial.print","Serial.println","Serial.printf","Serial.available","Serial.read","Serial.readStringUntil","Serial.parseInt","display.begin","display.clearDisplay","display.display","display.setCursor","display.setTextSize","display.setTextColor","display.print","display.println","display.drawRect","display.fillRect","display.drawCircle","display.fillCircle","display.drawLine","Wire.begin","attach","write","setup","loop"];
const ACW=[...ACFN,"OUTPUT","INPUT","INPUT_PULLUP","HIGH","LOW","LED_BUILTIN","unsigned","long","const","int","float","bool","String","void","byte","true","false","for","while","if","else","return","switch","case","break","default","continue","static","SSD1306_WHITE","SSD1306_SWITCHCAPVCC","Servo","enum"];
const ACSET=new Set(ACFN);
function attachAC(ta,bar){if(!ta||!bar)return;let sug=[],pre="";
 const draw=()=>{bar.innerHTML=sug.length?sug.map((w,i)=>`<button type="button" class="acb" data-ac="${i}">${esc(w)}${ACSET.has(w)?"()":""}</button>`).join("")+`<span class="small">Tab = first</span>`:`<span class="small">Suggestions appear as you type</span>`};
 const update=()=>{const v=ta.value,c=ta.selectionStart;const m=v.slice(0,c).match(/[A-Za-z_][\w.]*$/);pre=m?m[0]:"";if(pre.length<2){sug=[];draw();return}
  const own=v.match(/\b[A-Za-z_]\w{2,}\b/g)||[];const lp=pre.toLowerCase();
  sug=[...new Set([...ACW,...own])].filter(w=>w!==pre&&w.toLowerCase().startsWith(lp)).sort((a,b)=>(b.startsWith(pre)-a.startsWith(pre))||a.length-b.length).slice(0,6);draw()};
 const accept=i=>{const w=sug[i];if(!w)return;const c=ta.selectionStart;ta.setRangeText(ACSET.has(w)?w+"(":w,c-pre.length,c,"end");sug=[];draw();ta.dispatchEvent(new Event("input",{bubbles:true}));ta.focus()};
 ta.addEventListener("input",update);ta.addEventListener("click",()=>{sug=[];draw()});
 ta.addEventListener("keydown",e=>{if(e.key==="Tab"&&sug.length&&!e.shiftKey){e.preventDefault();e.stopImmediatePropagation();accept(0)}else if(e.key==="Escape"&&sug.length){sug=[];draw()}},true);
 bar.addEventListener("pointerdown",e=>{const b=e.target.closest("[data-ac]");if(b){e.preventDefault();accept(+b.dataset.ac)}});
 draw()}

/* ---------- Lesson ---------- */
function quizHtml(l,id){const q=l.q,qa=state.quiz[id];return `<div class="quiz"><p>${fill(q.q)}</p>${q.code?`<pre><code id="qCode"></code></pre>`:""}${q.o.map((o,k)=>`<button class="opt${qa!=null?(k===q.a?" right":k===qa?" wrong":""):""}" data-q="${k}" ${qa!=null?"disabled":""}>${esc(fill(o))}</button>`).join("")}${qa!=null?`<div class="why"><b>${qa===q.a?"Correct.":"Not quite."}</b> ${q.why} <button class="btn ghost sm" data-qreset>Try again</button></div>`:""}</div>`}
function exHtml(l,id,pid){const e=l.ex,h=state.hints[id]||0,showSol=state.sol[id],all=h>=e.hints.length,res=state.res[id];
 let html=`<h3>${pid==="proj"?"Build it":e.chk?"Write the code yourself":"Your turn"}</h3><div class="ex"><p class="task">${fill(e.task)}</p>`;
 if(e.chk){html+=`<label class="small" for="ed">Write the full sketch here. Run it in the Lab, then upload it from the Arduino IDE.</label><textarea class="ed" id="ed" spellcheck="false" autocapitalize="off" autocomplete="off"></textarea><div class="acbar" id="acbar"></div><div class="row"><button class="btn" data-check>Check my code</button><button class="btn ghost" data-lab="ed">▶ Run in Lab</button><button class="btn ghost" data-fix>Answer &amp; fix my code</button><button class="btn ghost" data-copy="ed">Copy</button><button class="btn ghost" data-reset>Reset</button></div>`;
  if(res){const ok=res.every(r=>r.ok);html+=`<ul class="checks">${res.map(r=>`<li class="${r.ok?"y":"n"}">${esc(r.label)}</li>`).join("")}</ul>${ok?`<p style="margin:8px 0 0"><b>All checks pass.</b> Run it in the Lab or upload it to your board.</p>`:""}`}}
 html+=`${e.hints.slice(0,h).map((t,k)=>`<div class="hint"><b>Hint ${k+1}.</b> ${fill(t)}</div>`).join("")}<div class="row">${!all?`<button class="btn ghost" data-hint>${h?"One more hint":"Show a hint"}</button><span class="small">${e.hints.length-h} hint${e.hints.length-h>1?"s":""} before the answer</span>`:showSol?"":`<button class="btn ghost" data-sol>Show the answer</button><span class="small">Give it one more go first?</span>`}</div>`;
 if(state.fix[id])html+=fixBox(l);
 if(!e.chk&&!state.fix[id]&&!showSol)html+=`<div class="row"><button class="btn ghost sm" data-fix>Just show me the answer</button></div>`;
 if(showSol&&!state.fix[id])html+=`<div class="sec" style="margin-top:16px"><h3 style="font-size:20px">Answer</h3>${e.sol?codebox("solCode"):""}${e.ans?`<div class="body">${fill(e.ans)}</div>`:""}</div>`;
 return html+`</div>`}
function lessonSteps(l,id,pid,p,i){
 const b=B(),steps=[];let learn="";
 if(!unlocked(id))learn+=`<div class="na-banner">You skipped ahead: this lesson unlocks after the previous one. That's fine if you already know the basics.</div>`;
 if(lacks(l))learn+=`<div class="na-banner">Your ${esc(b.NAME)} ${NEED[l.need]}</div>`;
 learn+=`<div class="body">${fill(l.body,false)}</div>`;if(l.tool)learn+=tool(l.tool);
 steps.push({t:"Learn",h:learn});
 if(l.code)steps.push({t:"Example",h:`<h3>Example code</h3>${codebox("mainCode")}<p class="small">Press ▶ Run in Lab and choose "Slow" speed to watch it run line by line.</p>`});
 if(l.lab)steps.push({t:"Build",h:`<h3>Build it in the Lab</h3><div id="labHost"></div><div class="row"><button class="btn ghost sm" data-labreset>Start this lab over</button></div>`});
 if(l.q)steps.push({t:"Check",h:`<h3>Quick check</h3>${quizHtml(l,id)}`});
 pracItems(l).forEach((it,k)=>steps.push({t:"Practice",h:pracHtml(l,it,k)}));
 if(l.ex)steps.push({t:l.ex.chk?"Code it":"Your turn",h:exHtml(l,id,pid)});
 const next=p.ls[i+1],dn=state.done[id];
 steps.push({t:"Finish",h:dn?`<div class="donebox big"><h3>Lesson complete!</h3>${next?`<button class="btn" data-go="${next}">Next: ${esc(LESSONS[next].t)} →</button>`:`<button class="btn" data-path="${pid}">Path complete! Back to the path</button>`}<button class="btn ghost" data-undone>Mark as not done</button></div>`:`<div class="donebox big"><h3>Nice work.</h3><p>Ready to finish this lesson?</p><button class="btn big" data-done>Complete lesson · +20 XP</button></div>`});
 return steps}
function renderLesson(id){
 const l=LESSONS[id],{p:pid,i}=LP[id],p=PBY[pid],b=B();
 state.cur=id;state.lastPath=pid;save();dropLab();
 const steps=lessonSteps(l,id,pid,p,i),focus=state.focus!==false;
 state.step=state.step||{};const cur=Math.min(state.step[id]||0,steps.length-1);
 let html=`<div class="lwrap${l.lab?" wide":""}${focus?" focus":""}" style="--pc:${p.color}">`;
 if(focus){
  html+=`<div class="ftop"><button class="fx" data-path="${pid}" aria-label="Close lesson">✕</button><div class="fprog" id="fprog">${steps.map((s,k)=>`<i class="${k<cur?"d":""}${k===cur?" c":""}" title="${s.t}"></i>`).join("")}</div><button class="btn ghost sm" data-focus="0" title="Show the whole lesson on one page">Scroll view</button></div>
  <div class="crumb">${esc(p.name)} · lesson ${i+1} of ${p.ls.length}</div><h2>${esc(l.t)}</h2>`;
  html+=steps.map((s,k)=>`<section class="fstep${k===cur?" on":""}" data-si="${k}"><div class="steplbl">${s.t} · step ${k+1} of ${steps.length}</div>${s.h}</section>`).join("");
  html+=`<div class="fnav"><button class="btn ghost" data-fprev ${cur===0?"disabled":""}>← Back</button><button class="btn big" data-fnext>${cur===steps.length-1?"Back to path":"Next →"}</button></div>`;
 }else{
  html+=`<div class="ltop"><button class="back" data-path="${pid}">← ${esc(p.name)}</button><div class="segs">${p.ls.map((x,k)=>`<i class="${state.done[x]?"d":""}${k===i?" c":""}"></i>`).join("")}</div><button class="btn ghost sm" data-focus="1">Focus mode</button></div>
  <div class="crumb">Lesson ${i+1} of ${p.ls.length} · ${esc(p.name)}</div><h2>${esc(l.t)}</h2><div class="meta">About ${l.min} min · code shown for ${esc(b.NAME)}</div>`;
  html+=steps.map((s,k)=>k===0?s.h:`<div class="sec">${s.h}</div>`).join("");
  const prev=p.ls[i-1];html+=`<div class="foot"><div class="row">${prev?`<button class="btn ghost" data-go="${prev}">← ${esc(LESSONS[prev].t)}</button>`:""}<button class="btn ghost" data-path="${pid}">Back to path</button></div></div>`;
 }
 html+=`</div>`;
 $("view").innerHTML=html;document.body.classList.toggle("focusing",focus);
 if(l.code)$("mainCode").textContent=fill(l.code);
 if(l.q&&l.q.code&&$("qCode"))$("qCode").textContent=l.q.code;
 if($("solCode")&&l.ex&&l.ex.sol)$("solCode").textContent=fill(l.ex.sol);
 if(l.ex&&l.ex.chk&&$("ed")){$("ed").value=state.code[id]??fill(l.ex.st||"");attachAC($("ed"),$("acbar"))}
 if($("solCode2"))$("solCode2").textContent=fill(l.ex.sol);
 if(l.lab)mountLab($("labHost"),id,l.lab);
 calc();
}
function setStep(id,k){const secs=document.querySelectorAll(".fstep");if(!secs.length)return;k=Math.max(0,Math.min(secs.length-1,k));state.step[id]=k;save();
 secs.forEach((s,j)=>s.classList.toggle("on",j===k));document.querySelectorAll("#fprog i").forEach((d,j)=>d.className=(j<k?"d":"")+(j===k?" c":""));
 const pb=document.querySelector("[data-fprev]"),nb=document.querySelector("[data-fnext]");if(pb)pb.disabled=k===0;if(nb)nb.textContent=k===secs.length-1?"Back to path":"Next →";window.scrollTo(0,0)}

/* ---------- Daily warm-up ---------- */
function reviewSet(){const done=Object.keys(LP).filter(id=>state.done[id]&&LESSONS[id].q);const pool=done.length>=3?done:Object.keys(LP).filter(id=>LESSONS[id].q&&LP[id].i<4);const R=rng(today()+"r");const pick=[];let n=0;while(pick.length<3&&n++<200){const x=pool[Math.floor(R()*pool.length)];if(!pick.includes(x))pick.push(x)}return pick}
function renderReview(){
 if(!state.rev||state.rev.date!==today())state.rev={date:today(),i:0,ans:[]};const r=state.rev,set=reviewSet();
 let h=`<div class="lwrap focus"><div class="ftop"><button class="fx" data-home aria-label="Close">✕</button><div class="fprog">${set.map((x,k)=>`<i class="${k<r.i?"d":""}${k===r.i?" c":""}"></i>`).join("")}</div></div>`;
 if(r.i>=set.length){const ok=r.ans.filter(Boolean).length;h+=`<div class="donebox big"><h3>Warm-up done: ${ok} of ${set.length} right</h3><p>${ok===set.length?"Perfect. Your brain is warmed up.":"Good effort. Missed ones come back on other days."}</p><button class="btn big" data-home>Back to my tree</button></div>`}
 else{const id=set[r.i],l=LESSONS[id],q=l.q,a=r.ans[r.i];const qa=a==null?null:r.pick;
  h+=`<div class="crumb">Daily warm-up · question ${r.i+1} of ${set.length}</div><h2>From: ${esc(l.t)}</h2><div class="quiz"><p>${fill(q.q)}</p>${q.code?`<pre><code id="qCode"></code></pre>`:""}${q.o.map((o,k)=>`<button class="opt${a!=null?(k===q.a?" right":k===qa?" wrong":""):""}" data-rq="${k}" ${a!=null?"disabled":""}>${esc(fill(o))}</button>`).join("")}${a!=null?`<div class="why"><b>${a?"Correct.":"Not quite."}</b> ${q.why}</div>`:""}</div>
  <div class="fnav"><span></span><button class="btn big" data-rnext ${a==null?"disabled":""}>${r.i===set.length-1?"Finish":"Next →"}</button></div>`;
  $("view").innerHTML=h+"</div>";if(q.code)$("qCode").textContent=q.code;document.body.classList.add("focusing");return}
 $("view").innerHTML=h+"</div>";document.body.classList.add("focusing");
}

/* ---------- Settings ---------- */
function applySettings(){const r=document.documentElement,t=state.theme||"auto";
 if(t==="auto")r.removeAttribute("data-theme");else r.dataset.theme=t==="calm"?"dark":t;
 r.toggleAttribute("data-calm",t==="calm");r.style.setProperty("--z",state.size||1);r.classList.toggle("still",!!state.still);
 if($("setTheme"))$("setTheme").value=t;if($("setSize"))$("setSize").value=String(state.size||1);if($("setStill"))$("setStill").checked=!!state.still;if($("setFocus"))$("setFocus").checked=state.focus!==false}

/* ---------- Routing ---------- */
function route(){
 const h=location.hash.slice(1);renderBar();applySettings();document.body.classList.remove("focusing");
 if(h.startsWith("path-")&&PBY[h.slice(5)]){dropLab();renderPath(h.slice(5))}
 else if(h==="lab"){dropLab();renderLabPage()}
 else if(h==="review"){dropLab();renderReview()}
 else if(LESSONS[h]&&LP[h])renderLesson(h);
 else{dropLab();renderTree()}
}
function nav(hash){if(location.hash==="#"+hash)route();else location.hash=hash;window.scrollTo(0,0)}

document.addEventListener("click",e=>{
 const t=e.target.closest("button");if(!t)return;
 const id=state.cur,l=LESSONS[id];
 if(t.dataset.go){nav(t.dataset.go);return}
 if(t.dataset.path){nav("path-"+t.dataset.path);return}
 if(t.hasAttribute("data-home")||t.id==="homeBtn"){nav("tree");return}
 if(t.id==="labBtn"){nav("lab");return}
 if(t.dataset.focus!=null){state.focus=t.dataset.focus==="1";save();renderLesson(state.cur);return}
 if(t.hasAttribute("data-fnext")){const secs=document.querySelectorAll(".fstep");const k=(state.step[state.cur]||0)+1;if(k>=secs.length)nav("path-"+LP[state.cur].p);else setStep(state.cur,k);return}
 if(t.hasAttribute("data-fprev")){setStep(state.cur,(state.step[state.cur]||0)-1);return}
 if(t.dataset.rq!=null){const r=state.rev,set=reviewSet(),q=LESSONS[set[r.i]].q;r.pick=+t.dataset.rq;r.ans[r.i]=r.pick===q.a;save();renderReview();return}
 if(t.hasAttribute("data-rnext")){const r=state.rev;r.i++;r.pick=null;if(r.i>=3){award("review:"+today(),15);if(!state.days.includes(today()))state.days.push(today());renderBar()}save();renderReview();return}
 if(t.dataset.lab){const el=$(t.dataset.lab);if(!el)return;const code=el.tagName==="TEXTAREA"?el.value:el.textContent;state.labFree={code};save();nav("lab");return}
 if(t.id==="boardBtn"){const o=$("bpanel").classList.toggle("open");t.setAttribute("aria-expanded",o);return}
 if(t.dataset.board){state.board=t.dataset.board;state.res={};save();route();$("bpanel").classList.add("open");return}
 if(t.id==="pinBtn"){$("bpanel").classList.remove("open");nav("pins");return}
 if(!l)return;
 const prSet=(k,v)=>{state.pr=state.pr||{};state.pr[id+":"+k]=v;save();renderLesson(id)};
 const prGet=k=>(state.pr=state.pr||{})[id+":"+k]||{};
 if(t.dataset.pblank!=null){const k=+t.dataset.pblank,it=pracItems(l)[k],o=+t.dataset.o;if(it.opts[o]===it.word&&!prGet(k).tried)award("pr:"+id+":"+k,5);prSet(k,{pick:o,tried:1});return}
 if(t.dataset.pretry!=null){prSet(+t.dataset.pretry,{tried:1});return}
 if(t.dataset.place!=null){const k=+t.dataset.place,st=prGet(k);prSet(k,{seq:[...(st.seq||[]),+t.dataset.i],tried:st.tried});return}
 if(t.dataset.unplace!=null){const k=+t.dataset.unplace,st=prGet(k);prSet(k,{seq:(st.seq||[]).filter(x=>x!==+t.dataset.i),tried:st.tried});return}
 if(t.dataset.preset!=null){const k=+t.dataset.preset;prSet(k,{tried:prGet(k).tried});return}
 if(t.dataset.pchk!=null){const k=+t.dataset.pchk,it=pracItems(l)[k],st=prGet(k);const ok=st.seq.every((v,n)=>it.lines[v]===it.lines[n]);if(ok&&!st.tried)award("pr:"+id+":"+k,5);prSet(k,{seq:st.seq,res:ok?"ok":"bad",tried:1});return}
 if(t.dataset.pshow!=null){const k=+t.dataset.pshow,it=pracItems(l)[k];prSet(k,{seq:it.lines.map((x,n)=>n),res:"ok",tried:1});return}
 if(t.dataset.q!=null){const k=+t.dataset.q;if(!(("quiz:"+id) in state.awards)&&!state.quizTried?.[id]&&k===l.q.a)award("quiz:"+id,10);state.quizTried=Object.assign(state.quizTried||{},{[id]:1});state.quiz[id]=k;save();renderLesson(id);return}
 if(t.hasAttribute("data-qreset")){delete state.quiz[id];save();renderLesson(id);return}
 if(t.hasAttribute("data-hint")){state.hints[id]=(state.hints[id]||0)+1;save();renderLesson(id);return}
 if(t.hasAttribute("data-sol")){state.sol[id]=true;save();renderLesson(id);return}
 if(t.hasAttribute("data-check")){runChecks(l);renderBar();renderLesson(id);return}
 if(t.hasAttribute("data-fix")){state.fix[id]=!state.fix[id];if(state.fix[id])state.sol[id]=true;save();renderLesson(id);return}
 if(t.hasAttribute("data-usesol")){state.code[id]=fill(l.ex.sol);delete state.res[id];save();renderLesson(id);return}
 if(t.hasAttribute("data-labreset")){delete state.labs[id+"@"+state.board];save();mountLab($("labHost"),id,l.lab,true);return}
 if(t.hasAttribute("data-reset")){delete state.code[id];delete state.res[id];save();renderLesson(id);return}
 if(t.hasAttribute("data-done")){state.done[id]=true;award("done:"+id,20);if(!state.days.includes(today()))state.days.push(today());save();renderBar();renderLesson(id);return}
 if(t.hasAttribute("data-undone")){state.done[id]=false;save();renderBar();renderLesson(id);return}
 if(t.dataset.copy){const el=$(t.dataset.copy);const txt=el.tagName==="TEXTAREA"?el.value:el.textContent;const lbl=t.textContent;
  try{navigator.clipboard.writeText(txt).then(()=>{t.textContent="Copied";setTimeout(()=>t.textContent=lbl,1500)},()=>{t.textContent="Select & copy"})}catch(err){t.textContent="Select & copy"}}
});
document.addEventListener("click",e=>{if(!$("bpanel"))return;if(!e.target.closest("#bpanel")&&!e.target.closest("#boardBtn"))$("bpanel").classList.remove("open")});
document.addEventListener("input",e=>{
 if(e.target.closest(".lab"))return;
 if(e.target.closest(".tool")){calc();save()}
 if(e.target.id==="ed"&&!e.target.closest(".lab")){state.code[state.cur]=e.target.value;save()}
 if(e.target.id==="setTheme"){state.theme=e.target.value;save();applySettings();return}
 if(e.target.id==="setSize"){state.size=+e.target.value;save();applySettings();drawLinks();return}
 if(e.target.id==="setStill"){state.still=e.target.checked;save();applySettings();return}
 if(e.target.id==="setFocus"){state.focus=e.target.checked;save();if(LESSONS[location.hash.slice(1)])renderLesson(state.cur);return}
 if(e.target.id==="unlockAll"){state.unlockAll=e.target.checked;save();route();$("bpanel").classList.add("open")}
});
document.addEventListener("change",e=>{if(e.target.closest(".lab"))return;if(e.target.closest(".tool")){calc();save()}});
document.addEventListener("keydown",e=>{
 if(e.target.id==="ed"&&!e.target.closest(".lab")&&e.key==="Tab"&&!e.shiftKey){e.preventDefault();const t=e.target,a=t.selectionStart;t.setRangeText("  ",a,t.selectionEnd,"end");state.code[state.cur]=t.value;save()}
 if(e.key==="Escape")$("bpanel").classList.remove("open");
});
addEventListener("hashchange",()=>{route();window.scrollTo(0,0)});
const ro=new ResizeObserver(()=>{drawLinks();drawTrail()});ro.observe(document.body);

function start(d){
 load();
 if(d&&d.board)state=Object.assign(state,d);
 if(!BOARDS[state.board])state.board="8266";
 for(const id in state.done)if(state.done[id]&&LP[id]&&!state.awards["done:"+id])state.awards["done:"+id]=20;
 save();route();
 window.claude?.hot?.snapshot?.(()=>state);
}
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});

}
