P({id:"wifi",name:"WiFi & Web",icon:"www",color:"#2563eb",tier:2,needs:["espf"],
desc:"Connect, scan, host web pages and forms, live dashboards, mDNS, WiFiManager and WebSockets.",
ls:["wifi",
{id:"wifi-scan",t:"Scanning for networks",min:8,need:"wifi",body:`
<p><code>WiFi.scanNetworks()</code> lists every network in range with its name, signal strength and security. It takes 2–4 seconds.</p>
<p><b>RSSI</b> is the signal strength in dBm (negative): −50 is excellent, −70 is OK, −85 is barely usable.</p>`,
code:`#include <{{WIFI_H}}>

void setup() {
  Serial.begin(115200);
  WiFi.mode(WIFI_STA);
  WiFi.disconnect();
  delay(100);
}

void loop() {
  int n = WiFi.scanNetworks();
  Serial.printf("%d networks\\n", n);
  for (int i = 0; i < n; i++) {
{{#8266}}
    bool open = WiFi.encryptionType(i) == ENC_TYPE_NONE;
{{/8266}}
{{#32}}
    bool open = WiFi.encryptionType(i) == WIFI_AUTH_OPEN;
{{/32}}
    Serial.printf("%2d  %4d dBm  ch%2d  %s%s\\n", i + 1, WiFi.RSSI(i),
                  WiFi.channel(i), WiFi.SSID(i).c_str(), open ? "  (open)" : "");
  }
  delay(10000);
}`,
q:{q:"Which RSSI is the strongest signal?",o:["−90 dBm","−70 dBm","−45 dBm","−60 dBm"],a:2,why:"Closer to zero means stronger."},
ex:{task:"Turn the board into a signal finder: after connecting to your network, show its RSSI as 0–4 bars on the OLED (or as stars in Serial), updating every second.",chk:[[/WiFi\.RSSI\s*\(\s*\)/,"Reads the connected RSSI"],[/if\s*\(|map\s*\(/,"Converts to bars"]],
hints:["Bars: ≥ −55 → 4, ≥ −65 → 3, ≥ −75 → 2, ≥ −85 → 1, else 0.","Draw each bar as a fillRect that's taller than the last."],
ans:`<p>A helper <code>int bars(int rssi)</code> with an if-chain, then draw <code>for (b = 0; b &lt; 4; b++)</code> rectangles, filled if b &lt; bars. Walk around the house to find dead spots.</p>`}},
"web",
{id:"web-form",t:"Web forms and URL parameters",min:12,need:"wifi",body:`
<p>Browsers send data to your ESP through <b>parameters</b> in the URL: <code>/set?color=red&amp;level=80</code>.</p>
<ul><li><code>server.hasArg("level")</code> checks one is there.</li>
<li><code>server.arg("level")</code> gets it as a String. Add <code>.toInt()</code> for a number.</li>
<li>An HTML <code>&lt;form action='/set'&gt;</code> with inputs builds that URL for you.</li></ul>
<p>Use a <b>raw string</b> <code>R"(...)"</code> for HTML so you don't need to escape every quote.</p>`,
code:`#include <{{WIFI_H}}>
#include <{{WS_H}}>
{{WS}} server(80);
const int LED = {{LED2}};
int level = 0;

const char PAGE[] = R"(
<html><body style='font-family:sans-serif'>
<h1>Brightness</h1>
<form action='/set'>
  <input type='range' name='level' min='0' max='255'>
  <button>Set</button>
</form></body></html>)";

void setup() {
  pinMode(LED, OUTPUT);
  WiFi.begin("your-network", "your-password");
  while (WiFi.status() != WL_CONNECTED) delay(300);
  Serial.begin(115200);
  Serial.println(WiFi.localIP());
  server.on("/", [] { server.send(200, "text/html", PAGE); });
  server.on("/set", [] {
    if (server.hasArg("level")) {
      level = constrain(server.arg("level").toInt(), 0, 255);
      analogWrite(LED, level);
    }
    server.sendHeader("Location", "/");
    server.send(303);
  });
  server.begin();
}

void loop() { server.handleClient(); }`,
q:{q:"For <code>/set?level=80</code>, <code>server.arg(\"level\")</code> returns…",o:["80 as an int","\"80\" as a String","level=80","Nothing"],a:1,why:"Arguments always arrive as text. Convert them with toInt() or toFloat()."},
ex:{task:"Add a text field <code>msg</code> to the form and print whatever is sent to the Serial Monitor (and the OLED if you have one).",chk:[[/name\s*=\s*'msg'|name\s*=\s*\\?"msg/,"Form has a msg input"],[/server\.arg\s*\(\s*"msg"\s*\)/,"Reads arg(\"msg\")"]],
hints:["Add <code>&lt;input name='msg'&gt;</code> inside the form.","In /set: <code>if (server.hasArg(\"msg\")) Serial.println(server.arg(\"msg\"));</code>"],
ans:`<p>Spaces arrive as + or %20, and the server decodes them for you. Try sending a message from your phone.</p>`}},
{id:"web-live",t:"A live dashboard page",min:14,need:"wifi",body:`
<p>Reloading the page to see new values is clunky. Instead, the page runs a little <b>JavaScript</b> that asks the ESP for JSON every second and updates the numbers.</p>
<ul><li><code>/</code> sends the HTML page once.</li><li><code>/data</code> sends just the numbers as JSON.</li><li><code>fetch('/data')</code> plus <code>setInterval</code> in the page does the updating.</li></ul>`,
code:`#include <{{WIFI_H}}>
#include <{{WS_H}}>
{{WS}} server(80);

const char PAGE[] = R"(
<html><body style='font-family:sans-serif;text-align:center'>
<h1>Uptime: <span id='up'>-</span> s</h1>
<h2>Analog: <span id='a'>-</span></h2>
<script>
setInterval(function () {
  fetch('/data').then(function (r) { return r.json(); }).then(function (d) {
    document.getElementById('up').textContent = d.up;
    document.getElementById('a').textContent = d.adc;
  });
}, 1000);
</script></body></html>)";

void setup() {
  Serial.begin(115200);
  {{ADCSETUP}}
  WiFi.begin("your-network", "your-password");
  while (WiFi.status() != WL_CONNECTED) delay(300);
  Serial.println(WiFi.localIP());
  server.on("/", [] { server.send(200, "text/html", PAGE); });
  server.on("/data", [] {
    String j = "{\\"up\\":" + String(millis() / 1000) +
               ",\\"adc\\":" + String(analogRead({{ADC}})) + "}";
    server.send(200, "application/json", j);
  });
  server.begin();
}

void loop() { server.handleClient(); }`,
q:{q:"Why have a separate /data route?",o:["Browsers need it","So the page can update numbers without reloading","It's faster to compile","Security"],a:1,why:"The page loads once, then only small JSON replies travel each second."},
ex:{task:"Add an LED toggle button to the page that calls <code>/toggle</code> with fetch, without reloading, and shows the LED's new state.",chk:[[/server\.on\s*\(\s*"\/toggle"/,"Adds /toggle"],[/fetch\s*\(\s*'\/toggle'/,"Page calls fetch('/toggle')"],[/<button/,"Has a button"]],
hints:["In HTML: <code>&lt;button onclick='tog()'&gt;Toggle&lt;/button&gt;</code> and a function <code>tog()</code> that fetches /toggle.","/toggle flips the LED and replies with \"on\" or \"off\", which the page shows."],
ans:`<p>Server: <code>server.on("/toggle", [] { on = !on; digitalWrite(LED, on); server.send(200, "text/plain", on ? "on" : "off"); });</code>. Page: <code>function tog(){ fetch('/toggle').then(r=&gt;r.text()).then(t=&gt;{ document.getElementById('s').textContent=t; }); }</code></p>`}},
"ap",
{id:"mdns",t:"Friendly names with mDNS",min:6,need:"wifi",body:`
<p>IP addresses change and are hard to remember. <b>mDNS</b> lets you reach the board at <code>http://my-esp.local</code> instead.</p>
<ul><li><code>MDNS.begin("my-esp")</code> after WiFi connects.</li>
<li><code>MDNS.addService("http", "tcp", 80)</code> lets other apps discover it.</li>{{#8266}}
<li>On the ESP8266, call <code>MDNS.update()</code> in loop().</li>{{/8266}}</ul>
<div class="tip">.local names work on most computers and on iPhones. Older Android versions may not support them.</div>`,
code:`#include <{{WIFI_H}}>
#include <{{MDNS_H}}>
#include <{{WS_H}}>
{{WS}} server(80);

void setup() {
  Serial.begin(115200);
  WiFi.begin("your-network", "your-password");
  while (WiFi.status() != WL_CONNECTED) delay(300);
  if (MDNS.begin("my-esp")) Serial.println("Open http://my-esp.local");
  MDNS.addService("http", "tcp", 80);
  server.on("/", [] { server.send(200, "text/plain", "Found me by name!"); });
  server.begin();
}

void loop() {
  server.handleClient();
{{#8266}}
  MDNS.update();
{{/8266}}
}`,
q:{q:"What does mDNS solve?",o:["Encryption","Finding the device by name instead of IP","Faster WiFi","Longer range"],a:1,why:"It answers \"who is my-esp.local?\" on your local network."},
ex:{task:"Use the chip ID to give every board a unique name like <code>esp-1a2b3c</code>, so two boards on the same network don't clash.",chk:[[/getChipId|getEfuseMac/,"Uses the chip ID"],[/MDNS\.begin\s*\(\s*\w+/,"Passes a variable name to MDNS.begin"]],
hints:["<code>String name = \"esp-\" + String({{CHIPID}} &amp; 0xFFFFFF, HEX);</code>","MDNS.begin needs a C string: <code>name.c_str()</code>."],
ans:`<p><code>String name = "esp-" + String({{CHIPID}} &amp; 0xFFFFFF, HEX); MDNS.begin(name.c_str());</code> and print the name at boot.</p>`}},
{id:"wifimgr",t:"No hard-coded passwords: WiFiManager",min:10,need:"wifi",body:`
<p>Hard-coding your WiFi password means recompiling for every network. <b>WiFiManager</b> (by tzapu) fixes that:</p>
<ol><li>At boot it tries the saved network.</li><li>If that fails, it opens an access point with a setup page.</li><li>You join it with your phone, pick your network, type the password, and it saves it and reboots.</li></ol>`,
code:`#include <WiFiManager.h>

void setup() {
  Serial.begin(115200);
  WiFiManager wm;
  // wm.resetSettings();       // uncomment once to forget saved WiFi
  wm.setConfigPortalTimeout(180);
  if (!wm.autoConnect("ESP-Setup")) {
    Serial.println("No WiFi, restarting");
    ESP.restart();
  }
  Serial.print("Connected: ");
  Serial.println(WiFi.localIP());
}

void loop() {}`,
q:{q:"When does WiFiManager open its setup access point?",o:["Every boot","When it can't join the saved network","Never","Only with a button"],a:1,why:"It tries the saved credentials first and falls back to the portal."},
ex:{task:"Add a \"factory reset\": holding the button at boot for 3 seconds erases the saved WiFi and opens the portal.",chk:[[/resetSettings\s*\(\s*\)/,"Calls resetSettings()"],[/digitalRead/,"Reads the button"],[/3000/,"3 s hold"]],
hints:["In setup, before autoConnect, check if the button is LOW.","Wait in a loop while it's held, measuring time. If it reaches 3000 ms, call <code>wm.resetSettings()</code>."],
ans:`<p><code>pinMode(BTN, INPUT_PULLUP); unsigned long t = millis(); while (digitalRead(BTN) == LOW) { if (millis() - t &gt; 3000) { wm.resetSettings(); break; } delay(10); }</code></p>`}},
{id:"websocket",t:"Real-time with WebSockets",min:14,need:"wifi",body:`
<p>fetch() asks every second. A <b>WebSocket</b> keeps a connection open, so the ESP can <b>push</b> updates instantly and the page can send commands back. Great for live controls and fast sensors.</p>
<p>Install <b>WebSockets</b> by Markus Sattler. The socket server runs on its own port (81) next to your web server.</p>`,
code:`#include <{{WIFI_H}}>
#include <WebSocketsServer.h>
WebSocketsServer ws(81);

void onWs(uint8_t client, WStype_t type, uint8_t *payload, size_t len) {
  if (type == WStype_TEXT) {
    String msg = String((char *)payload).substring(0, len);
    Serial.printf("client %u says %s\\n", client, msg.c_str());
    ws.sendTXT(client, "got: " + msg);
  }
}

void setup() {
  Serial.begin(115200);
  WiFi.begin("your-network", "your-password");
  while (WiFi.status() != WL_CONNECTED) delay(300);
  Serial.println(WiFi.localIP());
  ws.begin();
  ws.onEvent(onWs);
}

unsigned long last = 0;
void loop() {
  ws.loop();
  if (millis() - last > 200) {
    last = millis();
    String v = String(analogRead({{ADC}}));
    ws.broadcastTXT(v);        // push to every open page
  }
}`,
q:{q:"Main advantage of WebSockets over fetch polling?",o:["Smaller code","The ESP can push data instantly over an open connection","No WiFi needed","Works offline"],a:1,why:"There's no repeated request: data flows both ways as soon as it's ready."},
ex:{task:"Write the web page side (served from <code>/</code> on port 80) that connects to <code>ws://IP:81/</code> and shows the latest value.",chk:[[/new\s+WebSocket\s*\(/,"Creates a WebSocket in JS"],[/onmessage/,"Handles onmessage"],[/location\.hostname/,"Uses the page's own host"]],
hints:["<code>var s = new WebSocket('ws://' + location.hostname + ':81/');</code>","<code>s.onmessage = function (e) { document.getElementById('v').textContent = e.data; };</code>"],
ans:`<p>Serve a page with <code>&lt;h1 id='v'&gt;-&lt;/h1&gt;</code> and that script. Turn the pot and the number updates instantly.</p>`}}
]});

P({id:"radio",name:"Bluetooth & Radio",icon:"BLE",color:"#4338ca",tier:2,needs:["espf"],
desc:"BLE services and notifications, scanning, ESP-NOW messages and infrared remotes.",
ls:["ble",
{id:"ble-notify",t:"BLE notifications",min:12,need:"ble",body:`
<p>Instead of the phone asking again and again, a characteristic with the <b>NOTIFY</b> property lets the ESP push new values the moment they change.</p>
<ul><li>Create it with <code>PROPERTY_READ | PROPERTY_NOTIFY</code>.</li>
<li>Add a <code>BLE2902</code> descriptor so the phone can switch notifications on. Some newer cores add it automatically. If it won't compile, remove that line.</li>
<li>Then <code>chr-&gt;setValue(...)</code> and <code>chr-&gt;notify()</code>.</li></ul>
<p>In nRF Connect, tap the triple-arrow icon to subscribe.</p>`,
code:`#include <BLEDevice.h>
#include <BLEServer.h>
#include <BLE2902.h>

#define SVC "4fafc201-1fb5-459e-8fcc-c5c9c331914b"
#define CHR "beb5483e-36e1-4688-b7f5-ea07361b26a8"
BLECharacteristic *chr;

void setup() {
  BLEDevice::init("ESP-Counter");
  BLEServer *server = BLEDevice::createServer();
  BLEService *svc = server->createService(SVC);
  chr = svc->createCharacteristic(CHR,
        BLECharacteristic::PROPERTY_READ | BLECharacteristic::PROPERTY_NOTIFY);
  chr->addDescriptor(new BLE2902());
  svc->start();
  BLEDevice::getAdvertising()->addServiceUUID(SVC);
  BLEDevice::startAdvertising();
}

int count = 0;
void loop() {
  chr->setValue(String(count++));
  chr->notify();
  delay(1000);
}`,
q:{q:"Notify vs read: notify means…",o:["The phone polls","The ESP pushes changes to subscribed phones","It's encrypted","It's faster to compile"],a:1,why:"Subscribed clients get each new value without asking."},
ex:{task:"Only notify when the button state changes, sending \"pressed\" or \"released\".",chk:[[/digitalRead/,"Reads the button"],[/!=\s*\w+|\w+\s*!=/,"Detects a change"],[/notify\s*\(\s*\)/,"Calls notify()"]],
hints:["Keep the last state in a variable. Notify only when the new reading differs."],
ans:`<p><code>bool now = digitalRead(BTN); if (now != last) { chr-&gt;setValue(now == LOW ? "pressed" : "released"); chr-&gt;notify(); last = now; }</code></p>`}},
{id:"ble-scan",t:"Scanning BLE devices",min:10,need:"ble",body:`
<p>The ESP can also <b>listen</b> for BLE advertisements from phones, watches, beacons and tags. Each has an address and a signal strength (RSSI), and often a name.</p>
<p>Uses: presence detection ("is my phone home?"), finding lost tags, reading cheap BLE thermometers.</p>`,
code:`#include <BLEDevice.h>
#include <BLEScan.h>
#include <BLEAdvertisedDevice.h>

class Found : public BLEAdvertisedDeviceCallbacks {
  void onResult(BLEAdvertisedDevice d) override {
    Serial.printf("%s  %d dBm  %s\\n",
      d.getAddress().toString().c_str(), d.getRSSI(),
      d.haveName() ? d.getName().c_str() : "");
  }
};

void setup() {
  Serial.begin(115200);
  BLEDevice::init("");
  BLEScan *scan = BLEDevice::getScan();
  scan->setAdvertisedDeviceCallbacks(new Found());
  scan->setActiveScan(true);
}

void loop() {
  Serial.println("--- scanning 5 s ---");
  BLEDevice::getScan()->start(5, false);
  BLEDevice::getScan()->clearResults();
  delay(2000);
}`,
q:{q:"What does RSSI tell you about a BLE device?",o:["Its battery","Roughly how close it is","Its name","Its model"],a:1,why:"Stronger signal (closer to 0 dBm) usually means closer."},
ex:{task:"Presence detector: light the LED while a device with a specific name is seen with RSSI above −70.",chk:[[/getName\s*\(\s*\)/,"Checks the name"],[/getRSSI\s*\(\s*\)\s*>\s*-?\d+/,"Checks RSSI"],[/digitalWrite/,"Drives the LED"]],
hints:["In onResult, compare <code>d.getName() == \"MyWatch\"</code> and RSSI, then save <code>lastSeen = millis()</code>.","In loop, the LED is on if lastSeen was within the last 15 s."],
ans:`<p>Phones change their BLE address often for privacy, so match a fixed name (from a watch or tag) rather than an address.</p>`}},
"espnow",
{id:"espnow-struct",t:"ESP-NOW with structs and broadcast",min:14,need:"wifi",body:`
<p>Real messages hold several values. Send a <b>struct</b>: the receiver copies the bytes back into the same struct type.</p>
<ul><li>Both boards must use the <b>exact same struct definition</b>.</li>
<li>Send to the <b>broadcast</b> address <code>FF:FF:FF:FF:FF:FF</code> and every ESP-NOW board in range receives it, with no MAC needed.</li>
<li>Max 250 bytes per message.</li></ul>`,
code:`#include <{{WIFI_H}}>
{{#8266}}
#include <espnow.h>
{{/8266}}
{{#32}}
#include <esp_now.h>
{{/32}}

struct Msg {
  uint32_t id;
  float temp;
  bool button;
};

uint8_t bcast[] = {0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF};

void setup() {
  pinMode({{BTN}}, INPUT_PULLUP);
  WiFi.mode(WIFI_STA);
  esp_now_init();
{{#8266}}
  esp_now_set_self_role(ESP_NOW_ROLE_COMBO);
  esp_now_add_peer(bcast, ESP_NOW_ROLE_COMBO, 1, NULL, 0);
{{/8266}}
{{#32}}
  esp_now_peer_info_t p = {};
  memcpy(p.peer_addr, bcast, 6);
  esp_now_add_peer(&p);
{{/32}}
}

void loop() {
  Msg m = { {{CHIPID}}, 20 + random(0, 100) / 10.0f, digitalRead({{BTN}}) == LOW };
  esp_now_send(bcast, (uint8_t *)&m, sizeof(m));
  delay(1000);
}`,
q:{q:"Why must both sides share the exact same struct?",o:["For encryption","The receiver interprets raw bytes using that layout","It's faster","For the MAC address"],a:1,why:"Only bytes travel. If the layouts differ, the values come out as garbage."},
ex:{task:"Write the receiver: copy incoming bytes into a <code>Msg</code> and print id, temp and button. Ignore messages with the wrong size.",chk:[[/memcpy\s*\(\s*&\s*\w+\s*,\s*data/,"memcpy into a Msg"],[/len\s*!=\s*sizeof|sizeof\s*\(\s*Msg\s*\)\s*!=\s*len/,"Checks the size"],[/esp_now_register_recv_cb/,"Registers the callback"]],
hints:["In the callback: <code>if (len != sizeof(Msg)) return;</code>","<code>Msg m; memcpy(&amp;m, data, sizeof(m));</code> then print the fields."],
ans:`<p>Use the receive callback from the ESP-NOW lesson for your board, add the size check and memcpy, then print. Avoid long work inside the callback: copy and set a flag, then handle it in loop().</p>`}},
{id:"ir",t:"Infrared remotes",min:10,body:`
<p>TV remotes send codes with flashes of infrared light. With an IR receiver module (VS1838B / TSOP38238) your ESP can read any remote and use its buttons.</p>
<p>Install <b>IRremoteESP8266</b> (it works on ESP32s too). Wiring: OUT → GPIO, VCC → 3V3, GND → GND.</p>`,
code:`#include <IRremoteESP8266.h>
#include <IRrecv.h>
#include <IRutils.h>

IRrecv ir({{BTN}});
decode_results res;

void setup() {
  Serial.begin(115200);
  ir.enableIRIn();
}

void loop() {
  if (ir.decode(&res)) {
    Serial.print(typeToString(res.decode_type));
    Serial.print("  0x");
    serialPrintUint64(res.value, HEX);
    Serial.println();
    ir.resume();
  }
}`,
q:{q:"Why call ir.resume()?",o:["To restart the board","To get ready for the next code","To send a code","To clear Serial"],a:1,why:"The receiver pauses after each decode until you resume it."},
ex:{task:"Map three remote buttons to actions: one toggles the LED, one makes a beep, one prints the uptime.",chk:[[/switch\s*\(|if\s*\(\s*res\.value/,"Compares the code"],[/0x[0-9A-Fa-f]+/,"Uses real code values"]],
hints:["First run the example and write down the codes for the three buttons.","Then <code>switch (res.value) { case 0x…: … break; }</code>. Holding a button may send a special repeat code: ignore it."],
ans:`<p>Store your codes as <code>const uint64_t BTN_A = 0x…;</code> and switch on <code>res.value</code>. Now an old TV remote controls your project.</p>`}}
]});

P({id:"iot",name:"IoT & Cloud",icon:"MQ",color:"#0ea5e9",tier:3,needs:["wifi"],
desc:"Web APIs, JSON, real time, MQTT, Home Assistant, Telegram alerts, webhooks and OTA updates.",
ls:["http",
{id:"json",t:"JSON in depth (ArduinoJson)",min:12,body:`
<p>JSON is how devices and APIs exchange data. ArduinoJson v7 does both directions:</p>
<ul><li><b>Build</b>: <code>JsonDocument doc; doc["temp"] = 23.5;</code> then <code>serializeJson(doc, out)</code>.</li>
<li><b>Nested</b>: <code>doc["sensor"]["id"] = 4;</code></li>
<li><b>Arrays</b>: <code>JsonArray a = doc["list"].to&lt;JsonArray&gt;(); a.add(1);</code></li>
<li><b>Parse</b>: <code>DeserializationError e = deserializeJson(doc, text);</code> and always check <code>if (e)</code>.</li>
<li>Read with a default: <code>int n = doc["n"] | 0;</code></li></ul>`,
code:`#include <ArduinoJson.h>

void setup() {
  Serial.begin(115200);

  JsonDocument out;
  out["device"] = "esp-1";
  out["temp"] = 23.5;
  JsonArray hist = out["history"].to<JsonArray>();
  hist.add(22.9); hist.add(23.1); hist.add(23.5);
  serializeJson(out, Serial);              // compact
  Serial.println();

  const char *text = "{\\"mode\\":\\"auto\\",\\"limits\\":{\\"min\\":18,\\"max\\":26}}";
  JsonDocument in;
  DeserializationError e = deserializeJson(in, text);
  if (e) { Serial.println(e.c_str()); return; }
  const char *mode = in["mode"];
  int mx = in["limits"]["max"] | 0;
  Serial.printf("mode=%s max=%d\\n", mode, mx);
}

void loop() {}`,
q:{q:"What does <code>doc[\"x\"] | 5</code> give if \"x\" is missing?",o:["0","5","An error","null"],a:1,why:"The | operator in ArduinoJson supplies a default value."},
ex:{task:"Build this exact JSON and print it with <code>serializeJsonPretty</code>: a device name, uptime, and an array of 3 sensor objects each with name and value.",chk:[[/to\s*<\s*JsonArray\s*>/,"Creates an array"],[/add\s*<\s*JsonObject\s*>|createNestedObject/,"Adds objects to it"],[/serializeJsonPretty/,"Prints it pretty"]],
hints:["<code>JsonObject s = arr.add&lt;JsonObject&gt;();</code> adds an object to the array.","Then <code>s[\"name\"] = \"temp\"; s[\"value\"] = 23.5;</code>"],
sol:`#include <ArduinoJson.h>

void setup() {
  Serial.begin(115200);
  JsonDocument doc;
  doc["device"] = "esp-1";
  doc["uptime"] = millis() / 1000;
  JsonArray arr = doc["sensors"].to<JsonArray>();
  const char *names[] = {"temp", "hum", "light"};
  float vals[] = {23.5, 41, 512};
  for (int i = 0; i < 3; i++) {
    JsonObject s = arr.add<JsonObject>();
    s["name"] = names[i];
    s["value"] = vals[i];
  }
  serializeJsonPretty(doc, Serial);
}

void loop() {}`}},
"ntp","mqtt",
{id:"mqtt-ha",t:"MQTT + JSON + Home Assistant",min:15,need:"wifi",body:`
<p>Send several values in one MQTT message as JSON, and let <b>Home Assistant</b> discover your sensor automatically.</p>
<ul><li>Publish a <b>config</b> message (retained) to <code>homeassistant/sensor/&lt;id&gt;/config</code> describing the sensor.</li>
<li>Then publish values to the <code>state_topic</code> it names.</li>
<li>PubSubClient's default message limit is 256 bytes. Call <code>mqtt.setBufferSize(512)</code> for bigger JSON.</li></ul>`,
code:`#include <{{WIFI_H}}>
#include <PubSubClient.h>
#include <ArduinoJson.h>
WiFiClient net;
PubSubClient mqtt(net);
const char *STATE = "esp-room/state";

void announce() {
  JsonDocument c;
  c["name"] = "Room temperature";
  c["state_topic"] = STATE;
  c["unit_of_measurement"] = "°C";
  c["device_class"] = "temperature";
  c["value_template"] = "{{ value_json.temp }}";
  c["unique_id"] = "esp-room-temp";
  String s; serializeJson(c, s);
  mqtt.publish("homeassistant/sensor/esp-room-temp/config", s.c_str(), true);
}

void setup() {
  WiFi.begin("your-network", "your-password");
  while (WiFi.status() != WL_CONNECTED) delay(300);
  mqtt.setServer("192.168.1.10", 1883);   // your Home Assistant broker
  mqtt.setBufferSize(512);
}

unsigned long last = 0;
void loop() {
  if (!mqtt.connected() && mqtt.connect("esp-room", "mqtt-user", "mqtt-pass")) announce();
  mqtt.loop();
  if (millis() - last > 30000) {
    last = millis();
    JsonDocument d;
    d["temp"] = 20 + random(0, 60) / 10.0;
    String s; serializeJson(d, s);
    mqtt.publish(STATE, s.c_str());
  }
}`,
q:{q:"Why publish the config message with retain = true?",o:["It's smaller","Home Assistant gets it even if it starts after the ESP","It's encrypted","Faster"],a:1,why:"The broker keeps retained messages and hands them to new subscribers."},
ex:{task:"Add a second sensor (humidity) to the same state JSON, with its own config message.",chk:[[/value_json\.hum/,"Template for humidity"],[/esp-room-hum/,"Its own unique_id/topic"],[/\["hum"\]/,"Puts hum in the state JSON"]],
hints:["Copy announce's body for humidity: device_class \"humidity\", unit \"%\".","Same STATE topic, different value_template."],
ans:`<p>Two config messages pointing at one state topic is the normal pattern: one JSON message updates both sensors at once.</p>`}},
{id:"telegram",t:"Phone alerts with Telegram",min:12,need:"wifi",body:`
<p>A Telegram <b>bot</b> lets your ESP message your phone (and receive commands) for free.</p>
<ol><li>In Telegram, talk to <b>@BotFather</b> → /newbot → copy the <b>token</b>.</li>
<li>Message your new bot once, then get your <b>chat ID</b> (e.g. from @userinfobot).</li>
<li>Install <b>UniversalTelegramBot</b> (and ArduinoJson).</li></ol>
<div class="warn">The token controls your bot. Keep it in secrets.h and never post it online.</div>`,
code:`#include <{{WIFI_H}}>
#include <WiFiClientSecure.h>
#include <UniversalTelegramBot.h>

const char *TOKEN = "123456:ABC...";   // from BotFather
const char *CHAT  = "123456789";       // your chat ID
WiFiClientSecure client;
UniversalTelegramBot bot(TOKEN, client);

void setup() {
  pinMode({{BTN}}, INPUT_PULLUP);
  WiFi.begin("your-network", "your-password");
  while (WiFi.status() != WL_CONNECTED) delay(300);
  client.setInsecure();
  bot.sendMessage(CHAT, "ESP is online", "");
}

void loop() {
  if (digitalRead({{BTN}}) == LOW) {
    bot.sendMessage(CHAT, "Doorbell!", "");
    delay(3000);                     // simple anti-spam
  }
}`,
q:{q:"Where should the bot token live?",o:["In a public GitHub repo","In a secrets.h tab you don't share","In the bot's name","In the chat"],a:1,why:"Anyone with the token can control your bot."},
ex:{task:"Let the bot receive commands: reply to <code>/status</code> with the uptime and <code>/led</code> by toggling the LED. Check for new messages every 2 s.",chk:[[/getUpdates\s*\(/,"Calls getUpdates"],[/last_message_received/,"Uses last_message_received + 1"],[/\/status/,"Handles /status"],[/\/led/,"Handles /led"]],
hints:["<code>int n = bot.getUpdates(bot.last_message_received + 1);</code> returns how many new messages.","Loop over <code>bot.messages[i].text</code> and reply to <code>bot.messages[i].chat_id</code>."],
ans:`<p>Every 2 s: get updates, then for each message compare <code>text</code> with "/status" or "/led", act, and <code>bot.sendMessage(msg.chat_id, reply, "")</code>. Check chat_id equals yours so strangers can't control it.</p>`}},
{id:"webhook",t:"Sending data with HTTP POST",min:10,need:"wifi",body:`
<p>Many services (IFTTT, Google Apps Script, your own server, logging sites) accept data through an <b>HTTP POST</b> to a URL, called a <b>webhook</b>.</p>
<ul><li><code>http.addHeader("Content-Type", "application/json")</code></li>
<li><code>int code = http.POST(body);</code> where 200–299 means success.</li></ul>
<p>For testing, <b>webhook.site</b> gives you a free URL that shows everything you send.</p>`,
code:`#include <{{WIFI_H}}>
#include <{{HTTP_H}}>
#include <WiFiClientSecure.h>

const char *URL = "https://webhook.site/your-unique-id";

void send(float t) {
  WiFiClientSecure client;
  client.setInsecure();
  HTTPClient http;
  http.begin(client, URL);
  http.addHeader("Content-Type", "application/json");
  String body = "{\\"temp\\":" + String(t, 1) + "}";
  int code = http.POST(body);
  Serial.printf("POST -> %d\\n", code);
  http.end();
}

void setup() {
  Serial.begin(115200);
  WiFi.begin("your-network", "your-password");
  while (WiFi.status() != WL_CONNECTED) delay(300);
  send(23.4);
}

void loop() {}`,
q:{q:"POST returned 201. That means…",o:["Error","Success: something was created","Redirect","Timeout"],a:1,why:"2xx codes are success. 201 means \"Created\"."},
ex:{task:"Log a reading every 5 minutes, and if a POST fails, keep up to 10 unsent readings in an array and send them on the next success.",chk:[[/300000/,"Every 5 minutes"],[/\[\s*10\s*\]/,"Buffer of 10"],[/>=\s*200\s*&&|<\s*300/,"Checks for 2xx"]],
hints:["Make send() return true on 2xx.","Keep <code>float pending[10]; int nPending;</code>. On failure, add to it. On success, try to send the pending ones too."],
ans:`<p>This "store and forward" pattern makes devices reliable when WiFi is flaky. Bonus: keep the buffer in RTC memory so it survives deep sleep.</p>`}},
"ota"
]});
