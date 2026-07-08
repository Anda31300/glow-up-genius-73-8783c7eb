# Verzeichnis von Verarbeitungstätigkeiten — GlowRate

**Art. 30 DSGVO + Lei n.º 58/2019 — Geführt vom Verantwortlichen**
**Letzte Aktualisierung: 7. Juli 2026 | Version 1.5 — Zahlungsmigration zu Stripe Managed Payments (Stripe = Merchant of Record)**

---

## Identität des Verantwortlichen

- **Dienst**: GlowRate
- **Verantwortlicher**: Antoni D'Acampora (natürliche Person)
- **Niederlassung**: Portugal
- **Kontakt**: `privacy@glowrate.io`
- **DSB**: zu benennen, sobald Schwellenwerte Art. 37 DSGVO + Lei 58/2019 Art. 9 erreicht werden. Bis dahin: Kontakt über `privacy@glowrate.io`.
- **EU-Vertreter**: nicht erforderlich (Herausgeber ist in der EU ansässig — Portugal)
- **Zuständige Aufsichtsbehörde**: **CNPD** (Comissão Nacional de Proteção de Dados) — https://www.cnpd.pt/

---

## Verarbeitungstätigkeit Nr. 1 — Nutzerkontoverwaltung

| Feld | Wert |
|------|------|
| **Zweck** | Kontoerstellung, Authentifizierung, Nutzerprofilverwaltung |
| **Rechtsgrundlage** | Vertragserfüllung (Art. 6.1.b DSGVO) |
| **Datenkategorien** | E-Mail, Passwort (gehasht), Benutzername, Sprache, Geburtsdatum, Land |
| **Personenkategorien** | Registrierte Nutzer |
| **Empfänger** | GlowRate-Herausgeber (intern); Supabase Inc. (Auftragsverarbeiter Hosting) |
| **Drittlandtransfers** | Nein (Supabase EU Frankfurt) |
| **Speicherdauer** | Solange das Konto aktiv ist; Anonymisierung nach längerer Inaktivität (EDPB-Empfehlung ≈ 24-36 Monate). |
| **Sicherheitsmaßnahmen** | TLS 1.3, bcrypt-Hash, RLS PostgreSQL, signiertes JWT |

---

## Verarbeitungstätigkeit Nr. 2 — KI-Fotoverbesserung

| Feld | Wert |
|------|------|
| **Zweck** | Generierung verbesserter Versionen hochgeladener Fotos |
| **Rechtsgrundlage** | Vertragserfüllung (Art. 6.1.b DSGVO) |
| **Datenkategorien** | Hochgeladene Fotos, generierte Prompts, Quantum-Scores |
| **Personenkategorien** | Registrierte Nutzer |
| **Empfänger** | Google LLC (Gemini); Replicate Inc. (Nano Banana, FLUX); FAL Inc. fal.ai (Generations-Fallback); Supabase (Storage) |
| **Drittlandtransfers** | Ja — USA (Google US, Replicate US, FAL US) |
| **Transfergarantien** | Standardvertragsklauseln (SCC 2021/914); EU-US Data Privacy Framework soweit anwendbar |
| **Speicherdauer** | Originalfotos: max. 90 Tage; Verbesserte Fotos: max. 365 Tage (Löschung durch technische Aufbewahrungskontrollen, derzeit einschließlich manuell gesteuerter, auditierter Bereinigungen, bis zur vollständigen Automatisierung); Historie: vorgezogene automatische Bereinigungen — Sitzungen ohne ausgewähltes Ergebnis nach 30 Tagen, kostenlose/inaktive Konten nach 180 Tagen Inaktivität, oder Nutzerpräferenz `auto_delete_days` (Datenminimierung, Art. 5.1.c); Kaskadenlöschung bei Kontolöschung. Die Löschung wird auf Anwendungsebene ausgelöst; Supabase-Backups und Lebenszyklusregeln können die Aufbewahrung auf Infrastrukturebene verlängern. |
| **Sicherheitsmaßnahmen** | TLS 1.3 Transit; Ruheverschlüsselung Supabase; RLS auf Tabelle `history`; keine Wiederverwendung für Training. **Aufbewahrung durchgesetzt durch**: tägliche automatisierte Historien-Bereinigung (pg_cron → `purge_expired_history`, mit schreibgeschützter Vorschaufunktion `purge_expired_history_preview`); Storage-Bereinigung standardmäßig im Dry-Run-Modus, destruktive Ausführung nur manuell unter starker Autorisierung (Service-Role + Secret) — **keine automatisierte Storage-Löschung**; Lösch-Audit-Protokoll (`data_purge_audit`) zur Rechenschaft (24 Monate aufbewahrt). |

---

## Verarbeitungstätigkeit Nr. 3 — Character Lock Multi-Charakter (biometrische Marker + Referenzfoto)

| Feld | Wert |
|------|------|
| **Zweck** | Wahrung der visuellen Identität zwischen Bearbeitungssitzungen + Generierung neuer Bilder aus dem Profil eines Charakters (Magic Transform B.2) |
| **Rechtsgrundlage** | **Ausdrückliche und spezifische Einwilligung pro Charakter** (Art. 6.1.a + Art. 9.2.a DSGVO + Lei 58/2019 Art. 9 — besondere Datenkategorie) |
| **Datenkategorien** | (1) Aggregierte Marker pro Charakter: Hautton, Geschlecht, Altersgruppe, Identitätsscore, Gleitfenster der letzten 5 Erkennungen; (2) **Referenzfoto** pro Charakter (1 Foto, auto/user override); (3) Style-Referenz-URL und Textprompt (optional) |
| **Besondere Datenkategorie Art. 9** | **JA — doppelte Sensibilität**: der Hautton kann ethnische Herkunft offenbaren UND das Referenzfoto ist ein biometrisches Datum im strengen Sinne |
| **Personenkategorien** | Registrierte Nutzer, die Character Lock für mindestens einen Charakter ausdrücklich aktiviert haben (`gdpr_consent_given = true` in `characters`) |
| **Limit pro Nutzer** | Maximal 5 Charaktere |
| **Empfänger** | GlowRate-Herausgeber (intern); Supabase (DB-Hosting + verschlüsseltes Storage); Google Gemini + Replicate + FAL Inc. (Analyse + Generierung, Referenzfoto per signierter URL während der Inferenz übermittelt) |
| **Drittlandtransfers** | Ja — das Referenzfoto passiert Google US (Gemini), Replicate US und FAL US bei Generierungen «aus Charakter» und Synergie. Abgesichert durch SCC 2021/914 + EU-US DPF |
| **Speicherdauer** | Solange der Charakter existiert UND Character Lock für diesen Charakter aktiv ist; sofortige Löschung (Storage + DB-Kaskade) bei Einwilligungswiderruf, Charakterlöschung oder Kontolöschung |
| **Sicherheitsmaßnahmen** | Strikte RLS (`auth.uid() = user_id` auf `characters` + privater Storage-Bucket-RLS); **kein Gesichts-Embedding** gespeichert; 1h-signierte URL für Referenzfoto-Zugriff; pro-Charakter-Zeitstempel-Einwilligung (`gdpr_consent_date`); Mehrheitsalgorithmus window=5; Anti-Drift Guard (Geschlechtswechsel + radikaler Alterssprung blockiert) |
| **DSFA** | **Verstärkt** — formale DSFA vor öffentlicher Produktion empfohlen aufgrund der Referenzfoto-Speicherung (strenger Art. 9). DSB obligatorisch wenn > 1000 aktive Nutzer mit Character Lock + Referenzfoto (Lei 58/2019 Art. 9) |

---

## Verarbeitungstätigkeit Nr. 4 — Zahlung, Abonnements und Abrechnung (Stripe)

| Feld | Wert |
|------|------|
| **Zweck** | Credit-Kauf und Abonnementverwaltung über Stripe Managed Payments (Stripe = Merchant of Record, Verkäufe „Sold through Link") |
| **Rechtsgrundlage** | Vertragserfüllung (Art. 6.1.b); Rechtliche Verpflichtung (Art. 6.1.c) für Buchhaltungsaufbewahrung |
| **Datenkategorien** | Stripe-Bestell- und Abonnementkennungen, Plan/Variante, Abrechnungszeitraum, Status, Betrag, Währung, Datum (keine Kartennummer auf GlowRate-Seite gespeichert) |
| **Personenkategorien** | Nutzer, die einen Kauf getätigt oder ein Abonnement abgeschlossen haben |
| **Empfänger** | Stripe (Stripe Payments Europe, Ltd — IE / Stripe, Inc. — US) — Merchant of Record via Link: verwaltet Karten, MwSt. (Berechnung, Erhebung, Abführung), Rückerstattungen, Rückbuchungen, als eigenständiger Verantwortlicher; Autoridade Tributária e Aduaneira bei Prüfung |
| **Drittlandtransfers** | Ja — Stripe, Inc. US (SCC 2021/914 + EU-US DPF) |
| **Speicherdauer** | **10 Jahre** (portugiesische Buchhaltungspflicht — Código IRC + Decreto Regulamentar). Bei Kontolöschung: Anonymisierung (`user_id`-Verknüpfung entfernt) und pseudonymisierte Aufbewahrung für diese Rechtspflicht (Art. 17.3.b DSGVO). |
| **Sicherheitsmaßnahmen** | PCI-DSS-Compliance bei Stripe; keine Kartendaten bei GlowRate gespeichert; Stripe-signierte Webhooks (Signaturprüfung) |

---

## Verarbeitungstätigkeit Nr. 5 — Sicherheit, Anti-Missbrauch, Fingerprint

| Feld | Wert |
|------|------|
| **Zweck** | Begrenzung von Free-Tier-Betrug, Missbrauchsprävention |
| **Rechtsgrundlage** | Berechtigtes Interesse (Art. 6.1.f); Einwilligung (Art. 6.1.a) für Browser-Fingerprint |
| **Datenkategorien** | IP-Adresse (vorübergehend), User-Agent, gehashter Browser-Fingerprint (Canvas + UA + Bildschirm + Zeitzone) |
| **Personenkategorien** | Alle Besucher und Nutzer |
| **Empfänger** | GlowRate-Herausgeber; Sentry (Logs) |
| **Drittlandtransfers** | Sentry US (SCC) |
| **Speicherdauer** | IP: Supabase Edge Functions Logs ~30 Tage; Fingerprint LocalStorage: max. 13 Monate |
| **Sicherheitsmaßnahmen** | djb2-Hash des Fingerprints (nicht umkehrbar), Sentry PII Scrubbing, Header `X-Device-FP` nur serverseitig |

---

## Verarbeitungstätigkeit Nr. 6 — Reichweitenmessung (Analytics)

| Feld | Wert |
|------|------|
| **Zweck** | Nutzungsstatistiken, UX-Verbesserung |
| **Rechtsgrundlage** | Einwilligung (Art. 6.1.a — Lei n.º 41/2004 Art. 5 + EDPB Guidelines 03/2022) |
| **Datenkategorien** | Anonymisierte Ereignisse (`glow_up_start`, `variant_selected`, `refine_clicked`), UI-Journey, Sitzungsdauer |
| **Personenkategorien** | Nutzer, die über das Cookie-Banner eingewilligt haben |
| **Empfänger** | Google Analytics 4 (Google LLC) |
| **Drittlandtransfers** | Ja — USA (SCC + DPF) |
| **Speicherdauer** | 14 Monate (Standard-GA4-Einstellung) |
| **Sicherheitsmaßnahmen** | IP-Anonymisierung aktiviert; keine direkten Kennungen übermittelt; Laden nur bei Einwilligung |

---

## Verarbeitungstätigkeit Nr. 7 — Technische Logs & Debugging

| Feld | Wert |
|------|------|
| **Zweck** | Erkennung und Behebung technischer Vorfälle |
| **Rechtsgrundlage** | Berechtigtes Interesse (Art. 6.1.f) |
| **Datenkategorien** | Stack-Traces, Anfragepfad, User-Agent, Fehlercode (ohne sensiblen Anfragekörper) |
| **Personenkategorien** | Alle Nutzer bei Anwendungsfehlern |
| **Empfänger** | Sentry (Functional Software, Inc.) |
| **Drittlandtransfers** | Ja — USA (SCC) |
| **Speicherdauer** | 30 bis 90 Tage (Sentry-Aufbewahrung) |
| **Sicherheitsmaßnahmen** | PII Scrubbing aktiv (`beforeSend` filtert E-Mails, Tokens, IPs im Klartext) |

---

## Verarbeitungstätigkeit Nr. 8 — Community-Moderation (opt-in)

| Feld | Wert |
|------|------|
| **Zweck** | Manuelle Prüfung von nutzer-eingereichten Inhalten |
| **Rechtsgrundlage** | Einwilligung (Art. 6.1.a) — freiwillige Einreichung in `moderation_queue` |
| **Datenkategorien** | Eingereichte Fotos, Kategorie, Ablehnungsgrund ggf. |
| **Empfänger** | Moderatoren (GlowRate-Admin) |
| **Drittlandtransfers** | Nein |
| **Speicherdauer** | 30 Tage nach Status `approved`; sofort bei `rejected`; Kaskade bei Kontolöschung |
| **Sicherheitsmaßnahmen** | Nutzer/Admin-RLS; zeitgestempelte Moderationslogs |

---

## Verarbeitung Nr. 9 — Inhaltssicherheitsprüfung (Erkennung von Bildern Minderjähriger)

| Feld | Wert |
|------|------|
| **Zweck** | Automatisierte Analyse jedes hochgeladenen Fotos vor der Verarbeitung, um das Verbot von Bildern Minderjähriger (unter 18 Jahren) durchzusetzen, Minderjährige zu schützen und die AGB anzuwenden |
| **Rechtsgrundlage** | Berechtigtes Interesse (Art. 6.1.f — Schutz Minderjähriger, Missbrauchsprävention); Vertragserfüllung (Art. 6.1.b — Durchsetzung der AGB) |
| **Datenkategorien** | Hochgeladenes Foto; Sicherheitsanalyse-Ergebnis (kategoriale Einschätzung der scheinbaren Altersgruppe). **Kein biometrisches Template, keine eindeutige Identifizierung der Person — es handelt sich nicht um eine biometrische Identifizierung** |
| **Personenkategorien** | Nutzer, die Fotos hochladen |
| **Empfänger** | Google LLC (Gemini — Bildanalyse); Supabase (Infrastruktur) |
| **Drittlandtransfers** | Ja — Google US (SCC 2021/914 + EU-US DPF, soweit anwendbar) |
| **Speicherdauer** | Das Prüfergebnis ist an die jeweilige Analyse gebunden; es wird kein eigenes Sicherheitsprofil erstellt. Im normalen Ablauf werden vor der Verarbeitung blockierte Bilder nicht in der Historie gespeichert und keine Credits abgebucht |
| **Sicherheitsmaßnahmen** | Blockierung vor Verarbeitung und vor Credit-Abbuchung im normalen Ablauf; defensive serverseitige Prüfung bei der Generierung; neutrale Meldungen an den Nutzer |

---

## Zusammenfassung — Matrix der Drittlandtransfers

| Auftragsverarbeiter | Land | Daten | Garantie |
|---------------------|------|-------|----------|
| Google LLC (Gemini) | US (+EU Vertex) | Fotos + Metadaten | DPA Google + SCC 2021/914 + DPF |
| Replicate Inc. | US | Fotos + Prompts | DPA Replicate + SCC |
| FAL Inc. (fal.ai) | US | Fotos (temp. signierte URL) + Prompts | Anwendbare SCC |
| Stripe, Inc. (via Stripe Payments Europe, Ltd — IE) | US | Abonnements-/Bestell-Kennungen + Betrag | Stripe-Datenschutzrichtlinie + SCC + EU-US DPF + PCI-DSS |
| Sentry | US (EU optional) | Technische Logs | DPA Sentry + SCC |
| Microsoft (GitHub) | US | Admin-Webhooks (keine Nutzer-PII) | DPA Microsoft + SCC |
| Supabase | EU (Frankfurt) | Alle Daten | DPA Supabase + EU-Hosting |

---

## Datenpanneverfahren (Art. 33-34 DSGVO + Lei 58/2019 Art. 26)

1. **Erkennung**: Sentry-Warnmeldungen + Supabase-Monitoring + Nutzerhinweis
2. **Bewertung**: technisches Team innerhalb von 12h zur Risikoqualifizierung (niedrig/mittel/hoch)
3. **CNPD-Meldung**: innerhalb von 72h bei Risiko für Rechte und Freiheiten — Online-Formular https://www.cnpd.pt/comunicar-violacao/
4. **Nutzerbenachrichtigung**: unverzüglich bei hohem Risiko
5. **Dokumentation**: Aufnahme in das interne Vorfall-Register
