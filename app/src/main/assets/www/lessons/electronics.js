P({id:"elec",name:"Electronics Basics",icon:"V",color:"#2563eb",tier:0,needs:[],
desc:"Volts, amps and ohms. LEDs, resistors, breadboards, schematics, measuring and soldering.",
ls:["volts","ohm","led",
{id:"rcodes",t:"Reading resistor colour codes",min:8,tool:"rcode",body:`
<p>Small resistors don't have numbers printed on them. They have <b>colour bands</b>.</p>
<p>On a 4-band resistor: <b>band 1</b> = first digit, <b>band 2</b> = second digit, <b>band 3</b> = multiplier (how many zeros), <b>band 4</b> = tolerance (gold ±5%, silver ±10%).</p>
<p>Colours 0–9: <b>black, brown, red, orange, yellow, green, blue, violet, grey, white</b>.</p>
<div class="tip">Read from the side <i>away</i> from the gold or silver band. Not sure? Measure it with a multimeter.</div>`,
q:{q:"Red, red, brown, gold is…",o:["22 Ω","220 Ω","2.2 kΩ","221 Ω"],a:1,why:"2, 2, then one zero (brown = ×10): 220 Ω, ±5%."},
ex:{task:"What colours does a 10 kΩ ±5% resistor have? And a 4.7 kΩ one?",hints:["10 kΩ = 10 000: digits 1 and 0, then three zeros.","4.7 kΩ = 4700: digits 4 and 7, then two zeros."],ans:`<p>10 kΩ: <b>brown, black, orange, gold</b>. 4.7 kΩ: <b>yellow, violet, red, gold</b>.</p>`}},
"bread","meter",
{id:"schematic",t:"Reading schematics",min:10,body:`
<p>A <b>schematic</b> is a map of a circuit. It shows what connects to what, not where parts physically sit.</p>
<ul><li><b>Resistor</b>: zigzag line or a small rectangle</li>
<li><b>Capacitor</b>: two parallel lines (one curved if it's polarised)</li>
<li><b>Diode / LED</b>: a triangle pointing at a bar. Current flows in the triangle's direction. An LED adds two little arrows</li>
<li><b>Ground</b>: three shrinking horizontal lines. All ground symbols are connected</li>
<li><b>VCC / 3V3</b>: an arrow or bar pointing up, labelled with the voltage</li>
<li>A <b>dot</b> where lines cross means connected. No dot means they just cross</li></ul>
<p>Lines with the same <b>label</b> (like SDA) are connected even if no line is drawn between them.</p>`,
q:{q:"Two lines cross with no dot. They are…",o:["Connected","Not connected","Shorted","Grounded"],a:1,why:"Only a dot at the crossing means a connection."},
ex:{task:"Describe in words the schematic for: GPIO pin → 220 Ω → LED → GND.",hints:["Follow the current from the pin to ground.","Which way does the LED's triangle point?"],ans:`<p>A line from the GPIO label goes into a resistor symbol, then into the LED's anode (flat side of the triangle). The triangle points towards the bar (cathode), which goes down to a ground symbol.</p>`}},
"logic",
{id:"acdc",t:"DC, AC and frequency",min:8,body:`
<p><b>DC</b> (direct current) flows one way at a steady voltage: batteries, USB, your ESP.</p>
<p><b>AC</b> (alternating current) keeps reversing direction. Mains power in Israel is <b>230 V AC at 50 Hz</b>: it reverses 50 times per second.</p>
<p><b>Frequency</b> (Hz) = how many cycles per second. 1 kHz = 1000 per second.</p>
<p>Phone chargers and USB power supplies turn mains AC into safe 5 V DC. That's the only way your projects should touch mains.</p>
<div class="tip">PWM from an ESP isn't AC. It's DC switched on and off: it never goes negative.</div>`,
q:{q:"What frequency is the ESP's default PWM?",o:["50 Hz","1 kHz","1 MHz","Depends on the LED"],a:1,why:"analogWrite defaults to around 1 kHz on ESP cores, fast enough that an LED doesn't visibly flicker."},
ex:{task:"A signal repeats every 20 ms. What is its frequency?",hints:["Frequency = 1 / period.","20 ms = 0.02 s."],ans:`<p>1 / 0.02 = <b>50 Hz</b>, the same as mains.</p>`}},
{id:"solder",t:"Soldering basics",min:10,body:`
<p>Most ESP boards and sensors come with loose header pins that you have to solder on.</p>
<ul><li>Use a temperature-controlled iron at about <b>330–370 °C</b>, a damp sponge or brass wool, and thin solder (0.6–0.8 mm) with flux inside.</li>
<li><b>Heat the joint, not the solder.</b> Touch the iron to the pin and the pad together for 1–2 s, then feed solder into the joint.</li>
<li>A good joint is shiny and shaped like a small volcano. A ball sitting on top means the pad wasn't hot enough.</li>
<li>Tip for headers: push them into a breadboard to hold them straight, place the board on top, and solder one corner pin first.</li></ul>
<div class="warn">The tip is hot enough to burn you badly. Always put it back in its stand. Work with ventilation (flux fumes), wash your hands afterwards, and ask an adult the first time if you can.</div>`,
q:{q:"The solder forms a round ball and doesn't stick to the pad. Why?",o:["Too much flux","The pad wasn't heated enough","The iron is too hot","Wrong solder colour"],a:1,why:"Solder only flows onto metal that's hot enough. Heat pad and pin together first."},
ex:{task:"List the steps to solder a 15-pin header onto a sensor board.",hints:["How do you keep the pins straight?","Why solder just one pin first?"],ans:`<p>1. Put the header in a breadboard. 2. Place the board on it. 3. Solder one end pin and check it's straight (reheat to adjust). 4. Solder the opposite end. 5. Do the rest. 6. Inspect for bridges between pins.</p>`}},
{id:"safety",t:"Safe habits on the bench",min:6,body:`
<ul><li><b>Unplug before rewiring.</b> A wrong wire for a split second can kill a pin.</li>
<li><b>Check for shorts</b> between 3V3/5V and GND with the multimeter's continuity beep before powering a new build.</li>
<li><b>Static</b> (ESD) can damage chips. Touch something metal before handling boards in dry weather.</li>
<li><b>LiPo batteries</b> can catch fire if punctured, shorted or charged wrongly. Use a proper charger with protection.</li>
<li><b>Never</b> connect anything to mains (230 V) yourself.</li>
<li>If something gets hot or smells, unplug it immediately.</li></ul>`,
q:{q:"Best time to check for a short between 5V and GND?",o:["After powering it","Before powering a new build","Never","Only if it smokes"],a:1,why:"A quick continuity check before power-on catches mistakes safely."},
ex:{task:"Write your own 5-point checklist to run before powering any new circuit.",hints:["Think about polarity: what parts have a + and −?","Think about what voltage each part needs."],ans:`<p>Example: 1. No short between power and GND. 2. Polarised parts (LEDs, electrolytic caps, diodes) the right way round. 3. Every part gets the right voltage (3.3 V vs 5 V). 4. Every LED has a resistor. 5. All grounds connected together.</p>`}}
]});

P({id:"comp",name:"Components & Circuits",icon:"Ω",color:"#1d4ed8",tier:1,needs:["elec"],
desc:"Capacitors, diodes, transistors, MOSFETs, relays, motors, batteries and level shifting.",
ls:["caps",
{id:"rc",t:"RC circuits and filters",min:10,body:`
<p>A resistor feeding a capacitor makes an <b>RC circuit</b>. The capacitor charges along a curve: after one time constant <b>τ = R × C</b> it reaches about <b>63%</b>, and after 5τ it's practically full.</p>
<p>Uses:</p>
<ul><li><b>Hardware debounce</b>: 10 kΩ + 100 nF on a button smooths out the bounce.</li>
<li><b>Low-pass filter</b>: turns PWM into a smooth DC voltage (a simple DAC).</li>
<li><b>Delays</b>: e.g. holding a reset pin low for a moment at power-up.</li></ul>`,
q:{q:"After one τ, a charging capacitor is at about…",o:["50%","63%","90%","100%"],a:1,why:"That's the definition of the time constant: 1 − 1/e ≈ 63%."},
ex:{task:"You filter a 1 kHz PWM signal. Choose R and C so τ is about 10 ms (much slower than the PWM).",hints:["τ = R × C. Pick a common R first, like 10 kΩ.","C = 0.01 / 10 000."],ans:`<p>10 kΩ and <b>1 µF</b> give τ = 10 ms. The output is a smooth voltage proportional to the duty cycle.</p>`}},
{id:"diodes",t:"Diodes",min:10,body:`
<p>A <b>diode</b> lets current through in one direction only. The stripe marks the <b>cathode</b> (−).</p>
<ul><li>Silicon diodes (1N4148, 1N4007) drop about <b>0.7 V</b> when conducting. <b>Schottky</b> diodes (1N5817) drop only ~0.3 V.</li>
<li><b>Reverse-polarity protection</b>: a diode in series with the power input blocks current if the battery goes in backwards.</li>
<li><b>Flyback</b>: across motors and relay coils (you'll use this soon).</li>
<li><b>Zener</b> diodes conduct backwards at a set voltage, useful for clamping a signal.</li></ul>`,
q:{q:"5 V goes through a silicon diode. What reaches the other side?",o:["5 V","About 4.3 V","About 0.7 V","0 V"],a:1,why:"The diode drops ~0.7 V: 5 − 0.7 = 4.3 V."},
ex:{task:"Your board's 5V pin is often fed from USB through a diode. Why would the makers put it there?",hints:["What happens if you connect an external 5 V supply to the 5V pin while USB is also plugged in?"],ans:`<p>It stops current from flowing <i>back</i> into your computer's USB port when the board is powered from the 5V pin. That's also why the 5V pin often reads ~4.7 V on USB.</p>`}},
"transistor",
{id:"mosfet",t:"MOSFETs for big loads",min:12,body:`
<p>For LED strips, motors and heaters, an <b>N-channel logic-level MOSFET</b> is the best switch: almost no gate current and very little heat.</p>
<ul><li><b>Low-side switch</b>: Source → GND, Drain → the load's −, load's + → supply.</li>
<li>GPIO → ~100 Ω → Gate, plus <b>10 kΩ from Gate to GND</b> so it stays off while the ESP boots.</li>
<li>Choose one that fully turns on at 2.5 V or less (look for R<sub>DS(on)</sub> specified at V<sub>GS</sub> = 2.5 V). AO3400 or IRLZ44N are common.</li>
<li>Heat in the MOSFET: <b>P = I² × R<sub>DS(on)</sub></b>.</li></ul>`,
q:{q:"Why the 10 kΩ from gate to GND?",o:["To limit current","To keep it off while the pin is floating at boot","To make it faster","To protect the LED"],a:1,why:"During boot the GPIO is an input. Without a pull-down the gate floats and the load may flicker on."},
ex:{task:"A MOSFET with R<sub>DS(on)</sub> = 0.05 Ω switches 2 A. How much heat? Does it need a heatsink?",hints:["P = I² × R.","Small packages handle roughly 0.5–1 W without a heatsink."],ans:`<p>2² × 0.05 = <b>0.2 W</b>. Warm but fine without a heatsink.</p>`}},
{id:"relay",t:"Relays",min:10,body:`
<p>A <b>relay</b> is a switch flipped by an electromagnet. It completely separates the ESP side from what it switches.</p>
<ul><li>Contacts: <b>COM</b> (common), <b>NO</b> (normally open: connected only when on), <b>NC</b> (normally closed).</li>
<li>The coil needs more current than a GPIO gives, so drive it through a transistor, with a <b>flyback diode</b> across the coil.</li>
<li>Ready-made <b>relay modules</b> include all that. Many are <b>active LOW</b> (LOW = on) and need 5 V for the coil.</li></ul>
<div class="warn">Relays rated for 230 V don't make mains safe for you to wire. Stick to low voltage.</div>`,
q:{q:"You want a lamp ON when the relay is OFF. Use…",o:["NO","NC","COM only","Two relays"],a:1,why:"NC is connected when the coil is off."},
ex:{task:"Your relay module turns on when you write LOW. Write two lines that make <code>relayOn()</code> and <code>relayOff()</code> readable in code.",hints:["Wrap the confusing active-LOW logic in functions so the rest of the code doesn't care."],ans:`<p><code>void relayOn() { digitalWrite(RELAY, LOW); }</code><br><code>void relayOff() { digitalWrite(RELAY, HIGH); }</code></p>`}},
{id:"motors",t:"DC motors and H-bridges",min:12,body:`
<p>A DC motor spins one way with + and − connected, and the other way when swapped. An <b>H-bridge</b> does the swapping electronically.</p>
<ul><li>Good modules: <b>TB6612FNG</b> or <b>DRV8833</b>. The old L298N works but wastes a lot of power as heat.</li>
<li>Two inputs per motor: IN1/IN2. One HIGH and one LOW = forward, swap = reverse, both LOW = coast.</li>
<li>PWM on one input (or the EN/PWM pin) sets the speed.</li>
<li>Motors draw a big <b>stall current</b> at start. Give them their own supply and connect the grounds.</li></ul>`,
q:{q:"IN1 = HIGH, IN2 = HIGH on most H-bridges means…",o:["Forward","Reverse","Brake","Full speed"],a:2,why:"Both high (or both low on some chips) shorts the motor terminals together, which brakes it."},
ex:{task:"Fill in the table for one motor: forward, reverse, stop.",hints:["Forward: one pin HIGH, the other LOW."],ans:`<p>Forward: IN1 HIGH, IN2 LOW. Reverse: IN1 LOW, IN2 HIGH. Stop: both LOW (coast) or both HIGH (brake, on most drivers).</p>`}},
"power",
{id:"battery",t:"Batteries and measuring them",min:10,body:`
<table class="stack"><thead><tr><th>Type</th><th>Voltage</th><th>Notes</th></tr></thead><tbody>
<tr><td>Alkaline AA</td><td>1.5 V (falls as it empties)</td><td>Not rechargeable</td></tr>
<tr><td>NiMH AA</td><td>1.2 V</td><td>Rechargeable, safe</td></tr>
<tr><td>LiPo / 18650</td><td>3.7 V nominal, 4.2 V full, ~3.0 V empty</td><td>Lots of energy. Needs a protected charger such as TP4056 with protection</td></tr></tbody></table>
<p style="margin-top:14px">To measure a battery with the ESP, scale it down with a <b>voltage divider</b> into an analog pin. Use high values (100 kΩ) so the divider itself barely drains the battery.</p>`,
q:{q:"A LiPo cell reads 4.2 V. It's…",o:["Empty","Half full","Fully charged","Damaged"],a:2,why:"4.2 V is a full LiPo cell. Around 3.0–3.3 V it's empty."},
ex:{task:"Design a divider so a 4.2 V battery gives no more than 3.3 V at the analog pin, then write the formula to get the battery voltage back from the pin voltage.",hints:["Two equal 100 kΩ resistors halve it: 2.1 V max.","Battery = pin voltage × (R1 + R2) / R2."],ans:`<p>100 kΩ + 100 kΩ → max 2.1 V. In code: <code>vBat = vPin * 2;</code></p>`}},
{id:"levelshift",t:"Mixing 5 V and 3.3 V",min:10,body:`
<ul><li><b>5 V output → ESP input</b>: use a divider (1 kΩ + 2 kΩ) or a level shifter. Never connect it directly.</li>
<li><b>ESP output → 5 V input</b>: often works directly, because many 5 V chips see anything above ~2.5–3 V as HIGH. Check the datasheet. Some, like WS2812 LEDs, are borderline.</li>
<li><b>Two-way buses</b> (I2C): use a BSS138 level-shifter module.</li>
<li><b>Fast one-way signals</b> (LED strips): a 74AHCT125 buffer.</li></ul>`,
q:{q:"An HC-SR04's ECHO pin outputs 5 V. Connect it to the ESP…",o:["Directly","Through a divider or level shifter","Through a capacitor","Through an LED"],a:1,why:"5 V on an ESP input is outside its rating. Bring it down to 3.3 V."},
ex:{task:"You have one 10 kΩ and one 20 kΩ resistor. Build a 5 V → 3.3 V divider. Which goes where?",hints:["Vout = Vin × R2 / (R1 + R2), where R2 goes to GND."],ans:`<p>10 kΩ from the 5 V signal to the ESP pin, <b>20 kΩ from the pin to GND</b>: 5 × 20/30 = 3.33 V.</p>`}}
]});
