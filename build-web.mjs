// Macht aus www/ die Web-App für den Home-Bildschirm (Ausgabe: web/)
import { readFileSync as lies, writeFileSync as schreib, rmSync, cpSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
rmSync('web', { recursive: true, force: true }); cpSync('www', 'web', { recursive: true }); rmSync('web/privacypolicy.html');
for (const f of readdirSync('web')) if (f.startsWith('cordova')) rmSync('web/' + f);
const einmal = (s, a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw Error(`${n} Treffer statt 1: ${a.slice(0, 80)}`); return s.replace(a, () => b); };
let h = lies('web/index.html', 'utf8');
h = einmal(h, '<link href="schrift.css" rel="stylesheet">', '<link href="schrift.css" rel="stylesheet"><link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icon-180.png"><link rel="icon" href="icon-192.png"><meta name="theme-color" content="#222426"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="Trainings-Coach"><meta name="robots" content="noindex">');
h = einmal(h, '<div id="intro" role="dialog"', lies('src/web/inst.html', 'utf8') + '<div id="intro" role="dialog"');
h = einmal(h, '</style>', '#inst{position:fixed;inset:0;z-index:31;background:var(--bg);overflow:auto;padding:calc(28px + var(--st)) 20px calc(28px + var(--sb))}#inst>div{max-width:520px;margin:auto}#inst ol{padding-left:24px;margin:18px 0}#inst li{margin:10px 0}#inst .row button{flex:1 1 100%}\n</style>');
h = einmal(h, '<script src="nativ.js"></script>', '<script src="nativ.js"></script><script src="web.js"></script>');
h = einmal(h, 'if(!p?.intro&&!p?.size)intro();', 'if(!p?.intro&&!p?.size)Installieren(intro);');
// Die Web-App kommt ohne Schritte aus, denn Apple Health ist nur für echte Apps lesbar
h = einmal(h, '<div><h3>Schritte</h3>', '<div hidden><h3>Schritte</h3>');
h = einmal(h, '<label>Schrittziel pro Tag', '<label hidden>Schrittziel pro Tag');
h = einmal(h, 'if(sv.length){const m=sv.reduce', 'if(0){const m=sv.reduce');
h = einmal(h, 'Datenschutz und Impressum</a>', 'Datenschutz</a>');
schreib('web/index.html', h);
let d = lies('web/datenschutz.html', 'utf8').replaceAll('Datenschutz und Impressum', 'Datenschutz');
const weg = (a, e, b) => { const i = d.indexOf(a), j = d.indexOf(e, i + 1); if (i < 0 || j < 0) throw Error('Nicht gefunden: ' + a); d = d.slice(0, i) + b + d.slice(j); };
weg('<h2>Impressum', '<h2>Das Wichtigste', '<p>Trainings-Coach ist ein privates, kostenloses Projekt für Freunde und Bekannte. Bei Fragen wende dich an die Person, von der du den Link hast.</p>');
weg('<h2>Health-Daten', '<h2>Kamera', '<h2>Aufruf der App</h2><p>Die App-Dateien liegen bei GitHub Pages (GitHub Inc., USA). Beim Laden verarbeitet GitHub technisch bedingt deine IP-Adresse. Deine Einträge werden dabei nicht übertragen. Mehr dazu in der <a href="https://docs.github.com/de/site-policy/privacy-policies/github-general-privacy-statement">Datenschutzerklärung von GitHub</a>.</p>');
d = einmal(d, 'Trainings, Mahlzeiten, Gewichte und Schritte werden', 'Trainings, Mahlzeiten und Gewichte werden');
schreib('web/datenschutz.html', d);
cpSync('src/web/web.js', 'web/web.js'); for (const f of ['icon-180.png', 'icon-192.png', 'icon-512.png', 'icon-maske.png']) cpSync('src/web/' + f, 'web/' + f);
schreib('web/manifest.webmanifest', JSON.stringify({ id: './', name: 'Trainings-Coach', short_name: 'Trainings-Coach', description: 'Training, Essen und Fortschritt an einem Ort.', lang: 'de', start_url: './', scope: './', display: 'standalone', orientation: 'portrait', background_color: '#222426', theme_color: '#222426',
  icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png' }, { src: 'icon-maske.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] }));
const alle = readdirSync('web', { recursive: true, withFileTypes: true }).filter(f => f.isFile()).map(f => (f.parentPath + '/' + f.name).slice(4)).sort();
const hash = l => { const x = createHash('sha256'); for (const f of l) x.update(f).update(lies('web/' + f)); return x.digest('hex').slice(0, 12); };
const prod = alle.filter(f => f.startsWith('produkte/')), kern = alle.filter(f => !f.startsWith('produkte/'));
schreib('web/sw.js', lies('src/web/sw.js', 'utf8').replace('{{KERN}}', hash(kern)).replace('{{PROD}}', hash(prod)).replace('{{DATEIEN}}', JSON.stringify(kern)));
console.log('web/ gebaut:', kern.length + 1, 'App-Dateien,', prod.length, 'Produktdateien');
