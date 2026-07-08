# Allgemeine Nutzungsbedingungen — GlowRate

**Letzte Aktualisierung: 7. Juli 2026**
**Version: 1.4 — Web-Zahlung auf Stripe Managed Payments migriert (Stripe = Merchant of Record, Verkäufe „Sold through Link")**

---

## 1. Identität des Herausgebers (Decreto-Lei n.º 7/2004, Art. 4)

Gemäß **Decreto-Lei n.º 7/2004** (elektronischer Handel in Portugal) ist der Herausgeber des Dienstes:

- **Betreiber des Dienstes**: Antoni D'Acampora (natürliche Person)
- **Niederlassung**: Portugal
- **Kontakt-E-Mail**: `support@glowrate.io`
- **Datenschutz-E-Mail**: `privacy@glowrate.io`

---

## 2. Gegenstand

Diese Allgemeinen Nutzungsbedingungen (nachfolgend «**ANB**») regeln den Zugang und die Nutzung des Dienstes **GlowRate** (nachfolgend «**der Dienst**»), herausgegeben von Antoni D'Acampora. Der Dienst ermöglicht die ästhetische Verbesserung von Fotografien durch künstliche Intelligenz.

Die Nutzung des Dienstes setzt die vollständige und vorbehaltlose Annahme dieser ANB und der [Datenschutzerklärung](./PRIVACY_POLICY.de.md) voraus.

---

## 3. Zugang zum Dienst

### 3.1 Altersanforderungen
Der Dienst ist Personen vorbehalten, die mindestens **16 Jahre alt** sind (DSGVO Art. 8 + Lei 58/2019 Art. 16). Jüngere Nutzer benötigen die ausdrückliche Zustimmung ihrer gesetzlichen Vertreter.

### 3.2 Kontoerstellung
Die Kontoerstellung erfordert eine gültige E-Mail-Adresse und ein Passwort mit mindestens 8 Zeichen. Der Nutzer gewährleistet die Richtigkeit der angegebenen Daten und verpflichtet sich, sein Passwort vertraulich zu behandeln.

### 3.3 Free-Tier und Missbrauch
GlowRate bietet bei der Registrierung eine begrenzte Anzahl kostenloser Credits. Nachgewiesener Missbrauch (Mehrfachkonten, Fingerprint-Umgehung, automatisierte Skripte) führt zur sofortigen Kontosperrung ohne Erstattung.

---

## 4. Credit-System

### 4.1 Rechtsnatur
GlowRate-Credits sind **vorausbezahlte Dienstleistungseinheiten**, nicht monetär, nicht erstattungsfähig außer in gesetzlich vorgesehenen Fällen (cf. Abschnitt 7).

### 4.2 Credit-Erwerb
Credits können erworben werden:
- **Kostenlos**: 12 Start-Credits bei der Registrierung (einmalige Zuteilung)
- **Über Geschenkkarten (Gift Cards)**: bis zum angegebenen Ablaufdatum gültige Codes
- **Über Aktionscodes**: Rabatt auf Credit-Käufe
- **Über Stripe** (sicherer Web-Zahlungsdienst — Stripe Managed Payments): Abonnements und Boost-Credit-Käufe

Für Web-Käufe handelt Stripe als **Merchant of Record**: Käufe erscheinen als „Sold through Link" auf der Quittung und auf Ihrem Kontoauszug (LINK.COM*). Stripe zieht die Zahlung ein, stellt Quittung und Rechnung aus, berechnet, erhebt und führt die anwendbare MwSt. ab und wickelt zahlungsbezogene Rückerstattungen und Rückbuchungen ab. GlowRate bleibt der Anbieter des Dienstes und Ihr Ansprechpartner für dessen Erbringung. Sie können Ihre Bestellungen, Abonnements und Zahlungsmethoden über das Kundenportal des Dienstes oder über link.com verwalten.

### 4.3 Verbrauch
Jeder Vorgang verbraucht eine vor der Bestätigung angezeigte Anzahl von Credits. Bestätigte Vorgänge sind **endgültig**, vorbehaltlich der unten aufgeführten automatischen Erstattungsfälle.

### 4.4 Credit-Wiederherstellungs- und Erstattungsrichtlinie
Credits werden verbraucht, wenn eine Generierungsanfrage erfolgreich verarbeitet wird.

**Automatische Credit-Wiederherstellung** (nur bei technischen Fehlern):
| Fall | Obergrenze | Technische Referenz |
|------|-----------|---------------------|
| Erstgenerierung ohne eine einzige nutzbare Variante (technischer Fehler) | Bis zu 20 Credits | `refund_credits_sse_failure` |
| Bezahltes Refinement ohne geliefertes Ergebnis | Exakt abgebuchter Betrag, bis zu 80 Credits | `refund_credits_refinement` |
| Auto-Pilot: systemseitig ausgelöste Einsparungen | Bis zu 15 Credits | `refund_credits_autopilot` |

Von KI generierte Ergebnisse können variieren. Unzufriedenheit mit Stil, Qualität, Ähnlichkeit oder dem subjektiven Ergebnis stellt **keinen** automatischen Credit-Wiederherstellungs- oder Erstattungsfall dar.

Vorgänge, die keine Credits verbrauchen, sowie Test- oder Administrationskonten lösen keine automatische Credit-Wiederherstellung aus.

Barauszahlungen, Abonnementrückerstattungen und außerordentliche Abrechnungsstreitigkeiten werden im Einzelfall geprüft. Kontaktieren Sie support@glowrate.io, um eine Anfrage zu eröffnen.

### 4.5 Gültigkeit der Credits
Credits gliedern sich in drei verschiedene Kategorien mit jeweils eigenen Gültigkeitsregeln:

- **Start-Credits**: Die 12 Credits, die neuen kostenlosen Konten bei der Registrierung gewährt werden, sind eine einmalige Zuteilung. Sie erneuern sich nicht automatisch wöchentlich oder monatlich.
- **Abonnement-Credits**: Die in einem aktiven Abonnement enthaltenen Credits sind an den Abonnement-Anspruch gebunden. Sie können zurückgesetzt werden, ablaufen oder nicht mehr verfügbar sein, wenn das Abonnement endet, gekündigt oder abläuft.
- **Boost-Credits**: Separat gekaufte Credits (Boost-Pakete) sind von Start- und Abonnement-Credits getrennt. Sie können nach Ablauf eines Abonnements verfügbar bleiben, vorbehaltlich der zum Kaufzeitpunkt angegebenen Bedingungen und der in der Anwendung angegebenen technischen Grenzen.

Die entsprechenden Finanztransaktionsaufzeichnungen werden **10 Jahre** aufbewahrt (portugiesische Buchhaltungspflicht — Código IRC) — siehe [Datenschutzerklärung](./PRIVACY_POLICY.de.md) Abschnitt 5.

### 4.6 Abonnement-Kündigung und Erstattungen

Abonnements können über den im Dienst oder beim Zahlungsanbieter (Checkout / Kundenportal) bereitgestellten Kündigungsablauf gekündigt werden. Die Kündigung beendet zukünftige Verlängerungen, führt jedoch nicht automatisch zur Erstattung des bereits begonnenen Abrechnungszeitraums, sofern nicht das anwendbare Recht dies verlangt oder es beim Checkout ausdrücklich angegeben wurde.

Soweit technisch unterstützt, bleiben die Abonnement-Vorteile nach der Kündigung bis zum Ende des bezahlten Abrechnungszeitraums verfügbar, es sei denn, das Konto wird wegen Verstoßes gegen diese AGB gesperrt. Abonnement-Credits sind an das aktive Abonnement gebunden und können zurückgesetzt werden, verfallen oder nicht mehr verfügbar sein, wenn das Abonnement endet, gekündigt wird, ausläuft, erstattet oder beendet wird (vgl. Abschnitt 4.5).

Ungenutzte Abonnementzeit, ungenutzte Abonnement-Credits, Nichtnutzung des Dienstes oder Unzufriedenheit mit KI-generierten Ergebnissen begründen keinen automatischen Anspruch auf eine anteilige Geld-Erstattung.

Doppelte Abbuchungen, fehlerhafte Abbuchungen, fälschlich eingezogene fehlgeschlagene Zahlungen oder andere Abrechnungsfehler können nach Prüfung durch den Support korrigiert oder erstattet werden. Außergewöhnliche Erstattungsanträge für Abonnements — einschließlich längerer Nichtverfügbarkeit des Dienstes, die ein bezahltes Abonnement wesentlich beeinträchtigt (vgl. Abschnitt 9) — werden im Einzelfall geprüft.

Wird ein Konto wegen Verstoßes gegen diese AGB, verbotener Inhalte, Missbrauchs, Betrugs, Chargeback-Missbrauchs oder Umgehung technischer Grenzen gesperrt oder geschlossen, besteht kein Erstattungsanspruch, sofern zwingendes Recht nichts anderes vorschreibt.

Genehmigte Erstattungen werden, soweit technisch möglich, über die ursprüngliche Zahlungsmethode / den Zahlungsanbieter abgewickelt.

Nichts in diesem Abschnitt beschränkt die zwingenden Verbraucherrechte, einschließlich der in Abschnitt 7 beschriebenen Widerrufsrechte.

---

## 5. Geistiges Eigentum

### 5.1 Originalfotos
Der Nutzer **behält alle Rechte** an den von ihm hochgeladenen Fotos. Durch das Hochladen erklärt er, alle erforderlichen Rechte zu besitzen (Urheber, Fotografierte, sichtbare Marken).

### 5.2 Verbesserte Fotos
**Die vom Dienst generierten Bilder gehören vollständig dem Nutzer.** GlowRate gewährt dem Nutzer eine weltweite, unbefristete, übertragbare und exklusive Lizenz für das Retouchierergebnis für jegliche persönliche oder kommerzielle Nutzung.

### 5.3 Weiterverwendung durch GlowRate
GlowRate **verwendet Fotos niemals** zum Trainieren seiner Modelle. Keine Fotos werden veröffentlicht, es sei denn, der Nutzer reicht seinen Inhalt ausdrücklich in die Community-Moderationswarteschlange ein (`moderation_queue`).

### 5.4 GlowRate-Marke
Der Name «GlowRate», das Logo, die visuelle Identität und die damit verbundenen Grafikelemente bleiben das ausschließliche Eigentum des Herausgebers. Jede unbefugte Vervielfältigung ist verboten.

---

## 6. Pflichten des Nutzers

Der Nutzer verpflichtet sich, nicht:
- Rechtswidrige, diffamierende, pornografische, kinderpornografische oder Rechte Dritter verletzende Inhalte hochzuladen
- Den Dienst zur Erstellung schädlicher Deepfakes oder zur Täuschung über die Identität Dritter zu verwenden (cf. Abschnitt 12)
- Technische Einschränkungen des Dienstes zu umgehen (Rate Limits, Fingerprint, RLS)
- Credits oder Dienstleistungsfunktionen weiterzuverkaufen oder weiterzugeben
- Reverse Engineering oder massenhaftes Daten-Scraping durchzuführen

Jeder Verstoß führt zu **sofortiger Sperrung** ohne Vorankündigung.

---

## 7. Widerrufsrecht (EU-Verbraucher — Decreto-Lei n.º 24/2014)

### 7.1 Grundsatz (Direito de Livre Resolução)
Gemäß **Artikel 10 des Decreto-Lei n.º 24/2014 vom 14. Februar** (portugiesische Umsetzung der Richtlinie 2011/83/EU) hat der Verbraucher **14 aufeinanderfolgende Tage** ab Vertragsschluss (Kauf von Credits, Boost-Packs oder Abschluss eines berechtigten Abonnementplans) das Recht, den Vertrag ohne Angabe von Gründen zu widerrufen.

### 7.2 Ausnahme (Artikel 17 DL 24/2014)
Dieses Recht **gilt jedoch nicht oder kann anteilig reduziert werden**, soweit Credits, Boost-Credits, Abonnement-Vorteile oder digitale Dienste innerhalb der Widerrufsfrist bereits **bereitgestellt, genutzt oder verbraucht** wurden, sofern der Nutzer seine **ausdrückliche vorherige Zustimmung** auf dauerhaftem Datenträger zur sofortigen Ausführung des Dienstes erklärt und anerkannt hat, dass er sein Widerrufsrecht im Umfang der tatsächlich erbrachten Leistung verliert.

Beim Kauf wird ein separates Kontrollkästchen angeboten:
> ☐ Ich beantrage die sofortige Ausführung des Dienstes und erkenne an, dass ich mein Widerrufsrecht für die tatsächlich verbrauchten Credits verliere (Artikel 17 DL 24/2014).

### 7.3 Ausübung
Der Verbraucher kann seinen Widerruf per E-Mail an `support@glowrate.io` oder über das entsprechende Formular in `Einstellungen > Hilfe` erklären. Die Erstattung erfolgt innerhalb von 14 Tagen nach Eingang des Antrags über das ursprünglich verwendete Zahlungsmittel (Artikel 12 DL 24/2014).

---

## 8. Haftung — KI & Halluzinationen

### 8.1 Nicht-deterministische Natur
GlowRate stützt sich auf generative KI-Modelle (Google Gemini, Modelle via Replicate). Diese Modelle produzieren **nicht-deterministische** Ergebnisse: dasselbe Quellbild kann bei jeder Ausführung unterschiedliche Ergebnisse erzeugen.

### 8.2 KI-Grenzen
Trotz unserer Bemühungen (Quantum Scoring, Biometric Locks, Identity Pass) kann die KI:
- Unerwartete visuelle Artefakte produzieren («Halluzinationen»)
- Bestimmte komplexe Anweisungen nicht verstehen
- Bei stark degradierten Fotos (Rauschen, extremes Weichzeichnen, Überbelichtung) versagen
- Die Identitätstreue marginal beeinflussen (Kategorie «stylistic tolerance» im Creative-Modus)

### 8.3 Haftungsausschluss
GlowRate **kann nicht haftbar gemacht werden** für ein KI-Ergebnis, das als unbefriedigend angesehen wird. Automatische Erstattungen (cf. Abschnitt 4.4) decken Fälle von **technischem Versagen** (Ausfall, API-Fehler) ab. Reine ästhetische Unzufriedenheit begründet keinen Erstattungsanspruch, außer nach freiem Ermessen unseres Supports.

### 8.4 Nutzerhaftung
Der Nutzer bleibt **allein verantwortlich** für:
- Die Verwendung der generierten Bilder
- Die Einhaltung der Rechte Dritter (Modelle, sichtbare Marken usw.)
- Die Konformität der Inhalte mit den anwendbaren Gesetzen (insbesondere im Hinblick auf Deepfakes)

---

## 9. Dienstverfügbarkeit

GlowRate bemüht sich um eine 24/7-Verfügbarkeit, garantiert jedoch keine vollständige Unterbrechungsfreiheit (Wartung, Drittanbieter-Ausfall Gemini/Replicate, DDoS-Angriff). Bei längeren Ausfällen (> 24h) werden während dieser Zeit verbrauchte Credits auf Anfrage erstattet.

---

## 10. Personenbezogene Daten

Die Verarbeitung personenbezogener Daten richtet sich nach der [Datenschutzerklärung](./PRIVACY_POLICY.de.md), die ihrerseits der **DSGVO** und der **Lei n.º 58/2019** entspricht. Insbesondere:
- Der Nutzer kann **sein Konto jederzeit löschen** über `Profil > Konto löschen` (sofortige Wirkung auf Konto, Profil, Storage-Fotos — einschließlich der mit der Historie verknüpften Bilder, soweit technisch möglich — und biometrische Marker).
- Bei kostenlosen oder inaktiven Konten kann die Bearbeitungshistorie nach **180 Tagen Inaktivität** automatisch gelöscht werden, Sitzungen ohne ausgewähltes Ergebnis nach **30 Tagen** — siehe [Datenschutzerklärung](./PRIVACY_POLICY.de.md) Abschnitt 5.
- **Finanztransaktionsaufzeichnungen** werden **anonymisiert** (Nutzerkennung entfernt) und 10 Jahre für die portugiesische Buchhaltungspflicht aufbewahrt (Código IRC).
- Die Verarbeitung biometrischer Marker («Character Lock») ist **strikt opt-in** und jederzeit widerrufbar.

---

## 11. Änderungen der ANB

GlowRate behält sich das Recht vor, diese ANB zu ändern. Wesentliche Änderungen werden mit einer Frist von **30 Tagen** per E-Mail mitgeteilt. Der Nutzer hat dann das Recht, sein Konto kostenlos zu kündigen, wenn er die neuen Bedingungen ablehnt.

---

## 12. KI-Inhalte & Deepfakes (Art. 50 KI-Verordnung 2024)

Gemäß der Verordnung (EU) 2024/1689 («KI-Verordnung»):
- Von GlowRate generierte Bilder sind **von KI generierte Inhalte**
- Wenn das Quellmodell eine Kennzeichnung anwendet (Wasserzeichen, SynthID Google), erhält GlowRate diese Kennzeichnung aufrecht
- Der Nutzer verpflichtet sich, den Dienst nicht zur Erstellung täuschender Bilder von realen Personen ohne deren Zustimmung zu verwenden

---

## 12.1 Richtlinie zur Inhaltsmoderation

### Streng verbotene Inhalte

GlowRate verbietet kategorisch:

**Minderjährige (Personen unter 18 Jahren)**
- Bilder von Minderjährigen zum Zweck der ästhetischen Verbesserung oder Modifikation hochzuladen oder zu generieren
- Den Dienst zur Verarbeitung von Inhalten zu verwenden, die Personen zeigen, deren geschätztes Alter unter 18 Jahren liegt
- Bei Erkennung eines minderjährigen Gesichts wird die Generierung automatisch abgelehnt
- Diese Prüfung beruht auf einer automatisierten Bildanalyse vor der Verarbeitung (Einschätzung einer scheinbaren Altersgruppe — keine biometrische Identifizierung, keine eindeutige Identifizierung der Person); wird ein Bild im normalen Ablauf vor der Verarbeitung blockiert, werden keine Credits abgebucht

**Öffentliche Persönlichkeiten und Prominente**
- Unzugestimmte Bilder von öffentlichen Persönlichkeiten, Politikern, Künstlern oder Prominenten zu erstellen
- Deepfakes zum Zweck des Identitätsbetrugs, der Diffamierung oder der politischen Manipulation zu generieren
- Bilder Dritter ohne deren ausdrückliche Zustimmung zu verwenden

**Nicht einvernehmliche intime Inhalte (NCII)**
- Nicht einvernehmliche intime oder sexualisierte Bilder realer Personen zu erstellen
- Fotos zu modifizieren, um Personen in sexuellen Situationen ohne ihre Zustimmung darzustellen

### Meldung

Um unangemessene Inhalte zu melden:
- **In-App**: 🚩 Schaltfläche in den Generierungsergebnissen
- **E-Mail**: `support@glowrate.io` — Bearbeitungszeit: 48 Arbeitsstunden
- **Notfall** (CSAM): sofortige Meldung an die zuständigen Behörden (INHOPE internationales Netzwerk)

GlowRate behält sich das Recht vor, Konten bei Verstößen sofort ohne Vorankündigung oder Erstattung zu sperren.

---

## 13. Anwendbares Recht & Gerichtsstand

Diese ANB unterliegen dem **portugiesischen Recht** (Direito português). Alle Streitigkeiten unterliegen dem **Tribunal Judicial da Comarca de Lisboa** (Portugal), vorbehaltlich zwingender Verbraucherschutzbestimmungen (die das Gericht ihres Wohnsitzes anrufen können, gemäß der Brüssel-Ia-Verordnung 1215/2012).

### 13.1 Mediation und Verbraucherarbitrage
Vor einem Rechtsstreit bemühen sich beide Parteien um eine gütliche Einigung. Der Verbraucher kann auch einen alternativen Streitbeilegungsmechanismus in Anspruch nehmen (Artikel 18 DL 24/2014 + Lei n.º 144/2015):

- **CIAB** — Centro de Informação, Mediação e Arbitragem de Conflitos de Consumo: https://www.ciab.pt/
- **CNIACC** — Centro Nacional de Informação e Arbitragem de Conflitos de Consumo: https://www.cniacc.pt/
- **Europäische Online-Streitbeilegungsplattform** (OS): https://ec.europa.eu/consumers/odr/

---

## 14. Kontakt

- **Support**: `support@glowrate.io`
- **Datenschutz / DSGVO**: `privacy@glowrate.io`
- **Impressum & Herausgeberidentität**: Fußzeile der Anwendung + Abschnitt 1 oben
