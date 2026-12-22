/* ESP Path – a small Arduino C++ interpreter for the Circuit Lab.
   Runs a beginner-friendly subset: variables, arrays, functions, if/for/while/switch,
   Serial, GPIO, analog, PWM, tone, Servo and Adafruit_SSD1306. */
window.Sim=(()=>{
class SimErr extends Error{constructor(m,line){super(m);this.line=line}}
const BASE=new Set(["void","int","long","short","char","byte","bool","boolean","float","double","String","uint8_t","int8_t","uint16_t","int16_t","uint32_t","int32_t","uint64_t","int64_t","size_t","word","auto","Servo","Adafruit_SSD1306"]);
const QUAL=new Set(["const","static","volatile","constexpr","inline","unsigned","signed","IRAM_ATTR","ICACHE_RAM_ATTR","register","RTC_DATA_ATTR"]);
const UNSUP={struct:"structs",class:"classes",template:"templates",typedef:"typedef",namespace:"namespaces",using:"'using'",new:"new/delete",delete:"new/delete",goto:"goto",union:"unions",operator:"operators"};
const NOSIM=new Set(["WiFi","server","mqtt","http","client","bot","BLEDevice","LittleFS","prefs","Preferences","EEPROM","MDNS","ArduinoOTA","dht","bme","sensors","strip","ir","ws","esp_now_init","esp_now_send","xTaskCreate","configTime","configTzTime","attachInterrupt"]);
const OPS=["<<=",">>=","->","::","++","--","<<",">>","<=",">=","==","!=","&&","||","+=","-=","*=","/=","%=","&=","|=","^=","+","-","*","/","%","<",">","=","!","~","&","|","^","?",":",";",",",".","(",")","[","]","{","}"];
const CONST={HIGH:1,LOW:0,INPUT:0,OUTPUT:1,INPUT_PULLUP:2,INPUT_PULLDOWN:3,DEC:10,HEX:16,BIN:2,OCT:8,SSD1306_WHITE:1,SSD1306_BLACK:0,SSD1306_INVERSE:2,WHITE:1,BLACK:0,INVERSE:2,SSD1306_SWITCHCAPVCC:2,RISING:1,FALLING:2,CHANGE:3,NULL:0,nullptr:0,LSBFIRST:0,MSBFIRST:1};
const FCONST={PI:Math.PI,TWO_PI:2*Math.PI,HALF_PI:Math.PI/2,DEG_TO_RAD:Math.PI/180,RAD_TO_DEG:180/Math.PI,NAN:NaN};

/* ---------- Lexer ---------- */
function lexCore(src,defs){
 const out=[];let i=0,line=1;
 const push=(t,v,x)=>out.push(Object.assign({t,v,line},x));
 while(i<src.length){
  const c=src[i];
  if(c==="\n"){line++;i++;continue}
  if(c===" "||c==="\t"||c==="\r"){i++;continue}
  if(c==="/"&&src[i+1]==="/"){while(i<src.length&&src[i]!=="\n")i++;continue}
  if(c==="/"&&src[i+1]==="*"){let e=src.indexOf("*/",i+2);if(e<0)e=src.length-2;for(let k=i;k<e+2;k++)if(src[k]==="\n")line++;i=e+2;continue}
  if(c==="#"){let e=src.indexOf("\n",i);if(e<0)e=src.length;const ln=src.slice(i,e);
   const m=ln.match(/^#\s*define\s+([A-Za-z_]\w*)(\([^)]*\))?\s*(.*)$/);
   if(m){if(m[2])throw new SimErr("#define with parameters isn't supported in the Lab. Use a function instead.",line);defs[m[1]]=m[3].replace(/\/\/.*$/,"").trim()}
   i=e;continue}
  if(c==="R"&&src[i+1]==='"'){const m=src.slice(i,i+40).match(/^R"([^(\s"]*)\(/);if(m){const end=")"+m[1]+'"',s=i+m[0].length,e=src.indexOf(end,s);if(e<0)throw new SimErr("A raw string R\"( is never closed",line);const v=src.slice(s,e);push("str",v);line+=(v.match(/\n/g)||[]).length;i=e+end.length;continue}}
  if(/[0-9]/.test(c)||(c==="."&&/[0-9]/.test(src[i+1]||""))){
   const m=src.slice(i,i+60).match(/^(0[xX][0-9a-fA-F]+|0[bB][01]+|(?:\d+\.\d*|\.\d+|\d+)(?:[eE][+-]?\d+)?)([uUlLfF]*)/);
   const s=m[1];let v,f=false;
   if(/^0[xX]/.test(s))v=parseInt(s,16);else if(/^0[bB]/.test(s))v=parseInt(s.slice(2),2);else{v=Number(s);f=/[.eE]/.test(s)||/[fF]/.test(m[2])}
   push("num",v,{f});i+=m[0].length;continue}
  if(c==='"'||c==="'"){let j=i+1,s="";
   while(j<src.length&&src[j]!==c){if(src[j]==="\n")throw new SimErr("Text is missing its closing quote "+c,line);
    if(src[j]==="\\"){const n=src[j+1];s+=({n:"\n",t:"\t",r:"\r","0":"\0","\\":"\\",'"':'"',"'":"'"})[n]??n;j+=2}else s+=src[j++]}
   if(j>=src.length)throw new SimErr("Text is missing its closing quote "+c,line);
   if(c==='"')push("str",s);else push("num",s.charCodeAt(0)||0,{ch:true});i=j+1;continue}
  if(/[A-Za-z_]/.test(c)){const m=src.slice(i,i+80).match(/^[A-Za-z_]\w*/)[0];push("id",m);i+=m.length;continue}
  const op=OPS.find(o=>src.startsWith(o,i));
  if(!op)throw new SimErr(`Unexpected character '${c}'`,line);
  push("op",op);i+=op.length;
 }
 return {out,line};
}
function lex(src){
 const defs={};const {out,line}=lexCore(src,defs);const res=[];
 const expand=(t,d)=>{if(t.t==="id"&&defs[t.v]!==undefined&&d<8){lexCore(defs[t.v],{}).out.forEach(s=>{s.line=t.line;expand(s,d+1)})}else res.push(t)};
 out.forEach(t=>expand(t,0));
 res.push({t:"eof",v:"",line});return res;
}

/* ---------- Types ---------- */
function mkType(w,ptr,line,enums){
 const has=x=>w.includes(x);
 let k="i",bits=32,uns=has("unsigned"),lib=null;
 if(has("String"))k="s";
 else if(has("char")&&ptr)k="s";
 else if(has("float")||has("double"))k="f";
 else if(has("bool")||has("boolean"))k="b";
 else if(has("void")){if(ptr)throw new SimErr("Pointers aren't supported in the Lab yet",line);k="v"}
 else if(has("Servo")){k="o";lib="Servo"}
 else if(has("Adafruit_SSD1306")){k="o";lib="OLED"}
 else if(has("auto"))k="auto";
 else if(has("char")){k="c";bits=8}
 else if(has("byte")||has("uint8_t")){bits=8;uns=true}
 else if(has("int8_t"))bits=8;
 else if(has("uint16_t")||has("word")){bits=16;uns=true}
 else if(has("int16_t")||has("short"))bits=16;
 else if(has("uint32_t")||has("size_t"))uns=true;
 else if(has("uint64_t")){bits=64;uns=true}
 else if(has("int64_t")||w.filter(x=>x==="long").length>1)bits=64;
 if(ptr&&k!=="s")throw new SimErr("Pointers aren't supported in the Lab yet. They work on the real board.",line);
 return {k,bits,uns,lib,isConst:has("const")||has("constexpr"),isStatic:has("static"),name:w.filter(x=>x!=="static"&&x!=="volatile"&&x!=="IRAM_ATTR").join(" ")+(ptr?"*":"")};
}

/* ---------- Parser ---------- */
function parse(toks){
 let p=0;const typeNames=new Set(BASE),enums={};
 const pk=(o=0)=>toks[Math.min(p+o,toks.length-1)];
 const nx=()=>toks[p<toks.length-1?p++:p];
 const isOp=(v,o=0)=>{const t=pk(o);return t.t==="op"&&t.v===v};
 const isId=(v,o=0)=>{const t=pk(o);return t.t==="id"&&t.v===v};
 const fail=(m,t=pk())=>{throw new SimErr(m,t.line)};
 const eat=v=>{if(isOp(v))return nx();const prev=toks[p-1]||pk();
  if(v===";")fail("Missing ';' at the end of this line",prev);
  fail(`Expected '${v}'`+(pk().t==="eof"?" before the end of the code":` but found '${pk().v}'`),pk().t==="eof"?prev:pk())};
 const isTypeWord=t=>t.t==="id"&&(typeNames.has(t.v)||QUAL.has(t.v));
 function parseType(){const words=[],line=pk().line;while(isTypeWord(pk()))words.push(nx().v);
  let ptr=0,ref=false;while(isOp("*")){nx();ptr++}if(isOp("&")){nx();ref=true}
  return Object.assign(mkType(words,ptr,line,enums),{ref})}
 function isDeclStart(){if(!isTypeWord(pk()))return false;let o=0;while(isTypeWord(pk(o)))o++;const t=pk(o);return t.t==="id"||(t.t==="op"&&(t.v==="*"||t.v==="&"))}
 function parseInitList(){eat("{");const l={k:"list",items:[],line:pk().line};while(!isOp("}")){l.items.push(isOp("{")?parseInitList():parseAssign());if(!isOp(","))break;nx()}eat("}");return l}
 function parseDeclarators(ty){
  const items=[];
  do{const nt=nx();if(nt.t!=="id")fail("Expected a variable name",nt);
   if(UNSUP[nt.v])fail(`'${nt.v}' is a reserved word`,nt);
   const it={name:nt.v,dims:[],line:nt.line};
   while(isOp("[")){nx();it.dims.push(isOp("]")?null:parseExpr());eat("]")}
   if(isOp("=")){nx();it.init=isOp("{")?parseInitList():parseAssign()}
   else if(isOp("(")){nx();it.ctor=[];if(!isOp(")"))do{it.ctor.push(parseAssign())}while(isOp(",")&&nx());eat(")")}
   else if(isOp("{"))it.init=parseInitList();
   items.push(it)}while(isOp(",")&&nx());
  return {k:"decl",ty,items,line:items[0].line}}
 function parseEnum(){const t=nx();if(isId("class"))fail("enum class isn't supported in the Lab yet. Use a plain enum.");
  let name=null;if(pk().t==="id")name=nx().v;eat("{");let v=0;
  while(!isOp("}")){const n=nx();if(n.t!=="id")fail("Expected a name in the enum",n);if(isOp("=")){nx();const neg=isOp("-")?(nx(),-1):1;const num=nx();if(num.t!=="num")fail("Enum values must be numbers",num);v=neg*num.v}enums[n.v]=v++;if(!isOp(","))break;nx()}
  eat("}");if(name)typeNames.add(name);
  if(pk().t==="id"){return parseDeclarators(mkType([name||"int"],0,t.line))}
  eat(";");return null}
 function parseBlock(){const l=pk().line;eat("{");const body=[];while(!isOp("}")){if(pk().t==="eof")fail("A '{' is missing its closing '}'",toks[p-1]);body.push(parseStmt())}nx();return {k:"block",body,line:l}}
 function parseStmt(){
  const t=pk();
  if(isOp("{"))return parseBlock();
  if(isOp(";")){nx();return {k:"empty",line:t.line}}
  if(t.t==="id"){
   switch(t.v){
    case "if":{nx();eat("(");const c=parseExpr();eat(")");const a=parseStmt();let b=null;if(isId("else")){nx();b=parseStmt()}return {k:"if",c,a,b,line:t.line}}
    case "while":{nx();eat("(");const c=parseExpr();eat(")");return {k:"while",c,body:parseStmt(),line:t.line}}
    case "do":{nx();const body=parseStmt();if(!isId("while"))fail("Expected 'while' after do { }");nx();eat("(");const c=parseExpr();eat(")");eat(";");return {k:"dowhile",c,body,line:t.line}}
    case "for":{nx();eat("(");let init=null;
     if(isDeclStart()){const ty=parseType();
      if(pk().t==="id"&&isOp(":",1)){const name=nx().v;nx();const arr=parseExpr();eat(")");return {k:"forin",ty,name,arr,body:parseStmt(),line:t.line}}
      init=parseDeclarators(ty)}else if(!isOp(";"))init={k:"expr",e:parseExpr(),line:t.line};
     eat(";");const c=isOp(";")?null:parseExpr();eat(";");const step=isOp(")")?null:parseExpr();eat(")");
     return {k:"for",init,c,step,body:parseStmt(),line:t.line}}
    case "switch":{nx();eat("(");const e=parseExpr();eat(")");eat("{");const body=[],labels=[];
     while(!isOp("}")){if(pk().t==="eof")fail("switch is missing its closing '}'");
      if(isId("case")){nx();const v=parseCond();eat(":");labels.push({v,at:body.length})}
      else if(isId("default")){nx();eat(":");labels.push({v:null,at:body.length})}
      else body.push(parseStmt())}
     nx();return {k:"switch",e,body,labels,line:t.line}}
    case "return":{nx();const e=isOp(";")?null:parseExpr();eat(";");return {k:"return",e,line:t.line}}
    case "break":nx();eat(";");return {k:"break",line:t.line};
    case "continue":nx();eat(";");return {k:"continue",line:t.line};
    case "enum":{const d=parseEnum();return d||{k:"empty",line:t.line}}
    case "else":fail("'else' without an 'if' before it. Check your braces { }.");
   }
   if(UNSUP[t.v])fail(`${UNSUP[t.v]} aren't supported in the Lab simulator yet. Your code is fine for the real board.`);
  }
  if(isDeclStart()){const ty=parseType();const d=parseDeclarators(ty);eat(";");return d}
  const e=parseExpr();eat(";");return {k:"expr",e,line:t.line}}
 function parseExpr(){let e=parseAssign();while(isOp(",")){const t=nx();e={k:"comma",a:e,b:parseAssign(),line:t.line}}return e}
 const ASG=new Set(["=","+=","-=","*=","/=","%=","&=","|=","^=","<<=",">>="]);
 function parseAssign(){const a=parseCond();if(pk().t==="op"&&ASG.has(pk().v)){const t=nx();return {k:"asg",op:t.v,a,b:parseAssign(),line:t.line}}return a}
 function parseCond(){const c=parseBin(0);if(isOp("?")){const t=nx();const a=parseAssign();eat(":");const b=parseAssign();return {k:"cond",c,a,b,line:t.line}}return c}
 const PREC=[["||"],["&&"],["|"],["^"],["&"],["==","!="],["<",">","<=",">="],["<<",">>"],["+","-"],["*","/","%"]];
 function parseBin(l){if(l>=PREC.length)return parseUnary();let a=parseBin(l+1);while(pk().t==="op"&&PREC[l].includes(pk().v)){const t=nx();a={k:"bin",op:t.v,a,b:parseBin(l+1),line:t.line}}return a}
 function parseUnary(){const t=pk();
  if(t.t==="op"){
   if(["!","~","-","+"].includes(t.v)){nx();return {k:"un",op:t.v,a:parseUnary(),line:t.line}}
   if(t.v==="++"||t.v==="--"){nx();return {k:"pre",op:t.v,a:parseUnary(),line:t.line}}
   if(t.v==="&"){nx();return {k:"addr",a:parseUnary(),line:t.line}}
   if(t.v==="*")fail("Pointers aren't supported in the Lab yet");
   if(t.v==="("&&isTypeWord(pk(1))){let o=1;while(isTypeWord(pk(o)))o++;while(isOp("*",o))o++;if(isOp(")",o)){nx();const ty=parseType();eat(")");return {k:"cast",ty,a:parseUnary(),line:t.line}}}
  }
  if(isId("sizeof")){nx();eat("(");let e;if(isTypeWord(pk())&&isOp(")",1)){e={k:"sizeofT",ty:parseType()}}else e={k:"sizeof",a:parseExpr()};eat(")");e.line=t.line;return e}
  return parsePostfix()}
 function parsePostfix(){let e=parsePrimary();
  for(;;){const t=pk();
   if(isOp("(")){nx();const args=[];if(!isOp(")"))do{args.push(parseAssign())}while(isOp(",")&&nx());eat(")");e={k:"call",f:e,args,line:t.line}}
   else if(isOp("[")){nx();const i=parseExpr();eat("]");e={k:"idx",a:e,i,line:t.line}}
   else if(isOp(".")||isOp("->")){nx();const n=nx();if(n.t!=="id")fail("Expected a name after '.'",n);e={k:"mem",a:e,n:n.v,line:t.line}}
   else if(isOp("++")||isOp("--")){nx();e={k:"post",op:t.v,a:e,line:t.line}}
   else if(isOp("::"))fail("'::' isn't supported in the Lab simulator yet");
   else break}
  return e}
 function parsePrimary(){const t=nx();
  if(t.t==="num")return {k:"num",v:t.v,f:t.f,ch:t.ch,line:t.line};
  if(t.t==="str"){let s=t.v;while(pk().t==="str")s+=nx().v;return {k:"str",v:s,line:t.line}}
  if(t.t==="id"){if(t.v==="true"||t.v==="false")return {k:"num",v:t.v==="true"?1:0,b:true,line:t.line};
   if(UNSUP[t.v])fail(`${UNSUP[t.v]} aren't supported in the Lab simulator yet.`,t);
   return {k:"id",n:t.v,line:t.line}}
  if(t.t==="op"&&t.v==="("){const e=parseExpr();eat(")");return e}
  if(t.t==="op"&&t.v==="[")fail("Lambdas aren't supported in the Lab simulator yet",t);
  if(t.t==="eof")fail("The code ends too early. Is a '}' or ';' missing?",toks[p-2]||t);
  fail(`Unexpected '${t.v}'`,t)}
 /* top level */
 const prog={funcs:{},globals:[],enums};
 while(pk().t!=="eof"){
  if(isOp(";")){nx();continue}
  const t=pk();
  if(isId("enum")){const d=parseEnum();if(d){prog.globals.push(d);eat(";")}continue}
  if(t.t==="id"&&UNSUP[t.v])fail(`${UNSUP[t.v]} aren't supported in the Lab simulator yet. Your code is fine for the real board.`);
  if(!isTypeWord(t))fail(t.t==="id"?`'${t.v}' isn't a type the Lab knows. Outside functions you can only declare variables and functions.`:`Unexpected '${t.v}'`);
  const ty=parseType();const nm=pk();
  if(nm.t==="id"&&isOp("(",1)&&!ty.lib){
   nx();nx();const params=[];
   if(!isOp(")")){if(isId("void")&&isOp(")",1))nx();else do{const pt=parseType();let pn=null;if(pk().t==="id")pn=nx().v;let arr=false;while(isOp("[")){nx();if(!isOp("]"))parseExpr();eat("]");arr=true}if(isOp("="))fail("Default parameter values aren't supported in the Lab yet");params.push({ty:pt,name:pn,arr})}while(isOp(",")&&nx())}
   eat(")");
   if(isOp(";")){nx();continue}
   if(!isOp("{"))fail("Expected '{' to start the function body");
   const body=parseBlock();
   if(prog.funcs[nm.v]&&nm.v!=="setup"&&nm.v!=="loop")prog.funcs[nm.v].dup=true;
   if(prog.funcs[nm.v]&&(nm.v==="setup"||nm.v==="loop"))fail(`${nm.v}() is defined twice`,nm);
   prog.funcs[nm.v]={name:nm.v,ty,params,body,line:nm.line};
  }else{prog.globals.push(parseDeclarators(ty));eat(";")}
 }
 return prog;
}

/* ---------- Values ---------- */
const I=v=>({t:"i",v}),F=v=>({t:"f",v}),S=v=>({t:"s",v}),B=v=>({t:"b",v:v?1:0}),VOID={t:"v"};
const wrap=(n,bits,uns)=>{if(bits>=64)return n;const m=2**bits;n=((n%m)+m)%m;if(!uns&&n>=m/2)n-=m;return n};
const toInt=n=>Number.isFinite(n)?Math.trunc(n):0;
const fmtF=(v,d=2)=>Number.isNaN(v)?"nan":!Number.isFinite(v)?(v>0?"inf":"-inf"):v.toFixed(d);
const str=x=>x.t==="s"?x.v:x.t==="c"?String.fromCharCode(x.v):x.t==="f"?fmtF(x.v):x.t==="v"?"":String(x.v);
const sizeOfTy=ty=>ty.k==="f"?(/double/.test(ty.name)?8:4):ty.k==="c"||ty.k==="b"?1:ty.k==="i"?ty.bits/8:ty.k==="s"?12:4;
const arrBytes=a=>a.cells.length*(a.cells[0]&&a.cells[0].val.t==="a"?arrBytes(a.cells[0].val):sizeOfTy(a.el));
class Env{constructor(p){this.m=new Map();this.p=p}get(n){let e=this;while(e){const c=e.m.get(n);if(c)return c;e=e.p}return null}def(n,c){this.m.set(n,c)}}

/* ---------- Runner ---------- */
function create(src,hw,consts){
 const prog=parse(lex(src));
 if(!prog.funcs.setup)throw new SimErr("Every sketch needs a void setup() { } function",1);
 if(!prog.funcs.loop)throw new SimErr("Every sketch needs a void loop() { } function",1);
 const R={prog,hw,line:0,steps:0,slow:false,deadline:0,depth:0,inbuf:"",globals:new Env(null),statics:new Map(),loops:0,t0:performance.now(),pausedAt:null,wake:0,stepMs:0,done:false,error:null,restart:false};
 R.now=()=>((R.pausedAt??performance.now())-R.t0);
 const fail=(m,at)=>{throw new SimErr(m,at&&at.line||R.line)};
 const num=(x,at)=>{if(x.t==="s")fail("Text can't be used as a number here. Try .toInt() or .toFloat().",at);if(x.t==="a")fail("A whole array can't be used as a number. Use an item like arr[0].",at);if(x.t==="o")fail("This object can't be used as a number.",at);if(x.t==="v")fail("This function doesn't return a value.",at);return x.v};
 const truthy=x=>x.t==="s"||x.t==="a"||x.t==="o"?true:x.v!==0;
 function zero(ty){return ty.k==="s"?S(""):ty.k==="f"?F(0):ty.k==="b"?B(0):ty.k==="c"?{t:"c",v:0}:ty.k==="o"?null:I(0)}
 function coerce(ty,x,at){
  if(!ty||ty.k==="auto")return x;
  if(x.t==="v")fail("This function doesn't return a value, so it can't be stored.",at);
  switch(ty.k){
   case "s":if(x.t==="a")fail("Can't turn an array into text",at);return S(str(x));
   case "f":return F(num(x,at));
   case "b":return B(truthy(x));
   case "c":return {t:"c",v:wrap(toInt(num(x,at)),8,false)};
   case "i":return I(wrap(toInt(num(x,at)),ty.bits,ty.uns));
   case "v":return VOID;
  }
  return x}
 function idConst(e){const n=e.n;
  if(consts&&n in consts)return I(consts[n]);
  if(n in CONST)return I(CONST[n]);
  if(n in FCONST)return F(FCONST[n]);
  if(n in prog.enums)return I(prog.enums[n]);
  if(n==="Serial"||n==="Wire"||n==="ESP")return {t:"o",cls:n};
  if(NOSIM.has(n))fail(`'${n}' (WiFi, sensors libraries, files, tasks…) isn't simulated in the Lab yet. Test that part on the real board.`,e);
  const sim=[...(consts?Object.keys(consts):[]),...Object.keys(CONST),...R.globals.m.keys(),...Object.keys(prog.funcs),...(e.env?[...e.env]:[])].find(k=>k.toLowerCase()===n.toLowerCase());
  fail(`'${n}' was not declared.`+(sim?` Did you mean '${sim}'?`:" Check the spelling and capital letters, or declare it first."),e)}
 function* ref(e,env){
  if(e.k==="id"){const c=env.get(e.n);if(!c){if(consts&&e.n in consts||e.n in CONST)fail(`'${e.n}' is a built-in constant and can't be changed`,e);idConst(e)}
   return {get:()=>c.val,set:v=>{c.val=v},ty:c.ty,isConst:c.isConst,name:e.n,cell:c}}
  if(e.k==="idx"){const base=yield* ev(e.a,env);const i=num(yield* ev(e.i,env),e);
   if(base.t==="s")return {get:()=>({t:"c",v:base.v.charCodeAt(i)||0}),set:()=>fail("Changing one character of a String isn't supported in the Lab",e),ty:{k:"c",bits:8}};
   if(base.t!=="a")fail("Only arrays can use [ ]",e);
   if(!Number.isInteger(i)||i<0||i>=base.cells.length)fail(`Index ${i} is outside the array (valid: 0 to ${base.cells.length-1}). On a real board this reads garbage or crashes.`,e);
   const c=base.cells[i];return {get:()=>c.val,set:v=>{c.val=v},ty:c.val.t==="a"?{k:"a"}:c.ty,cell:c,name:"array item"}}
  fail("This can't be changed (it isn't a variable)",e)}
 function binop(op,a,b,e){
  if(a.t==="s"||b.t==="s"){const x=str(a),y=str(b);
   if(op==="+")return S(x+y);if(op==="==")return B(x===y);if(op==="!=")return B(x!==y);
   if(op==="<")return B(x<y);if(op===">")return B(x>y);if(op==="<=")return B(x<=y);if(op===">=")return B(x>=y);
   fail(`'${op}' doesn't work with text`,e)}
  const x=num(a,e),y=num(b,e),fl=a.t==="f"||b.t==="f";
  switch(op){
   case "+":return fl?F(x+y):I(x+y);case "-":return fl?F(x-y):I(x-y);case "*":return fl?F(x*y):I(x*y);
   case "/":if(!fl){if(y===0)fail("Division by zero! On the real board this crashes the chip.",e);return I(Math.trunc(x/y))}return F(x/y);
   case "%":if(fl)fail("% only works with whole numbers. Use fmod() for decimals.",e);if(y===0)fail("Division by zero (% 0)",e);return I(x%y);
   case "<":return B(x<y);case ">":return B(x>y);case "<=":return B(x<=y);case ">=":return B(x>=y);case "==":return B(x===y);case "!=":return B(x!==y);
   case "&":return I(x&y);case "|":return I(x|y);case "^":return I(x^y);case "<<":return I(y>=31?x*2**y:x<<y);case ">>":return I(x>>y);
  }
  fail("Unknown operator "+op,e)}
 function* ev(e,env){
  switch(e.k){
   case "num":return e.ch?{t:"c",v:e.v}:e.b?B(e.v):e.f?F(e.v):I(e.v);
   case "str":return S(e.v);
   case "id":{const c=env.get(e.n);if(c){if(c.val===undefined)fail(`'${e.n}' is used before it has a value`,e);return c.val}if(prog.funcs[e.n])fail(`'${e.n}' is a function: add () to call it`,e);const names=new Set();let en=env;while(en){for(const k of en.m.keys())names.add(k);en=en.p}return idConst(Object.assign({},e,{env:names}))}
   case "bin":{if(e.op==="&&"){const a=yield* ev(e.a,env);if(!truthy(a))return B(0);return B(truthy(yield* ev(e.b,env)))}
    if(e.op==="||"){const a=yield* ev(e.a,env);if(truthy(a))return B(1);return B(truthy(yield* ev(e.b,env)))}
    const a=yield* ev(e.a,env),b=yield* ev(e.b,env);return binop(e.op,a,b,e)}
   case "un":{const a=yield* ev(e.a,env);if(e.op==="!")return B(!truthy(a));const n=num(a,e);if(e.op==="-")return a.t==="f"?F(-n):I(-n);if(e.op==="+")return a;return I(~n)}
   case "pre":case "post":{const r=yield* ref(e.a,env);if(r.isConst)fail(`'${r.name}' is const, so it can't be changed`,e);const old=r.get();const nv=coerce(r.ty,{t:old.t==="f"?"f":"i",v:num(old,e)+(e.op==="++"?1:-1)},e);r.set(nv);return e.k==="pre"?nv:old}
   case "asg":{const r=yield* ref(e.a,env);if(r.isConst)fail(`'${r.name}' is const, so it can't be changed`,e);if(r.ty.k==="a")fail("You can't assign a whole array at once. Change one item at a time.",e);let v=yield* ev(e.b,env);if(e.op!=="=")v=binop(e.op.slice(0,-1),r.get(),v,e);const nv=coerce(r.ty,v,e);r.set(nv);return nv}
   case "cond":return truthy(yield* ev(e.c,env))?yield* ev(e.a,env):yield* ev(e.b,env);
   case "comma":yield* ev(e.a,env);return yield* ev(e.b,env);
   case "idx":{const r=yield* ref(e,env);return r.get()}
   case "mem":fail(`'.${e.n}' only works on objects like Serial, display or a String`,e);
   case "call":return yield* call(e,env);
   case "cast":return coerce(e.ty,yield* ev(e.a,env),e);
   case "sizeofT":return I(sizeOfTy(e.ty));
   case "sizeof":{if(e.a.k==="id"){const c=env.get(e.a.n);if(!c)idConst(e.a);return I(c.val.t==="a"?arrBytes(c.val):sizeOfTy(c.ty))}
    if(e.a.k==="idx"){const r=yield* ref(e.a,env);const v=r.get();return I(v.t==="a"?arrBytes(v):sizeOfTy(r.ty))}
    const v=yield* ev(e.a,env);return I(v.t==="f"?4:v.t==="c"?1:4)}
   case "addr":{if(e.a.k==="id"&&e.a.n==="Wire")return {t:"o",cls:"Wire"};const r=yield* ref(e.a,env);return {t:"ref",r}}
   case "list":fail("{ } lists only work when declaring an array",e);
  }
  fail("Unknown expression",e)}
 function* makeArray(ty,dims,init,env,at){
  const n=dims[0]??(init&&init.k==="list"?init.items.length:init&&init.k==="str"&&ty.k==="c"?init.v.length+1:null);
  if(n==null)fail("This array needs a size, or a { list } to count",at);
  if(n>4096)fail("That array is too big for the Lab (max 4096 items)",at);
  if(init&&init.k==="list"&&init.items.length>n)fail(`Too many values: the array holds ${n}`,at);
  const cells=[];
  for(let k=0;k<n;k++){const sub=init&&init.k==="list"?init.items[k]:undefined;
   if(dims.length>1)cells.push({ty:{k:"a"},val:yield* makeArray(ty,dims.slice(1),sub,env,at)});
   else cells.push({ty,val:sub!==undefined?coerce(ty,yield* ev(sub,env),at):init&&init.k==="str"&&ty.k==="c"?{t:"c",v:init.v.charCodeAt(k)||0}:zero(ty)})}
  return {t:"a",cells,el:ty,dims:dims.length}}
 function makeLib(lib,args){
  if(lib==="Servo")return {t:"o",cls:"Servo",pin:null,angle:90};
  const w=args[0]?args[0].v:128,h=args[1]?args[1].v:64;
  return {t:"o",cls:"OLED",w,h,buf:new Uint8Array(128*64),size:1,color:1,bg:-1,cx:0,cy:0,began:false,text:""}}
 function* decl(d,env){
  for(const it of d.items){
   if(d.ty.isStatic&&env!==R.globals&&R.statics.has(it)){env.def(it.name,R.statics.get(it));continue}
   if(env.m.has(it.name))fail(`'${it.name}' is declared twice in the same place`,it);
   let cell;
   if(d.ty.lib){const args=[];for(const a of it.ctor||[])args.push(yield* ev(a,env));cell={ty:d.ty,val:makeLib(d.ty.lib,args)}}
   else if(it.dims.length){const dims=[];for(const de of it.dims)dims.push(de?num(yield* ev(de,env),it):null);cell={ty:d.ty,val:yield* makeArray(d.ty,dims,it.init,env,it)}}
   else{let val;
    if(it.init){if(it.init.k==="list")fail("Use { } only for arrays",it);val=coerce(d.ty,yield* ev(it.init,env),it)}
    else if(it.ctor)val=it.ctor.length?coerce(d.ty,yield* ev(it.ctor[0],env),it):zero(d.ty);
    else val=zero(d.ty);
    const ty=d.ty.k==="auto"?{k:val.t==="f"?"f":val.t==="s"?"s":val.t==="b"?"b":"i",bits:32,name:"auto"}:d.ty;
    cell={ty,val}}
   cell.name=it.name;cell.isConst=d.ty.isConst;
   if(d.ty.isStatic&&env!==R.globals)R.statics.set(it,cell);
   env.def(it.name,cell)}}
 function* exec(s,env){
  if(s.k!=="block"){R.line=s.line;if(R.slow&&s.k!=="empty")yield {line:s.line};else if(++R.steps>=300){R.steps=0;if(performance.now()>R.deadline)yield {tick:1}}}
  switch(s.k){
   case "block":{const e=new Env(env);for(const st of s.body){const r=yield* exec(st,e);if(r)return r}return}
   case "empty":return;
   case "expr":yield* ev(s.e,env);return;
   case "decl":yield* decl(s,env);return;
   case "if":{if(truthy(yield* ev(s.c,env)))return yield* exec(s.a,env);if(s.b)return yield* exec(s.b,env);return}
   case "while":while(truthy(yield* ev(s.c,env))){const r=yield* exec(s.body,env);if(r==="brk")break;if(r&&r!=="cont")return r;if(++R.steps>=300){R.steps=0;if(performance.now()>R.deadline)yield {tick:1}}}return;
   case "dowhile":do{const r=yield* exec(s.body,env);if(r==="brk")break;if(r&&r!=="cont")return r}while(truthy(yield* ev(s.c,env)));return;
   case "for":{const e=new Env(env);if(s.init){if(s.init.k==="decl")yield* decl(s.init,e);else yield* ev(s.init.e,e)}
    for(;;){if(s.c&&!truthy(yield* ev(s.c,e)))break;const r=yield* exec(s.body,e);if(r==="brk")break;if(r&&r!=="cont")return r;if(s.step)yield* ev(s.step,e);if(++R.steps>=300){R.steps=0;if(performance.now()>R.deadline)yield {tick:1}}}return}
   case "forin":{const arr=yield* ev(s.arr,env);if(arr.t!=="a")fail("for ( : ) only loops over arrays",s);
    for(const c of arr.cells){const e=new Env(env);e.def(s.name,{ty:s.ty,val:s.ty.ref?c.val:coerce(s.ty,c.val,s),name:s.name});const r=yield* exec(s.body,e);if(r==="brk")break;if(r&&r!=="cont")return r}return}
   case "switch":{const v=yield* ev(s.e,env);let start=-1;
    for(const L of s.labels){if(L.v===null)continue;const lv=yield* ev(L.v,env);if(num(lv,s)===num(v,s)){start=L.at;break}}
    if(start<0){const d=s.labels.find(L=>L.v===null);if(d)start=d.at}
    if(start<0)return;const e=new Env(env);
    for(let k=start;k<s.body.length;k++){const r=yield* exec(s.body[k],e);if(r==="brk")break;if(r)return r}return}
   case "return":return {ret:s.e?yield* ev(s.e,env):VOID};
   case "break":return "brk";
   case "continue":return "cont";
  }
  fail("Unknown statement",s)}
 function* callUser(uf,argNodes,env,at){
  const need=uf.params.filter(p=>p.name!==null||true).length;
  if(argNodes.length!==need)fail(`${uf.name}() expects ${need} argument(s) but got ${argNodes.length}`,at);
  if(++R.depth>120)fail("Too many nested calls. Is a function calling itself forever?",at);
  const e=new Env(R.globals);
  for(let k=0;k<uf.params.length;k++){const pd=uf.params[k];
   if(pd.ty.ref){const r=yield* ref(argNodes[k],env);if(pd.name)e.def(pd.name,r.cell||{ty:pd.ty,val:r.get(),name:pd.name})}
   else{const v=yield* ev(argNodes[k],env);if(!pd.name)continue;
    if(v.t==="a"||pd.arr){if(v.t!=="a")fail(`${uf.name}() expects an array here`,at);e.def(pd.name,{ty:pd.ty,val:v,name:pd.name})}
    else e.def(pd.name,{ty:pd.ty,val:coerce(pd.ty,v,at),name:pd.name,isConst:pd.ty.isConst})}}
  const r=yield* exec(uf.body,e);R.depth--;
  if(uf.ty.k==="v")return VOID;
  const ret=r&&r.ret?r.ret:null;
  if(!ret||ret.t==="v")return zero(uf.ty);
  return coerce(uf.ty,ret,at)}
 const TYPECALL=new Set(["int","long","float","double","byte","bool","boolean","char","unsigned","uint8_t","int8_t","uint16_t","int16_t","uint32_t","int32_t","word"]);
 function* call(e,env){
  const f=e.f;
  if(f.k==="mem"){
   const on=f.a;let r=null,obj;
   if(on.k==="id"&&!env.get(on.n)&&["Serial","Wire","ESP"].includes(on.n))obj={t:"o",cls:on.n};
   else if(on.k==="id"&&!env.get(on.n)&&NOSIM.has(on.n))idConst(on);
   else if(on.k==="id"||on.k==="idx"){r=yield* ref(on,env);obj=r.get()}
   else obj=yield* ev(on,env);
   const args=[];for(const a of e.args)args.push(yield* ev(a,env));
   if(obj&&obj.t==="s")return strMethod(f.n,obj,args,r,e);
   if(obj&&obj.t==="o")return yield* lib(obj,f.n,args,e);
   fail(`'.${f.n}()' doesn't work on this`,e)}
  if(f.k!=="id")fail("Only named functions can be called",e);
  const n=f.n;
  if(prog.funcs[n])return yield* callUser(prog.funcs[n],e.args,env,e);
  if(env.get(n))fail(`'${n}' is a variable, not a function`,e);
  const a=[];for(const x of e.args)a.push(yield* ev(x,env));
  if(n==="String"){if(!a.length)return S("");const x=a[0];if(a.length>1){if(x.t==="f")return S(fmtF(x.v,num(a[1],e)));let v=toInt(x.v);if(v<0)v=v>>>0;return S(v.toString(num(a[1],e)))}return S(str(x))}
  if(TYPECALL.has(n)){if(a.length!==1)fail(`${n}() needs one value`,e);return coerce(mkType([n],0,e.line),a[0],e)}
  return yield* builtin(n,a,e)}
 function* builtin(n,a,e){
  const H=hw,N=k=>{if(a[k]===undefined)fail(`${n}() needs more arguments`,e);return num(a[k],e)};
  switch(n){
   case "pinMode":H.pinMode(N(0),N(1),e.line);return VOID;
   case "digitalWrite":N(1);H.digitalWrite(N(0),truthy(a[1])?1:0,e.line);return VOID;
   case "digitalRead":return I(H.digitalRead(N(0),e.line));
   case "analogRead":return I(H.analogRead(N(0),e.line));
   case "analogReadMilliVolts":return I(Math.round(H.analogVolts(N(0),e.line)*1000));
   case "analogWrite":H.analogWrite(N(0),N(1),e.line);return VOID;
   case "analogReadResolution":H.adcBits(N(0));return VOID;
   case "analogWriteRange":H.pwmRange(N(0));return VOID;
   case "analogWriteResolution":H.pwmRange(2**N(0)-1);return VOID;
   case "analogWriteFreq":case "randomSeed":case "noInterrupts":case "interrupts":return VOID;
   case "tone":H.tone(N(0),N(1),a[2]?N(2):0,e.line);return VOID;
   case "noTone":H.noTone(N(0));return VOID;
   case "delay":{const ms=Math.max(0,N(0));yield {wait:ms};return VOID}
   case "delayMicroseconds":{const us=N(0);if(us>=1000)yield {wait:us/1000};return VOID}
   case "yield":yield {tick:1};return VOID;
   case "millis":return I(Math.floor(R.now()));
   case "micros":return I(Math.floor(R.now()*1000));
   case "random":{if(a.length===1)return I(Math.floor(Math.random()*N(0)));const lo=N(0),hi=N(1);return I(lo+Math.floor(Math.random()*(hi-lo)))}
   case "abs":return a[0].t==="f"?F(Math.abs(N(0))):I(Math.abs(N(0)));
   case "fabs":return F(Math.abs(N(0)));
   case "min":case "max":{const v=Math[n](N(0),N(1));return a[0].t==="f"||a[1].t==="f"?F(v):I(v)}
   case "constrain":{const v=Math.min(Math.max(N(0),N(1)),N(2));return a.some(x=>x.t==="f")?F(v):I(v)}
   case "map":{const x=N(0),i0=N(1),i1=N(2),o0=N(3),o1=N(4);if(i1===i0)fail("map(): the input range can't be zero",e);return I(Math.trunc((toInt(x)-i0)*(o1-o0)/(i1-i0))+o0)}
   case "sq":return a[0].t==="f"?F(N(0)**2):I(N(0)**2);
   case "pow":return F(Math.pow(N(0),N(1)));
   case "sqrt":case "sin":case "cos":case "tan":case "atan":case "asin":case "acos":case "exp":case "log":case "log10":case "floor":case "ceil":case "round":return F(Math[n](N(0)));
   case "atan2":return F(Math.atan2(N(0),N(1)));
   case "fmod":return F(N(0)%N(1));
   case "isnan":return B(Number.isNaN(N(0)));
   case "isinf":return B(!Number.isFinite(N(0))&&!Number.isNaN(N(0)));
   case "bitRead":return I((N(0)>>N(1))&1);
   case "bit":return I(1<<N(0));
   case "lowByte":return I(N(0)&255);
   case "highByte":return I((N(0)>>8)&255);
   case "digitalPinToInterrupt":return I(N(0));
  }
  if(NOSIM.has(n))idConst({n,line:e.line});
  fail(`'${n}()' isn't a function the Lab knows. Check the spelling, or write it yourself.`,e)}
 function strMethod(m,s,a,r,e){const v=s.v,N=k=>num(a[k],e),A=k=>a[k]&&(a[k].t==="c"?String.fromCharCode(a[k].v):str(a[k]));
  const set=nv=>{if(r)r.set(S(nv))};
  switch(m){
   case "length":return I(v.length);
   case "indexOf":return I(v.indexOf(A(0),a[1]?N(1):0));
   case "lastIndexOf":return I(v.lastIndexOf(A(0)));
   case "substring":return S(a.length>1?v.substring(N(0),N(1)):v.substring(N(0)));
   case "toInt":return I(parseInt(v,10)||0);
   case "toFloat":case "toDouble":return F(parseFloat(v)||0);
   case "charAt":return {t:"c",v:v.charCodeAt(N(0))||0};
   case "startsWith":return B(v.startsWith(A(0)));
   case "endsWith":return B(v.endsWith(A(0)));
   case "equals":return B(v===A(0));
   case "equalsIgnoreCase":return B(v.toLowerCase()===A(0).toLowerCase());
   case "isEmpty":return B(!v.length);
   case "c_str":return s;
   case "trim":set(v.trim());return VOID;
   case "toUpperCase":set(v.toUpperCase());return VOID;
   case "toLowerCase":set(v.toLowerCase());return VOID;
   case "replace":set(v.split(A(0)).join(A(1)));return VOID;
   case "remove":set(a.length>1?v.slice(0,N(0))+v.slice(N(0)+N(1)):v.slice(0,N(0)));return VOID;
   case "concat":set(v+A(0));return B(1);
  }
  fail(`String has no '${m}()' in the Lab`,e)}
 function pfmt(v,opt,e){
  if(v.t==="s")return v.v;if(v.t==="c")return String.fromCharCode(v.v);if(v.t==="v")fail("This function doesn't return anything to print",e);
  if(v.t==="a")fail("Serial can't print a whole array. Use a for loop.",e);
  if(v.t==="f")return fmtF(v.v,opt?num(opt,e):2);
  if(opt){let n=v.v;if(n<0)n=n>>>0;return n.toString(num(opt,e)).toUpperCase()}
  return String(v.v)}
 function cfmt(a,e){const f=str(a[0]);let k=1;
  return f.replace(/%([-+ 0#]*)(\d+)?(?:\.(\d+))?(hh|h|ll|l|z|L)?([diuxXofFeEgGcsp%])/g,(m,fl,w,pr,len,cv)=>{
   if(cv==="%")return "%";const v=a[k++];if(!v)return m;let s;
   switch(cv){case "d":case "i":s=String(toInt(num(v,e)));break;
    case "u":{let n=toInt(num(v,e));if(n<0)n=n>>>0;s=String(n);break}
    case "x":case "X":{let n=toInt(num(v,e));if(n<0)n=n>>>0;s=n.toString(16);if(cv==="X")s=s.toUpperCase();break}
    case "o":s=(toInt(num(v,e))>>>0).toString(8);break;
    case "f":case "F":s=fmtF(num(v,e),pr!==undefined?+pr:6);break;
    case "e":case "E":s=num(v,e).toExponential(pr!==undefined?+pr:6);break;
    case "g":case "G":s=String(+num(v,e).toPrecision(pr?+pr:6));break;
    case "c":s=String.fromCharCode(v.t==="s"?v.v.charCodeAt(0):num(v,e));break;
    case "s":s=str(v);if(pr!==undefined)s=s.slice(0,+pr);break;
    default:s="0x3ffb0000"}
   if(fl.includes("+")&&/[dif]/.test(cv)&&!s.startsWith("-"))s="+"+s;
   if(w){const W=+w;if(s.length<W){if(fl.includes("-"))s=s.padEnd(W);else if(fl.includes("0")&&cv!=="s"){const neg=s.startsWith("-");s=(neg?"-":"")+s.slice(neg?1:0).padStart(W-(neg?1:0),"0")}else s=s.padStart(W)}}
   return s})}
 /* OLED drawing on a 128x64 buffer */
 const px=(o,x,y,c)=>{x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=128||y>=64)return;const i=y*128+x;o.buf[i]=c===2?1-o.buf[i]:c?1:0};
 const line=(o,x0,y0,x1,y1,c)=>{x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1);const dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1;let er=dx+dy,n=0;for(;;){px(o,x0,y0,c);if(x0===x1&&y0===y1||++n>600)break;const e2=2*er;if(e2>=dy){er+=dy;x0+=sx}if(e2<=dx){er+=dx;y0+=sy}}};
 const rect=(o,x,y,w,h,c,fill)=>{if(fill){for(let j=0;j<h;j++)for(let i=0;i<w;i++)px(o,x+i,y+j,c)}else{line(o,x,y,x+w-1,y,c);line(o,x,y+h-1,x+w-1,y+h-1,c);line(o,x,y,x,y+h-1,c);line(o,x+w-1,y,x+w-1,y+h-1,c)}};
 const circ=(o,cx,cy,r,c,fill)=>{cx=Math.round(cx);cy=Math.round(cy);r=Math.round(r);for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){const d=x*x+y*y;if(fill?d<=r*r+r:Math.abs(Math.sqrt(d)-r)<0.5)px(o,cx+x,cy+y,c)}};
 function text(o,s){for(const ch of s){
  if(ch==="\n"){o.cx=0;o.cy+=8*o.size;continue}if(ch==="\r")continue;
  if(o.cx+6*o.size>128){o.cx=0;o.cy+=8*o.size}
  const g=hw.glyph?hw.glyph(ch):null;
  if(o.bg>=0)rect(o,o.cx,o.cy,6*o.size,8*o.size,o.bg,true);
  if(g)for(let y=0;y<8;y++)for(let x=0;x<6;x++)if(g[y*6+x])rect(o,o.cx+x*o.size,o.cy+y*o.size,o.size,o.size,o.color,true);
  o.cx+=6*o.size}o.text+=s}
 function* lib(o,m,a,e){const H=hw,N=k=>{if(a[k]===undefined)fail(`${m}() needs more arguments`,e);return num(a[k],e)};
  if(o.cls==="Serial"){switch(m){
   case "begin":case "setTimeout":case "flush":case "end":return VOID;
   case "print":case "println":{let s=a.length?pfmt(a[0],a[1],e):"";if(m==="println")s+="\n";H.serial(s);return I(s.length)}
   case "printf":{const s=cfmt(a,e);H.serial(s);return I(s.length)}
   case "write":{const s=a[0].t==="s"?a[0].v:String.fromCharCode(N(0));H.serial(s);return I(s.length)}
   case "available":return I(R.inbuf.length);
   case "read":{if(!R.inbuf.length)return I(-1);const c=R.inbuf.charCodeAt(0);R.inbuf=R.inbuf.slice(1);return I(c)}
   case "peek":return I(R.inbuf.length?R.inbuf.charCodeAt(0):-1);
   case "readString":{const s=R.inbuf;R.inbuf="";return S(s)}
   case "readStringUntil":{const ch=String.fromCharCode(N(0));const k=R.inbuf.indexOf(ch);let s;if(k<0){s=R.inbuf;R.inbuf=""}else{s=R.inbuf.slice(0,k);R.inbuf=R.inbuf.slice(k+1)}return S(s)}
   case "parseInt":{const mm=R.inbuf.match(/^[^-\d]*(-?\d+)/);if(!mm){R.inbuf="";return I(0)}R.inbuf=R.inbuf.slice(mm[0].length);return I(parseInt(mm[1],10))}
   case "parseFloat":{const mm=R.inbuf.match(/^[^-\d.]*(-?\d*\.?\d+)/);if(!mm){R.inbuf="";return F(0)}R.inbuf=R.inbuf.slice(mm[0].length);return F(parseFloat(mm[1]))}
  }}
  if(o.cls==="Wire"){if(m==="begin"){H.wire(a.length>=2?N(0):null,a.length>=2?N(1):null);return VOID}
   if(m==="beginTransmission"){R.i2c=N(0);return VOID}if(m==="endTransmission")return I(H.i2cProbe(R.i2c)?0:2);if(m==="setClock")return VOID}
  if(o.cls==="ESP"){switch(m){case "getFreeHeap":return I(41000+Math.floor(Math.random()*400));case "getChipId":case "getEfuseMac":return I(0x1a2b3c);
   case "getCpuFreqMHz":return I(H.cpuMHz||160);case "getChipModel":return S(H.chipName||"ESP");case "getChipCores":return I(H.cores||1);case "getResetReason":return S("Power On");
   case "restart":R.restart=true;fail("ESP.restart() was called. Press Run to start again.",e)}}
  if(o.cls==="Servo"){switch(m){case "attach":o.pin=N(0);H.servo(o,e.line);return I(1);case "write":{let v=N(0);if(v>200)v=Math.round((v-544)/(2400-544)*180);o.angle=Math.min(180,Math.max(0,v));H.servo(o,e.line);return VOID}
   case "writeMicroseconds":o.angle=Math.min(180,Math.max(0,Math.round((N(0)-544)/(2400-544)*180)));H.servo(o,e.line);return VOID;
   case "read":return I(o.angle);case "attached":return B(o.pin!=null);case "detach":o.pin=null;H.servo(o,e.line);return VOID;case "setPeriodHertz":return VOID}}
  if(o.cls==="OLED"){const c=k=>a[k]?num(a[k],e):o.color;switch(m){
   case "begin":o.began=true;H.oled(o,"begin",e.line);return B(1);
   case "clearDisplay":o.buf.fill(0);o.text="";return VOID;
   case "display":H.oled(o,"show",e.line);return VOID;
   case "setTextSize":o.size=Math.max(1,toInt(N(0)));return VOID;
   case "setTextColor":o.color=N(0);o.bg=a[1]?N(1):-1;return VOID;
   case "setCursor":o.cx=N(0);o.cy=N(1);return VOID;
   case "setTextWrap":case "cp437":case "setRotation":case "dim":case "setFont":return VOID;
   case "print":case "println":{let s=a.length?pfmt(a[0],a[1],e):"";if(m==="println")s+="\n";text(o,s);return I(s.length)}
   case "printf":{text(o,cfmt(a,e));return VOID}
   case "write":text(o,a[0].t==="s"?a[0].v:String.fromCharCode(N(0)));return VOID;
   case "drawPixel":px(o,N(0),N(1),c(2));return VOID;
   case "drawLine":line(o,N(0),N(1),N(2),N(3),c(4));return VOID;
   case "drawFastHLine":line(o,N(0),N(1),N(0)+N(2)-1,N(1),c(3));return VOID;
   case "drawFastVLine":line(o,N(0),N(1),N(0),N(1)+N(2)-1,c(3));return VOID;
   case "drawRect":case "drawRoundRect":rect(o,N(0),N(1),N(2),N(3),c(m==="drawRect"?4:5),false);return VOID;
   case "fillRect":case "fillRoundRect":rect(o,N(0),N(1),N(2),N(3),c(m==="fillRect"?4:5),true);return VOID;
   case "fillScreen":o.buf.fill(N(0)?1:0);return VOID;
   case "drawCircle":circ(o,N(0),N(1),N(2),c(3),false);return VOID;
   case "fillCircle":circ(o,N(0),N(1),N(2),c(3),true);return VOID;
   case "drawTriangle":case "fillTriangle":{const col=c(6);line(o,N(0),N(1),N(2),N(3),col);line(o,N(2),N(3),N(4),N(5),col);line(o,N(4),N(5),N(0),N(1),col);return VOID}
   case "invertDisplay":o.inv=truthy(a[0]);return VOID;
   case "width":return I(128);case "height":return I(64);
   case "getCursorX":return I(o.cx);case "getCursorY":return I(o.cy);
   case "drawBitmap":fail("drawBitmap isn't simulated in the Lab yet",e)}}
  fail(`'${m}()' isn't supported on this object in the Lab`,e)}
 function* main(){
  for(const d of prog.globals)yield* decl(d,R.globals);
  yield* callUser(prog.funcs.setup,[],R.globals,prog.funcs.setup);
  for(;;){yield* callUser(prog.funcs.loop,[],R.globals,prog.funcs.loop);R.loops++;yield {loop:1}}
 }
 const g=main();
 const api={R,
  globals(){return [...R.globals.m.values()]},
  pause(){if(R.pausedAt==null)R.pausedAt=performance.now()},
  resume(){if(R.pausedAt!=null){R.t0+=performance.now()-R.pausedAt;R.pausedAt=null}},
  send(s){R.inbuf+=s},
  /* run for up to ms of real time; returns nothing, check R.done / R.error */
  tick(ms){if(R.done||R.pausedAt!=null)return;if(R.now()<R.wake)return;R.slow=R.stepMs>0;R.deadline=performance.now()+ms;
   while(performance.now()<R.deadline){let r;try{r=g.next()}catch(err){R.done=true;R.error=err;return}
    if(r.done){R.done=true;return}const y=r.value;
    if(y.wait!=null){R.wake=R.now()+y.wait;return}
    if(y.line!=null){R.wake=R.now()+R.stepMs;return}}},
  /* one statement while paused */
  step(){if(R.done)return;R.slow=true;for(let n=0;n<100000;n++){let r;try{r=g.next()}catch(err){R.done=true;R.error=err;return}
   if(r.done){R.done=true;return}const y=r.value;if(y.wait!=null){R.t0-=y.wait;R.pausedAt=performance.now();R.wake=0;continue}if(y.line!=null)return}}
 };
 return api;
}
function check(src){try{const prog=parse(lex(src));if(!prog.funcs.setup)return new SimErr("Every sketch needs a void setup() { } function",1);if(!prog.funcs.loop)return new SimErr("Every sketch needs a void loop() { } function",1);return null}catch(e){return e}}
return {create,check,SimErr};
})();
