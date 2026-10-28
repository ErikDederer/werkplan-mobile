# WerkPlan Mobile

Expo (React Native) companion app for [WerkPlan](../werkplan), the
Kfz-Werkstatt web dashboard. Mechaniker sehen und aktualisieren ihre
Aufträge vom Werkstattboden aus, der Meister behält die Auslastung im
Blick und bearbeitet eingehende Online-Anfragen — alles auf demselben
Supabase-Projekt wie die Web-App, live synchronisiert. Anmeldung über
Supabase Auth; jede Abfrage ist per Row Level Security auf die eigene
Werkstatt beschränkt.

## Setup

1. **Supabase-Projekt**: dasselbe gemeinsame Projekt wie [../werkplan](../werkplan)
   und [../autowerkstatt-online-buchung](../autowerkstatt-online-buchung).
2. `.env.example` nach `.env.local` kopieren und ausfüllen:
   - `EXPO_PUBLIC_SUPABASE_URL`
   - `EXPO_PUBLIC_SUPABASE_ANON_KEY` — die **legacy JWT anon key** (siehe
     Kommentar in `.env.example`, warum nicht der neue
     `sb_publishable_...`-Key)
3. Konten anlegen: Jedes Konto braucht eine Zeile in `workshop_members`
   (Rolle `owner`/`meister` oder `mechanic` mit `mechanic_id`). Für die
   Demo legt `werkplan/scripts/create-demo-users.mjs` einen Meister- und
   fünf Mechaniker-Zugänge an (einmalig mit dem Service-Role-Schlüssel
   ausführen, siehe Kommentar im Skript).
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

Beim Start meldet man sich mit E-Mail und Passwort an. Die Rolle kommt aus
`workshop_members` — kein lokaler Rollen-Picker mehr. Die Sitzung bleibt in
AsyncStorage gespeichert und wird automatisch erneuert, solange die App im
Vordergrund ist. Abmelden über das Zahnrad-Icon (Einstellungen).

- **Mechaniker** (`role = mechanic`): *Mein Tag*, *Woche*, Auftragsdetail
  mit Status-Stepper, Ersatzteil-Checkliste, Notiz, Kunde anrufen. Termine
  verschieben oder neu zuweisen verhindert ein Datenbank-Trigger.
  „Fahrzeug angenommen“ markiert die Annahme; zusammen mit „Fertig“ löst
  das automatisch die Kundennachricht aus (siehe unten).
- **Meister** (`owner`/`meister`): *Heute* (KPIs, nicht zugewiesener Pool),
  *Anfragen* (annehmen/ablehnen), Auftragsdetail mit Zuweisung und
  Terminverschiebung. Angenommene Anfragen landen zunächst ohne Mechaniker
  im Pool; die automatische Zuweisung über die Slot-Engine gibt es in der
  Web-App. Zusätzlich: Rückrufwünsche aus dem KI-Chat in *Anfragen*, im
  Auftrag die gesendeten Kundennachrichten und bei KI-Buchungen Resümee,
  Kundensprache und Gesprächsverlauf.

## Kundennachrichten

Die App sendet selbst nichts. Statuswechsel („Fahrzeug angenommen“,
„Fertig“, „Abgeholt“) schreibt sie wie bisher in `jobs`; Datenbank-Trigger
legen daraus Nachrichten in `notifications` an, und WerkPlan verschickt sie
innerhalb einer Minute (E-Mail/SMS/WhatsApp, in der Sprache des Kunden).
Bestätigt ein Kunde seinen Termin über den Link in der Erinnerung, erscheint
im Auftrag „Termin vom Kunden bestätigt“ und auf der Karte ein Kalender-Symbol.
Nachrichten und KI-Gespräche sind per RLS nur für Owner/Meister lesbar.

## Datenbank & Zugriff

Die App spricht direkt mit Supabase, aber als angemeldeter Nutzer
(`authenticated`). Das Schema und alle Policies liegen in
`../werkplan/supabase/migrations`:

- `anon` hat auf keine Tabelle Zugriff.
- Mitglieder sehen nur Daten ihrer Werkstatt; schreiben dürfen
  Owner/Meister, Mechaniker nur ihre eigenen Aufträge (Status, Notizen,
  Teile).
- Überschneidende Termine für denselben Mechaniker oder Arbeitsplatz lehnt
  die Datenbank ab; die App zeigt dann „bereits belegt“.

Die frühere Datei `supabase/mobile-rls-policies.sql` (offene anon-Policies)
ist entfernt und darf nicht wieder eingespielt werden.

## Produktionshinweise

Für eine echte Version (nicht Teil dieser Demo):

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
  state/          Sitzung + Rolle aus workshop_members (Supabase Auth)
  types/          Geteilte Typen (spiegeln werkplan/lib/repositories/types.ts)
```

## Scripts

- `npm run start` / `npx expo start` — Dev-Server
- `npm run ios` / `npm run android` / `npm run web`
- `npx expo lint` — ESLint
- `npx tsc --noEmit` — Type-Check
