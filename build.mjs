// Baut www/ aus src/basis.html. Jede Ersetzung muss genau einmal passen, sonst bricht der Build ab.
import { build } from 'esbuild';
import { readFileSync as lies, writeFileSync as schreib, rmSync, mkdirSync, cpSync, copyFileSync, readdirSync } from 'node:fs';
const B = JSON.parse(lies('betreiber.json', 'utf8')), V = JSON.parse(lies('package.json', 'utf8')).version;
const fehlt = !B.name || !B.adresse || !B.email;
if (fehlt && process.env.RELEASE) { console.error('betreiber.json ist unvollständig: Name, Adresse und E-Mail sind Pflicht.'); process.exit(1); }
if (fehlt) console.warn('Hinweis: betreiber.json ist noch leer (Impressum und Datenschutz).');
const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
let s = lies('src/basis.html', 'utf8');
const r = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw Error(`${n} Treffer statt 1: ${a.slice(0, 90)}`); s = s.replace(a, () => b); };
const zw = (a, e, b) => { const i = s.indexOf(a), j = s.indexOf(e, i + a.length); if (i < 0 || j < 0) throw Error('Nicht gefunden: ' + a.slice(0, 90)); s = s.slice(0, i) + b + s.slice(j); };
// Kopf
r('<title>Mein Trainings-Coach</title>', '<title>Trainings-Coach</title>');
zw('<meta name="claude:search"', '\n', '');
r('content="width=device-width,initial-scale=1"', 'content="width=device-width,initial-scale=1,viewport-fit=cover"');
zw('<link href="https://fonts.googleapis.com', '\n', '<link href="schrift.css" rel="stylesheet">');
r('<h1>Mein Trainings-Coach</h1>', '<h1>Trainings-Coach</h1>');
r('</style>', lies('src/app.css', 'utf8') + '</style>');
r("https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js", 'zxing.js');
// Ohne KI: Felder ausblenden, Coach durch Wochencheck ersetzen
r('<label>Beschreib es mit Mengen', '<label hidden>Beschreib es mit Mengen');
r('<button class="p" id="fcalc">', '<button class="p" id="fcalc" type="button" hidden>');
r('<button id="lai">Nährwerte von der KI schätzen lassen</button>', '');
r('<label class="btn">Nährwerttabelle fotografieren', '<label class="btn" hidden>Nährwerttabelle fotografieren');
r('<button id="scopy" type="button">', '<button id="scopy" type="button" hidden>');
r('<a href="#coach">Coach</a>', '<a href="#coach">Check</a>');
r('<h2>Frag deinen Coach</h2>', lies('src/check.html', 'utf8') + '<div hidden>');
r('<button id="clr">Chat leeren</button></p>', '<button id="clr">Chat leeren</button></p></div>');
r('<p style="margin-top:12px">Dazu habe ich nichts gefunden.</p>', '<p style="margin-top:12px">Dazu habe ich nichts gefunden. Über „Selbst eintragen“ kannst du die Werte von der Packung übernehmen.</p>');
r('Live-Scannen ist hier gesperrt, zum Beispiel in der Claude-App. Tippe', 'Die App darf die Kamera nicht benutzen. Erlaube sie in den Einstellungen deines Handys und tippe auf „Live-Scan starten“. Oder tippe');
r("say('Speichern ist hier nicht verfügbar. Melde dich bei Claude an und lade neu.')", "say('Der Speicher des Geräts ist nicht erreichbar. Starte die App neu.')");
r("say('Öffne die Seite auf claude.ai, um zu speichern und mit dem Coach zu chatten.')", "say('Starte die App neu.')");
// Ziel, Online-Suche, Check
r('<label>Alltag<select id="p-act">', '<label>Ziel<select id="p-ziel"><option value="ab">Fett verlieren</option><option value="halten">Gewicht halten</option><option value="auf">Muskeln aufbauen</option></select></label><label>Alltag<select id="p-act">');
r("{size:'p-size',", "{ziel:'p-ziel',size:'p-size',");
r("v??(k=='act'?'1.45':'')", "v??(k=='act'?'1.45':k=='ziel'?'ab':'')");
r('use*.85/50', 'use*faktor()/50');
r('kcal, davon 15 % weniger. Passe', 'kcal${zielText()}. Passe');
r("gegenüber der Vorwoche, Ziel −0,3 bis −0,5", 'gegenüber der Vorwoche');
r(" if(hit){pend=null;$('scn').value='';", " if(!hit){$('scmsg').textContent='Produkt wird online gesucht …';hit=await online(c)}\n if(hit){pend=null;$('scn').value='';");
r("if(v!='essen')closeScan();", "if(v!='essen')closeScan();if(v=='coach')check();");
r("$('lifts').innerHTML=l.map(lrow).join('')", "if(!$('v-coach').hidden)check();$('lifts').innerHTML=l.map(lrow).join('')");
r("if(!auto)flag(true);", ''); // Neustart nach Kamera-Erlaubnis gibt es nur auf claude.ai
r('Stand Dezember 2026. Nutzer', 'Stand Dezember 2026, unbekannte Barcodes werden online nachgeschlagen. Nutzer');
r('<label class="btn" id="sshot" hidden>', '<div id="hbox" hidden><button id="hbtn" type="button"></button></div><p id="hmsg" class="mut" role="status"></p><label class="btn" id="sshot" hidden>');
r('</section>\n</main>', lies('src/daten.html', 'utf8') + '</section>\n</main>');
if (!s.includes('id="bex"')) throw Error('Datenbereich fehlt');
r('<div id="scan" role="dialog"', lies('src/intro.html', 'utf8') + '<div id="scan" role="dialog"');
r('<script>\n{', '<script src="lokal.js"></script><script src="nativ.js"></script><script>\n{');
r('const start=h=>{', lies('src/zusatz.js', 'utf8').replace(/Lokal\.alles\(\)\.then[\s\S]*$/, '') + 'const start=h=>{');
r("window.claude?.hot?.ready?window", lies('src/zusatz.js', 'utf8').match(/Lokal\.alles\(\)\.then[\s\S]*$/)[0] + "window.claude?.hot?.ready?window");
s = s.replaceAll('{{VERSION}}', V);
const sicht = s.replace(/<script[\s\S]*?<\/script>/g, '');
if (/claude|\bKI\b/i.test(sicht.replace(/<div hidden>[\s\S]*?Chat leeren[\s\S]*?<\/div>/, ''))) throw Error('Sichtbarer Hinweis auf Claude oder KI übrig');
// Ausgabe
rmSync('www', { recursive: true, force: true }); mkdirSync('www/schrift', { recursive: true });
schreib('www/index.html', s);
let ds = lies('src/datenschutz.html', 'utf8').replaceAll('{{NAME}}', esc(B.name || '[Name fehlt]')).replaceAll('{{ADRESSE}}', esc(B.adresse || '[Adresse fehlt]')).replaceAll('{{EMAIL}}', esc(B.email || '[E-Mail fehlt]'));
schreib('www/datenschutz.html', ds); schreib('www/privacypolicy.html', ds);
copyFileSync('src/lokal.js', 'www/lokal.js'); copyFileSync('node_modules/@zxing/library/umd/index.min.js', 'www/zxing.js');
cpSync('produkte', 'www/produkte', { recursive: true });
let css = '';
for (const [p, n, g] of [['barlow', 'Barlow', [400, 500, 600]], ['barlow-condensed', 'Barlow Condensed', [600, 700]]]) for (const w of g) for (const [t, u] of [['latin', 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215'], ['latin-ext', 'U+0100-02BA,U+1E00-1E9F,U+1EF2-1EFF']]) {
  const f = `${p}-${t}-${w}-normal.woff2`; copyFileSync(`node_modules/@fontsource/${p}/files/${f}`, 'www/schrift/' + f);
  css += `@font-face{font-family:"${n}";font-weight:${w};font-display:block;src:url(schrift/${f}) format("woff2");unicode-range:${u}}\n`; }
schreib('www/schrift.css', css);
await build({ entryPoints: ['src/nativ.js'], outfile: 'www/nativ.js', bundle: true, format: 'iife', target: 'safari16', legalComments: 'none' });
console.log('www/ gebaut, Version', V, '-', readdirSync('www').length, 'Dateien');
