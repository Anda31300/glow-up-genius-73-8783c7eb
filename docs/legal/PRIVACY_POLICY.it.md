# Informativa sulla Privacy — GlowRate

**Ultimo aggiornamento: 7 luglio 2026**
**Versione: 1.6 — Elaborazione dei pagamenti migrata a Stripe Managed Payments (Stripe = Merchant of Record, vendite «Sold through Link»)**

---

## 1. Identità del Titolare del Trattamento

GlowRate (di seguito «**il Servizio**») è pubblicato da:

- **Titolare del trattamento**: Antoni D'Acampora (persona fisica)
- **Stabilimento**: Portogallo
- **Email privacy**: `privacy@glowrate.io`

Il titolare del trattamento ai sensi del RGPD (Regolamento (UE) 2016/679) e della **Lei n.º 58/2019, do 8 de agosto** (legge portoghese di attuazione del RGPD) è l'editore del Servizio.

---

## 2. Dati che raccogliamo

### 2.1 Dati forniti direttamente dall'utente
- **Email**: necessaria per la creazione dell'account (Supabase Auth).
- **Nome utente**: scelto liberamente.
- **Password**: memorizzata esclusivamente in forma di hash (bcrypt via Supabase Auth) — mai in chiaro.
- **Data di nascita e paese** (facoltativi): utilizzati per adattare il contenuto e verificare la maggiore età (minimo 16 anni, ai sensi dell'Art. 8 RGPD).
- **Foto caricate**: utilizzate esclusivamente per generare un miglioramento estetico. L'utente rimane proprietario delle foto originali e delle versioni migliorate (cfr. articolo 7).

### 2.2 Dati generati automaticamente

- **Cronologia dei ritocchi** (`history`): URL della foto originale, categoria/sottocategoria, punteggio iniziale, varianti generate, punteggio finale, spiegazioni IA e metadati di punteggio. Le foto originali caricate e le immagini generate vengono archiviate in Supabase Storage; le voci della cronologia nel database Supabase.
- **Browser fingerprint**: un hash derivato da elementi del browser (canvas, user-agent, risoluzione schermo, fuso orario) per limitare gli abusi del livello gratuito. Questo identificatore non è un cookie ma è tracciante — la sua attivazione è subordinata al consenso dell'utente (cfr. articolo 8).
- **Indirizzo IP**: acquisito dalle Edge Function di Supabase per ragioni di sicurezza e registrato temporaneamente.
- **Log tecnici** (Sentry): tracce di errore inclusi percorso della richiesta e user-agent (senza corpo della richiesta sensibile — PII scrubbing attivo).
- **Controlli di sicurezza automatizzati**: ogni foto caricata può essere analizzata automaticamente prima dell'elaborazione per verificarne la conformità alle nostre condizioni d'uso — in particolare il rilevamento di immagini che sembrano raffigurare persone minorenni (sotto i 18 anni), che vengono bloccate prima di qualsiasi elaborazione. Questa analisi produce una stima categoriale (fascia d'età apparente); non crea alcun template biometrico, non identifica nessuno in modo univoco e non costituisce un'identificazione biometrica.

### 2.3 Dati biometrici aggregati e personaggi multipli (Character Lock — solo opt-in)

Se si attiva la funzione **Character Lock**, è possibile creare fino a **5 personaggi distinti** (es.: «Io», «Maria», «Papà»). Ogni personaggio è un profilo biometrico indipendente, gestito e acconsentito separatamente.

#### Marker biometrici aggregati (per personaggio, tabella `characters`)

**Tutti categoriali — ZERO embedding né template biometrici reversibili.**

- Categoria di tonalità della pelle (`detected_skin_tone`: «light», «medium», «dark»)
- Genere rilevato (`detected_gender`)
- Fascia d'età rilevata (`detected_age_group`)
- Punteggio di identità medio (`avg_identity_score`)
- Punteggio di affidabilità (`confidence_score`)
- Finestra scorrevole delle ultime 5 rilevazioni (`recent_detections`) per l'algoritmo di maggioranza

**A partire dalla versione 1.3 (Persona Sovereignty V32.8)** viene persistito un profilo fenotipico categoriale dettagliato per personaggio (colonna `markers_jsonb`):

- **Fenotipo facciale (12 dimensioni)**: forma del viso, fronte, sopracciglia, occhi, naso, labbra, zigomi, mento, mascella, pelle (Fitzpatrick I-VI + ITA + sottotono), capelli, peli facciali
- **Antropometria cefalometrica (6-8 indici categoriali)**: terzi facciali, indice bigoniale, IPD relativa, inclinazione cantale, indice nasale, piano mandibolare — sempre come valori categoriali (mai coordinate in pixel)
- **Segni distintivi (max. 10 voci)**: nei, lentiggini, cicatrici, macchie di nascita, vitiligine, tatuaggi, piercing — ciascuno con tipo + posizione relativa + dimensione
- **Morfologia corporea**: somatotipo Sheldon, rapporto spalle/fianchi, corporatura generale

> Questi dati sono completamente **categoriali e pseudonimizzati** (nessuna coordinata in pixel, nessun embedding 512D). Consentono al motore di generazione di rispettare l'identità dell'utente in modo forensico senza permettere mai un riconoscimento biometrico automatico.

#### Minimizzazione dei dati soft-cap (RGPD Art. 5(1)(c))

**Garanzia procedurale V32.8**: il sistema **smette automaticamente di raccogliere nuovi dati** quando il personaggio raggiunge **20 foto analizzate** (`SATURATION_PHOTOS = 20`).

#### Impronta estetica per personaggio (Style Matrix — non biometrica)

Ogni personaggio può essere dotato facoltativamente di un'**impronta estetica modulare** (colonna `style_matrix`), distinta dall'identità biometrica — non è un dato biometrico:

- Estetica generale (URL di riferimento + prompt di testo)
- Stile artistico
- Abbigliamento preferito, architettura/arredo/trucco
- **Ancore positive** (max. 10 tag, elementi richiesti)
- **Ancore negative** (max. 10 tag, elementi vietati)

> ⚠️ **Solo modalità creativa**: queste preferenze stilistiche vengono iniettate **esclusivamente** nella modalità «Magic Transform» (Creative). La modalità «Studio Restore» (Faithful) è ermeticamente isolata da queste impostazioni.

#### Foto di riferimento (1 per personaggio, facoltativa)

A partire dalla versione 1.2, **una foto di riferimento per personaggio** viene archiviata nello Storage cifrato Supabase quando si attiva la funzione **«Generazione da un personaggio»**. La foto è accessibile esclusivamente tramite URL firmato valido 1 ora e viene eliminata immediatamente alla cancellazione del personaggio o dell'account.

#### Cosa continuiamo a NON archiviare
- ❌ Nessun **embedding facciale** (vettore biometrico 512D)
- ❌ Nessun **template biometrico** che permetta il riconoscimento facciale automatico
- ❌ Nessuna foto di altre persone eventualmente presenti nei caricamenti

> ⚠️ **Avviso importante (Art. 9 RGPD + Lei n.º 58/2019 Art. 9)**: la categoria della tonalità della pelle può, secondo le autorità europee di protezione dei dati, rivelare l'origine etnica. La foto di riferimento costituisce anche un **dato biometrico** in senso stretto. L'insieme viene quindi trattato come **categoria speciale** ai sensi dell'Art. 9 RGPD. Il trattamento è possibile solo con il **consenso esplicito e specifico** dell'utente.

#### Diritti per personaggio
- **Rinomina / Ripristino / Eliminazione**: da `Impostazioni > Personaggi`
- **Eliminazione di un personaggio**: elimina la foto di riferimento dallo Storage + tutti i marker + rilevazioni
- **Revoca globale del consenso**: disattivare Character Lock → tutti i personaggi restano in sola lettura

### 2.4 Dati di pagamento (Stripe — pagamento web sicuro)

I pagamenti e gli abbonamenti sono gestiti tramite **Stripe** (Stripe Payments Europe, Ltd), nell'ambito del programma **Stripe Managed Payments**: Stripe agisce come **Merchant of Record** e gli acquisti appaiono come «Sold through Link» (l'estratto conto bancario mostra LINK.COM*). Stripe tratta i dati bancari, la fatturazione, l'IVA (calcolo, riscossione e versamento), i rimborsi, i chargeback e la sicurezza dei pagamenti in conformità con le proprie condizioni e informativa sulla privacy. GlowRate non raccoglie né archivia direttamente i dati bancari completi dell'utente.

GlowRate può ricevere e archiviare metadati di abbonamento e transazione trasmessi da Stripe tramite webhook, tra cui: identificatori di ordine e abbonamento, piano/variante, ciclo di fatturazione, stato dell'abbonamento, importo, valuta, data — conservati fino a **10 anni** per gli obblighi contabili portoghesi (Código IRC + Decreto Regulamentar). Per l'elaborazione dei pagamenti effettuata in qualità di Merchant of Record, Stripe agisce come titolare del trattamento autonomo. È possibile gestire ordini, abbonamenti e metodi di pagamento in qualsiasi momento tramite link.com. Informativa sulla privacy di Stripe: https://stripe.com/privacy

---

## 3. Finalità del trattamento

| Finalità | Base giuridica (Art. 6 RGPD) |
|----------|------------------------------|
| Creazione e gestione dell'account | Esecuzione del contratto (Art. 6.1.b) |
| Miglioramento foto tramite IA | Esecuzione del contratto (Art. 6.1.b) |
| Archiviazione della cronologia dei ritocchi | Esecuzione del contratto (Art. 6.1.b) |
| Character Lock — marker biometrici | Consenso esplicito (Art. 6.1.a + Art. 9.2.a + Lei 58/2019 Art. 9) |
| Sicurezza, anti-abuso, fingerprint | Legittimo interesse (Art. 6.1.f) — limitare le frodi del livello gratuito |
| Filtro di sicurezza dei contenuti (rilevamento di immagini di minori, blocco prima dell'elaborazione) | Legittimo interesse (Art. 6.1.f — protezione dei minori) + esecuzione del contratto (Art. 6.1.b — applicazione delle condizioni) |
| Pagamento (Stripe) | Esecuzione del contratto (Art. 6.1.b) |
| Statistiche di utilizzo (Analytics) | Consenso (Art. 6.1.a) — disattivabile tramite banner cookie |
| Log e debug (Sentry) | Legittimo interesse (Art. 6.1.f) |
| Obblighi contabili | Obbligo legale (Art. 6.1.c) — Código IRC + Lei 58/2019 |

---

## 4. Destinatari e sub-responsabili (Art. 28 RGPD)

I dati vengono trasferiti ai seguenti destinatari, disciplinati da accordi di trattamento (DPA) o operanti come titolari del trattamento autonomi (il caso di Stripe per il pagamento in qualità di Merchant of Record):

| Sub-responsabile | Ruolo | Ubicazione | Dati interessati | Garanzie |
|------------------|-------|-----------|-----------------|----------|
| **Supabase** | Hosting DB + Storage + Auth + Edge Functions | UE (Francoforte) | Tutti i dati | DPA Supabase + hosting UE |
| **Google Gemini** (Google LLC / Google Cloud) | Analisi visione IA + scoring + generazione prompt | USA + UE (Vertex per regione) | Foto caricate + metadati tecnici | DPA Google Cloud + Clausole Contrattuali Standard (SCC 2021/914) |
| **Replicate Inc.** | Generazione immagini via Nano Banana, FLUX 2 Max, FLUX Fill | USA | Foto caricate + prompt generati | DPA Replicate + SCC |
| **FAL Inc. (fal.ai)** | Generazione immagini fallback (Nano Banana, Flux, Kontext) | USA | Foto caricate (via URL firmata temporanea) + prompt | Trattato per inferenza IA; conservazione del fornitore soggetta a termini/DPA FAL |
| **Stripe** (Stripe Payments Europe, Ltd — Irlanda / Stripe, Inc. — USA) | Pagamento web, abbonamenti, fatturazione, IVA, rimborsi (Merchant of Record — acquisti «Sold through Link») | Irlanda + USA | Metadati abbonamento/ordine trasmessi via webhook | Informativa privacy Stripe + SCC + EU-US DPF + PCI-DSS |
| **Sentry (Functional Software, Inc.)** | Registrazione errori | USA (opzione UE disponibile) | Stack trace + metadati tecnici (PII scrubbing attivo) | DPA Sentry + SCC |
| **GitHub** (Microsoft Corp.) | Webhook di versionamento (solo admin) | USA | Nessun PII utente | DPA Microsoft + SCC |

### Trasferimenti extra-UE
I trasferimenti verso gli USA (Google, Replicate, FAL, Stripe, Sentry, GitHub) sono regolati dalle **Clausole Contrattuali Standard** (Decisione della Commissione (UE) 2021/914) e, ove applicabile, dal **Data Privacy Framework UE-USA** (https://www.dataprivacyframework.gov/).

---

## 5. Periodi di conservazione

| Dato | Durata |
|------|--------|
| Account (`auth.users` + `profiles`) | Finché l'account è attivo. Anonimizzazione dopo inattività prolungata — raccomandazione EDPB ≈ 24-36 mesi. |
| Foto originali (Storage) | Massimo 90 giorni dall'ultimo utilizzo, salvo conservazione esplicita. |
| Foto migliorate (Storage) | Massimo 365 giorni, salvo esportazione da parte dell'utente. L'eliminazione è applicata tramite controlli tecnici di conservazione, che possono includere operazioni di pulizia controllate manualmente e registrate a fini di conformità. |
| Cronologia dei ritocchi (`history`) | Finché l'account è attivo, con pulizie automatiche anticipate: le sessioni senza risultato selezionato vengono eliminate dopo 30 giorni; la cronologia degli account gratuiti/inattivi viene eliminata dopo 180 giorni di inattività; o prima, secondo la vostra preferenza di eliminazione automatica se configurata. Eliminazione a cascata alla cancellazione dell'account, nella misura tecnicamente possibile. |
| Marker biometrici (`characters`) | Finché Character Lock è attivo per quel personaggio. Eliminazione immediata alla revoca del consenso, cancellazione del personaggio o dell'account. |
| **Foto di riferimento personaggio** (Supabase Storage) | Finché il personaggio esiste. Eliminazione immediata a cascata alla cancellazione del personaggio o dell'account. |
| **Crediti utilizzabili** | **24 mesi** dall'acquisto (cfr. TdS articolo 3.5). |
| **Registrazioni di transazioni finanziarie** (`credit_transactions`: importo, data, identificatori ordine/abbonamento Stripe) | **10 anni** — obbligo contabile portoghese (Código IRC). Alla cancellazione dell'account, queste registrazioni vengono **anonimizzate** e conservate in forma pseudonimizzata (Art. 17.3.b RGPD). |
| Log tecnici Sentry | Da 30 a 90 giorni (conservazione Sentry). |
| Browser fingerprint (lato client) | Massimo 13 mesi (raccomandazione EDPB armonizzata). |
| Log interni di audit delle eliminazioni e della conservazione (audit delle purghe) | 24 mesi — utilizzati a fini di conformità, sicurezza e responsabilità; possono contenere il vostro identificativo utente. |

> **Eccezioni di conservazione**: alcuni dati possono essere conservati oltre i periodi indicati quando necessario per la prevenzione delle frodi, la sicurezza del Servizio, la gestione delle controversie o il rispetto di obblighi legali (in particolare contabili — cfr. le righe corrispondenti della tabella).

---

## 6. Sicurezza (Art. 32 RGPD)

- **Crittografia**: TLS 1.3 in transito; crittografia a riposo gestita da Supabase.
- **Autenticazione**: hashing bcrypt della password + JWT firmato per le sessioni.
- **Isolamento**: Row-Level Security (RLS) sul 100% delle tabelle contenenti dati personali.
- **Atomicità finanziaria**: operazioni sui crediti protette da `SELECT FOR UPDATE` (anti-doppio addebito).
- **Controllo degli accessi**: solo gli amministratori (`role = 'admin'`) accedono alle tabelle di amministrazione.
- **Monitoraggio**: circuit breaker e log Sentry senza acquisizione di PII dell'utente.

---

## 7. Proprietà delle immagini

- Le **foto originali caricate** restano di sua intera proprietà.
- Le **foto migliorate generate dal Servizio** sono anch'esse di sua proprietà: l'utente riceve una licenza mondiale, perpetua, trasferibile ed esclusiva sul risultato del ritocco per uso personale o commerciale.
- GlowRate **non riutilizza mai** le foto per addestrare i propri modelli né le rende pubbliche, salvo consenso esplicito tramite la coda di moderazione.

---

## 8. Cookie e tracciatori (ePrivacy + Lei n.º 41/2004)

GlowRate utilizza i seguenti tipi di tracciatori:

| Tipo | Esempi | Consenso richiesto? |
|------|--------|---------------------|
| **Strettamente necessari** | Sessione, preferenze lingua, carrello crediti | No (esenzione ePrivacy) |
| **Misurazione dell'audience** | Analytics (Google Analytics 4) | **Sì** |
| **Identificatore di tracciamento non-cookie** | Browser fingerprint (canvas + UA + schermo + fuso orario, hashato) | **Sì** |
| **Terza parte di pagamento** | Cookie Stripe (Checkout / Link) sulla pagina di pagamento ospitata | **Sì** (incluso nel consenso al pagamento) |

In qualsiasi momento è possibile:
- Accettare o rifiutare tutti o parte dei tracciatori tramite il **banner dei cookie** visualizzato alla prima visita
- Modificare la propria scelta tramite il link «Gestisci cookie» nel footer

Il consenso è memorizzato nel LocalStorage del browser (chiave `glowrate_cookie_consent`).

---

## 9. I tuoi diritti (Art. 15-22 RGPD + Lei 58/2019)

In qualsiasi momento, dal proprio account o via email a `privacy@glowrate.io`, è possibile:

| Diritto | Come esercitarlo |
|---------|-----------------|
| **Accesso** (Art. 15) | Profilo + Cronologia visibili direttamente nell'app |
| **Rettifica** (Art. 16) | Modificare il profilo in `Impostazioni` |
| **Cancellazione / Diritto all'oblio** (Art. 17) | Pulsante «Elimina il mio account e i miei dati» in `Profilo` — eliminazione immediata di: account, profilo, foto Storage, marker biometrici, cronologia. Le **registrazioni di transazioni finanziarie** vengono **anonimizzate** e conservate 10 anni per obbligo contabile portoghese (Art. 17.3.b RGPD). L'eliminazione di una singola voce della cronologia rimuove anche, nella misura tecnicamente possibile, le immagini archiviate associate. |
| **Limitazione** (Art. 18) | Su richiesta a `privacy@glowrate.io` |
| **Portabilità** (Art. 20) | Esportazione ZIP (foto) + JSON (dati) su richiesta a `privacy@glowrate.io` |
| **Opposizione** (Art. 21) | Disattivare analytics tramite banner cookie + disattivare Character Lock in `Impostazioni` |
| **Revoca del consenso** (Art. 7.3) | Banner cookie + disattivare Character Lock + eliminazione account |
| **Reclamo all'autorità di controllo** | **CNPD** — https://www.cnpd.pt/ — è possibile presentare un reclamo in qualsiasi momento. I residenti di altri Stati membri UE possono anche contattare la propria autorità nazionale (meccanismo one-stop-shop, Art. 56 RGPD). |

**Termine di risposta**: massimo 1 mese (Art. 12.3 RGPD).

---

## 10. Minori

Il Servizio è vietato ai minori di 16 anni (Art. 8 RGPD + Lei 58/2019 Art. 16). Se rileviamo che un account appartiene a un minore di 16 anni senza consenso genitoriale, l'account verrà sospeso e i dati eliminati (transazioni finanziarie anonimizzate).

---

## 11. Trasparenza sull'IA generativa (Regolamento IA 2024)

GlowRate utilizza modelli di intelligenza artificiale generativa (Google Gemini, modelli via Replicate, FAL Inc.). Ai sensi dell'articolo 50 del Regolamento (UE) 2024/1689 (Regolamento IA):
- Le immagini generate da GlowRate sono **contenuto generato da IA** e possono contenere marcature tecniche (watermark / metadati SynthID) quando il modello sorgente le genera.
- L'IA può produrre risultati inattesi o imperfetti. GlowRate non può essere ritenuto responsabile di un risultato IA giudicato insoddisfacente — vedi i Termini di Servizio.

---

## 12. Responsabile della Protezione dei Dati (RPD)

Il Responsabile della Protezione dei Dati (RPD) sarà designato non appena raggiunte le soglie previste dall'**Art. 37 RGPD** e dalla **Lei n.º 58/2019** (in particolare in caso di trattamento biometrico sistematico su larga scala). Nel frattempo, qualsiasi richiesta relativa alla protezione dei dati può essere indirizzata a `privacy@glowrate.io`.

---

## 13. Utenti internazionali

GlowRate è pubblicato dal Portogallo ed è conforme al **RGPD (UE)** e alla **Lei n.º 58/2019**. Il Servizio è accessibile in tutto il mondo.

- **Residenti UE**: i dati beneficiano pienamente delle garanzie del RGPD. **L'autorità capofila è la CNPD (Portogallo)** ai sensi del meccanismo one-stop-shop (Art. 56 RGPD).
- **Residenti nel Regno Unito**: i dati sono protetti in modo equivalente dall'**UK GDPR**. È possibile esercitare i propri diritti tramite l'**Information Commissioner's Office (ICO)** — https://ico.org.uk/.
- **Residenti in California (USA)**: si beneficia dei diritti aggiuntivi previsti dal **California Consumer Privacy Act (CCPA)**. Inviare la richiesta CCPA a `privacy@glowrate.io` con oggetto «CCPA Request».
- **Altri residenti**: i dati vengono trattati secondo gli standard del RGPD a titolo di protezione volontaria.

---

## 14. Modifiche alla presente informativa

Eventuali modifiche sostanziali saranno comunicate agli utenti attivi via email almeno 30 giorni prima dell'entrata in vigore. La versione corrente è sempre accessibile dal footer del Servizio.

---

*GlowRate — Informativa sulla Privacy v1.4 — 13 giugno 2026*
