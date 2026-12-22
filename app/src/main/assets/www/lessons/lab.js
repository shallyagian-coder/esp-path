P({id:"lab",name:"Circuit Lab",icon:"LAB",color:"#4f46e5",tier:1,needs:["elec","cpp"],
desc:"Build real circuits on a virtual board, write the code, run it and watch every line execute.",
ls:[
{id:"lab-first",t:"Lab: your first circuit",min:8,body:`
<p>Welcome to the Lab. On the left is your <b>{{NAME}}</b> board. Its pin dots are on the right edge. You build circuits by connecting dots with wires:</p>
<ol><li>Click a <b>dot</b> (a pin or a part's leg), then click another dot. A wire appears.</li><li>Drag parts to move them. Click a part or wire and press <b>Delete</b> to remove it.</li><li>Press <b>Run</b> to start the code. Even with empty code the circuit is "live", so power from 3V3 works straight away.</li></ol>
<p>Your task: light the LED from the <b>3V3</b> pin, through the resistor, and back to <b>GND</b>. Try it without the resistor once and see what the Lab says!</p>`,
lab:{start:"led3v3",unwired:true,code:`void setup() {
}

void loop() {
}`,goals:[{t:"The LED lights up",k:"lit"},{t:"No warnings: the current is safe",k:"litSafe"}],expect:[["led","3V3"]],
answer:{preset:"led3v3",code:`void setup() {
}

void loop() {
}`,why:"3V3 → 220 Ω resistor → LED + (long leg) … LED − (short leg) → GND. The resistor limits the current to about 6 mA."}}},
{id:"lab-blink",t:"Lab: blink an LED with code",min:10,body:`
<p>Now let code control the LED. Wire it to <b>GPIO {{LED2}}</b> instead of 3V3: pin → resistor → LED → GND.</p>
<p>Then write the sketch: set the pin as an OUTPUT, and switch it HIGH and LOW with a delay. Try the <b>Slow</b> speed to see each line run, and open the <b>Pins</b> tab to see the voltage change.</p>`,
lab:{start:"led",unwired:true,code:`const int LED = {{LED2}};

void setup() {
  // set the pin mode here
}

void loop() {
  // turn on, wait, turn off, wait
}`,goals:[{t:"LED wired to GPIO {{LED2}} with a resistor",k:"wired"},{t:"The LED blinks",k:"toggles",n:4}],expect:[["led","{{LED2}}"]],
answer:{preset:"led",code:`const int LED = {{LED2}};

void setup() {
  pinMode(LED, OUTPUT);
}

void loop() {
  digitalWrite(LED, HIGH);
  delay(500);
  digitalWrite(LED, LOW);
  delay(500);
}`,why:"pinMode(LED, OUTPUT) is needed once in setup(), otherwise digitalWrite() does nothing."}}},
{id:"lab-button",t:"Lab: a button that lights an LED",min:12,body:`
<p>Wire a push button between <b>GPIO {{BTN}}</b> and <b>GND</b>, and the LED on GPIO {{LED2}}. Use <code>INPUT_PULLUP</code> so the pin reads HIGH normally and LOW when pressed.</p>
<p>Hold the button in the Lab with your mouse or finger. The LED should light <i>only while it's held</i>. Remove INPUT_PULLUP once and see the "floating" warning.</p>`,
lab:{start:"button",unwired:true,code:`const int LED = {{LED2}};
const int BTN = {{BTN}};

void setup() {

}

void loop() {

}`,goals:[{t:"Button between GPIO {{BTN}} and GND",k:"wired"},{t:"LED lights only while the button is held (try twice)",k:"followsButton"}],expect:[["led","{{LED2}}"],["button","{{BTN}}"]],
answer:{preset:"button",code:`const int LED = {{LED2}};
const int BTN = {{BTN}};

void setup() {
  pinMode(LED, OUTPUT);
  pinMode(BTN, INPUT_PULLUP);
}

void loop() {
  bool pressed = digitalRead(BTN) == LOW;
  digitalWrite(LED, pressed ? HIGH : LOW);
}`,why:"With INPUT_PULLUP the pin is HIGH when released and LOW when pressed, which is why we compare with LOW."}}},
{id:"lab-toggle",t:"Lab: toggle with a button",min:14,body:`
<p>The circuit is ready. Change the <b>code</b> so each press flips the LED: press once for on, press again for off. It must stay that way after you let go.</p>
<p>You'll need a variable that remembers the last button reading, and you should act only on the change from HIGH to LOW.</p>`,
lab:{start:"button",code:`const int LED = {{LED2}};
const int BTN = {{BTN}};

void setup() {
  pinMode(LED, OUTPUT);
  pinMode(BTN, INPUT_PULLUP);
}

void loop() {

}`,goals:[{t:"Each press flips the LED and it stays (try twice)",k:"togglesOnPress"}],expect:[["led","{{LED2}}"],["button","{{BTN}}"]],
answer:{preset:"button",code:`const int LED = {{LED2}};
const int BTN = {{BTN}};
bool last = HIGH;
bool ledOn = false;

void setup() {
  pinMode(LED, OUTPUT);
  pinMode(BTN, INPUT_PULLUP);
}

void loop() {
  bool now = digitalRead(BTN);
  if (last == HIGH && now == LOW) {
    ledOn = !ledOn;
    digitalWrite(LED, ledOn);
    delay(30);
  }
  last = now;
}`,why:"Acting only when last == HIGH and now == LOW reacts once per press. The short delay skips contact bounce."}}},
{id:"lab-dimmer",t:"Lab: a dimmer knob",min:12,body:`
<p>Wire a potentiometer: outer pins to <b>3V3</b> and <b>GND</b>, the middle pin (W) to <b>GPIO {{ADC}}</b>. Keep the LED on GPIO {{LED2}}.</p>
<p>Read the knob with <code>analogRead()</code> (0–{{ADCMAX}}), convert to 0–255 with <code>map()</code>, and set the brightness with <code>analogWrite()</code>. Turn the knob in the Lab by dragging it.</p>`,
lab:{start:"pot",unwired:true,code:`const int POT = {{ADC}};
const int LED = {{LED2}};

void setup() {
  {{ADCSETUP}}
  pinMode(LED, OUTPUT);
}

void loop() {

}`,goals:[{t:"Potentiometer and LED wired correctly",k:"wired"},{t:"Brightness follows the knob (turn it around)",k:"pwm",n:5}],expect:[["led","{{LED2}}"],["pot","{{ADC}}"]],
answer:{preset:"pot",code:`const int POT = {{ADC}};
const int LED = {{LED2}};

void setup() {
  {{ADCSETUP}}
  pinMode(LED, OUTPUT);
}

void loop() {
  int raw = analogRead(POT);
  int level = map(raw, 0, {{ADCMAX}}, 0, 255);
  analogWrite(LED, level);
  delay(10);
}`,why:"analogRead gives 0–{{ADCMAX}} but analogWrite wants 0–255, so map() converts between the two ranges."}}},
{id:"lab-night",t:"Lab: automatic night light",min:14,body:`
<p>A light sensor (LDR) changes resistance with light. With a 10 kΩ resistor it forms a <b>voltage divider</b>: LDR from 3V3 to GPIO {{ADC}}, resistor from GPIO {{ADC}} to GND. More light gives a higher reading.</p>
<p>Make the LED turn on when it's dark and off when it's bright. Select the LDR to change its light level. Use two thresholds so it doesn't flicker.</p>`,
lab:{start:"ldr",unwired:true,code:`const int LDR = {{ADC}};
const int LED = {{LED2}};
bool on = false;

void setup() {
  {{ADCSETUP}}
  pinMode(LED, OUTPUT);
  Serial.begin(115200);
}

void loop() {
  int light = analogRead(LDR);
  Serial.println(light);
  // turn the LED on when dark, off when bright
  delay(100);
}`,goals:[{t:"LDR divider and LED wired correctly",k:"wired"},{t:"LED on in the dark, off in bright light",k:"night"}],expect:[["led","{{LED2}}"],["ldr","{{ADC}}"]],
answer:{preset:"ldr",code:`const int LDR = {{ADC}};
const int LED = {{LED2}};
bool on = false;

void setup() {
  {{ADCSETUP}}
  pinMode(LED, OUTPUT);
  Serial.begin(115200);
}

void loop() {
  int light = analogRead(LDR);
  Serial.println(light);
  if (!on && light < {{ADCMAX}} * 0.3) on = true;
  if (on && light > {{ADCMAX}} * 0.4) on = false;
  digitalWrite(LED, on);
  delay(100);
}`,why:"Two thresholds (30% and 40%) form hysteresis: the light level has to change clearly before the LED switches, so it never flickers."}}},
{id:"lab-melody",t:"Lab: a button doorbell",min:12,body:`
<p>The buzzer (+ to GPIO {{BUZ}}, − to GND) and a button on GPIO {{BTN}} are wired. When the button is pressed, play a <b>3-note doorbell</b> with <code>tone(pin, frequency, ms)</code>.</p>
<div class="tip">Store the notes in an array and loop over it. Notes: C5 = 523 Hz, E5 = 659 Hz, G5 = 784 Hz.</div>`,
lab:{start:"buzzer",code:`const int BUZ = {{BUZ}};
const int BTN = {{BTN}};

void setup() {
  pinMode(BTN, INPUT_PULLUP);
}

void loop() {

}`,goals:[{t:"Plays at least 3 different notes",k:"tones",n:3}],expect:[["buzzer","{{BUZ}}"],["button","{{BTN}}"]],
answer:{preset:"buzzer",code:`const int BUZ = {{BUZ}};
const int BTN = {{BTN}};
int notes[] = {784, 659, 523};

void setup() {
  pinMode(BTN, INPUT_PULLUP);
}

void loop() {
  if (digitalRead(BTN) == LOW) {
    for (int f : notes) {
      tone(BUZ, f, 250);
      delay(300);
    }
  }
}`,why:"A for loop over an array plays each note. delay(300) waits for the 250 ms note to finish before the next one."}}},
{id:"lab-traffic",t:"Lab: traffic light state machine",min:18,body:`
<p>Three LEDs are wired: red on GPIO {{O0}}, yellow on GPIO {{O1}}, green on GPIO {{O2}}. Write a <b>state machine</b> with an <code>enum</code>: GREEN (4 s) → YELLOW (1 s) → RED (4 s) → back to GREEN.</p>
<p>Use <code>millis()</code> instead of delay(), and a <code>switch</code> on the state. Watch the Variables tab: you'll see the state change.</p>`,
lab:{start:"traffic",code:`const int R = {{O0}}, Y = {{O1}}, G = {{O2}};
enum State { GREEN, YELLOW, RED };
State st = GREEN;
unsigned long since = 0;

void setup() {
  pinMode(R, OUTPUT);
  pinMode(Y, OUTPUT);
  pinMode(G, OUTPUT);
}

void loop() {

}`,goals:[{t:"All three lights are used",k:"everLit",n:3},{t:"The lights keep cycling",k:"toggles",n:3}],expect:[["led","{{O0}}"],["led","{{O1}}"],["led","{{O2}}"]],
answer:{preset:"traffic",code:`const int R = {{O0}}, Y = {{O1}}, G = {{O2}};
enum State { GREEN, YELLOW, RED };
State st = GREEN;
unsigned long since = 0;

void setup() {
  pinMode(R, OUTPUT);
  pinMode(Y, OUTPUT);
  pinMode(G, OUTPUT);
}

void go(State s) {
  st = s;
  since = millis();
}

void loop() {
  unsigned long t = millis() - since;
  digitalWrite(G, st == GREEN);
  digitalWrite(Y, st == YELLOW);
  digitalWrite(R, st == RED);
  switch (st) {
    case GREEN:  if (t > 4000) go(YELLOW); break;
    case YELLOW: if (t > 1000) go(RED);    break;
    case RED:    if (t > 4000) go(GREEN);  break;
  }
}`,why:"Each state checks only its own exit condition. go() records the time a state started, so the timing is easy to read and change."}}},
{id:"lab-binary",t:"Lab: binary counter with bits",min:16,body:`
<p>Four LEDs on GPIO {{O0}}, {{O1}}, {{O2}}, {{O3}} show a number in <b>binary</b>. Count from 0 to 15 and back to 0, one step every 400 ms.</p>
<p>Put the pins in an array, and for each LED read one bit of the number: <code>(n &gt;&gt; i) &amp; 1</code> or <code>bitRead(n, i)</code>.</p>`,
lab:{start:"binary",code:`int pins[] = {{{O0}}, {{O1}}, {{O2}}, {{O3}}};
int n = 0;

void setup() {
  for (int i = 0; i < 4; i++) pinMode(pins[i], OUTPUT);
  Serial.begin(115200);
}

void loop() {

}`,goals:[{t:"Shows at least 10 different patterns",k:"patterns",n:10}],expect:[["led","{{O0}}"],["led","{{O1}}"],["led","{{O2}}"],["led","{{O3}}"]],
answer:{preset:"binary",code:`int pins[] = {{{O0}}, {{O1}}, {{O2}}, {{O3}}};
int n = 0;

void setup() {
  for (int i = 0; i < 4; i++) pinMode(pins[i], OUTPUT);
  Serial.begin(115200);
}

void loop() {
  for (int i = 0; i < 4; i++) {
    digitalWrite(pins[i], (n >> i) & 1);
  }
  Serial.println(n, BIN);
  n = (n + 1) % 16;
  delay(400);
}`,why:"(n >> i) & 1 shifts bit i to the far right and masks everything else, giving 0 or 1 for that LED. % 16 wraps 15 back to 0."}}},
{id:"lab-servo",t:"Lab: steer a servo",min:14,body:`
<p>Wire a servo (SIG → GPIO {{LED2}}, V+ → <b>5V</b>, GND → GND) and a potentiometer on GPIO {{ADC}}. Turn the knob and the servo should follow, from 0° to 180°.</p>
<p>Include <code>{{SERVO_H}}</code>, create a <code>Servo</code> object, <code>attach()</code> it to the pin, then <code>write(angle)</code>.</p>`,
lab:{start:"servo",unwired:true,code:`#include <{{SERVO_H}}>
Servo arm;
const int POT = {{ADC}};

void setup() {
  {{ADCSETUP}}
  arm.attach({{LED2}});
}

void loop() {

}`,goals:[{t:"Servo and potentiometer wired correctly",k:"wired"},{t:"The servo follows the knob",k:"angles",n:5}],expect:[["servo","{{LED2}}"],["pot","{{ADC}}"]],
answer:{preset:"servo",code:`#include <{{SERVO_H}}>
Servo arm;
const int POT = {{ADC}};

void setup() {
  {{ADCSETUP}}
  arm.attach({{LED2}});
}

void loop() {
  int angle = map(analogRead(POT), 0, {{ADCMAX}}, 0, 180);
  arm.write(angle);
  delay(15);
}`,why:"Servos need 5 V power, but the signal can come from a 3.3 V pin. map() turns the knob reading into 0–180°."}}},
{id:"lab-oled",t:"Lab: click counter on the OLED",min:16,body:`
<p>Wire the OLED: GND → GND, VCC → 3V3, SCL → GPIO {{SCL}}, SDA → GPIO {{SDA}}. Add the button on GPIO {{BTN}}.</p>
<p>Show "Clicks:" and a big number on the screen. Each button press adds one. Remember: draw everything, then call <code>display.display()</code>.</p>`,
lab:{start:"oled",unwired:true,code:`#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
Adafruit_SSD1306 display(128, 64, &Wire, -1);
const int BTN = {{BTN}};
int clicks = 0;
bool last = HIGH;

void setup() {
  Wire.begin({{SDA}}, {{SCL}});
  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  pinMode(BTN, INPUT_PULLUP);
}

void loop() {

}`,goals:[{t:"OLED and button wired correctly",k:"wired"},{t:"The screen shows at least 3 different counts",k:"oled",n:3}],expect:[["oled",0],["button","{{BTN}}"]],
answer:{preset:"oled",code:`#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
Adafruit_SSD1306 display(128, 64, &Wire, -1);
const int BTN = {{BTN}};
int clicks = 0;
bool last = HIGH;

void show() {
  display.clearDisplay();
  display.setTextColor(SSD1306_WHITE);
  display.setTextSize(2);
  display.setCursor(0, 0);
  display.println("Clicks:");
  display.setTextSize(4);
  display.println(clicks);
  display.display();
}

void setup() {
  Wire.begin({{SDA}}, {{SCL}});
  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  pinMode(BTN, INPUT_PULLUP);
  show();
}

void loop() {
  bool now = digitalRead(BTN);
  if (last == HIGH && now == LOW) {
    clicks++;
    show();
    delay(30);
  }
  last = now;
}`,why:"Redraw only when the number changes. clearDisplay → draw → display() is the pattern for every OLED screen update."}}},
{id:"lab-debug",t:"Lab: fix the broken project",min:14,body:`
<p>Someone built a blinking LED, but nothing works. There are <b>two wiring mistakes</b> and <b>two code bugs</b>. Find and fix them all.</p>
<p>Use <b>Check my circuit</b>, the <b>Problems</b> tab and the error line highlight. Only use the answer button if you're stuck.</p>`,
lab:{start:"led",broken:true,code:`const int LED = {{LED2}};

void setup() {
  pinMode(LED, INPUT);
}

void loop() {
  digitalWrite(led, HIGH);
  delay(500);
  digitalWrite(LED, LOW);
  delay(500);
}`,goals:[{t:"LED wired correctly (resistor, right way round)",k:"wired"},{t:"The LED blinks",k:"toggles",n:4}],expect:[["led","{{LED2}}"]],
answer:{preset:"led",code:`const int LED = {{LED2}};

void setup() {
  pinMode(LED, OUTPUT);
}

void loop() {
  digitalWrite(LED, HIGH);
  delay(500);
  digitalWrite(LED, LOW);
  delay(500);
}`,why:"Wiring: the LED was backwards and the resistor was bypassed. Code: the pin must be OUTPUT, and 'led' must be 'LED' (C++ is case-sensitive)."}}}
]});
