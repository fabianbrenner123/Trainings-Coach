// Nur in der Web-App: Hinweis zum Installieren und Offline-Betrieb
{
const $ = i => document.getElementById(i), ua = navigator.userAgent;
const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), android = /Android/.test(ua);
const alsApp = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
let frage = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); frage = e; if ($('instb')) $('instb').hidden = false; });
// Auf dem iPhone haben Safari und die App auf dem Home-Bildschirm getrennte Speicher. Deshalb erst installieren, dann eintragen.
window.Installieren = weiter => {
  if (alsApp || !(ios || android)) return weiter();
  $(ios ? 'inst-i' : 'inst-a').hidden = false; $('instb').hidden = !frage; $('inst').hidden = false;
  $('instb').onclick = async () => { await frage?.prompt(); };
  $('instw').onclick = () => { $('inst').hidden = true; weiter(); };
};
if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
