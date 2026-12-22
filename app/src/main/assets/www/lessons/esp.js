P({id:"espf",name:"ESP Fundamentals",icon:"IO",color:"#0369a1",tier:1,needs:["elec","cpp"],
desc:"Your chip and its pins, the IDE, Serial, GPIO, buttons, timing, analog, PWM, sound and touch.",
ls:["chips","pins","setup","serial","blink","button","millis","debounce","adc","pwm",
{id:"rgb",t:"RGB LEDs and colour mixing",min:10,body:`
<p>An RGB LED is three LEDs (red, green, blue) in one. Mixing their brightness with PWM makes any colour.</p>
<ul><li><b>Common cathode</b>: the long leg goes to GND, and each colour leg goes to a GPIO through its own resistor (~220 Ω). HIGH = on.</li>
<li><b>Common anode</b>: the long leg goes to 3V3, and it's inverted: <code>255 − value</code>.</li></ul>
<p>Red + green = yellow, green + blue = cyan, all three = white-ish.</p>`,
code:`const int R = {{LED2}}, G = {{BUZ}}, B = {{BTN}};   // any 3 free pins

void color(int r, int g, int b) {
  analogWrite(R, r);
  analogWrite(G, g);
  analogWrite(B, b);
}

void setup() {
  pinMode(R, OUTPUT); pinMode(G, OUTPUT); pinMode(B, OUTPUT);
}

void loop() {
  color(255, 0, 0);   delay(600);   // red
  color(255, 160, 0); delay(600);   // orange
  color(0, 255, 255); delay(600);   // cyan
  color(150, 0, 255); delay(600);   // purple
}`,
q:{q:"On a common-anode RGB LED, analogWrite(pin, 0) makes that colour…",o:["Off","Fully on","Half","Blink"],a:1,why:"The anode is at 3.3 V. A LOW pin lets current flow, so it's fully on."},
ex:{task:"Make a smooth <b>rainbow</b>: cycle the hue 0–359 continuously without delay().",st:`const int R = {{LED2}}, G = {{BUZ}}, B = {{BTN}};

void color(int r, int g, int b) {
  analogWrite(R, r); analogWrite(G, g); analogWrite(B, b);
}

void setup() {
  pinMode(R, OUTPUT); pinMode(G, OUTPUT); pinMode(B, OUTPUT);
}

void loop() {

}`,chk:[[/millis\s*\(/,"Uses millis()"],[/360|359/,"Hue wraps at 360"],[/color\s*\(/,"Calls color()"],[/delay\s*\(/,"No delay()",false]],
hints:["Split the wheel into 3 parts of 120°. In part 1, red fades out while green fades in. Part 2 is green → blue, part 3 is blue → red.","Inside a part: <code>int x = (h % 120) * 255 / 120;</code>","Advance h by 1 every ~10 ms using millis()."],
sol:`int h = 0;
unsigned long last = 0;

void loop() {
  if (millis() - last < 10) return;
  last = millis();
  h = (h + 1) % 360;
  int x = (h % 120) * 255 / 120;
  if (h < 120)      color(255 - x, x, 0);
  else if (h < 240) color(0, 255 - x, x);
  else              color(x, 0, 255 - x);
}`}},
"tone","touch",
{id:"resets",t:"Resets, crashes and the watchdog",min:10,body:`
<p>When an ESP restarts unexpectedly, it remembers <b>why</b>. Printing the reason at boot saves hours of guessing.</p>
<ul><li><b>Power-on</b>: normal start</li><li><b>Brownout</b>: the voltage dipped (weak supply, WiFi spikes)</li><li><b>Watchdog</b>: your code blocked too long</li><li><b>Panic / exception</b>: a crash (bad pointer, array out of range)</li><li><b>Deep sleep</b>: woke from sleep</li></ul>
<p><code>ESP.restart()</code> restarts the board on purpose, for example after saving new settings.</p>`,
code:`{{#32}}
#include <esp_system.h>

const char *reason() {
  switch (esp_reset_reason()) {
    case ESP_RST_POWERON:   return "power on";
    case ESP_RST_SW:        return "software restart";
    case ESP_RST_PANIC:     return "crash (panic)";
    case ESP_RST_INT_WDT:
    case ESP_RST_TASK_WDT:  return "watchdog";
    case ESP_RST_BROWNOUT:  return "brownout";
    case ESP_RST_DEEPSLEEP: return "deep sleep wake";
    default:                return "other";
  }
}
{{/32}}

void setup() {
  Serial.begin(115200);
  delay(500);
  Serial.print("Reset reason: ");
{{#8266}}
  Serial.println(ESP.getResetReason());
{{/8266}}
{{#32}}
  Serial.println(reason());
{{/32}}
}

void loop() {
  if (Serial.available() && Serial.read() == 'r') ESP.restart();
}`,
q:{q:"Your board resets with reason \"brownout\" every time WiFi starts. Fix?",o:["Add delay()","A stronger power supply or a big capacitor on 3V3","Change the baud rate","Use a different pin"],a:1,why:"Brownout means the voltage dropped below the safe level."},
ex:{task:"Count boots that were caused by crashes or the watchdog, and keep the count across restarts.",chk:[[/LittleFS|Preferences|EEPROM|RTC_DATA_ATTR/,"Stores the count somewhere persistent"],[/WDT|wdt|Exception|PANIC|getResetReason/,"Checks for crash reasons"]],
hints:["You'll need storage that survives a reset: LittleFS from the Pro path, or {{#32}}an <code>RTC_DATA_ATTR</code> variable (survives resets but not power loss){{/32}}{{#8266}}RTC user memory{{/8266}}.","Check the reason first, then increment only for crash types."],
ans:`<p>At boot: read the reason, and if it's a panic or watchdog, load the count, add 1, save it, and print it. A rising number after a night of running tells you there's a hidden bug.</p>`}}
]});

P({id:"sense",name:"Sensors & Displays",icon:"°C",color:"#0284c7",tier:2,needs:["espf"],
desc:"I2C, OLED graphics, temperature, distance, motion, servos, LED strips and rotary encoders.",
ls:["i2c","oled",
{id:"oled-anim",t:"OLED graphics and animation",min:14,body:`
<p>Smooth animation on an OLED follows one loop: <b>clear → draw everything at its new position → display()</b>, about 30 times per second.</p>
<ul><li>Keep positions in variables and change them a little each frame.</li>
<li>Bounce: when a shape hits an edge, flip its speed (<code>dx = -dx</code>).</li>
<li>Bitmaps: draw small icons with <code>display.drawBitmap(x, y, data, w, h, SSD1306_WHITE)</code>. Online converters turn images into byte arrays.</li></ul>`,
code:`#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
Adafruit_SSD1306 display(128, 64, &Wire, -1);

float x = 20, y = 20, dx = 2.2, dy = 1.4;
const int R = 5;

void setup() {
  Wire.begin({{SDA}}, {{SCL}});
  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);
}

void loop() {
  x += dx; y += dy;
  if (x < R || x > 127 - R) dx = -dx;
  if (y < R || y > 63 - R)  dy = -dy;
  display.clearDisplay();
  display.drawRect(0, 0, 128, 64, SSD1306_WHITE);
  display.fillCircle(x, y, R, SSD1306_WHITE);
  display.display();
  delay(30);
}`,
q:{q:"The ball leaves a trail of old positions on screen. What's missing?",o:["display.display()","clearDisplay() each frame","delay()","Wire.begin()"],a:1,why:"Without clearing, old drawings stay in the buffer."},
ex:{task:"Add a paddle at the bottom that follows a potentiometer. If the ball touches the paddle it bounces, and if it passes, show \"GAME OVER\".",chk:[[/analogRead/,"Reads the pot"],[/map\s*\(/,"Maps it to the screen width"],[/fillRect/,"Draws the paddle"],[/GAME OVER/,"Shows GAME OVER"]],
hints:["Paddle x = map(analogRead({{ADC}}), 0, {{ADCMAX}}, 0, 128 − width).","When y reaches the paddle's row: if x is between paddleX and paddleX + width, set dy = −dy. Otherwise game over."],
ans:`<p>Add <code>int px</code> each frame from the pot. Draw <code>fillRect(px, 60, 24, 3, …)</code>. Replace the bottom-edge bounce with: <code>if (y &gt; 57) { if (x &gt;= px &amp;&amp; x &lt;= px + 24) dy = -fabs(dy); else gameOver = true; }</code>. When gameOver is true, draw the text instead of the ball.</p>`}},
"dht",
{id:"bme280",t:"BME280: temperature, humidity, pressure",min:10,body:`
<p>The <b>BME280</b> is an accurate I2C sensor for temperature, humidity <i>and</i> air pressure. Install <b>Adafruit BME280</b>.</p>
<p>Its address is <code>0x76</code> or <code>0x77</code>. Run the I2C scanner if you're not sure.</p>
<div class="tip">Cheap "BMP280" boards look the same but have no humidity. The scanner can't tell them apart, but the library will fail to start with the wrong one.</div>`,
code:`#include <Wire.h>
#include <Adafruit_BME280.h>
Adafruit_BME280 bme;

void setup() {
  Serial.begin(115200);
  Wire.begin({{SDA}}, {{SCL}});
  if (!bme.begin(0x76)) {
    Serial.println("BME280 not found (try 0x77)");
    while (true) delay(1000);
  }
}

void loop() {
  Serial.printf("%.1f C  %.0f %%  %.1f hPa\\n",
    bme.readTemperature(), bme.readHumidity(), bme.readPressure() / 100.0F);
  delay(2000);
}`,
q:{q:"readPressure() returns pascals. To get hPa you…",o:["Multiply by 100","Divide by 100","Divide by 1000","Nothing"],a:1,why:"1 hPa = 100 Pa."},
ex:{task:"Estimate altitude with <code>bme.readAltitude(1013.25)</code> and print the change in metres since boot (carry the board up some stairs!).",chk:[[/readAltitude\s*\(/,"Uses readAltitude"],[/float\s+\w+\s*=\s*bme\.readAltitude/,"Saves the starting altitude"],[/-\s*\w+/,"Subtracts the start"]],
hints:["In setup, store <code>start = bme.readAltitude(1013.25);</code>","Each loop print <code>bme.readAltitude(1013.25) - start</code>. One floor is roughly 3 m."],
ans:`<p>Save the start altitude in a global during setup, then print the difference every second. Pressure changes with the weather, so the number drifts slowly over hours, but it's great for short moves.</p>`}},
{id:"ds18b20",t:"DS18B20 waterproof temperature",min:10,body:`
<p>The <b>DS18B20</b> uses the <b>1-Wire</b> bus: many sensors on one data pin, each with its own ID. Waterproof versions are great for liquids and outdoors.</p>
<p>Install <b>OneWire</b> and <b>DallasTemperature</b>. Wiring: red → 3V3, black → GND, yellow (data) → a GPIO with a <b>4.7 kΩ pull-up</b> to 3V3.</p>
<div class="tip">−127 °C means "sensor not found": check the pull-up and wiring.</div>`,
code:`#include <OneWire.h>
#include <DallasTemperature.h>
OneWire bus({{DHT}});
DallasTemperature sensors(&bus);

void setup() {
  Serial.begin(115200);
  sensors.begin();
  Serial.printf("Found %d sensor(s)\\n", sensors.getDeviceCount());
}

void loop() {
  sensors.requestTemperatures();
  float t = sensors.getTempCByIndex(0);
  if (t == DEVICE_DISCONNECTED_C) Serial.println("not found");
  else Serial.printf("%.2f C\\n", t);
  delay(1000);
}`,
q:{q:"How many DS18B20 sensors can share one data pin?",o:["1","2","Many: each has a unique ID","Only with I2C"],a:2,why:"1-Wire addresses each sensor by its built-in 64-bit ID."},
ex:{task:"Connect two sensors on the same pin and print both temperatures and their difference.",chk:[[/getTempCByIndex\s*\(\s*0\s*\)/,"Reads sensor 0"],[/getTempCByIndex\s*\(\s*1\s*\)/,"Reads sensor 1"],[/-/,"Calculates the difference"]],
hints:["Wire the second sensor in parallel: same three wires. Keep one pull-up.","Index 0 and 1. Which is which depends on their IDs, so warm one with your hand to find out."],
ans:`<p><code>float a = sensors.getTempCByIndex(0), b = sensors.getTempCByIndex(1);</code> then print a, b and a − b. Use it for an inside/outside thermometer.</p>`}},
{id:"ultrasonic",t:"Measuring distance (HC-SR04)",min:12,body:`
<p>The HC-SR04 sends an ultrasonic ping and times the echo. Sound travels about <b>0.0343 cm per µs</b>, and the ping goes there and back, so:</p>
<p><b>distance (cm) = echo time (µs) × 0.0343 / 2</b></p>
<ul><li>TRIG: a 10 µs HIGH pulse starts a measurement.</li>
<li>ECHO: stays HIGH for the travel time. <code>pulseIn()</code> measures it.</li></ul>
<div class="warn">The classic HC-SR04 runs on 5 V and its ECHO outputs 5 V. Put a divider (1 kΩ + 2 kΩ) on ECHO, or buy the 3.3 V version (HC-SR04P).</div>`,
code:`const int TRIG = {{LED2}};
const int ECHO = {{BTN}};      // through a 5V -> 3.3V divider!

float distanceCm() {
  digitalWrite(TRIG, LOW);  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  unsigned long us = pulseIn(ECHO, HIGH, 30000);   // 30 ms timeout
  if (us == 0) return -1;                          // nothing in range
  return us * 0.0343 / 2;
}

void setup() {
  Serial.begin(115200);
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
}

void loop() {
  Serial.println(distanceCm());
  delay(100);
}`,
q:{q:"The echo takes 1166 µs. Distance?",o:["40 cm","20 cm","10 cm","400 cm"],a:1,why:"1166 × 0.0343 / 2 ≈ 20 cm."},
ex:{task:"Build a parking sensor: beep faster as something gets closer (silent above 50 cm, constant tone under 5 cm).",chk:[[/distanceCm\s*\(\s*\)/,"Uses distanceCm()"],[/tone\s*\(/,"Beeps with tone()"],[/map\s*\(|\*\s*\w+/,"Gap depends on distance"],[/millis\s*\(/,"Times beeps with millis()"]],
hints:["Gap between beeps = map(distance, 5, 50, 50, 600) ms.","Under 5 cm: tone without stopping. Above 50: noTone.","Use millis() for the gap so you keep measuring while waiting."],
ans:`<p>Measure every ~60 ms. Compute <code>gap = map(d, 5, 50, 50, 600)</code>. If <code>millis() - lastBeep &gt; gap</code>, play <code>tone(BUZ, 2000, 40)</code> and reset lastBeep. Handle the two ends separately.</p>`}},
{id:"pir",t:"Motion sensor (PIR)",min:8,body:`
<p>A <b>PIR</b> sensor (HC-SR501, AM312) detects the body heat of moving people and animals. Its output goes HIGH when it sees motion.</p>
<ul><li>The HC-SR501 is powered from 5 V, but its output is 3.3 V, so it's ESP-safe.</li>
<li>It needs <b>30–60 s to warm up</b> after power-on, and gives false triggers until then.</li>
<li>Two small knobs set the sensitivity and how long the output stays HIGH.</li></ul>`,
code:`const int PIR = {{BTN}};
const int LED = {{LED}};

void setup() {
  Serial.begin(115200);
  pinMode(PIR, INPUT);
  pinMode(LED, OUTPUT);
  Serial.println("Warming up 30 s...");
  delay(30000);
}

void loop() {
  bool motion = digitalRead(PIR) == HIGH;
  digitalWrite(LED, motion ? {{LEDON}} : {{LEDOFF}});
}`,
q:{q:"Why ignore the PIR for the first 30 s?",o:["To save power","It's still calibrating and may false-trigger","Serial isn't ready","It needs WiFi"],a:1,why:"The sensor learns the room's background heat after power-up."},
ex:{task:"Make a hallway light: motion turns the LED on, and it turns off 20 s after the <i>last</i> motion.",chk:[[/millis\s*\(/,"Uses millis()"],[/20000/,"20 s timeout"],[/digitalRead/,"Reads the PIR"]],
hints:["Every time you see motion, save <code>lastMotion = millis()</code>.","The LED is on while <code>millis() - lastMotion &lt; 20000</code>."],
ans:`<p><code>if (digitalRead(PIR)) lastMotion = millis();</code><br><code>digitalWrite(LED, millis() - lastMotion &lt; 20000 ? ON : OFF);</code></p>`}},
{id:"servo",t:"Servo motors",min:10,body:`
<p>A hobby servo (SG90, MG996R) turns to an <b>angle</b> from 0 to 180°. It's controlled by a 50 Hz pulse: about 1 ms = 0°, 2 ms = 180°.</p>
<ul><li>Library: {{#8266}}<code>Servo.h</code> is built into the ESP8266 core.{{/8266}}{{#32}}install <b>ESP32Servo</b> and include <code>ESP32Servo.h</code>.{{/32}}</li>
<li>Power the servo from <b>5 V</b>, not 3V3. It can pull hundreds of mA. Connect its GND to the ESP's GND.</li>
<li>The signal wire (orange/yellow) goes to a GPIO, and 3.3 V signals work fine.</li></ul>`,
code:`#include <{{SERVO_H}}>
Servo arm;
const int SERVO_PIN = {{LED2}};

void setup() {
  arm.attach(SERVO_PIN);
}

void loop() {
  for (int a = 0; a <= 180; a += 2)  { arm.write(a); delay(15); }
  for (int a = 180; a >= 0; a -= 2)  { arm.write(a); delay(15); }
}`,
q:{q:"Your ESP resets every time the servo moves. Why?",o:["Wrong library","The servo draws too much current from the board's supply","Angle too big","Bad pin"],a:1,why:"Servo current spikes pull the supply down, causing a brownout. Give it its own 5 V supply."},
ex:{task:"Make the servo follow a potentiometer.",chk:[[/analogRead/,"Reads the pot"],[/map\s*\([^)]*180/,"Maps to 0–180"],[/\.write\s*\(/,"Writes the angle"]],
hints:["<code>int angle = map(analogRead({{ADC}}), 0, {{ADCMAX}}, 0, 180);</code>","Write it, then a short delay(15)."],
ans:`<p><code>arm.write(map(analogRead({{ADC}}), 0, {{ADCMAX}}, 0, 180)); delay(15);</code></p>`}},
{id:"neopixel",t:"Addressable LED strips (WS2812)",min:12,body:`
<p>WS2812 ("NeoPixel") strips let you set every LED's colour separately through <b>one data wire</b>. Install <b>Adafruit NeoPixel</b>.</p>
<ul><li>Power: 5 V. Each LED can draw up to ~60 mA at full white, so 30 LEDs can need almost 2 A. Use a proper 5 V supply.</li>
<li>Put a ~330 Ω resistor in the data line and a big capacitor (~1000 µF) across the strip's 5 V and GND.</li>
<li>3.3 V data usually works on short wires. If colours glitch, use a level shifter (74AHCT125).</li>
<li><code>setBrightness(40)</code> saves power and your eyes.</li></ul>`,
code:`#include <Adafruit_NeoPixel.h>
const int PIN = {{LED2}};
const int N = 16;
Adafruit_NeoPixel strip(N, PIN, NEO_GRB + NEO_KHZ800);

void setup() {
  strip.begin();
  strip.setBrightness(40);
}

void loop() {
  for (int i = 0; i < N; i++) {
    strip.clear();
    strip.setPixelColor(i, strip.Color(150, 0, 255));
    strip.show();
    delay(60);
  }
}`,
q:{q:"You changed pixel colours but the strip didn't change. Missing?",o:["begin()","show()","clear()","delay()"],a:1,why:"Like the OLED's display(), show() sends the data to the strip."},
ex:{task:"Show the analog reading as a <b>level bar</b>: light up a number of pixels proportional to the value, green → yellow → red.",chk:[[/analogRead/,"Reads the value"],[/map\s*\(/,"Maps to the number of LEDs"],[/setPixelColor/,"Sets pixel colours"],[/show\s*\(\s*\)/,"Calls show()"]],
hints:["<code>int lit = map(analogRead({{ADC}}), 0, {{ADCMAX}}, 0, N);</code>","Colour by position: if i &lt; N/2 green, else if i &lt; N*3/4 yellow, else red."],
ans:`<p>Each frame: <code>strip.clear()</code>, then for i from 0 to lit−1 set a colour based on i, then <code>strip.show()</code>. That's a VU meter.</p>`}},
{id:"encoder",t:"Rotary encoders",min:12,body:`
<p>A rotary encoder (KY-040) is a knob that turns forever and clicks in steps. It has two signals, <b>CLK</b> and <b>DT</b>, that change slightly out of step, plus a push button (<b>SW</b>).</p>
<p>When CLK changes, compare it with DT: <b>different = clockwise</b>, <b>same = counter-clockwise</b>.</p>
<p>Perfect for menus and settings on an OLED.</p>`,
code:`const int CLK = {{BTN}}, DT = {{LED2}};
int pos = 0;
int lastClk;

void setup() {
  Serial.begin(115200);
  pinMode(CLK, INPUT_PULLUP);
  pinMode(DT, INPUT_PULLUP);
  lastClk = digitalRead(CLK);
}

void loop() {
  int clk = digitalRead(CLK);
  if (clk != lastClk && clk == LOW) {
    if (digitalRead(DT) != clk) pos++;
    else pos--;
    Serial.println(pos);
  }
  lastClk = clk;
}`,
q:{q:"Turning fast skips steps in loop() polling. The pro fix is…",o:["A longer delay","Reading CLK in an interrupt","A bigger capacitor","Lower baud rate"],a:1,why:"An interrupt catches every edge even while loop() is busy."},
ex:{task:"Use the encoder to pick a value 0–100 (clamped), and show it on the OLED as a number and a bar.",chk:[[/constrain\s*\(|<\s*0|>\s*100/,"Clamps 0–100"],[/fillRect/,"Draws a bar"],[/display\.display/,"Updates the OLED"]],
hints:["After changing pos: <code>pos = constrain(pos, 0, 100);</code>","Redraw only when pos changed, to keep things fast."],
ans:`<p>Combine the encoder code with the OLED setup. When pos changes: clear, print pos in size 3, <code>fillRect(0, 50, pos * 128 / 100, 10, WHITE)</code>, display().</p>`}}
]});
