# Trainings-Coach in den App Store bringen

Die App läuft komplett auf dem Gerät. Es gibt keinen Server und keine laufenden Kosten außer der Apple-Gebühr.

## Nur du kannst das erledigen
1. **Apple Developer Program** beitreten: https://developer.apple.com/programs/ (rund 99 $ im Jahr, ab 18 Jahren).
2. **betreiber.json** mit Name, Anschrift und E-Mail ausfüllen. Die Angaben stehen öffentlich in Impressum und Datenschutz.
3. **Datenschutzseite ins Internet stellen.** Apple verlangt eine öffentliche Adresse. Die fertige Datei ist nach dem Bauen `www/datenschutz.html`.
4. **App-Kennung festlegen.** Voreingestellt ist `de.trainingscoach.app`. Ist sie vergeben, in `capacitor.config.json`, `project.pbxproj`, `android/app/build.gradle` und `strings.xml` ersetzen. Nach dem ersten Hochladen ist sie nicht mehr änderbar.
5. In **App Store Connect** die App anlegen. Texte und Bilder liegen in `store/`.

## Hochladen ohne eigenen Mac (GitHub)
Das Projekt in ein GitHub-Repository legen. Unter Settings > Secrets and variables > Actions anlegen:
`APPSTORE_KEY_P8`, `APPSTORE_KEY_ID`, `APPSTORE_ISSUER_ID` (App Store Connect > Benutzer und Zugriff > Integrationen, Rolle Admin) und `APPLE_TEAM_ID`.
Dann Actions > iPhone-App > Run workflow > "Zu TestFlight hochladen". Schlüssel niemals in den Chat oder ins Projekt kopieren.

## Hochladen mit Mac
Node 24 und aktuelles Xcode installieren, dann `npm install` und `npm run ios`. In Xcode unter Signing dein Team wählen, danach Product > Archive.

## Vor dem Absenden auf einem echten iPhone testen (TestFlight)
- [ ] Barcode live scannen, auch bei wenig Licht
- [ ] Kamera ablehnen und später in den Einstellungen erlauben
- [ ] Apple Health verbinden, Schritte mit der Health-App vergleichen
- [ ] Training eintragen, App beenden, neu öffnen: alles noch da
- [ ] Sicherung erstellen und wieder einspielen
- [ ] Flugmodus: App, Suche und bekannte Barcodes funktionieren

## Android
Google Play kostet einmalig rund 25 $. Neue private Konten müssen vorher einen geschlossenen Test mit mehreren Testern machen. Health-Rechte erfordern dort ein eigenes Formular.

## Aufbau
`src/basis.html` Oberfläche, `src/zusatz.js` App-Funktionen, `src/lokal.js` Datenbank, `src/nativ.js` Gerätefunktionen, `build.mjs` baut `www/`.
