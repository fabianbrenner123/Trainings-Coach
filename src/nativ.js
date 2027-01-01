// Brücke zu den Gerätefunktionen (Health, Teilen, Zurück-Taste)
import { Capacitor, SystemBars, SystemBarsStyle } from '@capacitor/core';
import { App } from '@capacitor/app';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { Health } from '@capgo/capacitor-health';

const nativ = Capacitor.isNativePlatform();
if (nativ) SystemBars.setStyle({ style: SystemBarsStyle.Dark }).catch(() => {});
window.Nativ = {
  nativ, name: Capacitor.getPlatform() === 'android' ? 'Health Connect' : 'Apple Health',
  healthDa: async () => nativ && (await Health.isAvailable().catch(() => ({}))).available === true,
  healthFrage: () => Health.requestAuthorization({ read: ['steps'], write: [] }),
  // Summen je Kalendertag; Apple und Google rechnen doppelte Quellen (Uhr + Handy) selbst heraus
  schritte: async tage => { const a = new Date(); a.setHours(0, 0, 0, 0); a.setDate(a.getDate() - tage + 1);
    const r = await Health.queryAggregated({ dataType: 'steps', startDate: a.toISOString(), endDate: new Date().toISOString(), bucket: 'day', aggregation: 'sum' });
    return r.samples.map(s => ({ t: new Date(s.startDate), n: Math.round(s.value) })); },
  sichern: async (name, text) => {
    if (nativ) { const f = await Filesystem.writeFile({ path: name, data: text, directory: Directory.Cache, encoding: Encoding.UTF8 }); await Share.share({ title: 'Datensicherung', files: [f.uri] }); return; }
    const d = new File([text], name, { type: 'application/json' });
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [d] })) { await navigator.share({ files: [d] }); return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); },
  beiRueckkehr: f => { if (nativ) App.addListener('resume', f); },
  beiZurueck: f => { if (nativ) App.addListener('backButton', () => { if (!f()) App.minimizeApp(); }); },
};
