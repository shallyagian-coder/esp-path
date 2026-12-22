window.LESSONS={};window.PATHS=[];
function P(p){p.ls=p.ls.map(x=>{if(typeof x==="string")return x;LESSONS[x.id]=x;return x.id});PATHS.push(p)}
const BANK=[
{n:"Electronics",ls:[
{id:"volts",t:"Voltage, current and resistance",min:8,body:`
<p>Every circuit has three quantities:</p>
<ul><li><b>Voltage (V)</b> is the push. A battery or USB port supplies it.</li>
<li><b>Current (A, usually mA)</b> is the flow of charge that the push creates.</li>
<li><b>Resistance (Ω)</b> is how much a part resists that flow.</li></ul>
<p>Water analogy: voltage is the pressure, current is how much water flows, resistance is how narrow the pipe is.</p>
<p>Current only flows in a <b>closed loop</b>: out of the supply, through your parts, and back to <b>GND</b> (0 V). Parts that talk to each other must share GND.</p>
<div class="warn"><b>Rule #1 for every ESP:</b> they are all <b>3.3 V</b> chips. USB gives 5 V and the board's regulator turns it into 3.3 V. Never feed 5 V into a GPIO pin.</div>`,
q:{q:"What voltage do ESP GPIO pins work at?",o:["5 V","3.3 V","12 V","1.8 V"],a:1,why:"Every ESP (8266 and the whole ESP32 family) uses 3.3 V logic."},
ex:{task:"Find on your {{NAME}} board: every GND pin, the 3V3 pins, and the 5 V pin (called VIN, 5V or VBUS). Which pin would you use to power a 5 V sensor, and what's the catch?",hints:["The 5 V pin is connected to USB power when you plug the board in.","Powering the sensor is fine. But the sensor's <i>signal</i> goes into a GPIO. What voltage will that signal be?"],ans:`<p>Power it from the <b>5V/VIN</b> pin. The catch: its output signal may be 5 V, so bring it down to 3.3 V with a voltage divider or level shifter before it reaches a GPIO.</p>`}},
{id:"ohm",t:"Ohm's law and power",min:10,tool:"ohm",body:`
<p>One formula connects them: <b>V = I × R</b>. So <b>I = V / R</b> and <b>R = V / I</b>.</p>
<p>Use base units in the formula: volts, amps, ohms. 10 mA = 0.010 A.</p>
<p><b>Power</b> is energy turned into heat per second: <b>P = V × I</b> (watts). Small resistors are usually rated ¼ W.</p>
<div class="tip">Keep each GPIO under about <b>12 mA</b> (ESP8266) or <b>20 mA</b> (ESP32 family). Ohm's law tells you how.</div>`,
q:{q:"3.3 V across 330 Ω. How much current?",o:["1 mA","10 mA","100 mA","33 mA"],a:1,why:"I = 3.3 / 330 = 0.01 A = 10 mA."},
ex:{task:"What's the smallest resistor you can connect from a 3.3 V pin to GND and stay under 12 mA?",hints:["R = V / I.","Convert 12 mA to amps: 0.012 A. Then round <i>up</i> to a standard value (220, 330, 470…)."],ans:`<p>3.3 / 0.012 = 275 Ω → use <b>330 Ω</b> (10 mA).</p>`}},
{id:"led",t:"LEDs and their resistors",min:10,tool:"led",body:`
<p>An LED is a diode, so current flows only one way. <b>Long leg = + (anode)</b>, short leg and flat edge = <b>− (cathode)</b>.</p>
<p>An LED takes a fixed <b>forward voltage (Vf)</b>: about 2.0 V for red, 2.1 V for yellow, 3.0 V for blue and white. The rest must drop across a resistor:</p>
<p><b>R = (Vsupply − Vf) / I</b></p>
<div class="tip">Blue and white LEDs at 3.3 V have only ~0.3 V to spare, so they're dimmer. Start with red.</div>`,
q:{q:"Why does an LED need a resistor?",o:["To make it brighter","To limit the current","To change its colour","To protect against static"],a:1,why:"Without one nothing limits the current, so the LED and the pin get overloaded."},
ex:{task:"Choose a resistor for a red LED (Vf ≈ 2.0 V) on a 3.3 V pin at about 8 mA.",hints:["First subtract: 3.3 − 2.0.","Then divide by 0.008 A and round up."],ans:`<p>1.3 / 0.008 = 162.5 Ω → <b>180 Ω</b>, or the common <b>220 Ω</b> (≈ 6 mA, still bright).</p>`}},
{id:"bread",t:"Breadboards, series, parallel, dividers",min:12,body:`
<p>A breadboard has short rows of 5 connected holes, plus long <b>power rails</b> on the sides (some are split in the middle). The centre gap separates the two halves.</p>
<p><b>Series</b> (one after another): resistances add. <b>Parallel</b> (side by side): 1/R = 1/R1 + 1/R2, so two equal resistors give half.</p>
<p><b>Voltage divider</b>: R1 from Vin to the middle, R2 from the middle to GND. <b>Vout = Vin × R2 / (R1 + R2)</b>. This turns a 5 V signal into a safe 3.3 V one.</p>
<div class="tip">Wide boards like the NodeMCU or DevKit cover most of a breadboard. Put two breadboards side by side with the board across the gap.</div>`,
q:{q:"220 Ω and 330 Ω in series make…",o:["132 Ω","550 Ω","110 Ω","330 Ω"],a:1,why:"In series, resistances add."},
ex:{task:"Design a divider that turns a 5 V signal into about 3.3 V using common resistors.",hints:["You need R2/(R1+R2) ≈ 0.66, so R2 ≈ 2 × R1.","Try R1 = 1 kΩ."],ans:`<p><b>R1 = 1 kΩ</b>, <b>R2 = 2 kΩ</b> (two 1 kΩ in series). 5 × 2/3 = 3.33 V.</p>`}},
{id:"meter",t:"Using a multimeter",min:10,body:`
<p>A multimeter is your eyes inside the circuit.</p>
<ul><li><b>Voltage (V⎓)</b>: touch the probes <i>across</i> the part (in parallel). Black on GND.</li>
<li><b>Resistance (Ω)</b>: power <b>off</b>, measure across the part.</li>
<li><b>Continuity (beep)</b>: checks that two points are connected, great for finding broken wires.</li>
<li><b>Current (mA)</b>: the meter must be <i>in the loop</i> (in series), and the red lead usually moves to the mA socket.</li></ul>
<div class="warn">Never put the meter across a power supply while it's set to current. In current mode it's almost a short circuit, and that blows its fuse.</div>`,
q:{q:"To measure the current an LED draws, the meter goes…",o:["Across the LED","In series with the LED","Across the battery","Between 3V3 and GND"],a:1,why:"All the current must flow through the meter, so you break the loop and put it in."},
ex:{task:"Measure your board's 3V3 pin while it's on USB, then measure a 220 Ω resistor. What readings do you expect?",hints:["Set V⎓ (DC volts), black probe on GND, red on 3V3.","For the resistor, take it out of the circuit first. Resistors have a tolerance, often ±5%."],ans:`<p>About <b>3.25–3.35 V</b> on 3V3, and about <b>209–231 Ω</b> for the resistor. Anything far off means a wrong setting or a fault.</p>`}},
{id:"logic",t:"Logic levels, pull-ups and pull-downs",min:10,body:`
<p>A digital input decides between HIGH and LOW. On a 3.3 V chip, roughly above <b>2.5 V</b> counts as HIGH and below <b>0.8 V</b> as LOW. In between is undefined.</p>
<p>An input connected to nothing is <b>floating</b>: it picks up noise and reads randomly. Fix it with a resistor (often 10 kΩ):</p>
<ul><li><b>Pull-up</b> to 3.3 V: reads HIGH until a button connects it to GND.</li>
<li><b>Pull-down</b> to GND: reads LOW until a button connects it to 3.3 V.</li></ul>
<p>ESPs have built-in pull-ups (<code>INPUT_PULLUP</code>). The ESP32 family also has <code>INPUT_PULLDOWN</code>.{{#8266}} On the ESP8266 only GPIO16 has a pull-down.{{/8266}}</p>`,
q:{q:"An input pin with nothing connected reads…",o:["Always LOW","Always HIGH","Random values","An error"],a:2,why:"A floating pin picks up noise, so it changes randomly."},
ex:{task:"Wire a button so the pin reads HIGH when pressed, using an external resistor.",hints:["That's a pull-down: the resistor holds the pin at GND when not pressed.","Then the button connects the pin to 3.3 V."],ans:`<p>Button between <b>3.3 V and the pin</b>, <b>10 kΩ from the pin to GND</b>, and <code>pinMode(pin, INPUT)</code>.</p>`}},
{id:"caps",t:"Capacitors",min:10,body:`
<p>A capacitor stores a small amount of charge, like a tiny fast battery. Measured in farads, usually µF or nF.</p>
<ul><li><b>Ceramic</b> (small, no polarity, e.g. 100 nF): placed next to chips to smooth fast noise ("decoupling").</li>
<li><b>Electrolytic</b> (can-shaped, e.g. 470 µF): <b>polarised</b>, the stripe marks −. Put it in backwards and it can burst.</li></ul>
<p>WiFi draws sudden current spikes. A 100–470 µF capacitor across 3V3 and GND helps bare modules that reset randomly.</p>
<p>With a resistor, a capacitor charges with a time constant <b>τ = R × C</b> seconds. That's how hardware debounce and simple timers work.</p>`,
q:{q:"τ for 10 kΩ and 100 nF is…",o:["1 ms","10 ms","100 µs","1 s"],a:0,why:"10 000 × 0.0000001 = 0.001 s = 1 ms."},
ex:{task:"You want an RC delay of about 0.5 s using a 47 kΩ resistor. Which capacitor?",hints:["C = τ / R.","0.5 / 47 000 gives farads. Convert to µF (× 1 000 000)."],ans:`<p>0.5 / 47 000 ≈ 10.6 µF → use a <b>10 µF</b> capacitor.</p>`}},
{id:"transistor",t:"Transistors, relays and motors",min:12,body:`
<p>A GPIO pin can't power motors, LED strips or relays. You use it to switch a <b>transistor</b>, which switches the big current.</p>
<ul><li><b>NPN transistor</b> (BC547, 2N2222): GPIO → ~1–2.2 kΩ → base, emitter to GND, load between + and collector.</li>
<li><b>Logic-level MOSFET</b> (e.g. AO3400, IRLZ44N): fully turns on with only 3.3 V on the gate. Better for big loads. Add ~10 kΩ from gate to GND.</li>
<li><b>Flyback diode</b> (1N4007) across every motor or relay coil, stripe towards +. When the coil switches off, it kicks back a voltage spike that can kill the transistor.</li>
<li>The ESP's GND and the load's power supply GND must be connected.</li></ul>
<div class="warn">Mains (230 V) can kill. Use only low-voltage loads unless an adult with electrical training builds the mains side.</div>`,
q:{q:"Why put a diode across a relay coil?",o:["To make it click louder","To absorb the voltage spike when it turns off","To save power","To make it switch faster"],a:1,why:"A coil kicks back a high voltage spike when switched off. The diode gives that energy a safe path."},
ex:{task:"An NPN transistor (gain β ≈ 100) must switch 20 mA. Pick a base resistor from a 3.3 V pin. Give it 5× extra base current so it's fully on.",hints:["Base current needed = 20 mA / 100 = 0.2 mA. ×5 = 1 mA.","The base drops about 0.7 V. R = (3.3 − 0.7) / 0.001."],ans:`<p>(3.3 − 0.7) / 0.001 = 2.6 kΩ → use <b>2.2 kΩ</b>.</p>`}},
{id:"power",t:"Powering your projects",min:10,body:`
<ul><li><b>USB</b> (5 V) is easiest. The board's regulator makes 3.3 V.</li>
<li>WiFi needs current peaks of around <b>300–500 mA</b> on ESP32 chips (less on the ESP8266). Weak supplies cause random resets ("brownout").</li>
<li>A <b>LiPo</b> cell is 3.7 V nominal, 4.2 V full: too high for the 3V3 pin. Use a low-dropout regulator (e.g. HT7333) or a board with a battery connector.</li>
<li><b>Battery life ≈ capacity (mAh) ÷ average current (mA)</b> hours.</li></ul>
<div class="tip">Don't connect USB and an external 5 V supply at the same time unless your board has a protection diode.</div>`,
q:{q:"Your ESP resets every time WiFi connects. Most likely cause?",o:["Bad code","The power supply can't deliver the current peaks","Wrong baud rate","The LED is backwards"],a:1,why:"WiFi current spikes make a weak supply sag, and the brownout detector resets the chip."},
ex:{task:"A 2000 mAh battery powers a node averaging 80 mA. How long does it last? And at an average of 1 mA with deep sleep?",hints:["Life = mAh ÷ mA, in hours.","Divide hours by 24 for days."],ans:`<p>2000 / 80 = <b>25 hours</b>. 2000 / 1 = 2000 h ≈ <b>83 days</b>. That's why deep sleep matters.</p>`}}
]},
{n:"Coding",ls:[
{id:"c-sketch",t:"Anatomy of a sketch",min:10,body:`
<p>An Arduino program is called a <b>sketch</b>. It's written in <b>C++</b> and always has two functions:</p>
<ul><li><code>setup()</code> runs <b>once</b> when the board starts</li><li><code>loop()</code> runs <b>again and again</b>, forever</li></ul>
<p>The basic grammar:</p>
<ul><li>Every statement ends with a <b>semicolon</b> <code>;</code></li>
<li>Blocks of code go inside <b>braces</b> <code>{ }</code>, and every { needs a matching }</li>
<li><code>// comment</code> lines are notes for humans, ignored by the compiler</li>
<li>C++ is <b>case-sensitive</b>: <code>Serial</code> works, <code>serial</code> doesn't</li></ul>
<p>When you press Upload, the IDE first <b>compiles</b> (translates) your code. Typos show up here as red errors, before anything reaches the board.</p>`,
code:`// Runs once at power-up
void setup() {
  Serial.begin(115200);        // start talking to the computer
  Serial.println("I'm alive!");
}

// Runs forever, over and over
void loop() {
  Serial.println("loop");
  delay(1000);                 // wait 1000 ms = 1 second
}`,
q:{q:"What happens if you forget a semicolon?",o:["The board crashes","The code won't compile","It runs but slower","Nothing"],a:1,why:"The compiler stops with an error like \"expected ';' before…\". Nothing is uploaded."},
ex:{task:"Write a sketch that prints your name once at startup, then prints <code>tick</code> every second.",st:`void setup() {

}

void loop() {

}`,chk:[[/Serial\.begin\s*\(\s*115200\s*\)/,"Starts Serial at 115200"],[/setup[\s\S]*println\s*\(/,"Prints something in setup()"],[/tick/,"Prints tick"],[/delay\s*\(\s*1000\s*\)/,"Waits 1 second"]],
hints:["Copy the structure of the example: Serial.begin goes first in setup().","Your name goes in setup() because that only runs once. \"tick\" goes in loop()."],
sol:`void setup() {
  Serial.begin(115200);
  Serial.println("Lior");
}

void loop() {
  Serial.println("tick");
  delay(1000);
}`}},
{id:"c-vars",t:"Variables and types",min:12,body:`
<p>A <b>variable</b> is a named box that holds a value. You declare it with a <b>type</b>, a name and (usually) a starting value: <code>int count = 0;</code></p>
<table class="stack"><thead><tr><th>Type</th><th>Holds</th><th>Example</th></tr></thead><tbody>
<tr><td><code>int</code></td><td>Whole numbers (±2.1 billion on ESPs)</td><td><code>int leds = 3;</code></td></tr>
<tr><td><code>unsigned long</code></td><td>Big positive numbers, used for time</td><td><code>unsigned long t = millis();</code></td></tr>
<tr><td><code>float</code></td><td>Decimals (~7 digits)</td><td><code>float temp = 23.5;</code></td></tr>
<tr><td><code>bool</code></td><td>true or false</td><td><code>bool on = false;</code></td></tr>
<tr><td><code>char</code></td><td>One character</td><td><code>char c = 'A';</code></td></tr>
<tr><td><code>String</code></td><td>Text</td><td><code>String name = "ESP";</code></td></tr></tbody></table>
<p style="margin-top:14px"><code>const</code> makes a value fixed: <code>const int LED = {{LED}};</code>. Use it for pin numbers.</p>
<p><b>Scope</b>: a variable declared outside all functions is <b>global</b> (usable everywhere and keeps its value). One declared inside a function is <b>local</b> and is created fresh each time the function runs.</p>`,
code:`const int LED = {{LED}};      // fixed: a pin number
int presses = 0;               // global: keeps its value
float voltage = 3.3;
String board = "{{NAME}}";

void setup() {
  Serial.begin(115200);
  Serial.print("Board: ");
  Serial.println(board);
  Serial.print("LED pin: ");
  Serial.println(LED);
}

void loop() {
  int local = 5;               // local: reset every loop
  presses = presses + 1;
  Serial.println(presses);
  delay(1000);
}`,
q:{q:"Which type should store the value of millis()?",o:["int","float","unsigned long","bool"],a:2,why:"millis() returns an unsigned long. It's always positive and can get very large."},
ex:{task:"Make variables for a temperature of 23.5, a count of 3 LEDs, a name, and whether a fan is on. Print them all on one line like <code>Lior: 23.5 C, 3 LEDs, fan=1</code>.",st:`void setup() {
  Serial.begin(115200);
  // your variables here

  // print them here
}

void loop() {}`,chk:[[/float\s+\w+\s*=/,"A float variable"],[/int\s+\w+\s*=/,"An int variable"],[/String\s+\w+\s*=/,"A String variable"],[/bool\s+\w+\s*=/,"A bool variable"],[/Serial\.print/,"Prints with Serial"]],
hints:["Declare each one with its type: <code>float temp = 23.5;</code>","Use several <code>Serial.print()</code> calls on one line and finish with <code>Serial.println()</code>.","A bool prints as 1 (true) or 0 (false)."],
sol:`void setup() {
  Serial.begin(115200);
  float temp = 23.5;
  int leds = 3;
  String name = "Lior";
  bool fanOn = true;

  Serial.print(name);  Serial.print(": ");
  Serial.print(temp);  Serial.print(" C, ");
  Serial.print(leds);  Serial.print(" LEDs, fan=");
  Serial.println(fanOn);
}

void loop() {}`}},
{id:"c-math",t:"Maths and operators",min:12,body:`
<ul><li><code>+ - * /</code> work as expected, with one trap: <b>int ÷ int drops the decimals</b>. <code>7 / 2</code> is <code>3</code>. Write <code>7 / 2.0</code> to get 3.5.</li>
<li><code>%</code> gives the <b>remainder</b>: <code>7 % 2</code> is 1. Useful for even/odd, and for minutes and seconds.</li>
<li><code>x++</code> adds 1, <code>x += 5</code> adds 5, <code>x *= 2</code> doubles.</li>
<li>Comparisons give true/false: <code>== != &lt; &gt; &lt;= &gt;=</code></li>
<li>Logic: <code>&amp;&amp;</code> (and), <code>||</code> (or), <code>!</code> (not)</li></ul>
<div class="warn">The most common bug: <code>=</code> <b>sets</b> a value, <code>==</code> <b>compares</b>. <code>if (x = 5)</code> sets x to 5 and is always true.</div>`,
code:`void setup() {
  Serial.begin(115200);
  Serial.println(7 / 2);      // 3   (int division)
  Serial.println(7 / 2.0);    // 3.50
  Serial.println(7 % 2);      // 1   (remainder)
  int x = 10;
  x += 5;                     // 15
  x++;                        // 16
  Serial.println(x);
  bool both = (x > 10) && (x < 20);
  Serial.println(both);       // 1 (true)
}

void loop() {}`,
q:{q:"What does this print?",code:`int a = 17;
Serial.println(a / 5);
Serial.println(a % 5);`,o:["3.4 then 0","3 then 2","3 then 4","4 then 2"],a:1,why:"17 / 5 is 3 in int division, and the remainder is 2."},
ex:{task:"Every second, print the time since boot as <code>h:mm:ss</code>, e.g. <code>0:01:07</code>.",st:`void setup() {
  Serial.begin(115200);
}

void loop() {
  unsigned long s = millis() / 1000;
  // work out hours, minutes, seconds

  delay(1000);
}`,chk:[[/\/\s*3600/,"Divides by 3600 for hours"],[/%\s*60/,"Uses % 60"],[/Serial\.print/,"Prints the result"]],
hints:["Hours = s / 3600. Minutes = (s / 60) % 60. Seconds = s % 60.","To get a leading zero, print \"0\" first when the number is less than 10."],
sol:`void setup() {
  Serial.begin(115200);
}

void loop() {
  unsigned long s = millis() / 1000;
  unsigned long h = s / 3600;
  unsigned long m = (s / 60) % 60;
  unsigned long sec = s % 60;
  Serial.print(h); Serial.print(":");
  if (m < 10) Serial.print("0");
  Serial.print(m); Serial.print(":");
  if (sec < 10) Serial.print("0");
  Serial.println(sec);
  delay(1000);
}`}},
{id:"c-if",t:"Making decisions: if and switch",min:12,body:`
<p><code>if</code> runs code only when a condition is true. Add <code>else if</code> and <code>else</code> for other cases. Only the first true branch runs.</p>
<p><code>switch</code> is neater when you compare one value against many fixed options. Every <code>case</code> needs a <code>break;</code>, or it falls through into the next one.</p>
<p>The short form <code>cond ? a : b</code> picks one of two values.</p>`,
code:`void setup() { Serial.begin(115200); }

void loop() {
  float t = random(0, 400) / 10.0;   // fake temperature 0–40
  Serial.print(t);
  if (t < 15) {
    Serial.println(" cold");
  } else if (t < 28) {
    Serial.println(" nice");
  } else {
    Serial.println(" hot");
  }

  int mode = random(0, 3);
  switch (mode) {
    case 0: Serial.println("mode OFF");   break;
    case 1: Serial.println("mode ON");    break;
    default: Serial.println("mode AUTO"); break;
  }
  delay(2000);
}`,
q:{q:"What prints?",code:`int x = 12;
if (x > 5) Serial.println("A");
else if (x > 10) Serial.println("B");
else Serial.println("C");`,o:["A","B","A and B","C"],a:0,why:"Only the first true branch runs. x > 5 is true, so B is never checked."},
ex:{task:"Type a whole number in the Serial Monitor. The ESP replies whether it's <b>even or odd</b>, and <b>positive, negative or zero</b>.",st:`void setup() {
  Serial.begin(115200);
  Serial.setTimeout(10000);
}

void loop() {
  if (Serial.available()) {
    int n = Serial.parseInt();
    // decide and print here

  }
}`,chk:[[/%\s*2/,"Checks even/odd with % 2"],[/if\s*\(/,"Uses if"],[/else/,"Uses else"],[/==\s*0|0\s*==/,"Checks for zero with =="]],
hints:["Even means n % 2 == 0.","Use a second if / else if / else chain for positive (&gt; 0), negative (&lt; 0) and zero.","Set the Serial Monitor's line ending to \"No Line Ending\" so parseInt doesn't also read a 0."],
sol:`void setup() {
  Serial.begin(115200);
  Serial.setTimeout(10000);
}

void loop() {
  if (Serial.available()) {
    int n = Serial.parseInt();
    Serial.print(n);
    Serial.print(n % 2 == 0 ? " is even" : " is odd");
    if (n > 0)      Serial.println(" and positive");
    else if (n < 0) Serial.println(" and negative");
    else            Serial.println(" and zero");
  }
}`}},
{id:"c-loops",t:"Loops: for and while",min:12,body:`
<p><code>for (int i = 0; i &lt; 5; i++) { … }</code> has three parts: start, keep-going condition, step. It runs with i = 0, 1, 2, 3, 4.</p>
<p><code>while (condition) { … }</code> repeats as long as the condition is true. <code>break</code> leaves a loop early, and <code>continue</code> skips to the next round.</p>
<p>Remember <code>loop()</code> already repeats forever, so you only need for/while for repeats <i>inside</i> one pass.</p>
<div class="warn">A <code>while</code> that never ends without <code>delay()</code> or <code>yield()</code> inside starves the WiFi system, and the <b>watchdog</b> resets your ESP.</div>`,
code:`void setup() {
  Serial.begin(115200);
  for (int i = 1; i <= 10; i++) {
    Serial.print("7 x ");
    Serial.print(i);
    Serial.print(" = ");
    Serial.println(7 * i);
  }
  int n = 1;
  while (n < 1000) {
    n = n * 2;
  }
  Serial.println(n);   // 1024
}

void loop() {}`,
q:{q:"How many times does the body run?",code:`for (int i = 2; i < 10; i += 2) { ... }`,o:["4","5","8","10"],a:0,why:"i takes the values 2, 4, 6, 8. At 10 the condition i < 10 is false."},
ex:{task:"Print this triangle with <b>nested loops</b> (a loop inside a loop):<br><code>*</code><br><code>**</code><br><code>***</code><br><code>****</code><br><code>*****</code>",st:`void setup() {
  Serial.begin(115200);

}

void loop() {}`,chk:[[/for\s*\([\s\S]*for\s*\(/,"Has two for loops"],[/Serial\.print\s*\(\s*"\*"\s*\)|Serial\.print\s*\(\s*'\*'\s*\)/,"Prints a star with print()"],[/println\s*\(\s*\)/,"Ends each row with println()"]],
hints:["The outer loop counts rows: 1 to 5.","The inner loop prints as many stars as the row number. Its condition uses the outer variable.","After the inner loop, call Serial.println() to start a new row."],
sol:`void setup() {
  Serial.begin(115200);
  for (int row = 1; row <= 5; row++) {
    for (int s = 0; s < row; s++) {
      Serial.print("*");
    }
    Serial.println();
  }
}

void loop() {}`}},
{id:"c-func",t:"Writing functions",min:12,body:`
<p>A <b>function</b> is a named piece of code you can call again and again. It can take <b>parameters</b> (inputs) and <b>return</b> a value.</p>
<p><code>float cToF(float c) { return c * 9 / 5 + 32; }</code></p>
<ul><li><code>float</code> before the name is the <b>return type</b>. Use <code>void</code> if it returns nothing.</li>
<li><code>(float c)</code> is the parameter list.</li>
<li><code>return</code> sends the answer back and ends the function.</li></ul>
<p>Good functions do <b>one job</b> and have a name that says what it is. Long setup() or loop() code becomes readable when you split it into functions.</p>`,
code:`const int LED = {{LED}};

float cToF(float c) {
  return c * 9.0 / 5.0 + 32;
}

void blinkTimes(int pin, int times) {
  for (int i = 0; i < times; i++) {
    digitalWrite(pin, {{LEDON}});  delay(200);
    digitalWrite(pin, {{LEDOFF}}); delay(200);
  }
}

void setup() {
  Serial.begin(115200);
  pinMode(LED, OUTPUT);
  Serial.println(cToF(25));   // 77.00
  blinkTimes(LED, 3);
}

void loop() {}`,
q:{q:"What does <code>void</code> mean before a function name?",o:["It's empty","It returns nothing","It's private","It takes no parameters"],a:1,why:"void means the function doesn't return a value. It just does something."},
ex:{task:"Write <code>int maxOf3(int a, int b, int c)</code> that returns the biggest of three numbers, and test it with a few calls in setup().",st:`// write maxOf3 here


void setup() {
  Serial.begin(115200);
  Serial.println(maxOf3(4, 9, 2));   // should print 9
  Serial.println(maxOf3(7, 1, 7));   // should print 7
}

void loop() {}`,chk:[[/int\s+maxOf3\s*\(\s*int\s+\w+\s*,\s*int\s+\w+\s*,\s*int\s+\w+\s*\)/,"Declares int maxOf3(int, int, int)"],[/return/,"Returns a value"]],
hints:["Start with <code>int best = a;</code>","Then <code>if (b &gt; best) best = b;</code> and the same for c.","Finish with <code>return best;</code>"],
sol:`int maxOf3(int a, int b, int c) {
  int best = a;
  if (b > best) best = b;
  if (c > best) best = c;
  return best;
}

void setup() {
  Serial.begin(115200);
  Serial.println(maxOf3(4, 9, 2));
  Serial.println(maxOf3(7, 1, 7));
}

void loop() {}`}},
{id:"c-arrays",t:"Arrays",min:12,body:`
<p>An <b>array</b> holds many values of the same type under one name: <code>int pins[3] = {12, 13, 14};</code></p>
<ul><li>Positions (indexes) start at <b>0</b>: <code>pins[0]</code> is 12, <code>pins[2]</code> is 14.</li>
<li>Reading past the end (<code>pins[3]</code>) isn't caught by the compiler: you get garbage or a crash.</li>
<li>Count the items safely with <code>sizeof(pins) / sizeof(pins[0])</code>.</li>
<li>Arrays and for loops belong together.</li></ul>`,
code:`float readings[] = {21.5, 22.0, 23.4, 22.8, 21.9};
const int N = sizeof(readings) / sizeof(readings[0]);

void setup() {
  Serial.begin(115200);
  for (int i = 0; i < N; i++) {
    Serial.print("reading ");
    Serial.print(i);
    Serial.print(" = ");
    Serial.println(readings[i]);
  }
}

void loop() {}`,
q:{q:"For <code>int a[5]</code>, what's the last valid index?",o:["5","4","6","0"],a:1,why:"Indexes start at 0, so 5 items are a[0] to a[4]."},
ex:{task:"Given an array of readings, print their <b>average</b>, <b>maximum</b> and <b>minimum</b>.",st:`float r[] = {21.5, 22.0, 23.4, 22.8, 21.9, 24.1};

void setup() {
  Serial.begin(115200);

}

void loop() {}`,chk:[[/sizeof/,"Counts items with sizeof"],[/for\s*\(/,"Loops over the array"],[/r\s*\[\s*i\s*\]|r\[\w+\]/,"Reads items by index"],[/\/\s*\w+/,"Divides for the average"]],
hints:["Get the count N with sizeof first.","Start sum = 0, maxV = r[0], minV = r[0]. Loop and update all three.","Average = sum / N."],
sol:`float r[] = {21.5, 22.0, 23.4, 22.8, 21.9, 24.1};

void setup() {
  Serial.begin(115200);
  const int N = sizeof(r) / sizeof(r[0]);
  float sum = 0, maxV = r[0], minV = r[0];
  for (int i = 0; i < N; i++) {
    sum += r[i];
    if (r[i] > maxV) maxV = r[i];
    if (r[i] < minV) minV = r[i];
  }
  Serial.print("avg ");  Serial.println(sum / N);
  Serial.print("max ");  Serial.println(maxV);
  Serial.print("min ");  Serial.println(minV);
}

void loop() {}`}},
{id:"c-struct",t:"Structs, enums and references",min:14,body:`
<p>A <b>struct</b> groups related variables into one new type:</p>
<p><code>struct Led { int pin; bool on; };</code> then <code>Led red = {{{LED2}}, false};</code> and use <code>red.pin</code>.</p>
<p>An <b>enum</b> gives names to a set of options, so you write <code>BLINK</code> instead of a mystery number 2:</p>
<p><code>enum Mode { OFF, ON, BLINK };</code></p>
<p>A <b>reference</b> parameter (<code>Led &amp;l</code>) means "use the original, not a copy". Without the <code>&amp;</code>, a function changes only its own copy.</p>`,
code:`enum Mode { OFF, ON, BLINK };

struct Led {
  int pin;
  bool on;
  Mode mode;
};

Led status = { {{LED}}, false, BLINK };

void setLed(Led &l, bool on) {        // & = change the real one
  l.on = on;
  digitalWrite(l.pin, on ? {{LEDON}} : {{LEDOFF}});
}

void setup() {
  pinMode(status.pin, OUTPUT);
}

void loop() {
  if (status.mode == BLINK) {
    setLed(status, !status.on);
    delay(300);
  }
}`,
q:{q:"<code>void f(Led l)</code> sets <code>l.on = true</code>. After calling f(x), is <code>x.on</code> true?",o:["Yes","No, f changed a copy","Only if x is global","It won't compile"],a:1,why:"Without &, the function gets a copy. Use Led &l to change the original."},
ex:{task:"Make a <code>struct Reading</code> with temperature, humidity and the time it was taken (millis). Write a function <code>void printReading(const Reading &amp;r)</code> and call it with a sample.",st:`// struct here


// function here


void setup() {
  Serial.begin(115200);

}

void loop() {}`,chk:[[/struct\s+Reading\s*\{/,"Defines struct Reading"],[/void\s+printReading\s*\(\s*const\s+Reading\s*&\s*\w+\s*\)/,"printReading takes const Reading &"],[/\.\w+/,"Uses the . to reach fields"]],
hints:["Fields: <code>float temp; float hum; unsigned long at;</code>","Create one with <code>Reading r = {23.5, 40, millis()};</code>","The <code>const</code> promises the function won't change it, and the &amp; avoids copying."],
sol:`struct Reading {
  float temp;
  float hum;
  unsigned long at;
};

void printReading(const Reading &r) {
  Serial.print(r.temp); Serial.print(" C, ");
  Serial.print(r.hum);  Serial.print(" % at ");
  Serial.print(r.at);   Serial.println(" ms");
}

void setup() {
  Serial.begin(115200);
  Reading r = {23.5, 40, millis()};
  printReading(r);
}

void loop() {}`}},
{id:"c-debug",t:"Reading errors and debugging",min:14,body:`
<p>Errors are normal. The skill is reading them. Look at the <b>first</b> error and its line number. Later errors are often caused by the first one.</p>
<table class="stack"><thead><tr><th>Message</th><th>Usually means</th></tr></thead><tbody>
<tr><td><code>'x' was not declared in this scope</code></td><td>Typo, wrong capital letter, or the variable is local to another function</td></tr>
<tr><td><code>expected ';' before …</code></td><td>Missing semicolon on the line <i>before</i></td></tr>
<tr><td><code>expected '}' at end of input</code></td><td>A { has no matching }</td></tr>
<tr><td><code>No such file or directory</code></td><td>The library isn't installed</td></tr>
<tr><td><code>no matching function for call</code></td><td>Wrong number or type of arguments</td></tr></tbody></table>
<p style="margin-top:14px"><b>Runtime crashes</b> print a reset reason: {{#8266}}<code>Soft WDT reset</code> or <code>Exception (28)</code>{{/8266}}{{#32}}<code>Guru Meditation Error</code> or <code>task_wdt</code>{{/32}}. Usually a blocking loop, reading past an array's end, or a null pointer.</p>
<p><b>Debug strategy:</b> print values with Serial, change one thing at a time, and cut the code down to the smallest piece that still fails.</p>`,
q:{q:"You get <code>No such file or directory</code> on an #include line. Fix?",o:["Add a semicolon","Install the library","Change the baud rate","Restart the board"],a:1,why:"The compiler can't find the library's header file, so install it from the Library Manager."},
ex:{task:"This code has <b>4 bugs</b>. Fix them all so it prints the count and says \"ten!\" exactly once.",st:`int count = 0

void setup() {
  Serial.begin(115200);
}

void loop() {
  count++;
  if (count = 10) {
    Serial.println("ten!");
  }
  Serial.println(Count);
  delay(500)
}`,chk:[[/int\s+count\s*=\s*0\s*;/,"Semicolon after int count = 0"],[/count\s*==\s*10/,"Compares with == not ="],[/println\s*\(\s*count\s*\)/,"Uses count (lowercase)"],[/delay\s*\(\s*500\s*\)\s*;/,"Semicolon after delay(500)"]],
hints:["Two bugs are missing semicolons. Look at the ends of lines.","One bug compiles fine but is wrong: it sets instead of compares.","One name has the wrong capital letter."],
sol:`int count = 0;

void setup() {
  Serial.begin(115200);
}

void loop() {
  count++;
  if (count == 10) {
    Serial.println("ten!");
  }
  Serial.println(count);
  delay(500);
}`}}
]},
{n:"Meet your ESP",ls:[
{id:"chips",t:"The ESP family",min:10,tool:"chips",body:`
<p>Espressif makes many chips. They all program the same way in the Arduino IDE, but they differ in speed, radios and pins. Find the name printed on the metal can of your module (e.g. <code>ESP-12F</code> = ESP8266, <code>ESP32-WROOM-32</code> = ESP32, <code>ESP32-S3-WROOM-1</code> = S3).</p>
<p>You picked <b>{{NAME}}</b> ({{EX}}). Change it any time at the top of the page.</p>`,
q:{q:"Which chip has no WiFi?",o:["ESP32-C3","ESP32-H2","ESP8266","ESP32-S2"],a:1,why:"The H2 has Bluetooth LE and Thread/Zigbee (802.15.4), but no WiFi."},
ex:{task:"Which chip would you choose for: (a) a cheap WiFi sensor, (b) a project with a camera and lots of processing, (c) a Bluetooth-only battery button?",hints:["Look at the table: price class, cores, radios.","For (c), think about which chips skip WiFi to save power."],ans:`<p>(a) <b>ESP32-C3</b> (or ESP8266 for very simple things). (b) <b>ESP32-S3</b>: dual core, vector instructions, PSRAM and camera support. (c) <b>ESP32-H2</b> or C3: BLE with low power.</p>`}},
{id:"pins",t:"Pins on your board",min:12,tool:"pins",body:`
<p>Every pin has a <b>GPIO number</b>. In code, use that number. Boards print different labels{{#8266}} (on the ESP8266, D1 = GPIO5 and so on){{/8266}}, so always check a pinout picture for your exact board.</p>
<ul><li><b>Strapping pins</b> are read at power-up to choose the boot mode. A button or circuit pulling them the wrong way stops the board from starting.</li>
<li><b>Flash pins</b> connect to the memory chip. Never touch them.</li>
<li>In this course every pin is a <code>const int</code> at the top of the sketch. Different board? Change one line.</li></ul>`,
q:{q:"Why put pin numbers in <code>const int</code> variables at the top?",o:["It's faster","You can change pins in one place, and the code reads better","The compiler requires it","It saves power"],a:1,why:"digitalWrite(LED, …) is clearer than digitalWrite(2, …), and moving the LED means changing one line."},
ex:{task:"Plan pins for one LED, one button, an I2C display and a relay on your {{NAME}}.",hints:["Use the table above. I2C uses two pins (SDA and SCL).","Keep the button away from strapping pins: {{STRAP}}."],ans:`<p>Using this course's defaults: LED <b>{{LED}}</b>, button <b>{{BTN}}</b>, I2C SDA <b>{{SDA}}</b> / SCL <b>{{SCL}}</b>, relay on <b>{{LED2}}</b> (through a transistor). Any pin from the safe list works too.</p>`}},
{id:"setup",t:"Arduino IDE setup and first upload",min:15,body:`
<ol><li>Install <b>Arduino IDE 2</b>. Open <b>File → Preferences</b> and add to "Additional boards manager URLs":<br><code>{{PKG}}</code></li>
<li><b>Tools → Board → Boards Manager</b>: install <b>{{PKGNAME}}</b>.</li>
<li>Choose <b>Tools → Board → {{SEL}}</b> and the right <b>Port</b>.</li>
<li>Upload the sketch below and open the Serial Monitor at 115200 baud.</li></ol>
<div class="tip">{{USB}} No port at all? Try another USB cable: many only carry power.</div>`,
code:`void setup() {
  Serial.begin(115200);
  delay(1000);
  Serial.println("Hello from {{NAME}}!");
{{#8266}}
  Serial.print("Chip ID: ");
  Serial.println(ESP.getChipId(), HEX);
  Serial.print("CPU MHz: ");
  Serial.println(ESP.getCpuFreqMHz());
{{/8266}}
{{#32}}
  Serial.print("Model: ");
  Serial.println(ESP.getChipModel());
  Serial.print("Cores: ");
  Serial.println(ESP.getChipCores());
  Serial.print("CPU MHz: ");
  Serial.println(ESP.getCpuFreqMHz());
{{/32}}
  Serial.print("Free heap: ");
  Serial.println(ESP.getFreeHeap());
}

void loop() {}`,
q:{q:"The IDE says \"Connecting…\" forever, then fails. What do you try first?",o:["Reinstall the IDE","Hold the BOOT/FLASH button while it connects","Change the baud rate in the code","Delete the sketch"],a:1,why:"Holding BOOT forces the chip into upload mode. Some boards don't do it automatically."},
ex:{task:"Upload the example and write down what it prints for your board. Then change the upload speed to 921600. If uploading fails, what's the fix?",hints:["Upload Speed is in the Tools menu.","Fast speeds depend on the cable and USB chip."],ans:`<p>Go back to <b>115200</b> and use a shorter, better cable. On native-USB boards (S2, S3, C3, C6, H2) the speed setting matters less.</p>`}},
{id:"serial",t:"Talking over Serial",min:10,body:`
<p>Serial is your debug window. <code>Serial.begin(115200)</code> starts it, and the Serial Monitor must use the same baud rate.</p>
<p>Some garbage right after reset is normal: the boot ROM prints at a different speed{{#8266}} (74880 baud){{/8266}}.</p>
<p>To read commands: check <code>Serial.available()</code>, then read a line. Set the Serial Monitor to send "New Line".</p>`,
code:`const int LED = {{LED}};

void setup() {
  Serial.begin(115200);
  pinMode(LED, OUTPUT);
  digitalWrite(LED, {{LEDOFF}});
  Serial.println("Type on or off");
}

void loop() {
  if (Serial.available()) {
    String cmd = Serial.readStringUntil('\\n');
    cmd.trim();
    if (cmd == "on")       { digitalWrite(LED, {{LEDON}});  Serial.println("LED on"); }
    else if (cmd == "off") { digitalWrite(LED, {{LEDOFF}}); Serial.println("LED off"); }
    else Serial.println("Unknown: " + cmd);
  }
}`,
q:{q:"Your Serial Monitor shows only strange symbols. First thing to check?",o:["The baud rate matches Serial.begin","The LED pin","WiFi","The USB driver"],a:0,why:"A mismatched baud rate turns text into garbage."},
ex:{task:"Add a <code>blink N</code> command: <code>blink 5</code> blinks the LED 5 times.",st:`const int LED = {{LED}};

void setup() {
  Serial.begin(115200);
  pinMode(LED, OUTPUT);
}

void loop() {
  if (Serial.available()) {
    String cmd = Serial.readStringUntil('\\n');
    cmd.trim();
    // handle "blink N" here
  }
}`,chk:[[/startsWith\s*\(|indexOf\s*\(|substring\s*\(/,"Finds the command text"],[/toInt\s*\(\s*\)/,"Converts the number with toInt()"],[/for\s*\(/,"Loops N times"]],
hints:["<code>cmd.startsWith(\"blink \")</code> checks the first word.","<code>cmd.substring(6).toInt()</code> gives the number after \"blink \".","Then use a for loop with on, delay, off, delay."],
sol:`const int LED = {{LED}};

void setup() {
  Serial.begin(115200);
  pinMode(LED, OUTPUT);
}

void loop() {
  if (Serial.available()) {
    String cmd = Serial.readStringUntil('\\n');
    cmd.trim();
    if (cmd.startsWith("blink ")) {
      int n = cmd.substring(6).toInt();
      for (int i = 0; i < n; i++) {
        digitalWrite(LED, {{LEDON}});  delay(200);
        digitalWrite(LED, {{LEDOFF}}); delay(200);
      }
      Serial.println("done");
    }
  }
}`}}
]},
{n:"Digital I/O",ls:[
{id:"blink",t:"Blink, the hello world of hardware",min:8,body:`
<p><code>pinMode(pin, OUTPUT)</code> makes a pin an output. <code>digitalWrite(pin, HIGH)</code> sets it to 3.3 V, <code>LOW</code> to 0 V.</p>
<p>On your {{NAME}}: {{LEDNOTE}}.{{#8266}} "Active LOW" means writing LOW turns it <i>on</i>.{{/8266}}</p>`,
code:`const int LED = {{LED}};

void setup() {
  pinMode(LED, OUTPUT);
}

void loop() {
  digitalWrite(LED, {{LEDON}});    // on
  delay(500);
  digitalWrite(LED, {{LEDOFF}});   // off
  delay(500);
}`,
q:{q:"What does pinMode(LED, OUTPUT) do?",o:["Turns the LED on","Makes the pin able to drive things","Reads the pin","Sets the brightness"],a:1,why:"It configures the pin as an output. Then digitalWrite sets its level."},
ex:{task:"Blink <b>SOS</b> in Morse code: 3 short, 3 long, 3 short, then a pause. Write a helper function so you don't repeat yourself.",st:`const int LED = {{LED}};

void setup() {
  pinMode(LED, OUTPUT);
}

void loop() {

}`,chk:[[/void\s+\w+\s*\(\s*int\s+\w+\s*\)/,"A helper function with an int parameter"],[/for\s*\(/,"Uses a loop"],[/digitalWrite/,"Uses digitalWrite"]],
hints:["Write <code>void flash(int ms)</code>: on, wait ms, off, wait 150.","Short ≈ 150 ms, long ≈ 450 ms. Three for loops of 3."],
sol:`const int LED = {{LED}};

void flash(int ms) {
  digitalWrite(LED, {{LEDON}});  delay(ms);
  digitalWrite(LED, {{LEDOFF}}); delay(150);
}

void setup() { pinMode(LED, OUTPUT); }

void loop() {
  for (int i = 0; i < 3; i++) flash(150);
  for (int i = 0; i < 3; i++) flash(450);
  for (int i = 0; i < 3; i++) flash(150);
  delay(1500);
}`}},
{id:"button",t:"Reading a button",min:10,body:`
<p>Use the built-in pull-up: <code>pinMode(pin, INPUT_PULLUP)</code>, and wire the button between the pin and <b>GND</b>.</p>
<ul><li>Not pressed → <b>HIGH</b></li><li>Pressed → <b>LOW</b></li></ul>
<p>Your board's {{BOOT}} button also works as an input after the board has started.</p>`,
code:`const int BTN = {{BTN}};
const int LED = {{LED}};

void setup() {
  pinMode(BTN, INPUT_PULLUP);
  pinMode(LED, OUTPUT);
}

void loop() {
  bool pressed = digitalRead(BTN) == LOW;
  digitalWrite(LED, pressed ? {{LEDON}} : {{LEDOFF}});
}`,
q:{q:"With INPUT_PULLUP and the button to GND, a pressed button reads…",o:["HIGH","LOW","Random","1023"],a:1,why:"Pressing connects the pin to GND, which beats the weak pull-up."},
ex:{task:"Make the button <b>toggle</b> the LED: press once for on, again for off.",st:`const int BTN = {{BTN}};
const int LED = {{LED}};

void setup() {
  pinMode(BTN, INPUT_PULLUP);
  pinMode(LED, OUTPUT);
}

void loop() {

}`,chk:[[/bool\s+\w+\s*=\s*HIGH|int\s+\w+\s*=\s*HIGH/,"Remembers the last reading (starts HIGH)"],[/digitalRead/,"Reads the button"],[/!\s*\w+/,"Flips the LED state with !"]],
hints:["You need two global variables: the last reading and whether the LED is on.","Act only when last was HIGH and now is LOW: the moment of pressing.","Add delay(30) after a change for now. The debounce lesson fixes it properly."],
sol:`const int BTN = {{BTN}};
const int LED = {{LED}};
bool last = HIGH;
bool ledOn = false;

void setup() {
  pinMode(BTN, INPUT_PULLUP);
  pinMode(LED, OUTPUT);
}

void loop() {
  bool now = digitalRead(BTN);
  if (last == HIGH && now == LOW) {
    ledOn = !ledOn;
    digitalWrite(LED, ledOn ? {{LEDON}} : {{LEDOFF}});
    delay(30);
  }
  last = now;
}`}},
{id:"millis",t:"Timing without delay()",min:12,body:`
<p><code>delay()</code> freezes everything: buttons are ignored and WiFi suffers. Instead, check the clock.</p>
<p><code>millis()</code> = milliseconds since boot. Remember when you last acted:</p>
<p><code>if (millis() - last &gt;= interval) { last = millis(); … }</code></p>
<div class="tip">Use <code>unsigned long</code>. Written as a subtraction, it keeps working when millis() wraps around after ~49 days.</div>`,
code:`const int LED1 = {{LED}};
const int LED2 = {{LED2}};
unsigned long lastA = 0, lastB = 0;
bool a = false, b = false;

void setup() {
  pinMode(LED1, OUTPUT);
  pinMode(LED2, OUTPUT);
}

void loop() {
  unsigned long now = millis();
  if (now - lastA >= 500) { lastA = now; a = !a; digitalWrite(LED1, a); }
  if (now - lastB >= 130) { lastB = now; b = !b; digitalWrite(LED2, b); }
}`,
q:{q:"Why is millis() timing better than delay()?",o:["More accurate","The loop keeps running, so other tasks work","Uses less power","delay() doesn't work on ESP"],a:1,why:"Nothing is frozen, so you can blink, read buttons and run WiFi together."},
ex:{task:"Blink LED1 every 500 ms, <b>and</b> light LED2 instantly while the button is held. No delay() allowed.",st:`const int LED1 = {{LED}};
const int LED2 = {{LED2}};
const int BTN = {{BTN}};

void setup() {

}

void loop() {

}`,chk:[[/millis\s*\(\s*\)/,"Uses millis()"],[/delay\s*\(/,"No delay()",false],[/INPUT_PULLUP/,"Button uses INPUT_PULLUP"],[/digitalRead/,"Reads the button"]],
hints:["Set up all three pins in setup().","Blinking: the millis() pattern from the example.","The button check goes <i>outside</i> the timing if, so it runs on every pass."],
sol:`const int LED1 = {{LED}};
const int LED2 = {{LED2}};
const int BTN = {{BTN}};
unsigned long last = 0;
bool on = false;

void setup() {
  pinMode(LED1, OUTPUT);
  pinMode(LED2, OUTPUT);
  pinMode(BTN, INPUT_PULLUP);
}

void loop() {
  if (millis() - last >= 500) {
    last = millis();
    on = !on;
    digitalWrite(LED1, on);
  }
  digitalWrite(LED2, digitalRead(BTN) == LOW);
}`}},
{id:"debounce",t:"Debouncing buttons",min:10,body:`
<p>Button contacts <b>bounce</b>: for 5–20 ms they flicker between HIGH and LOW, and your fast ESP sees several presses.</p>
<p>Fix: accept a new state only after the reading has stayed the same for ~30 ms.</p>`,
code:`const int BTN = {{BTN}};
bool stable = HIGH, lastRead = HIGH;
unsigned long changedAt = 0;
int presses = 0;

void setup() {
  Serial.begin(115200);
  pinMode(BTN, INPUT_PULLUP);
}

void loop() {
  bool r = digitalRead(BTN);
  if (r != lastRead) { changedAt = millis(); lastRead = r; }
  if (millis() - changedAt > 30 && r != stable) {
    stable = r;
    if (stable == LOW) {
      presses++;
      Serial.println(presses);
    }
  }
}`,
q:{q:"One press is counted 3 times. Cause?",o:["Serial bug","Contact bounce","Low voltage","Wrong pin mode"],a:1,why:"Mechanical bounce creates several quick transitions."},
ex:{task:"Extend the example: tell a <b>short press</b> from a <b>long press</b> (held over 1 s) and print which one it was.",chk:[[/unsigned\s+long\s+\w+/,"Stores a time in unsigned long"],[/1000/,"Compares with 1000 ms"],[/long press|LONG/i,"Prints long press"]],
hints:["When the stable state becomes LOW, save <code>downAt = millis()</code>.","When it becomes HIGH again (released), compute how long it was held."],
sol:`const int BTN = {{BTN}};
bool stable = HIGH, lastRead = HIGH;
unsigned long changedAt = 0, downAt = 0;

void setup() {
  Serial.begin(115200);
  pinMode(BTN, INPUT_PULLUP);
}

void loop() {
  bool r = digitalRead(BTN);
  if (r != lastRead) { changedAt = millis(); lastRead = r; }
  if (millis() - changedAt > 30 && r != stable) {
    stable = r;
    if (stable == LOW) downAt = millis();
    else {
      unsigned long held = millis() - downAt;
      Serial.println(held > 1000 ? "long press" : "short press");
    }
  }
}`}}
]},
{n:"Analog & PWM",ls:[
{id:"adc",t:"Reading analog values",min:12,body:`
<p><code>analogRead(pin)</code> turns a voltage into a number. On your {{NAME}} the course uses pin <b>{{ADC}}</b>, with a range of <b>0–{{ADCMAX}}</b>.</p>
{{#8266}}<p>The bare ESP8266 chip only measures 0–1 V, but NodeMCU and D1 mini boards add a divider so A0 takes 0–3.3 V. It's the only analog pin.</p>{{/8266}}
{{#32}}<p>ESP32 chips have many analog pins. <code>analogReadMilliVolts(pin)</code> gives a calibrated value in mV, which is more accurate than doing the maths yourself.</p>{{/32}}
<p><b>Potentiometer:</b> outer legs to 3V3 and GND, middle leg to the analog pin.</p>`,
code:`const int POT = {{ADC}};

void setup() {
  Serial.begin(115200);
  {{ADCSETUP}}
}

void loop() {
  int raw = analogRead(POT);
  float v = raw * 3.3 / {{ADCMAX}}.0;
  Serial.print(raw);
  Serial.print("  ");
  Serial.print(v, 2);
  Serial.println(" V");
  delay(200);
}`,
q:{q:"Half of 3.3 V on your analog pin reads about…",o:["{{ADCMAX}}","half of {{ADCMAX}}","100","0"],a:1,why:"The reading scales with voltage, so 1.65 V is about half the maximum."},
ex:{task:"Build a light sensor: LDR from 3V3 to the analog pin, 10 kΩ from the pin to GND. Print \"bright\" or \"dark\", without flickering at the boundary.",st:`const int LDR = {{ADC}};

void setup() {
  Serial.begin(115200);
  {{ADCSETUP}}
}

void loop() {

}`,chk:[[/analogRead/,"Reads the analog pin"],[/bool\s+\w+/,"Remembers the current state in a bool"],[/>\s*\d+[\s\S]*<\s*\d+|<\s*\d+[\s\S]*>\s*\d+/,"Uses two thresholds"]],
hints:["More light → lower LDR resistance → higher reading.","Flicker happens when the value hovers around one threshold. Use two: switch to bright above 60% of max, back to dark below 50%. That's <b>hysteresis</b>.","Only print when the state actually changes."],
sol:`const int LDR = {{ADC}};
const int MAXV = {{ADCMAX}};
bool bright = false;

void setup() {
  Serial.begin(115200);
  {{ADCSETUP}}
}

void loop() {
  int r = analogRead(LDR);
  if (!bright && r > MAXV * 0.6) { bright = true;  Serial.println("bright"); }
  if (bright  && r < MAXV * 0.5) { bright = false; Serial.println("dark"); }
  delay(100);
}`}},
{id:"pwm",t:"PWM: fading an LED",min:10,body:`
<p>A pin is either on or off, but switching it very fast while changing the on-time (the <b>duty cycle</b>) looks like "half power". That's <b>PWM</b>.</p>
<p><code>analogWrite(pin, 0–255)</code> works on all ESP boards with current Arduino cores.{{#32}} The ESP32 family also has the more flexible <b>LEDC</b> functions: <code>ledcAttach(pin, freq, bits)</code> and <code>ledcWrite(pin, duty)</code> in core 3.x.{{/32}}{{#8266}} On the ESP8266 it's software PWM, not available on GPIO16.{{/8266}}</p>`,
code:`const int LED = {{LED2}};
int level = 0, step = 5;
unsigned long last = 0;

void setup() { pinMode(LED, OUTPUT); }

void loop() {
  if (millis() - last >= 15) {
    last = millis();
    level += step;
    if (level <= 0 || level >= 255) step = -step;
    analogWrite(LED, level);
  }
}`,
q:{q:"analogWrite(pin, 64) gives about…",o:["25% brightness","64%","6%","100%"],a:0,why:"64 / 255 ≈ 25% duty cycle."},
ex:{task:"Control LED brightness with the potentiometer.",st:`const int POT = {{ADC}};
const int LED = {{LED2}};

void setup() {
  {{ADCSETUP}}
  pinMode(LED, OUTPUT);
}

void loop() {

}`,chk:[[/analogRead/,"Reads the pot"],[/map\s*\(|\/\s*\d+/,"Converts the range"],[/analogWrite/,"Writes PWM"]],
hints:["analogRead gives 0–{{ADCMAX}}, but analogWrite wants 0–255.","<code>map(value, 0, {{ADCMAX}}, 0, 255)</code> converts ranges."],
sol:`const int POT = {{ADC}};
const int LED = {{LED2}};

void setup() {
  {{ADCSETUP}}
  pinMode(LED, OUTPUT);
}

void loop() {
  int b = map(analogRead(POT), 0, {{ADCMAX}}, 0, 255);
  analogWrite(LED, b);
  delay(10);
}`}},
{id:"tone",t:"Making sound",min:8,body:`
<p>An <b>active</b> buzzer beeps on its own: just switch it on. A <b>passive</b> buzzer needs a square wave at the note's frequency.</p>
<p><code>tone(pin, freq, ms)</code> plays a note, <code>noTone(pin)</code> stops it. A4 = 440 Hz, and each octave doubles.</p>`,
code:`const int BUZ = {{BUZ}};
int notes[] = {262, 330, 392, 523};   // C E G C

void setup() {
  for (int f : notes) {
    tone(BUZ, f, 150);
    delay(180);
  }
}

void loop() {}`,
q:{q:"Which buzzer needs tone()?",o:["Active","Passive","Both","Neither"],a:1,why:"A passive buzzer has no oscillator inside, so you supply the frequency."},
ex:{task:"When the button is pressed, play a rising \"power-up\" sweep from 300 to 1500 Hz.",st:`const int BUZ = {{BUZ}};
const int BTN = {{BTN}};

void powerUp() {

}

void setup() {
  pinMode(BTN, INPUT_PULLUP);
}

void loop() {

}`,chk:[[/for\s*\(/,"A loop over frequencies"],[/tone\s*\(/,"Uses tone()"],[/noTone\s*\(/,"Stops with noTone()"],[/powerUp\s*\(\s*\)\s*;/,"Calls powerUp()"]],
hints:["A for loop from 300 to 1500 in steps of 30. Call tone(BUZ, f) and wait about 8 ms each step.","In loop(), call powerUp() when the button reads LOW, then wait until it's released."],
sol:`const int BUZ = {{BUZ}};
const int BTN = {{BTN}};

void powerUp() {
  for (int f = 300; f <= 1500; f += 30) {
    tone(BUZ, f);
    delay(8);
  }
  noTone(BUZ);
}

void setup() {
  pinMode(BTN, INPUT_PULLUP);
}

void loop() {
  if (digitalRead(BTN) == LOW) {
    powerUp();
    while (digitalRead(BTN) == LOW) delay(10);
  }
}`}},
{id:"touch",t:"Touch sensing",min:8,need:"touch",body:`
<p>The ESP32, S2 and S3 can sense a finger on a bare wire or a piece of foil. No button needed.</p>
<p><code>touchRead(pin)</code> returns a number that changes when touched. On the classic ESP32 it <b>drops</b> when touched. On the S2 and S3 it <b>rises</b>.</p>
<p>Print the values first, then pick a threshold between "touched" and "not touched".</p>`,
code:`const int PAD = {{TOUCH}};

void setup() {
  Serial.begin(115200);
}

void loop() {
  Serial.println(touchRead(PAD));
  delay(100);
}`,
q:{q:"What's the best way to choose a touch threshold?",o:["Use 50 always","Print values touched and untouched, pick between","Use the max value","Guess"],a:1,why:"Values depend on the wire, the board and even humidity, so measure first."},
ex:{task:"Make a touch toggle: each touch switches the LED on or off.",st:`const int PAD = {{TOUCH}};
const int LED = {{LED}};

void setup() {
  pinMode(LED, OUTPUT);
}

void loop() {

}`,chk:[[/touchRead/,"Uses touchRead()"],[/bool\s+\w+/,"Remembers state"],[/!\s*\w+/,"Toggles with !"]],
hints:["First decide touched = touchRead(PAD) &lt; threshold (ESP32) or &gt; threshold (S2/S3).","Same idea as the button toggle: act only when it changes from not touched to touched."],
sol:`const int PAD = {{TOUCH}};
const int LED = {{LED}};
const int THRESH = 30;          // measure yours first!
bool wasTouched = false, on = false;

void setup() { pinMode(LED, OUTPUT); }

void loop() {
  int v = touchRead(PAD);
  bool touched = {{#s2}}v > THRESH{{/s2}}{{#s3}}v > THRESH{{/s3}}{{#esp32}}v < THRESH{{/esp32}};
  if (touched && !wasTouched) {
    on = !on;
    digitalWrite(LED, on ? {{LEDON}} : {{LEDOFF}});
  }
  wasTouched = touched;
  delay(20);
}`}}
]},
{n:"Displays & sensors",ls:[
{id:"i2c",t:"I2C and the bus scanner",min:10,body:`
<p>I2C connects many devices with two wires: <b>SDA</b> (data) and <b>SCL</b> (clock), plus 3V3 and GND. Each device has an <b>address</b>. Most SSD1306 OLEDs are <code>0x3C</code>.</p>
<p>ESPs let you choose the pins: <code>Wire.begin(SDA, SCL)</code>. This course uses <b>SDA {{SDA}}, SCL {{SCL}}</b> on your {{NAME}}.</p>
{{#8266}}<div class="tip">{{OLED}} Run the scanner with both pairs to check yours.</div>{{/8266}}`,
code:`#include <Wire.h>
const int SDA_PIN = {{SDA}};
const int SCL_PIN = {{SCL}};

void setup() {
  Serial.begin(115200);
  delay(500);
  Wire.begin(SDA_PIN, SCL_PIN);
  Serial.println("Scanning...");
  for (byte a = 1; a < 127; a++) {
    Wire.beginTransmission(a);
    if (Wire.endTransmission() == 0) {
      Serial.print("Found device at 0x");
      Serial.println(a, HEX);
    }
  }
  Serial.println("Done");
}

void loop() {}`,
q:{q:"The scanner finds 0x3C. What's probably there?",o:["A temperature sensor","An SSD1306 OLED","The ESP itself","Nothing"],a:1,why:"0x3C (sometimes 0x3D) is the usual SSD1306 address."},
ex:{task:"Turn the scan into a function <code>int scan()</code> that returns how many devices it found, and call it every 5 seconds so you can plug devices in and out.",chk:[[/int\s+scan\s*\(\s*\)/,"Defines int scan()"],[/return\s+\w+/,"Returns the count"],[/millis\s*\(|delay\s*\(\s*5000/,"Repeats every 5 s"]],
hints:["Move the for loop into the function, with a counter that goes up for every device found.","Call Wire.begin once in setup, and scan() from loop()."],
sol:`#include <Wire.h>

int scan() {
  int n = 0;
  for (byte a = 1; a < 127; a++) {
    Wire.beginTransmission(a);
    if (Wire.endTransmission() == 0) {
      Serial.print("  0x");
      Serial.println(a, HEX);
      n++;
    }
  }
  return n;
}

void setup() {
  Serial.begin(115200);
  Wire.begin({{SDA}}, {{SCL}});
}

void loop() {
  Serial.print("Devices: ");
  Serial.println(scan());
  delay(5000);
}`}},
{id:"oled",t:"Drawing on an OLED",min:15,body:`
<p>Install <b>Adafruit SSD1306</b> and <b>Adafruit GFX</b> from the Library Manager. The screen is 128×64 pixels.</p>
<p>You draw into a buffer in memory, then <code>display.display()</code> sends it to the screen. Forget that line and nothing shows.</p>
<ul><li><code>setCursor(x, y)</code>, <code>setTextSize(1–4)</code>, <code>print()</code>, <code>printf()</code></li>
<li><code>drawRect</code>, <code>fillRect</code>, <code>drawLine</code>, <code>drawCircle</code></li></ul>`,
code:`#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

Adafruit_SSD1306 display(128, 64, &Wire, -1);

void setup() {
  Wire.begin({{SDA}}, {{SCL}});
  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  display.clearDisplay();
  display.setTextColor(SSD1306_WHITE);
  display.setTextSize(2);
  display.setCursor(0, 0);
  display.println("Hello!");
  display.setTextSize(1);
  display.println("{{NAME}} + OLED");
  display.drawRect(0, 40, 128, 20, SSD1306_WHITE);
  display.display();
}

void loop() {}`,
q:{q:"You drew text but the screen is blank. Most likely missing?",o:["delay()","display.display()","Serial.begin()","pinMode()"],a:1,why:"Drawing only changes the buffer. display() sends it to the screen."},
ex:{task:"Show the uptime as big <code>mm:ss</code>, with a progress bar underneath that fills every 10 seconds.",chk:[[/clearDisplay/,"Clears each frame"],[/printf|print/,"Prints the time"],[/fillRect/,"Draws the bar with fillRect"],[/display\.display\s*\(\s*\)/,"Calls display.display()"]],
hints:["Seconds t = millis()/1000. Minutes t/60, seconds t%60. <code>display.printf(\"%02lu:%02lu\", …)</code> adds leading zeros.","Bar width = (millis() % 10000) * 128 / 10000.","Redraw every ~100 ms: clear, draw, display()."],
sol:`// keep the includes, display object and setup() from the example
void loop() {
  unsigned long t = millis() / 1000;
  display.clearDisplay();
  display.setTextSize(3);
  display.setCursor(10, 8);
  display.printf("%02lu:%02lu", t / 60, t % 60);
  int w = (millis() % 10000) * 128 / 10000;
  display.drawRect(0, 46, 128, 14, SSD1306_WHITE);
  display.fillRect(0, 46, w, 14, SSD1306_WHITE);
  display.display();
  delay(100);
}`}},
{id:"dht",t:"Temperature and humidity (DHT22)",min:12,body:`
<p>The DHT22 measures temperature and humidity on one data wire. Install <b>DHT sensor library</b> by Adafruit (it also installs Adafruit Unified Sensor).</p>
<p>Wiring: VCC → 3V3, DATA → GPIO {{DHT}}, GND → GND. DATA needs a 10 kΩ pull-up, which most modules already have.</p>
<div class="tip">Read it at most every 2 seconds. A failed read returns <code>NaN</code>: check with <code>isnan()</code>.</div>`,
code:`#include <DHT.h>
DHT dht({{DHT}}, DHT22);

void setup() {
  Serial.begin(115200);
  dht.begin();
}

void loop() {
  delay(2000);
  float t = dht.readTemperature();
  float h = dht.readHumidity();
  if (isnan(t) || isnan(h)) {
    Serial.println("Read failed");
    return;
  }
  Serial.printf("%.1f C  %.0f %%\\n", t, h);
}`,
q:{q:"Every reading is NaN. First check?",o:["WiFi password","Wiring and the pull-up","Upload speed","OLED address"],a:1,why:"NaN means no valid reply from the sensor: wiring, the wrong pin or a missing pull-up."},
ex:{task:"Track the <b>minimum and maximum</b> temperature since boot and print them with each reading. Use millis(), not delay().",chk:[[/millis\s*\(/,"Uses millis()"],[/isnan/,"Checks for NaN"],[/min\s*\(|max\s*\(|<\s*\w*[mM]in|>\s*\w*[mM]ax/,"Updates min and max"]],
hints:["Globals: <code>float tMin = 999, tMax = -999;</code>","After a good reading: <code>tMin = min(tMin, t); tMax = max(tMax, t);</code>","Use the millis() pattern with 2000 ms."],
sol:`#include <DHT.h>
DHT dht({{DHT}}, DHT22);
float tMin = 999, tMax = -999;
unsigned long last = 0;

void setup() {
  Serial.begin(115200);
  dht.begin();
}

void loop() {
  if (millis() - last < 2000) return;
  last = millis();
  float t = dht.readTemperature();
  if (isnan(t)) return;
  tMin = min(tMin, t);
  tMax = max(tMax, t);
  Serial.printf("now %.1f  min %.1f  max %.1f\\n", t, tMin, tMax);
}`}}
]},
{n:"Wireless",ls:[
{id:"wifi",t:"Connecting to WiFi",min:10,need:"wifi",body:`
<p>In <b>station mode</b> the ESP joins your router like a phone does. Most ESPs only use <b>2.4 GHz</b> networks.</p>
<p>Always use a timeout, so a wrong password doesn't hang the board forever.</p>
<div class="tip">Keep your password out of code you share: put it in a <code>secrets.h</code> tab and <code>#include "secrets.h"</code>.</div>`,
code:`#include <{{WIFI_H}}>
const char* SSID = "your-network";
const char* PASS = "your-password";

void setup() {
  Serial.begin(115200);
  WiFi.mode(WIFI_STA);
  WiFi.begin(SSID, PASS);
  Serial.print("Connecting");
  unsigned long start = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - start < 15000) {
    delay(300);
    Serial.print(".");
  }
  Serial.println();
  if (WiFi.status() == WL_CONNECTED) {
    Serial.print("IP: ");     Serial.println(WiFi.localIP());
    Serial.print("Signal: "); Serial.print(WiFi.RSSI()); Serial.println(" dBm");
  } else {
    Serial.println("Failed");
  }
}

void loop() {}`,
q:{q:"Your ESP can't see your network. Likely reason?",o:["It's 5 GHz only","The OLED is plugged in","Wrong baud rate","A0 is floating"],a:0,why:"Most ESPs are 2.4 GHz only."},
ex:{task:"Stay connected: if WiFi drops, the board reconnects on its own, and the LED blinks fast while disconnected.",st:`#include <{{WIFI_H}}>
const int LED = {{LED}};

void setup() {
  pinMode(LED, OUTPUT);
  WiFi.mode(WIFI_STA);
  WiFi.begin("your-network", "your-password");
}

void loop() {

}`,chk:[[/setAutoReconnect\s*\(\s*true\s*\)/,"Turns on auto-reconnect"],[/WiFi\.status\s*\(\s*\)/,"Checks WiFi.status()"],[/millis\s*\(/,"Blinks with millis()"],[/while\s*\(\s*WiFi/,"No blocking while in loop",false]],
hints:["<code>WiFi.setAutoReconnect(true);</code> in setup does the reconnecting.","In loop: if status isn't WL_CONNECTED, blink with millis() every 100 ms. Otherwise keep the LED off."],
sol:`#include <{{WIFI_H}}>
const int LED = {{LED}};
unsigned long last = 0;
bool on = false;

void setup() {
  pinMode(LED, OUTPUT);
  WiFi.mode(WIFI_STA);
  WiFi.setAutoReconnect(true);
  WiFi.begin("your-network", "your-password");
}

void loop() {
  if (WiFi.status() != WL_CONNECTED) {
    if (millis() - last > 100) {
      last = millis();
      on = !on;
      digitalWrite(LED, on ? {{LEDON}} : {{LEDOFF}});
    }
  } else {
    digitalWrite(LED, {{LEDOFF}});
  }
}`}},
{id:"web",t:"Your own web server",min:15,need:"wifi",body:`
<p>The ESP can host a small website. Each <b>route</b> (like <code>/on</code>) runs a function. Open the ESP's IP address in a browser on the same network.</p>
<p>Call <code>server.handleClient()</code> on every pass of loop(), so keep loop() free of long delays.</p>
<div class="tip">Add <code>#include &lt;{{MDNS_H}}&gt;</code> and <code>MDNS.begin("esp")</code> to open it at <code>http://esp.local</code>{{#8266}} (call <code>MDNS.update()</code> in loop){{/8266}}.</div>`,
code:`#include <{{WIFI_H}}>
#include <{{WS_H}}>
{{WS}} server(80);
const int LED = {{LED}};
bool ledOn = false;

String page() {
  String s = "<html><body style='font-family:sans-serif'>";
  s += "<h1>LED is " + String(ledOn ? "ON" : "OFF") + "</h1>";
  s += "<a href='/on'>ON</a> | <a href='/off'>OFF</a></body></html>";
  return s;
}

void setLed(bool on) {
  ledOn = on;
  digitalWrite(LED, on ? {{LEDON}} : {{LEDOFF}});
  server.sendHeader("Location", "/");
  server.send(303);
}

void setup() {
  pinMode(LED, OUTPUT);
  Serial.begin(115200);
  WiFi.begin("your-network", "your-password");
  while (WiFi.status() != WL_CONNECTED) delay(300);
  Serial.println(WiFi.localIP());
  server.on("/", [] { server.send(200, "text/html", page()); });
  server.on("/on",  [] { setLed(true); });
  server.on("/off", [] { setLed(false); });
  server.begin();
}

void loop() {
  server.handleClient();
}`,
q:{q:"WiFi works but the page never loads. What's missing from loop()?",o:["server.begin()","server.handleClient()","WiFi.begin()","yield()"],a:1,why:"handleClient() is what actually answers browser requests."},
ex:{task:"Add a <code>/data</code> route that returns JSON with the analog reading and uptime, e.g. <code>{\"adc\":512,\"up\":42}</code>.",chk:[[/server\.on\s*\(\s*"\/data"/,"Adds the /data route"],[/application\/json/,"Sends application/json"],[/analogRead/,"Includes the analog reading"],[/millis/,"Includes uptime"]],
hints:["Build the text with String and +.","Inside a C++ string, a quote is written <code>\\\"</code>."],
sol:`// add inside setup(), before server.begin():
server.on("/data", [] {
  String j = "{\\"adc\\":" + String(analogRead({{ADC}})) +
             ",\\"up\\":" + String(millis() / 1000) + "}";
  server.send(200, "application/json", j);
});`}},
{id:"ap",t:"Access point mode",min:10,need:"wifi",body:`
<p>In <b>AP mode</b> the ESP creates its own WiFi network. Your phone joins it directly, no router needed. The ESP's address is then <code>192.168.4.1</code>.</p>
<p><code>WiFi.softAP("ESP-Setup", "12345678")</code>: the password needs at least 8 characters.</p>
<div class="tip">This is how setup screens work. The <b>WiFiManager</b> library opens an AP with a page where you type your home WiFi details, then saves them.</div>`,
code:`#include <{{WIFI_H}}>
#include <{{WS_H}}>
{{WS}} server(80);

void setup() {
  Serial.begin(115200);
  WiFi.mode(WIFI_AP);
  WiFi.softAP("ESP-Setup", "12345678");
  Serial.println(WiFi.softAPIP());   // 192.168.4.1
  server.on("/", [] {
    server.send(200, "text/plain", "Hi from the ESP's own network");
  });
  server.begin();
}

void loop() {
  server.handleClient();
}`,
q:{q:"Default IP of the ESP in AP mode?",o:["192.168.1.1","10.0.0.1","192.168.4.1","127.0.0.1"],a:2,why:"The soft-AP uses 192.168.4.1 by default."},
ex:{task:"Try your home WiFi for 15 s. If it fails, start an AP called <code>ESP-Rescue</code> instead.",chk:[[/millis\s*\(\s*\)\s*-\s*\w+\s*<\s*15000/,"Times out after 15 s"],[/WIFI_AP\b/,"Switches to AP mode"],[/softAP\s*\(\s*"ESP-Rescue"/,"Starts ESP-Rescue"]],
hints:["Reuse the timeout loop from the WiFi lesson.","After the loop, check the status. If not connected: WiFi.mode(WIFI_AP), then softAP."],
sol:`#include <{{WIFI_H}}>

void setup() {
  Serial.begin(115200);
  WiFi.mode(WIFI_STA);
  WiFi.begin("your-network", "your-password");
  unsigned long t = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - t < 15000) delay(250);
  if (WiFi.status() != WL_CONNECTED) {
    WiFi.mode(WIFI_AP);
    WiFi.softAP("ESP-Rescue", "12345678");
    Serial.println("Rescue AP started");
  } else {
    Serial.println(WiFi.localIP());
  }
}

void loop() {}`}},
{id:"ble",t:"Bluetooth Low Energy",min:15,need:"ble",body:`
<p><b>BLE</b> lets your phone talk straight to the ESP. A BLE device offers <b>services</b>, and each service has <b>characteristics</b>: values the phone can read, write or get notified about. Each one has a unique ID (UUID).</p>
<p>Test with the free <b>nRF Connect</b> app: connect, find the characteristic, write <code>1</code> or <code>0</code>.</p>
<div class="tip">In arduino-esp32 core 3.x, <code>getValue()</code> returns an Arduino <code>String</code>. Older 2.x cores returned <code>std::string</code>.</div>`,
code:`#include <BLEDevice.h>
#include <BLEServer.h>

#define SVC_UUID "4fafc201-1fb5-459e-8fcc-c5c9c331914b"
#define CHR_UUID "beb5483e-36e1-4688-b7f5-ea07361b26a8"
const int LED = {{LED}};

class LedCallback : public BLECharacteristicCallbacks {
  void onWrite(BLECharacteristic *c) override {
    String v = c->getValue();
    digitalWrite(LED, v == "1" ? {{LEDON}} : {{LEDOFF}});
  }
};

void setup() {
  pinMode(LED, OUTPUT);
  BLEDevice::init("My{{NAME}}");
  BLEServer *server = BLEDevice::createServer();
  BLEService *svc = server->createService(SVC_UUID);
  BLECharacteristic *chr = svc->createCharacteristic(
    CHR_UUID,
    BLECharacteristic::PROPERTY_READ | BLECharacteristic::PROPERTY_WRITE);
  chr->setCallbacks(new LedCallback());
  chr->setValue("0");
  svc->start();
  BLEDevice::getAdvertising()->addServiceUUID(SVC_UUID);
  BLEDevice::startAdvertising();
}

void loop() {}`,
q:{q:"In BLE, what does a phone read or write?",o:["A service","A characteristic","A MAC address","A topic"],a:1,why:"Characteristics hold the values. Services group them."},
ex:{task:"Add a second characteristic that the phone can <b>read</b>, holding the uptime in seconds. Update it every second.",chk:[[/createCharacteristic[\s\S]*createCharacteristic/,"Creates a second characteristic"],[/PROPERTY_READ/,"It's readable"],[/setValue\s*\(\s*String\s*\(\s*millis/,"Sets it from millis()"]],
hints:["Make a new UUID: change one character of the first. Keep the BLECharacteristic pointer in a global variable.","In loop(): <code>upChr-&gt;setValue(String(millis() / 1000));</code> then delay(1000)."],
sol:`// global:
BLECharacteristic *upChr;
#define UP_UUID "beb5483e-36e1-4688-b7f5-ea07361b26a9"

// in setup(), before svc->start():
upChr = svc->createCharacteristic(UP_UUID, BLECharacteristic::PROPERTY_READ);

void loop() {
  upChr->setValue(String(millis() / 1000));
  delay(1000);
}`}}
]},
{n:"Internet of Things",ls:[
{id:"http",t:"Getting data from the internet",min:15,need:"wifi",body:`
<p>Use <code>HTTPClient</code> to call web APIs, and the <b>ArduinoJson</b> library (v7) to read the reply.</p>
<p>Most APIs use HTTPS. <code>WiFiClientSecure</code> with <code>setInsecure()</code> skips checking the server's certificate. That's fine for learning, but it means you can't be sure who you're talking to.</p>
<p>The example uses Open-Meteo, a free weather API with no key needed.</p>`,
code:`#include <{{WIFI_H}}>
#include <{{HTTP_H}}>
#include <WiFiClientSecure.h>
#include <ArduinoJson.h>

const char* URL = "https://api.open-meteo.com/v1/forecast"
  "?latitude=32.08&longitude=34.78&current=temperature_2m";  // change to your city

void setup() {
  Serial.begin(115200);
  WiFi.begin("your-network", "your-password");
  while (WiFi.status() != WL_CONNECTED) delay(300);

  WiFiClientSecure client;
  client.setInsecure();
  HTTPClient http;
  http.begin(client, URL);
  int code = http.GET();
  if (code == 200) {
    JsonDocument doc;
    deserializeJson(doc, http.getString());
    float t = doc["current"]["temperature_2m"];
    Serial.printf("Outside: %.1f C\\n", t);
  } else {
    Serial.printf("HTTP error %d\\n", code);
  }
  http.end();
}

void loop() {}`,
q:{q:"What does client.setInsecure() do?",o:["Turns off WiFi encryption","Skips checking the server's certificate","Disables HTTPS","Speeds up WiFi"],a:1,why:"Still encrypted, but the ESP doesn't verify the server's identity."},
ex:{task:"Move the fetch into <code>float fetchTemp()</code> that returns NAN on failure, and call it every 10 minutes.",chk:[[/float\s+fetchTemp\s*\(\s*\)/,"Defines float fetchTemp()"],[/NAN/,"Returns NAN on failure"],[/600000/,"Every 600 000 ms"],[/millis\s*\(/,"Times it with millis()"]],
hints:["Put WiFiClientSecure and HTTPClient as local variables inside the function: their memory is freed when it returns.","In loop: <code>if (millis() - last &gt;= 600000 || last == 0)</code>."],
sol:`float fetchTemp() {
  WiFiClientSecure client;
  client.setInsecure();
  HTTPClient http;
  http.begin(client, URL);
  float t = NAN;
  if (http.GET() == 200) {
    JsonDocument doc;
    deserializeJson(doc, http.getString());
    t = doc["current"]["temperature_2m"];
  }
  http.end();
  return t;
}

unsigned long last = 0;
void loop() {
  if (last == 0 || millis() - last >= 600000) {
    last = millis();
    float t = fetchTemp();
    if (!isnan(t)) Serial.println(t);
  }
}`}},
{id:"ntp",t:"Getting the real time (NTP)",min:10,need:"wifi",body:`
<p>The ESP has no clock battery, so it gets the time from the internet with <b>NTP</b>. One line sets it up, with a time-zone rule that handles daylight saving for you.</p>
<p>Israel's rule: <code>IST-2IDT,M3.4.4/26,M10.5.0</code>. Search "posix TZ" for other places.</p>`,
code:`#include <{{WIFI_H}}>
#include <time.h>
const char* TZ_RULE = "IST-2IDT,M3.4.4/26,M10.5.0";

void setup() {
  Serial.begin(115200);
  WiFi.begin("your-network", "your-password");
  while (WiFi.status() != WL_CONNECTED) delay(300);
  {{TZFN}}(TZ_RULE, "pool.ntp.org");
}

void loop() {
  time_t now = time(nullptr);
  if (now > 1700000000) {              // synced yet?
    struct tm *t = localtime(&now);
    char buf[32];
    strftime(buf, sizeof buf, "%d/%m/%Y %H:%M:%S", t);
    Serial.println(buf);
  }
  delay(1000);
}`,
q:{q:"Why check now &gt; 1700000000 before printing?",o:["Leap years","Until NTP syncs, time starts near 1970","Saves memory","strftime needs it"],a:1,why:"Before the first sync, time() counts from 1 Jan 1970."},
ex:{task:"Print \"Good morning\", \"Good afternoon\" or \"Good evening\" based on the real hour, once a minute.",chk:[[/tm_hour/,"Reads tm_hour"],[/if\s*\(/,"Chooses with if"],[/60000|60\s*\*\s*1000/,"Once a minute"]],
hints:["<code>localtime(&amp;now)-&gt;tm_hour</code> gives 0–23.","Morning: under 12. Afternoon: under 18. Else evening."],
sol:`unsigned long last = 0;

void loop() {
  if (last != 0 && millis() - last < 60000) return;
  time_t now = time(nullptr);
  if (now < 1700000000) return;
  last = millis();
  int h = localtime(&now)->tm_hour;
  if (h < 12)      Serial.println("Good morning");
  else if (h < 18) Serial.println("Good afternoon");
  else             Serial.println("Good evening");
}`}},
{id:"mqtt",t:"MQTT: messages between devices",min:18,need:"wifi",body:`
<p>MQTT is how most IoT devices talk. A <b>broker</b> (server) passes messages. Devices <b>publish</b> to a <b>topic</b> like <code>home/room/temp</code>, and every client <b>subscribed</b> to it gets the message.</p>
<p>Install <b>PubSubClient</b>. For testing, use the public broker <code>broker.hivemq.com</code> on port 1883 and the <b>MQTT Explorer</b> app.</p>
<div class="warn">Public brokers are open to everyone. Use a unique topic and never send anything private. For real projects run your own broker (e.g. Mosquitto).</div>`,
code:`#include <{{WIFI_H}}>
#include <PubSubClient.h>
WiFiClient net;
PubSubClient mqtt(net);
const char* TOPIC = "yourname-1234/esp/led";   // make it unique
const int LED = {{LED}};

void onMsg(char *topic, byte *data, unsigned int len) {
  String m;
  for (unsigned int i = 0; i < len; i++) m += (char)data[i];
  digitalWrite(LED, m == "on" ? {{LEDON}} : {{LEDOFF}});
}

void reconnect() {
  while (!mqtt.connected()) {
    String id = "esp-" + String({{CHIPID}}, HEX);
    if (mqtt.connect(id.c_str())) mqtt.subscribe(TOPIC);
    else delay(2000);
  }
}

void setup() {
  pinMode(LED, OUTPUT);
  WiFi.begin("your-network", "your-password");
  while (WiFi.status() != WL_CONNECTED) delay(300);
  mqtt.setServer("broker.hivemq.com", 1883);
  mqtt.setCallback(onMsg);
}

void loop() {
  if (!mqtt.connected()) reconnect();
  mqtt.loop();
}`,
q:{q:"Who receives a message published to home/temp?",o:["Only the broker","Every client subscribed to home/temp","Every client on the broker","The sender"],a:1,why:"The broker forwards it to everyone subscribed to that topic."},
ex:{task:"Publish the analog reading every 30 s, and use a <b>Last Will</b> so the broker announces <code>offline</code> if your ESP disappears.",chk:[[/connect\s*\([^)]*,[^)]*,[^)]*,[^)]*,[^)]*\)/,"connect() with a last will"],[/publish\s*\([^)]*"online"/,"Publishes online"],[/30000/,"Every 30 s"]],
hints:["PubSubClient has <code>connect(id, willTopic, willQos, willRetain, willMessage)</code>.","Right after connecting, publish <code>online</code> to the same status topic with retain = true.","Publish with <code>mqtt.publish(topic, String(value).c_str())</code> on a millis() timer."],
sol:`const char* STATUS = "yourname-1234/esp/status";
unsigned long lastPub = 0;

void reconnect() {
  while (!mqtt.connected()) {
    String id = "esp-" + String({{CHIPID}}, HEX);
    if (mqtt.connect(id.c_str(), STATUS, 1, true, "offline")) {
      mqtt.publish(STATUS, "online", true);
      mqtt.subscribe(TOPIC);
    } else delay(2000);
  }
}

void loop() {
  if (!mqtt.connected()) reconnect();
  mqtt.loop();
  if (millis() - lastPub > 30000) {
    lastPub = millis();
    mqtt.publish("yourname-1234/esp/adc", String(analogRead({{ADC}})).c_str());
  }
}`}}
]},
{n:"Pro techniques",ls:[
{id:"isr",t:"Interrupts",min:12,body:`
<p>An <b>interrupt</b> runs a function the instant a pin changes, even in the middle of other code. Perfect for fast pulses (encoders, flow meters).</p>
<ul><li><code>attachInterrupt(digitalPinToInterrupt(pin), fn, FALLING)</code></li>
<li>Mark the function <code>IRAM_ATTR</code> so it lives in RAM and is safe while flash is busy.</li>
<li>Keep it tiny: no Serial, no delay. Set a flag or count.</li>
<li>Variables it changes must be <code>volatile</code>.</li>{{#8266}}<li>Works on every GPIO except 16.</li>{{/8266}}</ul>`,
code:`const int BTN = {{BTN}};
volatile unsigned long pulses = 0;

void IRAM_ATTR onPulse() {
  pulses++;
}

void setup() {
  Serial.begin(115200);
  pinMode(BTN, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(BTN), onPulse, FALLING);
}

void loop() {
  noInterrupts();
  unsigned long n = pulses;
  interrupts();
  Serial.println(n);
  delay(1000);
}`,
q:{q:"Why <code>volatile</code> on pulses?",o:["It's faster","It tells the compiler the value can change at any moment","It saves RAM","Required for Serial"],a:1,why:"Otherwise the compiler may keep an old copy in a register and miss changes made by the interrupt."},
ex:{task:"Reaction-time game: after a random 2–5 s the LED turns on, and you press the button as fast as you can. Print your time in ms. Pressing too early counts as a false start.",st:`const int BTN = {{BTN}};
const int LED = {{LED}};
volatile bool hit = false;
volatile unsigned long pressedAt = 0;

void IRAM_ATTR onPress() {

}

void setup() {
  Serial.begin(115200);
  pinMode(BTN, INPUT_PULLUP);
  pinMode(LED, OUTPUT);
  attachInterrupt(digitalPinToInterrupt(BTN), onPress, FALLING);
}

void loop() {

}`,chk:[[/random\s*\(/,"Random wait with random()"],[/pressedAt\s*=\s*millis/,"ISR saves the press time"],[/hit\s*=\s*true/,"ISR sets a flag"],[/false start/i,"Detects a false start"]],
hints:["ISR: <code>pressedAt = millis(); hit = true;</code>. Nothing else.","Globals for the game: <code>unsigned long goAt, ledOnAt; bool lit;</code>. Set goAt = millis() + random(2000, 5000).","In loop: turn the LED on when millis() ≥ goAt. When hit is true, check whether the LED was lit, print, then reset everything for a new round."],
sol:`const int BTN = {{BTN}};
const int LED = {{LED}};
volatile bool hit = false;
volatile unsigned long pressedAt = 0;
unsigned long goAt = 0, ledOnAt = 0;
bool lit = false;

void IRAM_ATTR onPress() {
  pressedAt = millis();
  hit = true;
}

void newRound() {
  digitalWrite(LED, {{LEDOFF}});
  lit = false;
  goAt = millis() + random(2000, 5000);
  hit = false;
}

void setup() {
  Serial.begin(115200);
  pinMode(BTN, INPUT_PULLUP);
  pinMode(LED, OUTPUT);
  attachInterrupt(digitalPinToInterrupt(BTN), onPress, FALLING);
  newRound();
}

void loop() {
  if (!lit && millis() >= goAt) {
    lit = true;
    ledOnAt = millis();
    digitalWrite(LED, {{LEDON}});
  }
  if (hit) {
    if (!lit) Serial.println("false start!");
    else { Serial.print(pressedAt - ledOnAt); Serial.println(" ms"); }
    delay(1000);
    newRound();
  }
}`}},
{id:"fsm",t:"State machines",min:12,body:`
<p>Big projects get messy with lots of nested ifs. A <b>state machine</b> keeps them clean: the device is always in exactly one <b>state</b>, and <b>events</b> (time passing, a button, a message) move it to another.</p>
<p>Use an <code>enum</code> for the states and a <code>switch</code> in loop(). Draw it on paper first: circles for states, arrows for events.</p>`,
code:`enum State { GREEN, YELLOW, RED };
State st = GREEN;
unsigned long since = 0;
const int G = {{LED2}}, Y = {{BUZ}}, R = {{LED}};

void go(State s) { st = s; since = millis(); }

void setup() {
  pinMode(G, OUTPUT); pinMode(Y, OUTPUT); pinMode(R, OUTPUT);
}

void loop() {
  unsigned long t = millis() - since;
  digitalWrite(G, st == GREEN);
  digitalWrite(Y, st == YELLOW);
  digitalWrite(R, st == RED);
  switch (st) {
    case GREEN:  if (t > 5000) go(YELLOW); break;
    case YELLOW: if (t > 1500) go(RED);    break;
    case RED:    if (t > 5000) go(GREEN);  break;
  }
}`,
q:{q:"Main benefit of a state machine?",o:["Less flash","Each state's behaviour and exits are in one clear place","Required for WiFi","Faster"],a:1,why:"You can read each state on its own and see exactly when it changes."},
ex:{task:"Add a pedestrian button: pressing it during GREEN makes the light change 1 s later (never later than normal).",chk:[[/greenTime|green\w*\s*=/i,"A variable for the green time"],[/min\s*\(|<\s*\w+/,"Takes the sooner time"],[/digitalRead/,"Reads the button"]],
hints:["Replace the fixed 5000 in GREEN with a variable <code>greenTime</code>.","On a press during GREEN: <code>greenTime = min(greenTime, t + 1000);</code>","Reset greenTime to 5000 each time you go back to GREEN."],
sol:`unsigned long greenTime = 5000;
const int BTN = {{BTN}};   // pinMode(BTN, INPUT_PULLUP) in setup

void loop() {
  unsigned long t = millis() - since;
  if (st == GREEN && digitalRead(BTN) == LOW)
    greenTime = min(greenTime, t + 1000);
  // ... digitalWrites as before ...
  switch (st) {
    case GREEN:  if (t > greenTime) go(YELLOW); break;
    case YELLOW: if (t > 1500) go(RED); break;
    case RED:    if (t > 5000) { greenTime = 5000; go(GREEN); } break;
  }
}`}},
{id:"class",t:"Writing your own class",min:16,body:`
<p>A <b>class</b> bundles data <i>and</i> the functions that work on it. It's how libraries like <code>DHT</code> or <code>Adafruit_SSD1306</code> are built, and now you can write your own.</p>
<ul><li><b>private</b> members are hidden inside. <b>public</b> ones are what other code uses.</li>
<li>The <b>constructor</b> (same name as the class) runs when you create one.</li>
<li>Make as many objects as you like: <code>Button a(4), b(5);</code></li></ul>`,
code:`class Button {
  int pin;
  bool stable = HIGH, lastRead = HIGH;
  unsigned long changedAt = 0;
public:
  Button(int p) : pin(p) {}
  void begin() { pinMode(pin, INPUT_PULLUP); }
  // true once, at the moment of pressing
  bool pressed() {
    bool r = digitalRead(pin);
    if (r != lastRead) { changedAt = millis(); lastRead = r; }
    if (millis() - changedAt > 30 && r != stable) {
      stable = r;
      return stable == LOW;
    }
    return false;
  }
};

Button btn({{BTN}});

void setup() {
  Serial.begin(115200);
  btn.begin();
}

void loop() {
  if (btn.pressed()) Serial.println("click");
}`,
q:{q:"What does the constructor <code>Button(int p) : pin(p) {}</code> do?",o:["Reads the button","Stores the pin number when the object is created","Debounces","Sets up Serial"],a:1,why:"It runs at creation and copies p into the member variable pin."},
ex:{task:"Write a <code>class Blinker</code> that blinks any pin at any interval without delay(). Use two at once: <code>Blinker a({{LED}}, 500), b({{LED2}}, 130);</code> with <code>a.update(); b.update();</code> in loop().",st:`class Blinker {

};

Blinker a({{LED}}, 500), b({{LED2}}, 130);

void setup() {
  a.begin();
  b.begin();
}

void loop() {
  a.update();
  b.update();
}`,chk:[[/class\s+Blinker/,"Defines class Blinker"],[/public\s*:/,"Has a public section"],[/Blinker\s*\(\s*int\s+\w+\s*,\s*(unsigned\s+)?(long|int)\s+\w+\s*\)/,"Constructor takes pin and interval"],[/void\s+update\s*\(\s*\)/,"Has update()"],[/millis\s*\(/,"Uses millis()"],[/delay\s*\(/,"No delay()",false]],
hints:["Private members: <code>int pin; unsigned long interval, last = 0; bool on = false;</code>","Constructor: <code>Blinker(int p, unsigned long i) : pin(p), interval(i) {}</code>","update() is the millis() pattern from the timing lesson."],
sol:`class Blinker {
  int pin;
  unsigned long interval, last = 0;
  bool on = false;
public:
  Blinker(int p, unsigned long i) : pin(p), interval(i) {}
  void begin() { pinMode(pin, OUTPUT); }
  void update() {
    if (millis() - last >= interval) {
      last = millis();
      on = !on;
      digitalWrite(pin, on);
    }
  }
};

Blinker a({{LED}}, 500), b({{LED2}}, 130);

void setup() { a.begin(); b.begin(); }

void loop() { a.update(); b.update(); }`}},
{id:"tasks",t:"FreeRTOS tasks",min:14,need:"32",body:`
<p>The ESP32 family runs <b>FreeRTOS</b>, a small operating system. You can create <b>tasks</b>: functions that run side by side, each with its own forever-loop. The ESP32 and S3 even have two cores.</p>
<ul><li><code>xTaskCreate(fn, "name", stackBytes, param, priority, handle)</code></li>
<li>Inside a task use <code>vTaskDelay(pdMS_TO_TICKS(ms))</code>. It lets other tasks run while waiting.</li>
<li>A task function must never return. It loops forever (or deletes itself).</li></ul>
<div class="tip">Tasks sharing a variable can clash. Simple flags are fine. For anything bigger, use a queue or mutex.</div>`,
code:`const int LED = {{LED}};

void blinkTask(void *param) {
  pinMode(LED, OUTPUT);
  for (;;) {
    digitalWrite(LED, {{LEDON}});
    vTaskDelay(pdMS_TO_TICKS(200));
    digitalWrite(LED, {{LEDOFF}});
    vTaskDelay(pdMS_TO_TICKS(800));
  }
}

void setup() {
  Serial.begin(115200);
  xTaskCreate(blinkTask, "blink", 2048, NULL, 1, NULL);
}

void loop() {
  Serial.println("loop() keeps running");
  delay(1000);
}`,
q:{q:"Why vTaskDelay inside tasks?",o:["It's more accurate","It lets other tasks run while this one waits","It saves flash","It's required by Serial"],a:1,why:"The scheduler gives the CPU to other tasks during the wait."},
ex:{task:"Run <b>two</b> blink tasks for two LEDs at different speeds, using one task function and the <code>param</code> to pass each LED's settings.",chk:[[/xTaskCreate[\s\S]*xTaskCreate/,"Creates two tasks"],[/struct\s+\w+/,"A struct for the settings"],[/\(\s*\w+\s*\*\s*\)\s*param|static_cast/,"Casts param back to your struct"],[/vTaskDelay/,"Uses vTaskDelay"]],
hints:["Make <code>struct BlinkCfg { int pin; int ms; };</code> and two global configs.","Pass <code>&amp;cfgA</code> as the param. In the task: <code>BlinkCfg *c = (BlinkCfg *)param;</code>","Then use <code>c-&gt;pin</code> and <code>c-&gt;ms</code>."],
sol:`struct BlinkCfg { int pin; int ms; };
BlinkCfg cfgA = { {{LED}}, 500 };
BlinkCfg cfgB = { {{LED2}}, 130 };

void blinkTask(void *param) {
  BlinkCfg *c = (BlinkCfg *)param;
  pinMode(c->pin, OUTPUT);
  bool on = false;
  for (;;) {
    on = !on;
    digitalWrite(c->pin, on);
    vTaskDelay(pdMS_TO_TICKS(c->ms));
  }
}

void setup() {
  xTaskCreate(blinkTask, "A", 2048, &cfgA, 1, NULL);
  xTaskCreate(blinkTask, "B", 2048, &cfgB, 1, NULL);
}

void loop() { delay(1000); }`}},
{id:"fs",t:"Saving data: LittleFS",min:12,body:`
<p>Variables vanish when power goes off. <b>LittleFS</b> is a small file system in the ESP's flash for settings, logs or web pages.</p>
<p>Under <b>Tools → Partition Scheme</b> (ESP32) or <b>Flash Size</b> (ESP8266), choose an option with a file system.</p>
<div class="tip">Flash wears out after many writes. Write when something actually changes, never on every loop.</div>`,
code:`#include <LittleFS.h>

void setup() {
  Serial.begin(115200);
  {{FSBEGIN}};
  int boots = 0;
  File f = LittleFS.open("/boots.txt", "r");
  if (f) { boots = f.parseInt(); f.close(); }
  boots++;
  f = LittleFS.open("/boots.txt", "w");
  f.print(boots);
  f.close();
  Serial.printf("Boot number %d\\n", boots);
}

void loop() {}`,
q:{q:"Why not write to flash every loop?",o:["Slow to compile","Flash has limited write cycles","Only one file allowed","It turns off WiFi"],a:1,why:"Each write wears the flash a little. Thousands per second would wear it out fast."},
ex:{task:"Make the toggle-button LED remember its state after a power cut.",chk:[[/LittleFS\.open\s*\([^)]*"w"/,"Writes a file"],[/LittleFS\.open\s*\([^)]*"r"/,"Reads it at startup"],[/void\s+save\w*\s*\(/,"A save function"]],
hints:["Write <code>void saveLed(bool on)</code> that writes \"1\" or \"0\" to /led.txt.","Call it only when the toggle happens.","In setup: open /led.txt for reading. If it exists, apply the state."],
sol:`#include <LittleFS.h>

void saveLed(bool on) {
  File f = LittleFS.open("/led.txt", "w");
  f.print(on ? "1" : "0");
  f.close();
}

bool loadLed() {
  File f = LittleFS.open("/led.txt", "r");
  if (!f) return false;
  bool on = f.read() == '1';
  f.close();
  return on;
}

// setup(): {{FSBEGIN}}; ledOn = loadLed(); apply it
// in the toggle: ledOn = !ledOn; saveLed(ledOn);`}},
{id:"sleep",t:"Deep sleep for batteries",min:12,body:`
<p>Radios use tens to hundreds of mA. In <b>deep sleep</b> almost everything switches off and the chip draws microamps.</p>
{{#8266}}<ul><li><code>ESP.deepSleep(20e6)</code> sleeps 20 s (microseconds).</li><li>To wake by itself, wire <b>GPIO16 (D0) to RST</b>. Remove the wire while uploading.</li></ul>{{/8266}}
{{#32}}<ul><li><code>esp_sleep_enable_timer_wakeup(20 * 1000000ULL)</code> then <code>esp_deep_sleep_start()</code>. No extra wire needed.</li><li>Variables marked <code>RTC_DATA_ATTR</code> survive the sleep.</li></ul>{{/32}}
<p>Waking is a <b>reset</b>: setup() runs again and loop() is never reached.</p>
<div class="tip">Dev boards keep their USB chip and LEDs powered, so they still draw milliamps while asleep. For real battery life use a low-power board or a bare module.</div>`,
code:`{{#32}}
RTC_DATA_ATTR int wakes = 0;     // survives deep sleep

{{/32}}
void setup() {
  Serial.begin(115200);
  delay(500);
{{#32}}
  wakes++;
  Serial.printf("Wake #%d\\n", wakes);
{{/32}}
{{#8266}}
  Serial.println("Awake!");
{{/8266}}
  // read a sensor, send it...
  Serial.println("Sleeping 20 s");
{{#8266}}
  ESP.deepSleep(20e6);            // GPIO16 must be wired to RST
{{/8266}}
{{#32}}
  esp_sleep_enable_timer_wakeup(20 * 1000000ULL);
  esp_deep_sleep_start();
{{/32}}
}

void loop() {}`,
q:{q:"After deep sleep, your code continues…",o:["Where it stopped","At the start of loop()","From setup(), like a reset","It doesn't wake"],a:2,why:"Waking from deep sleep is a reset."},
ex:{task:"Wake up, read the analog pin, and only print \"ALERT\" when the value changed by more than 10% since the last wake. Then sleep 10 s.",chk:[[/RTC_DATA_ATTR|rtcUserMemory/,"Keeps the last value through sleep"],[/analogRead/,"Reads the sensor"],[/ALERT/,"Prints ALERT"],[/deep_sleep_start|deepSleep/,"Goes back to sleep"]],
hints:["You need to remember the previous value across sleeps.{{#32}} An <code>RTC_DATA_ATTR int</code> does it.{{/32}}{{#8266}} On the ESP8266 use <code>ESP.rtcUserMemoryRead/Write</code>.{{/8266}}","Compare <code>abs(now - last) &gt; {{ADCMAX}} / 10</code>."],
sol:`{{#32}}
RTC_DATA_ATTR int lastVal = -1;

void setup() {
  Serial.begin(115200);
  {{ADCSETUP}}
  int v = analogRead({{ADC}});
  if (lastVal >= 0 && abs(v - lastVal) > {{ADCMAX}} / 10) Serial.println("ALERT");
  lastVal = v;
  esp_sleep_enable_timer_wakeup(10 * 1000000ULL);
  esp_deep_sleep_start();
}
{{/32}}
{{#8266}}
struct { uint32_t magic; int32_t last; } rtc;

void setup() {
  Serial.begin(115200);
  ESP.rtcUserMemoryRead(0, (uint32_t *)&rtc, sizeof rtc);
  int v = analogRead(A0);
  if (rtc.magic == 0xC0FFEE && abs(v - rtc.last) > 1023 / 10) Serial.println("ALERT");
  rtc.magic = 0xC0FFEE;
  rtc.last = v;
  ESP.rtcUserMemoryWrite(0, (uint32_t *)&rtc, sizeof rtc);
  ESP.deepSleep(10e6);
}
{{/8266}}

void loop() {}`}},
{id:"ota",t:"Uploading over WiFi (OTA)",min:10,need:"wifi",body:`
<p>With <b>OTA</b> (over-the-air) you upload new code over WiFi. Handy when the board is inside a box or on the ceiling.</p>
<p>Upload this once over USB. A network port with the hostname then appears in <b>Tools → Port</b>. Choose it and upload as usual.</p>
<div class="warn">Every sketch must include the OTA code, or you'll need USB again. Set a password so others on your network can't flash your board.</div>`,
code:`#include <{{WIFI_H}}>
#include <ArduinoOTA.h>

void setup() {
  WiFi.begin("your-network", "your-password");
  while (WiFi.status() != WL_CONNECTED) delay(300);
  ArduinoOTA.setHostname("my-esp");
  ArduinoOTA.setPassword("choose-a-password");
  ArduinoOTA.begin();
}

void loop() {
  ArduinoOTA.handle();
  // your code here, no long delays
}`,
q:{q:"You upload a sketch without the OTA code. Next upload?",o:["Still works over WiFi","Needs USB","Board is bricked","Nothing changes"],a:1,why:"The new sketch replaces everything, so the board stops listening for OTA."},
ex:{task:"Print the upload progress as a percentage to Serial during an OTA update.",chk:[[/onProgress/,"Uses onProgress"],[/\*\s*100\s*\/|100\.0?\s*\*/,"Calculates a percentage"]],
hints:["<code>ArduinoOTA.onProgress(...)</code> takes a function with (progress, total).","Use a lambda: <code>[](unsigned int p, unsigned int t) { … }</code>"],
sol:`ArduinoOTA.onProgress([](unsigned int p, unsigned int total) {
  Serial.printf("Updating %u%%\\n", p * 100 / total);
});
ArduinoOTA.onEnd([] { Serial.println("Done!"); });`}},
{id:"espnow",t:"ESP-NOW: board to board",min:15,need:"wifi",body:`
<p><b>ESP-NOW</b> lets ESP boards send short messages (up to 250 bytes) straight to each other: no router, very fast, good range. Great for remotes and sensor nodes.</p>
<p>The sender needs the receiver's <b>MAC address</b>. Print it on the receiver with <code>WiFi.macAddress()</code>.</p>
{{#32}}<div class="tip">This is the arduino-esp32 core 3.x API. In 2.x the receive callback took <code>(const uint8_t *mac, const uint8_t *data, int len)</code>.</div>{{/32}}`,
code:`// SENDER
#include <{{WIFI_H}}>
{{#8266}}
#include <espnow.h>
{{/8266}}
{{#32}}
#include <esp_now.h>
{{/32}}
const int BTN = {{BTN}};
uint8_t peer[] = {0x24, 0x0A, 0xC4, 0x00, 0x00, 0x00};  // receiver's MAC

void setup() {
  pinMode(BTN, INPUT_PULLUP);
  WiFi.mode(WIFI_STA);
  esp_now_init();
{{#8266}}
  esp_now_set_self_role(ESP_NOW_ROLE_CONTROLLER);
  esp_now_add_peer(peer, ESP_NOW_ROLE_SLAVE, 1, NULL, 0);
{{/8266}}
{{#32}}
  esp_now_peer_info_t p = {};
  memcpy(p.peer_addr, peer, 6);
  p.channel = 0;
  p.encrypt = false;
  esp_now_add_peer(&p);
{{/32}}
}

void loop() {
  uint8_t pressed = digitalRead(BTN) == LOW;
  esp_now_send(peer, &pressed, 1);
  delay(50);
}`,
q:{q:"What does ESP-NOW need that normal WiFi projects don't?",o:["A router","The other board's MAC address","Internet","An MQTT broker"],a:1,why:"Messages go straight to a MAC address."},
ex:{task:"Write the <b>receiver</b>: its LED lights while the sender's button is held.",chk:[[/esp_now_register_recv_cb/,"Registers a receive callback"],[/esp_now_init/,"Initialises ESP-NOW"],[/digitalWrite/,"Drives the LED"]],
hints:["Same includes and esp_now_init() as the sender, in WIFI_STA mode.","{{#8266}}Callback: <code>void onRecv(uint8_t *mac, uint8_t *data, uint8_t len)</code>, and set role ESP_NOW_ROLE_SLAVE.{{/8266}}{{#32}}Callback: <code>void onRecv(const esp_now_recv_info_t *info, const uint8_t *data, int len)</code>.{{/32}}"],
sol:`#include <{{WIFI_H}}>
{{#8266}}
#include <espnow.h>
{{/8266}}
{{#32}}
#include <esp_now.h>
{{/32}}
const int LED = {{LED}};

{{#8266}}
void onRecv(uint8_t *mac, uint8_t *data, uint8_t len) {
{{/8266}}
{{#32}}
void onRecv(const esp_now_recv_info_t *info, const uint8_t *data, int len) {
{{/32}}
  if (len > 0) digitalWrite(LED, data[0] ? {{LEDON}} : {{LEDOFF}});
}

void setup() {
  pinMode(LED, OUTPUT);
  WiFi.mode(WIFI_STA);
  esp_now_init();
{{#8266}}
  esp_now_set_self_role(ESP_NOW_ROLE_SLAVE);
{{/8266}}
  esp_now_register_recv_cb(onRecv);
}

void loop() {}`}}
]},
{n:"Projects",ls:[
{id:"proj-weather",t:"Project: OLED weather station",min:90,need:"wifi",body:`
<p>Build a desk station that shows:</p>
<ul><li>The current time (NTP)</li><li>Room temperature and humidity (DHT22)</li><li>Outside temperature from the internet, every 10 min</li><li>A WiFi signal indicator</li></ul>
<p><b>Uses:</b> classes or functions, I2C and OLED, DHT22, WiFi, HTTP and JSON, NTP, millis() timing.</p>
<div class="tip">Plan the screen on paper first: 128×64 pixels. Size-1 text is 6×8 pixels per character.</div>`,
ex:{task:"Build it so nothing blocks: the clock must tick every second, even while the weather is being fetched or WiFi is down.",hints:["Give each job its own timer: screen 1 s, DHT 2 s, weather 10 min.","Keep the latest values in globals. A single draw() function only reads them.","If a fetch fails, retry after a minute, not in a tight loop."],ans:`<p><b>Structure:</b> globals <code>roomT, roomH, outT, lastDraw, lastDht, lastWeather</code>. setup(): Wire, display, dht, WiFi with timeout, NTP, first fetch. loop(): three <code>if (millis() - lastX &gt;= interval)</code> blocks, then draw() once a second. draw(): time big on top, room values, outside value, and signal bars from <code>WiFi.RSSI()</code> (−50 dBm = 4 bars, −80 = 1).</p>`}},
{id:"proj-lamp",t:"Project: WiFi lamp",min:120,need:"wifi",body:`
<p>Control an LED strip (through a MOSFET) three ways, all kept in sync:</p>
<ul><li>A physical button (debounced, toggle)</li><li>A web page with ON/OFF and a brightness slider</li><li>MQTT messages, with the state published back</li></ul>
<p><b>Uses:</b> your Button class, PWM, web server, MQTT, LittleFS.</p>`,
ex:{task:"Make all three controls change the same state, and make every change show up everywhere.",hints:["One function owns the state: <code>void setLamp(bool on, int level)</code>. Every control calls it.","setLamp writes the PWM, saves to LittleFS and publishes the state (retained).","Use <code>…/lamp/set</code> for commands and <code>…/lamp/state</code> for reports, so you don't loop."],ans:`<p><b>Key idea:</b> one source of truth. <code>setLamp()</code> → <code>analogWrite</code> → <code>save()</code> → <code>mqtt.publish(".../lamp/state", json, true)</code>. The button, the <code>/set?on=1&amp;level=128</code> route and the MQTT callback only parse their input and call setLamp(). The web page reads <code>/state</code> to stay current.</p>`}},
{id:"proj-node",t:"Project: battery sensor node",min:120,body:`
<p>A node that wakes every 10 minutes, measures, reports and sleeps again.</p>
<ul><li>Reads a sensor and the battery voltage (divider into the analog pin)</li><li>Sends the data{{#wifi}} by MQTT or ESP-NOW{{/wifi}}{{#nowifi}} over BLE advertising{{/nowifi}}</li><li>Deep-sleeps the rest of the time</li></ul>
<p><b>Uses:</b> voltage dividers, deep sleep, RTC memory, wireless.</p>`,
ex:{task:"Make each wake as short as possible. Aim for under 3 seconds awake.",hints:["Connecting is the slow part. ESP-NOW skips the router entirely. For WiFi, a static IP (<code>WiFi.config</code>) skips DHCP.","Save the WiFi channel in RTC memory and reuse it next wake.","If sending fails within ~8 s, give up and sleep anyway."],ans:`<p><b>Flow in setup():</b> read RTC memory → read sensor and battery → connect quickly (static IP + saved channel, or ESP-NOW) → send → save state → sleep. Measure the awake time with millis() and send that too, so you can see each improvement.</p>`}},
{id:"proj-own",t:"Your own project",min:60,body:`
<p>The real skill is turning an idea into code. Use this process for anything you build:</p>
<ol><li><b>Describe it</b> in 2–3 sentences: what it does, for whom.</li>
<li><b>List inputs and outputs</b>: sensors, buttons, LEDs, screens, network.</li>
<li><b>Pick the chip</b>: WiFi or BLE? Battery? Enough pins?</li>
<li><b>Draw the states</b> and the events between them.</li>
<li><b>Build in small steps</b>: test each part alone (a sketch per sensor), then combine.</li>
<li><b>Refactor</b>: move repeated code into functions and classes.</li></ol>`,
ex:{task:"Plan a project of your own using steps 1–4. Then build the first part.",hints:["Start with something you'd actually use: a room monitor, a doorbell notifier, a plant waterer, a game controller.","For step 4, write states like IDLE, MEASURING, SENDING, ERROR and the arrows between them."],ans:`<p>No single answer. A good plan fits on one page, and its first build step works on its own in under an hour.</p>`}}
]}
];
BANK.forEach(s=>s.ls.forEach(l=>{LESSONS[l.id]=l}));
