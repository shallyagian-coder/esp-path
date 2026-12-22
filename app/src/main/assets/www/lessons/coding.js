P({id:"cpp",name:"C++ Fundamentals",icon:"{ }",color:"#7c3aed",tier:0,needs:[],
desc:"Learn to write code from zero: variables, maths, decisions, loops, functions, arrays and text.",
ls:["c-sketch",
{id:"c-print",t:"Printing and formatting",min:8,body:`
<p>Serial is how your code talks to you, so it's worth printing well.</p>
<ul><li><code>Serial.print(x)</code> stays on the same line, and <code>Serial.println(x)</code> ends the line.</li>
<li><code>Serial.print(3.14159, 2)</code> prints 3.14 (2 decimals).</li>
<li><code>Serial.print(255, HEX)</code> → FF, <code>Serial.print(5, BIN)</code> → 101.</li>
<li><code>Serial.printf("%d LEDs, %.1f C, %s\\n", n, t, name.c_str())</code>: <code>%d</code> whole number, <code>%f</code> decimal, <code>%s</code> text, <code>%x</code> hex, <code>\\n</code> new line.</li></ul>`,
code:`void setup() {
  Serial.begin(115200);
  int n = 3;
  float t = 23.456;
  Serial.print("Temp: ");
  Serial.println(t, 1);            // 23.5
  Serial.println(200, HEX);        // C8
  Serial.println(10, BIN);         // 1010
  Serial.printf("%d LEDs at %.2f C\\n", n, t);
}

void loop() {}`,
q:{q:"What does <code>Serial.printf(\"%03d\", 7)</code> print?",o:["7","007","  7","%03d"],a:1,why:"%03d means: at least 3 digits, padded with zeros."},
ex:{task:"Print a table of the numbers 0–15 in decimal, hex and binary, one row each, using printf for the first two columns.",st:`void setup() {
  Serial.begin(115200);

}

void loop() {}`,chk:[[/for\s*\(/,"Loops from 0 to 15"],[/printf/,"Uses printf"],[/%[0-9]*[xX]/,"Prints hex with %x"],[/BIN/,"Prints binary with BIN"]],
hints:["A for loop with i from 0 to 15.","<code>Serial.printf(\"%2d  %X  \", i, i);</code> then <code>Serial.println(i, BIN);</code>"],
sol:`void setup() {
  Serial.begin(115200);
  for (int i = 0; i <= 15; i++) {
    Serial.printf("%2d  %X  ", i, i);
    Serial.println(i, BIN);
  }
}

void loop() {}`}},
"c-vars",
{id:"c-types",t:"Number sizes, overflow and casting",min:12,body:`
<p>Every type has a size. When a value goes past the maximum it <b>overflows</b> and wraps around.</p>
<table class="stack"><thead><tr><th>Type</th><th>Range</th></tr></thead><tbody>
<tr><td><code>uint8_t</code> / <code>byte</code></td><td>0 to 255</td></tr>
<tr><td><code>int8_t</code></td><td>−128 to 127</td></tr>
<tr><td><code>uint16_t</code></td><td>0 to 65 535</td></tr>
<tr><td><code>int</code> / <code>int32_t</code> (on ESPs)</td><td>about ±2.1 billion</td></tr>
<tr><td><code>uint32_t</code> / <code>unsigned long</code></td><td>0 to about 4.29 billion</td></tr></tbody></table>
<p style="margin-top:14px"><b>Casting</b> converts a type: <code>(float)a / b</code> turns a into a float first, so the division keeps decimals.</p>
<div class="tip">Use the exact-size types (<code>uint8_t</code>, <code>int16_t</code>…) when size matters, like data sent between devices.</div>`,
q:{q:"What does this print?",code:`uint8_t x = 250;
x = x + 10;
Serial.println(x);`,o:["260","4","255","Error"],a:1,why:"uint8_t wraps at 256: 260 − 256 = 4."},
ex:{task:"You have <code>int hits = 7, shots = 9;</code>. Print the accuracy as a percentage with 1 decimal (77.8). Your first try will probably print 0: fix it with a cast.",st:`void setup() {
  Serial.begin(115200);
  int hits = 7, shots = 9;

}

void loop() {}`,chk:[[/\(\s*float\s*\)|\(\s*double\s*\)|float\s*\(|100\.0/,"Converts to float before dividing"],[/,\s*1\s*\)|%\.1f/,"Prints 1 decimal"]],
hints:["hits / shots with two ints is 0.","<code>(float)hits / shots * 100</code> keeps the decimals."],
sol:`void setup() {
  Serial.begin(115200);
  int hits = 7, shots = 9;
  float pct = (float)hits / shots * 100;
  Serial.println(pct, 1);   // 77.8
}

void loop() {}`}},
"c-math","c-if","c-loops",
{id:"c-while",t:"Loop control: break, continue, do-while",min:10,body:`
<ul><li><code>break</code> leaves the loop immediately.</li>
<li><code>continue</code> skips the rest of this round and goes to the next.</li>
<li><code>do { … } while (cond);</code> always runs at least once, because it checks at the end.</li></ul>
<p>Typical use: "keep trying until it works, but give up after 10 tries".</p>`,
code:`void setup() {
  Serial.begin(115200);
  for (int i = 1; i <= 20; i++) {
    if (i % 3 == 0) continue;     // skip multiples of 3
    if (i > 10) break;            // stop after 10
    Serial.print(i);
    Serial.print(" ");
  }
  Serial.println();               // 1 2 4 5 7 8 10

  int tries = 0;
  bool ok;
  do {
    tries++;
    ok = random(0, 4) == 0;       // pretend: 25% chance of success
  } while (!ok && tries < 10);
  Serial.printf("ok=%d after %d tries\\n", ok, tries);
}

void loop() {}`,
q:{q:"How many times does a do-while run if its condition is false from the start?",o:["0","1","Forever","Error"],a:1,why:"It checks the condition only after the body, so it always runs once."},
ex:{task:"Find the first number above 1000 that is divisible by both 7 and 13. Print it and stop.",st:`void setup() {
  Serial.begin(115200);

}

void loop() {}`,chk:[[/for\s*\(|while\s*\(/,"Uses a loop"],[/%\s*7/,"Checks % 7"],[/%\s*13/,"Checks % 13"],[/break/,"Stops with break"]],
hints:["Start a loop at 1001 with no end condition: <code>for (int n = 1001; ; n++)</code>.","When both remainders are 0, print and break."],
sol:`void setup() {
  Serial.begin(115200);
  for (int n = 1001; ; n++) {
    if (n % 7 == 0 && n % 13 == 0) {
      Serial.println(n);   // 1001 is 7*11*13, so it prints 1001
      break;
    }
  }
}

void loop() {}`}},
"c-func",
{id:"c-scope",t:"Scope and static variables",min:10,body:`
<ul><li><b>Global</b> variables (outside functions) live for the whole program and any function can use them.</li>
<li><b>Local</b> variables (inside braces) exist only inside those braces, and are created fresh each time.</li>
<li>A <code>static</code> local is created once and <b>keeps its value</b> between calls, while staying private to its function.</li>
<li>If a local has the same name as a global, the local wins inside its block (<b>shadowing</b>). Avoid that, it causes confusing bugs.</li></ul>
<div class="tip">Keep globals few. A function that only uses its parameters is easier to test and reuse.</div>`,
code:`int calls = 0;                 // global

void counter() {
  int a = 0;                   // local: reset every call
  static int b = 0;            // static: remembered
  a++;
  b++;
  calls++;
  Serial.printf("a=%d b=%d calls=%d\\n", a, b, calls);
}

void setup() {
  Serial.begin(115200);
  counter();   // a=1 b=1 calls=1
  counter();   // a=1 b=2 calls=2
  counter();   // a=1 b=3 calls=3
}

void loop() {}`,
q:{q:"What prints on the third call?",code:`void f() {
  static int n = 10;
  n += 5;
  Serial.println(n);
}`,o:["15","25","10","20"],a:1,why:"n starts at 10 once: 15, 20, then 25."},
ex:{task:"Write <code>bool every(unsigned long ms)</code> that returns true once every <i>ms</i> milliseconds, using a static variable. Use it to blink the LED.",st:`const int LED = {{LED}};

bool every(unsigned long ms) {

}

void setup() { pinMode(LED, OUTPUT); }

void loop() {
  if (every(500)) digitalWrite(LED, !digitalRead(LED));
}`,chk:[[/static\s+unsigned\s+long/,"A static unsigned long inside"],[/millis\s*\(/,"Uses millis()"],[/return\s+true/,"Returns true"],[/return\s+false/,"Returns false"]],
hints:["<code>static unsigned long last = 0;</code> remembers the last time.","Same millis() pattern as before, but return true or false instead of doing the work."],
sol:`const int LED = {{LED}};

bool every(unsigned long ms) {
  static unsigned long last = 0;
  if (millis() - last >= ms) {
    last = millis();
    return true;
  }
  return false;
}

void setup() { pinMode(LED, OUTPUT); }

void loop() {
  if (every(500)) digitalWrite(LED, !digitalRead(LED));
}`,ans:`<p>Note: because there's one static per function, every(500) and every(200) in the same sketch would share it. The class lesson solves that.</p>`}},
"c-arrays",
{id:"c-2d",t:"2D arrays",min:10,body:`
<p>An array of arrays makes a <b>grid</b>: <code>int grid[3][4];</code> has 3 rows with 4 columns each. Access it with <code>grid[row][col]</code>.</p>
<p>Perfect for game boards, LED matrices and small images. Loop over it with a loop inside a loop.</p>`,
code:`const int ROWS = 5, COLS = 5;
byte smile[ROWS][COLS] = {
  {0,1,0,1,0},
  {0,1,0,1,0},
  {0,0,0,0,0},
  {1,0,0,0,1},
  {0,1,1,1,0}
};

void setup() {
  Serial.begin(115200);
  for (int r = 0; r < ROWS; r++) {
    for (int c = 0; c < COLS; c++) {
      Serial.print(smile[r][c] ? "#" : ".");
    }
    Serial.println();
  }
}

void loop() {}`,
q:{q:"In <code>int g[3][4]</code>, which is valid?",o:["g[3][0]","g[2][3]","g[0][4]","g[3][4]"],a:1,why:"Rows 0–2 and columns 0–3, so g[2][3] is the last cell."},
ex:{task:"Make a 4×4 multiplication grid: fill <code>int t[4][4]</code> with (row+1)×(col+1) using loops, then print it as a table.",st:`int t[4][4];

void setup() {
  Serial.begin(115200);

}

void loop() {}`,chk:[[/for\s*\([\s\S]*for\s*\(/,"Nested loops"],[/t\s*\[\s*\w+\s*\]\s*\[\s*\w+\s*\]\s*=/,"Fills t[r][c]"],[/\(\s*\w+\s*\+\s*1\s*\)\s*\*\s*\(\s*\w+\s*\+\s*1\s*\)/,"Multiplies (r+1)*(c+1)"]],
hints:["First pair of loops fills the grid, second pair prints it (or do both at once).","<code>Serial.printf(\"%4d\", t[r][c]);</code> keeps columns aligned."],
sol:`int t[4][4];

void setup() {
  Serial.begin(115200);
  for (int r = 0; r < 4; r++)
    for (int c = 0; c < 4; c++)
      t[r][c] = (r + 1) * (c + 1);

  for (int r = 0; r < 4; r++) {
    for (int c = 0; c < 4; c++) Serial.printf("%4d", t[r][c]);
    Serial.println();
  }
}

void loop() {}`}},
{id:"c-strings",t:"Working with text",min:12,body:`
<p>Arduino's <code>String</code> is easy to use:</p>
<ul><li><code>s.length()</code>, <code>s + "more"</code>, <code>s.toUpperCase()</code></li>
<li><code>s.indexOf(",")</code> finds a position (−1 if not found), <code>s.substring(a, b)</code> cuts a piece</li>
<li><code>s.toInt()</code>, <code>s.toFloat()</code> convert text to numbers</li>
<li><code>s.startsWith("cmd")</code>, <code>s == "on"</code></li></ul>
<p>C-style text is a <code>char</code> array ending with <code>'\\0'</code>. Many libraries need it, and <code>s.c_str()</code> converts a String to one.</p>
<div class="tip">Building lots of Strings in a loop can fragment memory on small chips. For text that never changes, plain <code>"quotes"</code> are fine.</div>`,
code:`void setup() {
  Serial.begin(115200);
  String line = "temp=23.5,hum=41";
  int comma = line.indexOf(',');
  String first = line.substring(0, comma);          // temp=23.5
  String second = line.substring(comma + 1);        // hum=41
  float t = first.substring(first.indexOf('=') + 1).toFloat();
  int h = second.substring(second.indexOf('=') + 1).toInt();
  Serial.printf("t=%.1f h=%d\\n", t, h);
}

void loop() {}`,
q:{q:"<code>String s = \"ESP32\"; s.indexOf(\"P\")</code> returns…",o:["1","2","3","-1"],a:1,why:"Positions start at 0: E=0, S=1, P=2."},
ex:{task:"Parse a command like <code>rgb 255,120,0</code> typed in Serial into three ints r, g, b and print them.",st:`void setup() {
  Serial.begin(115200);
}

void loop() {
  if (Serial.available()) {
    String cmd = Serial.readStringUntil('\\n');
    cmd.trim();
    // parse here
  }
}`,chk:[[/startsWith|indexOf\s*\(\s*"rgb/,"Checks the command name"],[/indexOf\s*\(\s*['"],['"]/,"Finds the commas"],[/toInt\s*\(\s*\)/,"Converts with toInt()"]],
hints:["Remove \"rgb \" first: <code>String rest = cmd.substring(4);</code>","Find the first comma, then search for the second starting after it: <code>rest.indexOf(',', c1 + 1)</code>."],
sol:`void setup() {
  Serial.begin(115200);
}

void loop() {
  if (Serial.available()) {
    String cmd = Serial.readStringUntil('\\n');
    cmd.trim();
    if (cmd.startsWith("rgb ")) {
      String rest = cmd.substring(4);
      int c1 = rest.indexOf(',');
      int c2 = rest.indexOf(',', c1 + 1);
      int r = rest.substring(0, c1).toInt();
      int g = rest.substring(c1 + 1, c2).toInt();
      int b = rest.substring(c2 + 1).toInt();
      Serial.printf("r=%d g=%d b=%d\\n", r, g, b);
    }
  }
}`}},
"c-debug"
]});

P({id:"cpp2",name:"C++ Deeper",icon:"&*",color:"#6d28d9",tier:1,needs:["cpp"],
desc:"Structs, pointers, classes, inheritance, bits, memory, lambdas and templates.",
ls:["c-struct",
{id:"c-pointers",t:"Pointers",min:14,body:`
<p>Every variable lives at an <b>address</b> in memory. A <b>pointer</b> is a variable that holds an address.</p>
<ul><li><code>&amp;x</code> = "the address of x"</li>
<li><code>int *p = &amp;x;</code> = p points to x</li>
<li><code>*p</code> = "the value at that address". <code>*p = 5;</code> changes x.</li>
<li><code>nullptr</code> = points to nothing. Using it crashes, so check first.</li>
<li>For a pointer to a struct or object, <code>p-&gt;field</code> is short for <code>(*p).field</code>.</li></ul>
<p>An array's name works like a pointer to its first item, which is why arrays passed to functions aren't copied.</p>`,
code:`void doubleIt(int *p) {
  *p = *p * 2;
}

void setup() {
  Serial.begin(115200);
  int x = 21;
  int *p = &x;
  Serial.println(*p);               // 21
  doubleIt(&x);
  Serial.println(x);                // 42
  Serial.printf("x lives at %p\\n", (void *)p);

  int arr[] = {10, 20, 30};
  int *q = arr;                     // points to arr[0]
  Serial.println(*(q + 2));         // 30, same as arr[2]
}

void loop() {}`,
q:{q:"What prints?",code:`int a = 5, b = 9;
int *p = &a;
p = &b;
*p = 1;
Serial.printf("%d %d", a, b);`,o:["1 9","5 1","1 1","5 9"],a:1,why:"p was moved to point at b, so *p = 1 changes b."},
ex:{task:"Write <code>void swap(int *a, int *b)</code> that swaps two ints, and <code>void minMax(int arr[], int n, int *mn, int *mx)</code> that returns two results through pointers.",st:`void swap(int *a, int *b) {

}

void minMax(int arr[], int n, int *mn, int *mx) {

}

void setup() {
  Serial.begin(115200);
  int x = 1, y = 2;
  swap(&x, &y);
  Serial.printf("%d %d\\n", x, y);     // 2 1
  int d[] = {5, 3, 9, 1, 7}, lo, hi;
  minMax(d, 5, &lo, &hi);
  Serial.printf("%d %d\\n", lo, hi);   // 1 9
}

void loop() {}`,chk:[[/int\s+\w+\s*=\s*\*\s*a/,"Saves *a in a temp"],[/\*\s*a\s*=\s*\*\s*b/,"Copies *b into *a"],[/\*\s*mn\s*=/,"Writes the minimum through mn"],[/\*\s*mx\s*=/,"Writes the maximum through mx"]],
hints:["swap needs a temporary: <code>int t = *a;</code>","In minMax, start with <code>*mn = *mx = arr[0];</code> then loop."],
sol:`void swap(int *a, int *b) {
  int t = *a;
  *a = *b;
  *b = t;
}

void minMax(int arr[], int n, int *mn, int *mx) {
  *mn = *mx = arr[0];
  for (int i = 1; i < n; i++) {
    if (arr[i] < *mn) *mn = arr[i];
    if (arr[i] > *mx) *mx = arr[i];
  }
}`}},
"class",
{id:"c-inherit",t:"Inheritance and virtual functions",min:14,body:`
<p>A class can <b>inherit</b> from another: <code>class TempSensor : public Sensor</code>. It gets everything the parent has, and can add more.</p>
<p>A <code>virtual</code> function can be <b>overridden</b> by a child. Calling it through a parent pointer runs the child's version. That's <b>polymorphism</b>: one list of different sensors, all read the same way.</p>
<p><code>virtual float read() = 0;</code> means "every child must write this". The parent is then an <b>abstract</b> class.</p>`,
code:`class Sensor {
public:
  virtual const char *name() = 0;
  virtual float read() = 0;
  virtual ~Sensor() {}
};

class Uptime : public Sensor {
public:
  const char *name() override { return "uptime"; }
  float read() override { return millis() / 1000.0; }
};

class Noise : public Sensor {
public:
  const char *name() override { return "noise"; }
  float read() override { return random(0, 100); }
};

Uptime up;
Noise nz;
Sensor *all[] = { &up, &nz };

void setup() { Serial.begin(115200); }

void loop() {
  for (Sensor *s : all) Serial.printf("%s=%.1f  ", s->name(), s->read());
  Serial.println();
  delay(1000);
}`,
q:{q:"What does <code>= 0</code> after a virtual function mean?",o:["It returns 0","Children must implement it","It's disabled","It's static"],a:1,why:"It's a pure virtual function, so the class is abstract."},
ex:{task:"Add a third sensor class <code>AnalogSensor</code> that reads an analog pin given in its constructor, and add it to the list.",chk:[[/class\s+AnalogSensor\s*:\s*public\s+Sensor/,"Inherits from Sensor"],[/AnalogSensor\s*\(\s*int\s+\w+\s*\)/,"Constructor takes a pin"],[/float\s+read\s*\(\s*\)\s*override/,"Overrides read()"],[/analogRead/,"Calls analogRead"]],
hints:["Store the pin in a private member, set it in the constructor.","Create it: <code>AnalogSensor pot({{ADC}});</code> and add <code>&amp;pot</code> to the array."],
sol:`class AnalogSensor : public Sensor {
  int pin;
public:
  AnalogSensor(int p) : pin(p) {}
  const char *name() override { return "analog"; }
  float read() override { return analogRead(pin); }
};

AnalogSensor pot({{ADC}});
Sensor *all[] = { &up, &nz, &pot };`}},
{id:"c-headers",t:"Splitting code into files",min:10,body:`
<p>Long sketches get hard to read. In the Arduino IDE, the <b>⋯ menu → New Tab</b> adds files next to your .ino.</p>
<ul><li><b>Blinker.h</b> holds the class declaration. Start it with <code>#pragma once</code> so it's included only once.</li>
<li><b>Blinker.cpp</b> (optional) holds the function bodies, and starts with <code>#include "Blinker.h"</code>.</li>
<li>In the .ino: <code>#include "Blinker.h"</code>. Quotes mean "my file", angle brackets mean "a library".</li></ul>
<p>Once it works well, you can move the folder into <code>Arduino/libraries</code> and it becomes your own library.</p>`,
code:`// ---- Blinker.h ----
#pragma once
#include <Arduino.h>

class Blinker {
  int pin;
  unsigned long interval, last = 0;
  bool on = false;
public:
  Blinker(int p, unsigned long i);
  void begin();
  void update();
};

// ---- Blinker.cpp ----
#include "Blinker.h"
Blinker::Blinker(int p, unsigned long i) : pin(p), interval(i) {}
void Blinker::begin() { pinMode(pin, OUTPUT); }
void Blinker::update() {
  if (millis() - last >= interval) { last = millis(); on = !on; digitalWrite(pin, on); }
}

// ---- main .ino ----
#include "Blinker.h"
Blinker b({{LED}}, 300);
void setup() { b.begin(); }
void loop() { b.update(); }`,
q:{q:"What's <code>#pragma once</code> for?",o:["Speed","Stops the header being included twice","Makes it a library","Runs code once"],a:1,why:"Including the same class twice causes \"redefinition\" errors."},
ex:{task:"Move your Button class from the classes lesson into <code>Button.h</code>/<code>Button.cpp</code> tabs and include it. Write the header here.",chk:[[/#pragma\s+once/,"Starts with #pragma once"],[/#include\s*<Arduino\.h>/,"Includes Arduino.h"],[/class\s+Button/,"Declares class Button"],[/bool\s+pressed\s*\(\s*\)\s*;/,"Declares pressed() (body goes in the .cpp)"]],
hints:["The header only lists members and function signatures, ending in <code>;</code>.","In the .cpp, each body starts with <code>Button::</code>."],
sol:`#pragma once
#include <Arduino.h>

class Button {
  int pin;
  bool stable = HIGH, lastRead = HIGH;
  unsigned long changedAt = 0;
public:
  Button(int p);
  void begin();
  bool pressed();
};`}},
{id:"c-bits",t:"Bits and bitwise operators",min:14,body:`
<p>Hardware is full of single bits: register flags, packed sensor data, LED matrices. C++ can work on each bit:</p>
<table class="stack"><thead><tr><th>Op</th><th>Meaning</th><th>Example</th></tr></thead><tbody>
<tr><td><code>&amp;</code></td><td>AND: both bits 1</td><td><code>0b1100 &amp; 0b1010 = 0b1000</code></td></tr>
<tr><td><code>|</code></td><td>OR: either bit 1</td><td><code>0b1100 | 0b1010 = 0b1110</code></td></tr>
<tr><td><code>^</code></td><td>XOR: different</td><td><code>0b1100 ^ 0b1010 = 0b0110</code></td></tr>
<tr><td><code>~</code></td><td>NOT: flip all</td><td><code>~0b0001</code></td></tr>
<tr><td><code>&lt;&lt; &gt;&gt;</code></td><td>Shift left / right</td><td><code>1 &lt;&lt; 3 = 0b1000</code></td></tr></tbody></table>
<p style="margin-top:14px">The four classic moves for bit <i>n</i>: set <code>x |= (1 &lt;&lt; n)</code>, clear <code>x &amp;= ~(1 &lt;&lt; n)</code>, toggle <code>x ^= (1 &lt;&lt; n)</code>, test <code>(x &gt;&gt; n) &amp; 1</code>.</p>`,
code:`void setup() {
  Serial.begin(115200);
  uint8_t flags = 0;
  flags |= (1 << 2);           // set bit 2     -> 00000100
  flags |= (1 << 7);           // set bit 7     -> 10000100
  flags ^= (1 << 0);           // toggle bit 0  -> 10000101
  flags &= ~(1 << 2);          // clear bit 2   -> 10000001
  Serial.println(flags, BIN);
  Serial.println((flags >> 7) & 1);   // 1
}

void loop() {}`,
q:{q:"<code>0b0110 &lt;&lt; 2</code> equals…",o:["0b0001","0b11000","0b0110","0b1000"],a:1,why:"Shifting left by 2 adds two zeros on the right: 11000 (= 24)."},
ex:{task:"Pack 8 on/off states into one byte. Write <code>setBit</code>, <code>clearBit</code> and <code>isSet</code>, then print the byte in binary after setting bits 0, 3 and 7.",st:`uint8_t state = 0;

void setBit(uint8_t n) { }
void clearBit(uint8_t n) { }
bool isSet(uint8_t n) { return false; }

void setup() {
  Serial.begin(115200);
  setBit(0); setBit(3); setBit(7);
  Serial.println(state, BIN);   // 10001001
  Serial.println(isSet(3));     // 1
}

void loop() {}`,chk:[[/\|=\s*\(?\s*1\s*<<\s*n/,"setBit uses |= (1 << n)"],[/&=\s*~\s*\(\s*1\s*<<\s*n\s*\)/,"clearBit uses &= ~(1 << n)"],[/>>\s*n\s*\)?\s*&\s*1|&\s*\(\s*1\s*<<\s*n\s*\)/,"isSet tests the bit"]],
hints:["Each function is one line using the four classic moves above."],
sol:`uint8_t state = 0;

void setBit(uint8_t n)   { state |= (1 << n); }
void clearBit(uint8_t n) { state &= ~(1 << n); }
bool isSet(uint8_t n)    { return (state >> n) & 1; }`}},
{id:"c-memory",t:"Memory: stack, heap and flash",min:12,body:`
<ul><li><b>Flash</b> holds your program and fixed text. There's lots of it (MBs).</li>
<li><b>RAM</b> is small (tens to hundreds of KB) and splits into:
 <ul><li>the <b>stack</b>: local variables, freed automatically when a function returns</li>
 <li>the <b>heap</b>: memory created at runtime (<code>new</code>, <code>String</code>, many libraries)</li></ul></li></ul>
<p><code>ESP.getFreeHeap()</code> tells you how much heap is left. If it keeps going down, you have a <b>memory leak</b>.</p>
<p>A big local array (e.g. <code>char buf[10000]</code>) can overflow the stack and crash. Make big buffers <code>static</code> or global instead.</p>{{#8266}}
<p>On the ESP8266, <code>Serial.println(F("text"))</code> keeps fixed text in flash instead of RAM.</p>{{/8266}}`,
code:`void leaky() {
  int *p = new int[100];     // heap
  p[0] = 1;
  // forgot: delete[] p;
}

void setup() {
  Serial.begin(115200);
  Serial.printf("free: %u\\n", ESP.getFreeHeap());
  for (int i = 0; i < 10; i++) leaky();
  Serial.printf("after leaks: %u\\n", ESP.getFreeHeap());
}

void loop() {}`,
q:{q:"Free heap drops a little every minute until the board crashes. Most likely…",o:["Stack overflow","A memory leak","Flash wear","Low battery"],a:1,why:"Something allocates memory and never frees it."},
ex:{task:"Fix <code>leaky()</code> so it frees its memory, and prove it by printing the free heap before and after 1000 calls.",chk:[[/delete\s*\[\s*\]/,"Frees with delete[]"],[/getFreeHeap/,"Measures the heap"],[/1000/,"Calls it 1000 times"]],
hints:["Memory from <code>new[]</code> must be freed with <code>delete[]</code>.","If the before and after numbers match (or nearly), it's fixed."],
sol:`void fixed() {
  int *p = new int[100];
  p[0] = 1;
  delete[] p;
}

void setup() {
  Serial.begin(115200);
  Serial.printf("before: %u\\n", ESP.getFreeHeap());
  for (int i = 0; i < 1000; i++) fixed();
  Serial.printf("after:  %u\\n", ESP.getFreeHeap());
}

void loop() {}`}},
{id:"c-lambda",t:"Callbacks and lambdas",min:12,body:`
<p>Functions can be passed around like values. That's how libraries call <i>your</i> code when something happens (a web request, an MQTT message): a <b>callback</b>.</p>
<ul><li><b>Function pointer</b>: <code>void (*fn)(int)</code> is "a pointer to a function taking int, returning nothing".</li>
<li><b>Lambda</b>: a function without a name, written right where it's needed: <code>[](int x) { return x * 2; }</code></li>
<li><code>[]</code> is the capture list. <code>[&amp;]</code> lets the lambda use local variables by reference.</li></ul>`,
code:`typedef void (*Action)();

void sayHi()  { Serial.println("hi"); }
void sayBye() { Serial.println("bye"); }

Action menu[] = { sayHi, sayBye,
                  [] { Serial.println("lambda!"); } };

void runTwice(Action a) { a(); a(); }

void setup() {
  Serial.begin(115200);
  for (Action a : menu) a();
  runTwice(sayBye);
}

void loop() {}`,
q:{q:"<code>server.on(\"/\", [] { … })</code>: the <code>[] { … }</code> part is…",o:["An array","A lambda passed as a callback","A comment","A struct"],a:1,why:"It's a nameless function the server calls when \"/\" is requested."},
ex:{task:"Build a Serial menu: an array of structs, each with a command name and a callback. When the user types a name, run its callback.",st:`struct Command {
  const char *name;
  void (*run)();
};

Command cmds[] = {
  // fill me
};

void setup() { Serial.begin(115200); }

void loop() {
  if (Serial.available()) {
    String in = Serial.readStringUntil('\\n');
    in.trim();
    // find and run
  }
}`,chk:[[/\{\s*"\w+"\s*,\s*\[\]/,"At least one command with a lambda"],[/for\s*\(/,"Loops over commands"],[/\.run\s*\(\s*\)|->run\s*\(\s*\)/,"Calls run()"]],
hints:["An entry looks like <code>{ \"led\", [] { digitalWrite({{LED}}, !digitalRead({{LED}})); } },</code>","Loop: <code>for (auto &amp;c : cmds) if (in == c.name) c.run();</code>"],
sol:`struct Command {
  const char *name;
  void (*run)();
};

Command cmds[] = {
  { "hi",     [] { Serial.println("hello!"); } },
  { "uptime", [] { Serial.println(millis() / 1000); } },
  { "led",    [] { digitalWrite({{LED}}, !digitalRead({{LED}})); } },
};

void setup() {
  Serial.begin(115200);
  pinMode({{LED}}, OUTPUT);
}

void loop() {
  if (Serial.available()) {
    String in = Serial.readStringUntil('\\n');
    in.trim();
    for (auto &c : cmds) if (in == c.name) c.run();
  }
}`}},
{id:"c-template",t:"Templates",min:10,body:`
<p>A <b>template</b> writes one function (or class) that works with many types. The compiler makes a copy for each type you use.</p>
<p><code>template &lt;typename T&gt; T biggest(T a, T b) { return a &gt; b ? a : b; }</code></p>
<p>Now <code>biggest(3, 7)</code> works on ints and <code>biggest(2.5, 1.1)</code> on doubles. Libraries use templates everywhere: <code>std::vector&lt;int&gt;</code>, ArduinoJson's <code>as&lt;float&gt;()</code>.</p>`,
code:`template <typename T>
T clampTo(T v, T lo, T hi) {
  if (v < lo) return lo;
  if (v > hi) return hi;
  return v;
}

template <typename T, int N>
T average(T (&arr)[N]) {
  T sum = 0;
  for (int i = 0; i < N; i++) sum += arr[i];
  return sum / N;
}

void setup() {
  Serial.begin(115200);
  Serial.println(clampTo(300, 0, 255));     // 255
  Serial.println(clampTo(-1.5, 0.0, 1.0));  // 0.00
  float f[] = {1.5, 2.5, 3.5};
  Serial.println(average(f));               // 2.50
}

void loop() {}`,
q:{q:"Why use a template instead of copying the function for int and float?",o:["Faster to upload","One version to write and fix","Uses no memory","Required by Arduino"],a:1,why:"You write and debug the logic once, and the compiler generates each type's version."},
ex:{task:"Write a template class <code>RingBuffer&lt;T, N&gt;</code> that stores the last N values, with <code>add(T v)</code> and <code>average()</code>. Use it to smooth analog readings.",chk:[[/template\s*<\s*typename\s+T\s*,\s*int\s+N\s*>/,"template <typename T, int N>"],[/class\s+RingBuffer/,"class RingBuffer"],[/%\s*N/,"Wraps the index with % N"],[/average\s*\(\s*\)/,"Has average()"]],
hints:["Members: <code>T data[N]; int next = 0, count = 0;</code>","add(): store at data[next], then <code>next = (next + 1) % N;</code> and grow count up to N.","average(): sum the first count items and divide."],
sol:`template <typename T, int N>
class RingBuffer {
  T data[N];
  int next = 0, count = 0;
public:
  void add(T v) {
    data[next] = v;
    next = (next + 1) % N;
    if (count < N) count++;
  }
  float average() {
    if (count == 0) return 0;
    float s = 0;
    for (int i = 0; i < count; i++) s += data[i];
    return s / count;
  }
};

RingBuffer<int, 16> smooth;

void setup() { Serial.begin(115200); }

void loop() {
  smooth.add(analogRead({{ADC}}));
  Serial.println(smooth.average());
  delay(50);
}`}}
]});
