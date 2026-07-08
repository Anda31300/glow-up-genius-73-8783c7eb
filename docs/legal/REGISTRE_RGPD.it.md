# Registro delle Attività di Trattamento — GlowRate

**Articolo 30 RGPD + Lei n.º 58/2019 — Tenuto dal Titolare del Trattamento**
**Ultimo aggiornamento: 7 luglio 2026 | Versione 1.5 — Migrazione dei pagamenti a Stripe Managed Payments (Stripe = Merchant of Record)**

---

## Identità del Titolare del Trattamento

- **Servizio**: GlowRate
- **Titolare del trattamento**: Antoni D'Acampora (persona fisica)
- **Stabilimento**: Portogallo
- **Contatto**: `privacy@glowrate.io`
- **RPD**: da designare se vengono raggiunte le soglie Art. 37 RGPD + Lei 58/2019 Art. 9. Nel frattempo: contatto tramite `privacy@glowrate.io`.
- **Rappresentante UE**: non richiesto (l'editore è stabilito nell'UE — Portogallo)
- **Autorità di controllo competente**: **CNPD** (Comissão Nacional de Proteção de Dados) — https://www.cnpd.pt/

---

## Trattamento n. 1 — Gestione degli account utente

| Campo | Valore |
|-------|--------|
| **Finalità** | Creazione dell'account, autenticazione, gestione del profilo utente |
| **Base giuridica** | Esecuzione del contratto (Art. 6.1.b RGPD) |
| **Categorie di dati** | Email, password (hashata), nome utente, lingua, data di nascita, paese |
| **Categorie di persone** | Utenti registrati |
| **Destinatari** | Editore GlowRate (interno); Supabase Inc. (sub-responsabile hosting) |
| **Trasferimenti extra-UE** | No (Supabase EU Francoforte) |
| **Durata di conservazione** | Finché l'account è attivo; anonimizzazione dopo inattività prolungata (raccomandazione EDPB ≈ 24-36 mesi). |
| **Misure di sicurezza** | TLS 1.3, hash bcrypt, RLS PostgreSQL, JWT firmato |

---

## Trattamento n. 2 — Miglioramento di foto tramite IA

| Campo | Valore |
|-------|--------|
| **Finalità** | Generazione di versioni migliorate delle foto caricate |
| **Base giuridica** | Esecuzione del contratto (Art. 6.1.b RGPD) |
| **Categorie di dati** | Foto caricate, prompt generati, punteggi quantum |
| **Categorie di persone** | Utenti registrati |
| **Destinatari** | Google LLC (Gemini); Replicate Inc. (Nano Banana, FLUX); FAL Inc. fal.ai (fallback generazione); Supabase (Storage) |
| **Trasferimenti extra-UE** | Sì — USA (Google US, Replicate US, FAL US) |
| **Garanzie di trasferimento** | Clausole Contrattuali Standard (SCC 2021/914); EU-US Data Privacy Framework ove applicabile |
| **Durata di conservazione** | Foto originali: max. 90 giorni; Foto migliorate: max. 365 giorni (eliminazione applicata tramite controlli tecnici di conservazione, che attualmente includono operazioni di pulizia controllate manualmente e sottoposte ad audit, in attesa dell'automazione completa); Cronologia: pulizie automatiche anticipate — sessioni senza risultato selezionato dopo 30 giorni, account gratuiti/inattivi dopo 180 giorni di inattività, o preferenza utente `auto_delete_days` (misura di minimizzazione, Art. 5.1.c); eliminazione a cascata alla cancellazione dell'account. L'eliminazione è attivata a livello applicativo; i backup e le regole di ciclo di vita di Supabase possono prolungare la conservazione a livello infrastrutturale. |
| **Misure di sicurezza** | TLS 1.3 in transito; crittografia a riposo Supabase; RLS sulla tabella `history`; nessun riutilizzo per addestramento. **Conservazione applicata tramite**: purga automatica giornaliera della cronologia (pg_cron → `purge_expired_history`, con funzione di anteprima in sola lettura `purge_expired_history_preview`); pulizia dello Storage in modalità dry-run per impostazione predefinita, esecuzione distruttiva solo manuale sotto autorizzazione forte (service-role + secret) — **nessuna eliminazione automatizzata dello Storage**; log di audit delle eliminazioni (`data_purge_audit`) a fini di responsabilità (conservato 24 mesi). |

---

## Trattamento n. 3 — Character Lock multi-personaggio (marker biometrici + foto di riferimento)

| Campo | Valore |
|-------|--------|
| **Finalità** | Preservazione dell'identità visiva tra sessioni di ritocco + generazione di nuove immagini dal profilo di un personaggio (Magic Transform B.2) |
| **Base giuridica** | **Consenso esplicito e specifico per personaggio** (Art. 6.1.a + Art. 9.2.a RGPD + Lei 58/2019 Art. 9 — dato sensibile) |
| **Categorie di dati** | (1) Marker aggregati per personaggio: tonalità della pelle, genere, fascia d'età, punteggio di identità, finestra scorrevole delle ultime 5 rilevazioni; (2) **Foto di riferimento** per personaggio (1 foto, auto/user override); (3) URL di riferimento di stile e prompt di testo (opzionale) |
| **Dato sensibile Art. 9** | **SÌ — doppia sensibilità**: la tonalità della pelle può rivelare l'origine etnica E la foto di riferimento è un dato biometrico in senso stretto |
| **Categorie di persone** | Utenti registrati che hanno esplicitamente attivato Character Lock per almeno un personaggio (`gdpr_consent_given = true` in `characters`) |
| **Limite per utente** | 5 personaggi massimo |
| **Destinatari** | Editore GlowRate (interno); Supabase (hosting DB + Storage cifrato); Google Gemini + Replicate + FAL Inc. (analisi + generazione, foto di riferimento trasmessa via URL firmata durante l'inferenza) |
| **Trasferimenti extra-UE** | Sì — la foto di riferimento transita per Google US (Gemini), Replicate US e FAL US durante le generazioni «da personaggio» e sinergia. Coperti da SCC 2021/914 + EU-US DPF |
| **Durata di conservazione** | Finché il personaggio esiste E Character Lock è attivo per quel personaggio; eliminazione immediata (Storage + DB a cascata) alla revoca del consenso, cancellazione del personaggio o dell'account |
| **Misure di sicurezza** | RLS rigorosa (`auth.uid() = user_id` su `characters` + RLS bucket Storage privato); **nessun embedding facciale** archiviato; URL firmata 1h per accesso alla foto di riferimento; consenso con timestamp per personaggio (`gdpr_consent_date`); modalità maggioranza window=5; Anti-Drift Guard universale (cambio di genere + salto di età radicale bloccati) |
| **DPIA** | **Rinforzata** — DPIA formale raccomandata prima della produzione pubblica per l'archiviazione della foto di riferimento (Art. 9 stretto). RPD obbligatorio se scale > 1000 utenti attivi con Character Lock + foto di riferimento (Lei 58/2019 Art. 9) |

---

## Trattamento n. 4 — Pagamento, abbonamenti e fatturazione (Stripe)

| Campo | Valore |
|-------|--------|
| **Finalità** | Acquisto di crediti e gestione degli abbonamenti tramite Stripe Managed Payments (Stripe = Merchant of Record, vendite «Sold through Link») |
| **Base giuridica** | Esecuzione del contratto (Art. 6.1.b); Obbligo legale (Art. 6.1.c) per la conservazione contabile |
| **Categorie di dati** | Identificatori di ordine e abbonamento Stripe, piano/variante, ciclo di fatturazione, stato, importo, valuta, data (nessun numero di carta archiviato in GlowRate) |
| **Categorie di persone** | Utenti che hanno effettuato un acquisto o sottoscritto un abbonamento |
| **Destinatari** | Stripe (Stripe Payments Europe, Ltd — IE / Stripe, Inc. — US) — Merchant of Record via Link: gestisce carte, IVA (calcolo, riscossione, versamento), rimborsi, chargeback, operando come titolare del trattamento autonomo; Autoridade Tributária e Aduaneira in caso di controllo |
| **Trasferimenti extra-UE** | Sì — Stripe, Inc. US (SCC 2021/914 + EU-US DPF) |
| **Durata di conservazione** | **10 anni** (obbligo contabile portoghese — Código IRC + Decreto Regulamentar). Alla cancellazione dell'account: anonimizzazione (collegamento `user_id` rimosso) e conservazione pseudonimizzata per questa obbligazione legale (Art. 17.3.b RGPD). |
| **Misure di sicurezza** | PCI-DSS compliance in Stripe; nessun dato di carta archiviato in GlowRate; webhook firmati Stripe (verifica della firma) |

---

## Trattamento n. 5 — Sicurezza, anti-abuso, fingerprint

| Campo | Valore |
|-------|--------|
| **Finalità** | Limitazione delle frodi del livello gratuito, prevenzione degli abusi |
| **Base giuridica** | Legittimo interesse (Art. 6.1.f); Consenso (Art. 6.1.a) per il browser fingerprint |
| **Categorie di dati** | Indirizzo IP (transitorio), user agent, browser fingerprint hashato (canvas + UA + schermo + fuso orario) |
| **Categorie di persone** | Tutti i visitatori e gli utenti |
| **Destinatari** | Editore GlowRate; Sentry (log) |
| **Trasferimenti extra-UE** | Sentry US (SCC) |
| **Durata di conservazione** | IP: log Edge Functions Supabase ~30 giorni; Fingerprint LocalStorage: max. 13 mesi |
| **Misure di sicurezza** | Hash djb2 del fingerprint (non reversibile), PII scrubbing Sentry, header `X-Device-FP` solo lato server |

---

## Trattamento n. 6 — Misurazione dell'audience (Analytics)

| Campo | Valore |
|-------|--------|
| **Finalità** | Statistiche di utilizzo, miglioramento UX |
| **Base giuridica** | Consenso (Art. 6.1.a — Lei n.º 41/2004 Art. 5 + EDPB Guidelines 03/2022) |
| **Categorie di dati** | Eventi anonimizzati (`glow_up_start`, `variant_selected`, `refine_clicked`), percorso UI, durata della sessione |
| **Categorie di persone** | Utenti che hanno acconsentito tramite il banner dei cookie |
| **Destinatari** | Google Analytics 4 (Google LLC) |
| **Trasferimenti extra-UE** | Sì — USA (SCC + DPF) |
| **Durata di conservazione** | 14 mesi (impostazione predefinita GA4) |
| **Misure di sicurezza** | Anonimizzazione IP attivata; nessun identificatore diretto inviato; caricamento condizionato al consenso |

---

## Trattamento n. 7 — Log tecnici e debugging

| Campo | Valore |
|-------|--------|
| **Finalità** | Rilevamento e correzione di incidenti tecnici |
| **Base giuridica** | Legittimo interesse (Art. 6.1.f) |
| **Categorie di dati** | Stack trace, percorso della richiesta, user agent, codice di errore (senza corpo della richiesta sensibile) |
| **Categorie di persone** | Tutti gli utenti in caso di errore applicativo |
| **Destinatari** | Sentry (Functional Software, Inc.) |
| **Trasferimenti extra-UE** | Sì — USA (SCC) |
| **Durata di conservazione** | Da 30 a 90 giorni (conservazione Sentry) |
| **Misure di sicurezza** | PII scrubbing attivo (`beforeSend` filtra email, token, IP in chiaro) |

---

## Trattamento n. 8 — Moderazione comunitaria (opt-in)

| Campo | Valore |
|-------|--------|
| **Finalità** | Validazione manuale di contenuti inviati dagli utenti |
| **Base giuridica** | Consenso (Art. 6.1.a) — invio volontario a `moderation_queue` |
| **Categorie di dati** | Foto inviate, categoria, motivo del rifiuto ove applicabile |
| **Destinatari** | Moderatori (admin GlowRate) |
| **Trasferimenti extra-UE** | No |
| **Durata di conservazione** | 30 giorni dopo stato `approved`; immediata se `rejected`; a cascata alla cancellazione dell'account |
| **Misure di sicurezza** | RLS utente/admin; log di moderazione con timestamp |

---

## Trattamento n. 9 — Filtro di sicurezza dei contenuti (rilevamento di immagini di minori)

| Campo | Valore |
|-------|--------|
| **Finalità** | Analisi automatizzata di ogni foto caricata, prima dell'elaborazione, per applicare il divieto di immagini raffiguranti minori (sotto i 18 anni), proteggere i minori e far rispettare le condizioni |
| **Base giuridica** | Legittimo interesse (Art. 6.1.f — protezione dei minori, prevenzione degli abusi); esecuzione del contratto (Art. 6.1.b — applicazione delle condizioni) |
| **Categorie di dati** | Foto caricata; risultato dell'analisi di sicurezza (stima categoriale della fascia d'età apparente). **Nessun template biometrico, nessuna identificazione univoca della persona — non si tratta di un'identificazione biometrica** |
| **Categorie di persone** | Utenti che caricano foto |
| **Destinatari** | Google LLC (Gemini — analisi visiva); Supabase (infrastruttura) |
| **Trasferimenti extra-UE** | Sì — Google US (CCT 2021/914 + EU-US DPF ove applicabile) |
| **Durata di conservazione** | Il risultato del filtro è legato all'analisi interessata; non viene costituito alcun profilo di sicurezza dedicato. Nel flusso normale, le immagini bloccate prima dell'elaborazione non vengono conservate nella cronologia e nessun credito viene addebitato |
| **Misure di sicurezza** | Blocco prima dell'elaborazione e prima dell'addebito dei crediti nel flusso normale; salvaguardia difensiva lato server al momento della generazione; messaggi neutri presentati all'utente |

---

## Sintesi — Matrice dei trasferimenti extra-UE

| Sub-responsabile | Paese | Dati | Garanzia |
|------------------|-------|------|----------|
| Google LLC (Gemini) | US (+EU Vertex) | Foto + metadati | DPA Google + SCC 2021/914 + DPF |
| Replicate Inc. | US | Foto + prompt | DPA Replicate + SCC |
| FAL Inc. (fal.ai) | US | Foto (URL firmata temp.) + prompt | SCC applicabili |
| Stripe, Inc. (via Stripe Payments Europe, Ltd — IE) | US | Identificatori abbonamento/ordine + importo | Informativa privacy Stripe + SCC + EU-US DPF + PCI-DSS |
| Sentry | US (opzione EU) | Log tecnici | DPA Sentry + SCC |
| Microsoft (GitHub) | US | Webhook admin (nessun PII utente) | DPA Microsoft + SCC |
| Supabase | EU (Francoforte) | Tutti i dati | DPA Supabase + hosting EU |

---

## Procedura in caso di violazione dei dati (Art. 33-34 RGPD + Lei 58/2019 Art. 26)

1. **Rilevamento**: avvisi Sentry + monitoraggio Supabase + segnalazione utente
2. **Valutazione**: team tecnico entro 12h per qualificare il rischio (basso / medio / alto)
3. **Notifica CNPD**: entro 72h se rischio per diritti e libertà — modulo online https://www.cnpd.pt/comunicar-violacao/
4. **Notifica agli utenti**: senza indugio se rischio elevato
5. **Documentazione**: aggiunta al registro interno degli incidenti
