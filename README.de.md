# DSH Model Groups

[English](README.md) | [简体中文](README.zh-CN.md) | Deutsch

Ein unabhängiges **Modellauswahl-Plugin für DeepSeek Harness (DSH)** im Webclient. Paketversion 0.1.0 richtet sich an DSH 0.1.1-rc.2. Das Plugin gruppiert das vorhandene Modellverzeichnis des Hosts zuerst nach API-Plattform und dann nach aus Modell-IDs abgeleiteten Herstellergruppen. Die für die Auswahl verwendeten Provider- und Modell-IDs bleiben unverändert.

## Funktionen und Grenzen

- Aufklappbare Plattform- und Herstellergruppen bewahren die ursprünglichen Modellobjekte sowie Provider-/Modell-IDs. Herstellernamen sind heuristische Zuordnungen anhand der ID-Präfixe, keine verifizierten Herstellerangaben. Unbekannte IDs bleiben unter Sonstige/Plattform-Routing.
- Das Plugin nutzt den Hostdienst `modelDirectories` und überschreibt nur den UI-Slot `conversation.input.model`. Das eingebaute Plugin stellt weiterhin das gemeinsame Verzeichnis und den Befehl `/model` bereit.
- Bei der Modellauswahl werden die ursprünglichen Provider-/Modell-IDs und gegebenenfalls die vom Host vorgegebene Reasoning-Stufe übergeben. Die Auswahlliste für diese Stufe nutzt Hostmetadaten und sendet dieselbe Modellauswahl mit der gewählten Stufe erneut. Das Plugin ergänzt keine neuen Reasoning-Fähigkeiten, Provider, Zugangsdatenverwaltung oder automatische Modellweiterleitung.
- Die oberste Darstellungsebene des nativen HTML-`<dialog>` verhindert das Abschneiden durch Theme-Container. Community-Theme und EAC-Marktplatz werden nicht ersetzt. Das Paket deklariert einen Webclient; der serverseitige Einstiegspunkt führt keine Aktion aus. Sitzungen mit Subagent-Adresse können Modelle nicht über diese Erweiterung auswählen.

Ein sichtbarer Verzeichniseintrag beweist keinen erfolgreichen API-Aufruf. Nach dem Wechsel sollte man die aktuelle Auswahl im Host überprüfen: Der Client wertet ein erfülltes Auswahl-Promise als Erfolg, ein abgelehntes als Fehler und prüft dabei kein Fehlerkennzeichen im erfüllten Rückgabewert. Das ist relevant, wenn eine Hostversion Fehler als Rückgabewert meldet.

## Installation und Deinstallation

1. Verwende eine kompatible DSH-Version und ein separates Testprofil. Das historische Integrationsziel ist **0.1.1-rc.2**; Kompatibilität mit künftigen Versionen ist nicht zugesichert.
2. Installiere einen festgelegten Checkout oder ein Paket über den DSH-Profil-Pluginmechanismus. Die aktuelle Syntax steht in der [offiziellen Anleitung zu Bundles und Profilen](https://github.com/deepseek-ai/DeepSeek-Harness/blob/master/docs/user/develop/basic/publish.md); beachte Unterschiede zur installierten DSH-Version. Community-Verzeichnis: [dsh-model-groups (roclee2692)](https://awesome-dsh-plugin.com/p/roclee2692/dsh-model-groups/).
   Die aktuelle Upstream-Syntax unterstützt beispielsweise `dsh plugin --profile demo add github:roclee2692/dsh-model-groups#6ca692a48e7b5074398fa667fe558d09437f9cea`. Installiere nur vertrauenswürdigen Plugin-Code; Drittcode wird mit Hostberechtigungen ausgeführt. Der Befehl ist ein Beispiel, keine neu geprüfte Installation.
3. Prüfe die wirksame Profilkonfiguration. Die aktuelle DSH-Dokumentation beschreibt eine automatische Bundle-Aktivierung bei der Installation. Falls noch nicht aktiviert, verwende **genau einen** der folgenden Wege:
   - Ergänze `dsh-model-groups` in `dsh.profile.bundles` des Profils.
   - Füge den Eintrag aus [cordis.patch.yml](cordis.patch.yml) in den Profil-Patch ein.
   
   Nicht beide Wege gleichzeitig verwenden. Das eingebaute Modellauswahl-Plugin muss aktiv bleiben.
4. Starte das Profil, öffne den Modellwähler, klappe Plattform und Herstellergruppe auf und prüfe nach der Auswahl den tatsächlichen Provider und das Modell im Host. Sichtbarkeit allein bestätigt keinen Inferenzzugriff.
5. Entferne zur Wiederherstellung des eingebauten Modellwählers die Erweiterung sowie etwaige manuelle Aktivierungseinträge und starte das Profil neu. Die Erweiterung selbst verarbeitet keine Zugangsdaten des Hosts.

## Validierung

Führe im Checkout mit einer Node.js-Version aus, die den integrierten Test-Runner unterstützt:

```sh
npm test
```

Die [zwei Unit-Tests](tests/groups.test.mjs) prüfen Präfixgruppen, Auffanglabels und die Erhaltung von Modellobjekten und Provider-IDs. Sie starten DSH nicht und rufen keine Modell-APIs auf.

Die ursprüngliche Projektdokumentation erfasst historische Integrationsprüfungen unter DSH 0.1.1-rc.2: aufklappbare Herstellergruppen, genaue Provider-/Modellauswahl, native oberste Darstellungsebene und Schließen per Escape. Dazu gehörte ein installiertes macOS-EAC-Profil, dessen laufender Server in Chromium betrachtet wurde. Dies ist kein Nachweis für spätere DSH-Versionen, native WKWebView oder erfolgreiche Inferenz.

## Quellcode und Lizenz

- [package.json](package.json): Paket-, Bundle- und Webclient-Manifest
- [cordis.patch.yml](cordis.patch.yml): Bundle-Aktivierungspatch
- [lib/client.js](lib/client.js): Gruppierung, Dialog und Slot-Integration
- [lib/index.js](lib/index.js): serverseitiger Einstiegspunkt ohne Aktion
- [tests/groups.test.mjs](tests/groups.test.mjs): Unit-Tests zur Gruppierung

Die Übersetzungen sind Repository-Dokumentation; das aktuelle Paketmanifest führt nur `README.md` zur Aufnahme auf.

Eigenständige Erweiterung auf Basis der quelloffenen Slot- und Modellverzeichnis-APIs von DSH; kein offizielles DSH-Plugin und kein Ersatztheme. Der bestehende EAC-Community-Marktplatz bleibt unverändert. [MIT-Lizenz](LICENSE).
