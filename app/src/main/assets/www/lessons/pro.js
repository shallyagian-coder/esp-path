P({id:"pro",name:"Pro Techniques",icon:"RT",color:"#7c3aed",tier:3,needs:["espf","cpp2"],
desc:"Interrupts, state machines, FreeRTOS tasks and queues, saving data, settings and deep sleep.",
ls:["isr","fsm","tasks",
{id:"queue",t:"Queues and mutexes",min:14,need:"32",body:`
<p>When two tasks share data, they can collide: one writes while the other reads half-updated values. FreeRTOS has safe tools for this:</p>
<ul><li>A <b>queue</b> passes values from one task to another, in order: <code>xQueueSend</code> / <code>xQueueReceive</code>. The receiver can sleep until something arrives.</li>
<li>A <b>mutex</b> is a lock: only the task holding it may touch the shared thing (e.g. Serial, the OLED). <code>xSemaphoreTake</code> / <code>xSemaphoreGive</code>.</li></ul>`,
code:`QueueHandle_t q;

void producer(void *) {
  int n = 0;
  for (;;) {
    n++;
    xQueueSend(q, &n, portMAX_DELAY);
    vTaskDelay(pdMS_TO_TICKS(300));
  }
}

void consumer(void *) {
  int v;
  for (;;) {
    if (xQueueReceive(q, &v, portMAX_DELAY)) {   // sleeps until data
      Serial.printf("got %d\\n", v);
    }
  }
}

void setup() {
  Serial.begin(115200);
  q = xQueueCreate(10, sizeof(int));
  xTaskCreate(producer, "prod", 2048, NULL, 1, NULL);
  xTaskCreate(consumer, "cons", 2048, NULL, 1, NULL);
}

void loop() { vTaskDelay(pdMS_TO_TICKS(1000)); }`,
q:{q:"What does portMAX_DELAY in xQueueReceive mean?",o:["Return immediately","Wait forever until data arrives","Wait 1 s","Delete the queue"],a:1,why:"The task blocks (sleeping, using no CPU) until a value comes in."},
ex:{task:"A button task puts each press into a queue (with its millis() time), and a second task takes them out and prints the time between presses.",chk:[[/xQueueCreate\s*\(/,"Creates a queue"],[/xQueueSend/,"Sends from the button task"],[/xQueueReceive/,"Receives in the other task"],[/unsigned\s+long|uint32_t/,"Queues a time value"]],
hints:["Queue item type: <code>uint32_t</code>, so <code>xQueueCreate(10, sizeof(uint32_t))</code>.","Button task: poll and debounce as before, then on press send millis(). Printer task: remember the previous time and print the difference."],
ans:`<p>This pattern separates <i>detecting</i> events from <i>handling</i> them. The handler can be slow (WiFi, display) without missing presses.</p>`}},
"fs",
{id:"prefs",t:"Saving settings",min:10,body:`
<p>For small settings (a brightness, a mode, a counter), a full file is overkill.</p>
{{#32}}<p>The ESP32 family has <b>Preferences</b>: named keys stored safely in flash.</p>
<ul><li><code>prefs.begin("app", false)</code>: open a namespace (false = read/write)</li>
<li><code>prefs.putInt("level", 80)</code>, <code>prefs.getInt("level", 50)</code> (50 = default)</li>
<li>Also putFloat, putBool, putString…</li></ul>{{/32}}
{{#8266}}<p>The ESP8266 has an <b>EEPROM</b> emulation: a block of flash you read and write by address.</p>
<ul><li><code>EEPROM.begin(64)</code> reserves 64 bytes</li><li><code>EEPROM.get(addr, var)</code> / <code>EEPROM.put(addr, var)</code></li><li><code>EEPROM.commit()</code> actually writes it, and needs to be called after put()</li></ul>{{/8266}}`,
code:`{{#32}}
#include <Preferences.h>
Preferences prefs;

void setup() {
  Serial.begin(115200);
  prefs.begin("app", false);
  int boots = prefs.getInt("boots", 0) + 1;
  prefs.putInt("boots", boots);
  prefs.end();
  Serial.printf("Boot #%d\\n", boots);
}
{{/32}}
{{#8266}}
#include <EEPROM.h>

struct Settings { uint32_t magic; int boots; };

void setup() {
  Serial.begin(115200);
  EEPROM.begin(sizeof(Settings));
  Settings s;
  EEPROM.get(0, s);
  if (s.magic != 0xBEEF) { s.magic = 0xBEEF; s.boots = 0; }
  s.boots++;
  EEPROM.put(0, s);
  EEPROM.commit();
  Serial.printf("Boot #%d\\n", s.boots);
}
{{/8266}}

void loop() {}`,
q:{q:"Why give a default value when reading a setting?",o:["It's faster","The first time, nothing has been saved yet","To encrypt it","Required syntax"],a:1,why:"On a fresh board the key doesn't exist, so the default is used."},
ex:{task:"Save a settings struct (brightness 0–255, mode 0–2, name) and add Serial commands to change and save each field.",chk:[[/put(Int|UChar|String|Bytes)\s*\(|EEPROM\.commit\s*\(\s*\)/,"Saves to flash (put… / EEPROM.commit)"],[/struct\s+\w+/,"Uses a settings struct"],[/startsWith|==\s*"/,"Parses commands"]],
hints:["Write load() and save() functions that move the whole struct in or out.","Commands like <code>bright 120</code>, <code>mode 2</code>: parse with startsWith and substring().toInt(), then save()."],
ans:`<p>Keeping all settings in one struct with load() and save() makes adding a new setting a one-line change. Validate values (constrain) before saving.</p>`}},
"sleep"
]});

P({id:"proj",name:"Projects",icon:"GO",color:"#1e40af",tier:4,needs:["sense","iot","pro"],
desc:"Put everything together: weather station, WiFi lamp, sensor node, alarm, a game and your own idea.",
ls:["proj-weather","proj-lamp","proj-node",
{id:"proj-alarm",t:"Project: motion alarm with alerts",min:120,need:"wifi",body:`
<p>A room alarm that you arm and disarm, and that messages your phone when it's triggered.</p>
<ul><li>PIR sensor + buzzer + status LED</li><li>States: <b>DISARMED → ARMING</b> (30 s to leave) <b>→ ARMED → TRIGGERED</b></li><li>Arm/disarm with a button, the encoder plus a code, or a Telegram command</li><li>Telegram (or MQTT) alert when triggered, with a cooldown so it doesn't spam</li></ul>
<p><b>Uses:</b> state machines, PIR, debounce, Telegram/MQTT, millis().</p>`,
ex:{task:"Draw the state diagram first, then build it one state at a time.",hints:["Each state decides what the LED does (off, blink, solid, fast blink) and which events it reacts to.","TRIGGERED sends exactly one message when it's entered: do that inside your go() function, not in loop().","Use a 30 s grace period in ARMED → TRIGGERED too, so you can disarm when you come home."],ans:`<p>States as an enum, a <code>go(State)</code> that records the entry time and does entry actions (send alert, start buzzer), and a switch in loop() checking events. Test without WiFi first, using Serial prints as fake alerts.</p>`}},
{id:"proj-game",t:"Project: OLED game",min:120,body:`
<p>Make a real game on the 128×64 OLED: <b>Snake</b>, <b>Flappy</b>-style or <b>Breakout</b>.</p>
<ul><li>Input: buttons, a potentiometer or the rotary encoder</li><li>A game loop at a fixed rate (e.g. every 80 ms with millis())</li><li>Score, game over screen and a high score saved with Preferences/EEPROM</li><li>Sound effects with tone()</li></ul>
<p><b>Uses:</b> 2D arrays, structs, OLED graphics, timing, saving data.</p>`,
ex:{task:"Build Snake on a 32×16 grid (each cell 4×4 pixels).",hints:["Store the snake as arrays of x and y (or an array of structs) plus a length. Each tick, shift every segment to the position of the one in front, then move the head.","Direction changes come from buttons, but don't allow reversing straight into yourself.","Collision: head outside the grid or on a body segment = game over. Head on food = grow and place new food on a free cell."],ans:`<p>Structure: <code>struct P { int8_t x, y; }; P body[128]; int len; int dx, dy; P food;</code>. Functions: <code>reset()</code>, <code>step()</code>, <code>draw()</code>, <code>placeFood()</code>. loop(): read input every pass, but step() and draw() only every 80 ms.</p>`}},
"proj-own"
]});
