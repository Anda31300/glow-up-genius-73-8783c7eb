# Datenschutzerklärung — GlowRate

**Letzte Aktualisierung: 7. Juli 2026**
**Version: 1.6 — Zahlungsabwicklung auf Stripe Managed Payments migriert (Stripe = Merchant of Record, Verkäufe „Sold through Link")**

---

## 1. Identität des Verantwortlichen

GlowRate (nachfolgend „**der Dienst**") wird herausgegeben von:

- **Verantwortlicher**: Antoni D'Acampora (natürliche Person)
- **Niederlassung**: Portugal
- **Datenschutz-E-Mail**: `privacy@glowrate.io`

Verantwortlicher im Sinne der DSGVO (Verordnung (EU) 2016/679) und des **Gesetzes Nr. 58/2019 vom 8. August** (portugiesisches DSGVO-Ausführungsgesetz) ist der Herausgeber des Dienstes.

---

## 2. Von uns erhobene Daten

### 2.1 Direkt von Ihnen bereitgestellte Daten
- **E-Mail-Adresse**: erforderlich für die Kontoerstellung (Supabase Auth).
- **Benutzername**: frei wählbar.
- **Passwort**: ausschließlich als Hash gespeichert (bcrypt via Supabase Auth) — niemals im Klartext.
- **Geburtsdatum und Land** (optional): zur Inhaltsanpassung und Altersprüfung (Mindestalter 16 Jahre, Art. 8 DSGVO).
- **Hochgeladene Fotos**: ausschließlich zur Generierung einer ästhetischen Verbesserung verwendet. Sie behalten das Eigentum an Originalfotos und verbesserten Versionen (vgl. Abschnitt 7).

### 2.2 Automatisch generierte Daten

- **Bearbeitungshistorie** (`history`): URL des Originalfotos, Kategorie/Unterkategorie, Ausgangsscore, generierte Varianten, Endscore, KI-Erklärungen und Score-Metadaten. Hochgeladene Originalfotos und generierte Bilder werden in Supabase Storage gespeichert; Historieneinträge in der Supabase-Datenbank.
- **Browser-Fingerprint**: ein Hash aus Browser-Eigenschaften (Canvas, User-Agent, Bildschirmauflösung, Zeitzone) zur Begrenzung von Free-Tier-Missbrauch. Dieser Bezeichner ist nicht Cookie-basiert, aber verfolgbar — seine Aktivierung erfordert Ihre Einwilligung (vgl. Abschnitt 8).
- **IP-Adresse**: von Supabase Edge Functions aus Sicherheitsgründen (Missbrauchsschutz) vorübergehend protokolliert.
- **Technische Logs** (Sentry): Fehler-Traces einschließlich Anfragepfad und User-Agent (ohne sensible Anfrageinhalte — PII-Scrubbing aktiv).
- **Automatisierte Sicherheitsprüfung**: Jedes hochgeladene Foto kann vor der Verarbeitung automatisch analysiert werden, um die Einhaltung unserer Nutzungsbedingungen zu prüfen — insbesondere die Erkennung von Bildern, die Minderjährige (unter 18 Jahren) darzustellen scheinen; solche Bilder werden vor jeder Verarbeitung blockiert. Diese Analyse erzeugt eine kategoriale Einschätzung (scheinbare Altersgruppe); sie erstellt kein biometrisches Template, identifiziert niemanden eindeutig und stellt keine biometrische Identifizierung dar.

### 2.3 Aggregierte biometrische Daten & mehrere Persönlichkeiten (Character Lock — nur opt-in)

Wenn Sie **Character Lock** aktivieren, können Sie bis zu **5 separate Charaktere** erstellen (z.B. „Ich", „Maria", „Papa"). Jeder Charakter ist ein unabhängiges biometrisches Profil mit separatem Einwilligungsmanagement.

#### Aggregierte biometrische Marker (pro Charakter, Tabelle `characters`)

**Ausschließlich kategorisch — KEINE reversiblen biometrischen Einbettungen oder Templates.**

- Hautton-Kategorie (`detected_skin_tone`: „light", „medium", „dark")
- Erkanntes Geschlecht (`detected_gender`)
- Erkannte Altersgruppe (`detected_age_group`)
- Durchschnittlicher Identitätsscore (`avg_identity_score`)
- Konfidenzwert (`confidence_score`)
- Gleitfenster der letzten 5 Erkennungen (`recent_detections`) für den Mehrheitsalgorithmus

**Ab Version 1.3 (Persona Sovereignty V32.8)** wird ein detailliertes kategorisches Phänotyp-Profil pro Charakter persistiert (Spalte `markers_jsonb`):

- **Gesichtsphänotyp (12 Dimensionen)**: Gesichtsform, Stirn, Augenbrauen, Augen, Nase, Lippen, Wangenknochen, Kinn, Kiefer, Haut (Fitzpatrick I-VI + ITA + Unterton), Haare, Gesichtsbehaarung
- **Zephalometrische Anthropometrie (6-8 kategorische Indizes)**: Gesichtsdrittel, bigonialer Index, relative IPD, Canthal-Tilt, Nasalindex, Mandibularebene — stets als kategorische Werte (niemals Pixel-Koordinaten)
- **Unterscheidungsmerkmale (max. 10 Einträge)**: Muttermale, Sommersprossen, Narben, Geburtsflecken, Vitiligo, Tätowierungen, Piercings — je mit Typ + relativer Position + Größe
- **Körpermorphologie**: Sheldon-Somatotyp, Schulter-Hüft-Verhältnis, allgemeiner Körperbau

> Diese Daten sind vollständig **kategorisch und pseudonymisiert** (keine Pixel-Koordinaten, kein 512D-Embedding). Sie ermöglichen dem Generierungsmotor, Ihre Identität forensisch zu wahren, ohne je eine automatische biometrische Erkennung zu ermöglichen.

#### Soft-Cap-Datenminimierung (DSGVO Art. 5(1)(c))

**Spezifische Verfahrensgarantie V32.8**: Das System **hört automatisch auf, neue Daten zu sammeln**, sobald Ihr Charakter **20 analysierte Fotos** erreicht (`SATURATION_PHOTOS = 20`).

#### Ästhetischer Fingerabdruck (Style Matrix — nicht biometrisch)

Jeder Charakter kann optional mit einer modularen ästhetischen Präferenz (Spalte `style_matrix`) ausgestattet werden — kein biometrisches Datum:

- Allgemeine Ästhetik (Referenz-URL + Textprompt)
- Künstlerischer Stil
- Bevorzugte Kleidung, Architektur/Dekor/Make-up
- **Positive Anker** (max. 10 Tags, erforderliche Elemente)
- **Negative Anker** (max. 10 Tags, verbotene Elemente)

> ⚠️ **Nur Creative-Modus**: Diese Stilpräferenzen werden ausschließlich im „Magic Transform"-Modus (Creative) injiziert. Der „Studio Restore"-Modus (Faithful) ist hermetisch gegen diese Einstellungen abgeschirmt.

#### Referenzfoto (1 pro Charakter, optional)

Ab Version 1.2 wird **ein Referenzfoto pro Charakter** im verschlüsselten Supabase Storage gespeichert, wenn Sie die Funktion **„Generierung aus einem Charakter heraus"** aktivieren. Das Foto wird ausschließlich über eine 1-Stunden-signierte URL abgerufen und bei Löschung des Charakters oder Kontos sofort gelöscht.

#### Was wir weiterhin NICHT speichern
- ❌ Keine **biometrischen Einbettungen** (512D-Vektor)
- ❌ Keine **biometrischen Templates** zur automatischen Gesichtserkennung
- ❌ Keine Fotos anderer Personen auf Ihren Uploads

> ⚠️ **Wichtiger Hinweis (Art. 9 DSGVO + Lei n.º 58/2019 Art. 9)**: Die Hautton-Kategorie kann nach Auffassung der europäischen Datenschutzbehörden ethnische Herkunft offenbaren. Das Referenzfoto stellt im strengen Sinne ein **biometrisches Datum** dar. Beides wird daher als **besondere Kategorie** im Sinne von Art. 9 DSGVO behandelt. Die Verarbeitung erfolgt nur mit Ihrer **ausdrücklichen, spezifischen Einwilligung**.

#### Ihre Rechte pro Charakter
- **Umbenennen / Zurücksetzen / Löschen**: über `Einstellungen > Charaktere`
- **Löschung eines Charakters**: löscht das Referenzfoto aus dem Storage + alle Marker + Erkennungen
- **Globaler Einwilligungswiderruf**: Character Lock deaktivieren → alle Charaktere werden schreibgeschützt

### 2.4 Zahlungsdaten (Stripe — sicherer Web-Zahlungsdienst)

Zahlungen und Abonnements werden über **Stripe** (Stripe Payments Europe, Ltd) im Rahmen des Programms **Stripe Managed Payments** abgewickelt: Stripe handelt als **Merchant of Record**, und Käufe erscheinen als „Sold through Link" (Ihr Kontoauszug zeigt LINK.COM*). Stripe verarbeitet Kartendaten, Abrechnung, MwSt. (Berechnung, Erhebung und Abführung), Rückerstattungen, Rückbuchungen und Zahlungssicherheit gemäß seinen eigenen Bedingungen und Datenschutzrichtlinien. GlowRate erhebt und speichert Ihre vollständigen Bankdaten nicht direkt.

GlowRate kann Abonnements- und Transaktionsmetadaten empfangen und speichern, die Stripe per Webhook übermittelt, darunter: Bestell- und Abonnementkennungen, Plan/Variante, Abrechnungszeitraum, Abonnementstatus, Betrag, Währung, Datum — aufbewahrt bis zu **10 Jahre** für portugiesische Buchhaltungspflichten (Código IRC + Decreto Regulamentar). Für die als Merchant of Record durchgeführte Zahlungsabwicklung handelt Stripe als eigenständiger Verantwortlicher. Sie können Ihre Bestellungen, Abonnements und Zahlungsmethoden jederzeit über link.com verwalten. Stripe-Datenschutzrichtlinie: https://stripe.com/privacy

---

## 3. Verarbeitungszwecke

| Zweck | Rechtsgrundlage (Art. 6 DSGVO) |
|-------|--------------------------------|
| Kontoerstellung und -verwaltung | Vertragserfüllung (Art. 6.1.b) |
| Foto-KI-Verbesserung | Vertragserfüllung (Art. 6.1.b) |
| Speicherung der Bearbeitungshistorie | Vertragserfüllung (Art. 6.1.b) |
| Character Lock — biometrische Marker | Ausdrückliche Einwilligung (Art. 6.1.a + Art. 9.2.a + Lei 58/2019 Art. 9) |
| Sicherheit, Anti-Missbrauch, Fingerprint | Berechtigtes Interesse (Art. 6.1.f) — Begrenzung von Free-Tier-Betrug |
| Inhaltssicherheitsprüfung (Erkennung von Bildern Minderjähriger, Blockierung vor Verarbeitung) | Berechtigtes Interesse (Art. 6.1.f — Schutz Minderjähriger) + Vertragserfüllung (Art. 6.1.b — Durchsetzung der AGB) |
| Zahlung (Stripe) | Vertragserfüllung (Art. 6.1.b) |
| Nutzungsstatistiken (Analytics) | Einwilligung (Art. 6.1.a) — über Cookie-Banner deaktivierbar |
| Protokollierung und Debugging (Sentry) | Berechtigtes Interesse (Art. 6.1.f) |
| Buchhaltungspflichten | Rechtliche Verpflichtung (Art. 6.1.c) — Código IRC + Lei 58/2019 |

---

## 4. Empfänger & Auftragsverarbeiter (Art. 28 DSGVO)

Ihre Daten werden an folgende Empfänger weitergegeben, die durch Datenverarbeitungsverträge (DPA) gebunden sind oder als eigenständige Verantwortliche handeln (der Fall von Stripe für die Zahlungsabwicklung als Merchant of Record):

| Auftragsverarbeiter | Rolle | Standort | Betroffene Daten | Garantien |
|---------------------|-------|----------|------------------|-----------|
| **Supabase** | Datenbank + Storage + Auth + Edge Functions | EU (Frankfurt) | Alle Daten | Supabase DPA + EU-Hosting |
| **Google Gemini** (Google LLC / Google Cloud) | KI-Bildanalyse + Scoring + Prompt-Generierung | USA + EU (Vertex je Region) | Hochgeladene Fotos + technische Metadaten | Google Cloud DPA + Standardvertragsklauseln (SCC 2021/914) |
| **Replicate Inc.** | Bildgenerierung via Nano Banana, FLUX 2 Max, FLUX Fill | USA | Hochgeladene Fotos + generierte Prompts | Replicate DPA + SCC |
| **FAL Inc. (fal.ai)** | Bildgenerierung Fallback (Nano Banana, Flux, Kontext) | USA | Hochgeladene Fotos (via temporärer signierter URL) + Generierungs-Prompts | Verarbeitung für KI-Inferenz; Anbieter-Aufbewahrung gemäß FAL-Bedingungen/DPA |
| **Stripe** (Stripe Payments Europe, Ltd — Irland / Stripe, Inc. — USA) | Web-Zahlung, Abonnements, Abrechnung, MwSt., Rückerstattungen (Merchant of Record — Käufe „Sold through Link") | Irland + USA | Abonnements-/Bestell-Metadaten per Webhook | Stripe-Datenschutzrichtlinie + SCC + EU-US DPF + PCI-DSS |
| **Sentry (Functional Software, Inc.)** | Fehlerprotokollierung | USA (EU-Option verfügbar) | Stack-Traces + technische Metadaten (PII-Scrubbing aktiv) | Sentry DPA + SCC |
| **GitHub** (Microsoft Corp.) | Versionierungs-Webhooks (nur Admin) | USA | Keine Nutzer-PII | Microsoft DPA + SCC |

### Drittlandtransfers
Transfers in die USA (Google, Replicate, FAL, Stripe, Sentry, GitHub) werden durch **Standardvertragsklauseln** (Beschluss der Kommission (EU) 2021/914) und gegebenenfalls durch den **EU-US Data Privacy Framework** (https://www.dataprivacyframework.gov/) abgesichert.

---

## 5. Speicherfristen

| Datum | Aufbewahrung |
|-------|-------------|
| Konto (`auth.users` + `profiles`) | Solange das Konto aktiv ist. Anonymisierung nach längerer Inaktivität — EDPB-Empfehlung ≈ 24-36 Monate. |
| Originalfotos (Storage) | Maximal 90 Tage nach letzter Nutzung, sofern nicht explizit aufbewahrt. |
| Verbesserte Fotos (Storage) | Maximal 365 Tage, sofern nicht vom Nutzer exportiert. Die Löschung erfolgt durch technische Aufbewahrungskontrollen, die auch manuell gesteuerte, zu Compliance-Zwecken protokollierte Bereinigungen umfassen können. |
| Bearbeitungshistorie (`history`) | Solange das Konto aktiv ist, mit vorgezogenen automatischen Bereinigungen: Sitzungen ohne ausgewähltes Ergebnis werden nach 30 Tagen gelöscht; die Historie kostenloser/inaktiver Konten nach 180 Tagen Inaktivität; oder früher gemäß Ihrer konfigurierten Auto-Lösch-Präferenz. Kaskadenlöschung bei Kontolöschung, soweit technisch möglich. |
| Biometrische Marker (`characters`) | Solange Character Lock für den Charakter aktiv ist. Sofortige Löschung bei Einwilligungswiderruf, Charakterlöschung oder Kontolöschung. |
| **Charakter-Referenzfoto** (Supabase Storage) | Solange der Charakter existiert. Sofortige Kaskadenlöschung bei Charakter- oder Kontolöschung. |
| **Nutzbare Credits** | **24 Monate** ab Kauf (vgl. AGB Abschnitt 3.5). |
| **Finanztransaktionsaufzeichnungen** (`credit_transactions`: Betrag, Datum, Stripe-Bestell-/Abonnementkennungen) | **10 Jahre** — portugiesische Buchhaltungspflicht (Código IRC). Bei Kontolöschung werden diese Aufzeichnungen **anonymisiert** und in pseudonymisierter Form aufbewahrt (Art. 17.3.b DSGVO). |
| Technische Sentry-Logs | 30 bis 90 Tage (Sentry-Aufbewahrung). |
| Browser-Fingerprint (client-seitig) | Maximal 13 Monate (harmonisierte EDPB-Empfehlung). |
| Interne Lösch- und Aufbewahrungs-Audit-Protokolle (Purge-Audit) | 24 Monate — für Compliance-, Sicherheits- und Rechenschaftszwecke; sie können Ihre Nutzerkennung enthalten. |

> **Aufbewahrungsausnahmen**: Bestimmte Daten können über die angegebenen Fristen hinaus aufbewahrt werden, soweit dies zur Betrugsprävention, zur Sicherheit des Dienstes, zur Bearbeitung von Streitfällen oder zur Erfüllung gesetzlicher Pflichten (insbesondere Buchhaltung — vgl. entsprechende Tabellenzeilen) erforderlich ist.

---

## 6. Sicherheit (Art. 32 DSGVO)

- **Verschlüsselung**: TLS 1.3 im Transit; Ruheverschlüsselung durch Supabase.
- **Authentifizierung**: bcrypt-Passwort-Hashing + signiertes JWT für Sitzungen.
- **Isolation**: Row-Level Security (RLS) auf 100 % der Tabellen mit personenbezogenen Daten.
- **Finanzielle Atomarität**: Credit-Operationen durch `SELECT FOR UPDATE` gesichert (Anti-Doppelabbuchung).
- **Zugriffskontrolle**: nur Administratoren (`role = 'admin'`) haben Zugriff auf Admin-Tabellen.
- **Überwachung**: Circuit Breaker und Sentry-Logs ohne Erfassung von Nutzer-PII.

---

## 7. Bild-Eigentum

- Die **von Ihnen hochgeladenen Originalfotos** bleiben vollständig Ihr Eigentum.
- Die **vom Dienst generierten verbesserten Fotos** sind ebenfalls Ihr Eigentum: Sie erhalten eine weltweite, unbefristete, übertragbare, exklusive Lizenz für persönliche oder kommerzielle Nutzung.
- GlowRate **verwendet Ihre Fotos niemals** zum Trainieren seiner Modelle und macht sie nicht öffentlich zugänglich, außer mit Ihrer ausdrücklichen Einwilligung über die Moderationswarteschlange.

---

## 8. Cookies & Tracker (ePrivacy + Lei n.º 41/2004)

GlowRate verwendet folgende Tracker-Typen:

| Typ | Beispiele | Einwilligung erforderlich? |
|-----|-----------|---------------------------|
| **Unbedingt erforderlich** | Sitzung, Spracheinstellungen, Credit-Warenkorb | Nein (ePrivacy-Ausnahme) |
| **Reichweitenmessung** | Analytics (Google Analytics 4) | **Ja** |
| **Nicht-Cookie-Tracking-Bezeichner** | Browser-Fingerprint (Canvas + UA + Bildschirm + Zeitzone, gehasht) | **Ja** |
| **Zahlungsdienstleister** | Stripe-Cookies (Checkout / Link) auf der gehosteten Zahlungsseite | **Ja** (im Zahlungs-Einwilligungspaket enthalten) |

Sie können jederzeit:
- Alle oder bestimmte Tracker über das **Cookie-Banner** bei Ihrem ersten Besuch akzeptieren oder ablehnen
- Ihre Wahl über den Link „Cookies verwalten" in der Fußzeile ändern

Die Einwilligung wird im LocalStorage Ihres Browsers gespeichert (Schlüssel `glowrate_cookie_consent`).

---

## 9. Ihre Rechte (Art. 15 bis 22 DSGVO + Lei 58/2019)

Jederzeit, über Ihr Konto oder per E-Mail an `privacy@glowrate.io`, können Sie:

| Recht | Ausübung |
|-------|----------|
| **Auskunft** (Art. 15) | Profil + Verlauf direkt in der App einsehbar |
| **Berichtigung** (Art. 16) | Profil in `Einstellungen` bearbeiten |
| **Löschung / Recht auf Vergessenwerden** (Art. 17) | Schaltfläche „Konto und Daten löschen" in `Profil` — sofortige Löschung von: Konto, Profil, Storage-Fotos, biometrische Marker, Verlauf. **Finanztransaktionsaufzeichnungen** werden **anonymisiert** und 10 Jahre für portugiesische Buchhaltungspflichten aufbewahrt (Art. 17.3.b DSGVO). Das Löschen eines einzelnen Historieneintrags entfernt, soweit technisch möglich, auch die zugehörigen gespeicherten Bilder. |
| **Einschränkung** (Art. 18) | Auf Anfrage an `privacy@glowrate.io` |
| **Datenportabilität** (Art. 20) | ZIP-Export (Fotos) + JSON (Daten) auf Anfrage an `privacy@glowrate.io` |
| **Widerspruch** (Art. 21) | Analytics über Cookie-Banner deaktivieren + Character Lock in `Einstellungen` deaktivieren |
| **Einwilligungswiderruf** (Art. 7.3) | Cookie-Banner + Character Lock deaktivieren + Kontolöschung |
| **Beschwerde bei der Aufsichtsbehörde** | **CNPD** — https://www.cnpd.pt/ — Sie können jederzeit eine Beschwerde einreichen. EU-Bürger anderer Mitgliedstaaten können auch ihre nationale Behörde kontaktieren (One-Stop-Shop-Mechanismus, Art. 56 DSGVO). |

**Antwortfrist**: maximal 1 Monat (Art. 12.3 DSGVO).

---

## 10. Minderjährige

Der Dienst ist Personen unter 16 Jahren untersagt (Art. 8 DSGVO + Lei 58/2019 Art. 16). Stellen wir fest, dass ein Konto einem Minderjährigen unter 16 Jahren ohne elterliche Einwilligung gehört, wird das Konto gesperrt und die Daten gelöscht (Finanztransaktionen anonymisiert).

---

## 11. Transparenz zu generativer KI (KI-Verordnung 2024)

GlowRate nutzt generative KI-Modelle (Google Gemini, Modelle via Replicate, FAL Inc.). Gemäß Art. 50 der Verordnung (EU) 2024/1689 (KI-Verordnung):
- Von GlowRate generierte Bilder sind **KI-generierte Inhalte** und können eine technische Kennzeichnung enthalten (Wasserzeichen / SynthID-Metadaten), wenn das Quellmodell diese generiert.
- KI kann unerwartete oder unvollkommene Ergebnisse erzeugen. GlowRate kann nicht für ein als unbefriedigend eingeschätztes KI-Ergebnis haftbar gemacht werden — vgl. AGB.

---

## 12. Datenschutzbeauftragter (DSB)

Der Datenschutzbeauftragte (DSB) wird benannt, sobald die Schwellenwerte gemäß **Art. 37 DSGVO** und **Lei n.º 58/2019** erreicht werden (insbesondere bei systematischer biometrischer Verarbeitung in großem Maßstab). Bis dahin kann jede datenschutzbezogene Anfrage an `privacy@glowrate.io` gerichtet werden.

---

## 13. Internationale Nutzer

GlowRate wird aus Portugal betrieben und ist mit der **DSGVO (EU)** und der **Lei n.º 58/2019** konform. Der Dienst ist weltweit zugänglich.

- **EU-Ansässige**: Ihre Daten genießen vollständig den DSGVO-Schutz. **Federführende Behörde ist die CNPD (Portugal)** gemäß One-Stop-Shop-Mechanismus (Art. 56 DSGVO).
- **UK-Ansässige**: Ihre Daten werden gleichwertig durch das **UK GDPR** geschützt. Sie können Ihre Rechte über das **Information Commissioner's Office (ICO)** wahrnehmen — https://ico.org.uk/.
- **Kalifornien (USA)**: Sie profitieren von den zusätzlichen Rechten des **California Consumer Privacy Act (CCPA)**. Senden Sie Ihre CCPA-Anfrage mit dem Betreff „CCPA Request" an `privacy@glowrate.io`.
- **Sonstige Nutzer**: Ihre Daten werden nach DSGVO-Standards als freiwilligen Schutz verarbeitet. Rechte auf Auskunft, Berichtigung, Löschung und Portabilität können über `privacy@glowrate.io` wahrgenommen werden.

---

## 14. Änderungen dieser Datenschutzerklärung

Wesentliche Änderungen werden aktiven Nutzern mindestens 30 Tage vor Inkrafttreten per E-Mail mitgeteilt. Die aktuelle Version ist stets über die Fußzeile des Dienstes zugänglich.

---

*GlowRate — Datenschutzerklärung v1.4 — 13. Juni 2026*
