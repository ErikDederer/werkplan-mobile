# WerkPlan Mobile

Expo (React Native) companion app for [WerkPlan](../werkplan), the
Kfz-Werkstatt web dashboard. Mechaniker sehen und aktualisieren ihre
Aufträge vom Werkstattboden aus, der Meister behält die Auslastung im
Blick und bearbeitet eingehende Online-Anfragen — alles auf demselben
Supabase-Projekt wie die Web-App, live synchronisiert. Demo-Projekt ohne
echte Anmeldung.

## Setup

1. **Supabase-Projekt**: dasselbe gemeinsame Projekt wie [../werkplan](../werkplan)
   und [../autowerkstatt-online-buchung](../autowerkstatt-online-buchung).
2. `.env.example` nach `.env.local` kopieren und ausfüllen:
   - `EXPO_PUBLIC_SUPABASE_URL`
   - `EXPO_PUBLIC_SUPABASE_ANON_KEY` — die **legacy JWT anon key** (siehe
     Kommentar in `.env.example`, warum nicht der neue
     `sb_publishable_...`-Key)
3. **RLS-Policies anwenden** (einmalig, siehe "Datenbank & Demo" unten):
   `supabase/mobile-rls-policies.sql` gegen das gemeinsame Projekt
   ausführen (Supabase SQL Editor oder MCP — nicht `drizzle-kit migrate`,
   siehe Kommentar in der Datei).
4. Abhängigkeiten installieren:
   ```bash
   npm install
   ```
5. Starten:
   ```bash
   npx expo start
   ```
   QR-Code mit [Expo Go](https://expo.dev/go) auf dem Handy scannen, oder
   `i`/`a` für iOS-Simulator/Android-Emulator im Terminal drücken.

## Rollen

Beim ersten Start fragt die App: **Meister** oder einer der vier
Mechaniker (aus `mechanics` geladen, Avatar = Initialen auf ihrer
`color_hex`). Die Auswahl wird lokal per AsyncStorage gespeichert und
ist über das Zahnrad-Icon oben rechts auf jedem Tab jederzeit änderbar
(Einstellungen-Modal). Keine echte Anmeldung — jedes Gerät wählt einfach
eine Rolle.

- **Mechaniker**: *Mein Tag* (heutige Aufträge, live), *Woche*
  (Mo–Fr, eigene Auslastung), Auftragsdetail (Status-Stepper,
  Ersatzteil-Checkliste, Notiz, Kunde anrufen).
- **Meister**: *Heute* (KPIs, nicht zugewiesener Pool, Mechaniker-
  Abschnitte), *Anfragen* (Online-Buchungen annehmen/ablehnen),
  Auftragsdetail zusätzlich mit Neuzuweisung und Terminverschiebung.

## Datenbank & Demo

Diese App hat **kein eigenes Backend** — sie spricht direkt mit
Postgres vom Gerät aus, über `@supabase/supabase-js` und den anon key.
Das unterscheidet sie von der Web-App: WerkPlan liest/schreibt
`mechanics`/`jobs`/`job_parts` ausschließlich über eine serverseitige
Drizzle/Postgres-Verbindung, die RLS umgeht, und aktiviert deshalb
*bare* RLS (keine Policies) auf diesen drei Tabellen — der anon key ist
dort absichtlich ausgesperrt (siehe `werkplan/drizzle/0001_enable_rls_internal_tables.sql`
und `ARCHITECTURE.md` dort).

Damit diese App überhaupt lesen/schreiben kann, braucht der anon key
echte Policies auf `mechanics`, `jobs`, `job_parts` und (für
Annehmen/Ablehnen) `booking_requests`, plus `jobs` in der
`supabase_realtime`-Publication für die Live-Updates in *Mein Tag* und
*Heute`. All das steht in
[`supabase/mobile-rls-policies.sql`](supabase/mobile-rls-policies.sql)
mit Begründung — einmalig gegen das gemeinsame Projekt ausführen, bevor
die App Daten anzeigt.

Das ist so offen wie der Rest der Demo (auf der Web-Seite kann jeder
Besucher schon Aufträge verschieben) und wird über denselben nächtlichen
Reset zurückgesetzt, den `werkplan`s `README.md`/`ARCHITECTURE.md`
beschreibt — diese App bringt keinen eigenen Reset-Mechanismus mit.

## Produktionshinweise

Für eine echte Version (nicht Teil dieser Demo):

- **Supabase Auth**: ein Werkstatt-Account pro Werkstatt, Anmeldung statt
  lokalem Rollen-Picker.
- **Row Level Security**: die offenen anon-Policies aus
  `mobile-rls-policies.sql` durch Policies ersetzen, die auf
  `auth.uid()`/die Werkstatt des angemeldeten Nutzers scopen (siehe
  `werkplan/ARCHITECTURE.md#future-real-multi-tenant-version` für den
  vollen Plan inkl. `workshop_id`-Spalte).
- **Push-Benachrichtigungen**: `expo-notifications` für neue
  Zuweisungen (Mechaniker) und neue Anfragen (Meister), statt nur der
  In-App-Realtime-Highlights/Badges.
- **Offline-Verhalten**: aktuell kein Offline-Cache — ein Verbindungsabbruch
  in der Werkstatthalle zeigt nur eine Fehlermeldung/Toast, es wird nichts
  lokal gepuffert.

## Struktur

```
src/
  app/            expo-router: (mechanic) und (meister) Tab-Gruppen,
                  gemeinsame job/[id]- und settings-Routen
  components/     UI-Bausteine (Card, Button, JobCard, StatusStepper, …)
  data/           Supabase-Queries/-Mutations + Realtime-Subscriptions
  domain/         Reine Business-Logik, nahezu 1:1 aus werkplan/lib/domain
                  portiert (Statusfarben, Kalender, Auslastung)
  state/          Rollen-Auswahl (AsyncStorage)
  types/          Geteilte Typen (spiegeln werkplan/lib/repositories/types.ts)
```

## Scripts

- `npm run start` / `npx expo start` — Dev-Server
- `npm run ios` / `npm run android` / `npm run web`
- `npx expo lint` — ESLint
- `npx tsc --noEmit` — Type-Check
