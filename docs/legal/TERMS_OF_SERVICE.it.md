# Termini di Servizio — GlowRate

**Ultimo aggiornamento: 7 luglio 2026**
**Versione: 1.4 — Pagamento web migrato a Stripe Managed Payments (Stripe = Merchant of Record, vendite «Sold through Link»)**

---

## 1. Identità dell'editore (Decreto-Lei n.º 7/2004, art. 4)

Ai sensi del **Decreto-Lei n.º 7/2004** (commercio elettronico in Portogallo), l'editore del Servizio è:

- **Operatore del Servizio**: Antoni D'Acampora (persona fisica)
- **Stabilimento**: Portogallo
- **Email di contatto**: `support@glowrate.io`
- **Email privacy**: `privacy@glowrate.io`

---

## 2. Oggetto

I presenti Termini di Servizio (di seguito «**TdS**») disciplinano l'accesso e l'utilizzo del servizio **GlowRate** (di seguito «**il Servizio**»), pubblicato da Antoni D'Acampora. Il Servizio consente il miglioramento estetico di fotografie tramite intelligenza artificiale.

L'utilizzo del Servizio implica la piena e incondizionata accettazione dei presenti TdS e dell'[Informativa sulla Privacy](./PRIVACY_POLICY.it.md).

---

## 3. Accesso al Servizio

### 3.1 Requisiti di età
Il Servizio è riservato alle persone di almeno **16 anni** (RGPD Art. 8 + Lei 58/2019 Art. 16). Gli utenti più giovani devono ottenere il consenso esplicito dei loro rappresentanti legali.

### 3.2 Creazione dell'account
La creazione di un account richiede un indirizzo email valido e una password di almeno 8 caratteri. L'utente garantisce l'esattezza delle informazioni fornite e si impegna a mantenere riservata la propria password.

### 3.3 Livello gratuito e abuso
GlowRate offre un numero limitato di crediti gratuiti alla registrazione. Qualsiasi abuso accertato (account multipli, elusione del fingerprint, script automatizzati) comporta la sospensione immediata dell'account senza rimborso.

---

## 4. Sistema di crediti

### 4.1 Natura giuridica
I crediti GlowRate sono **unità di servizio prepagate**, non monetarie, non rimborsabili salvo nei casi legali (cf. articolo 7).

### 4.2 Acquisizione dei crediti
I crediti possono essere ottenuti:
- **Gratuitamente**: 12 crediti di avvio alla registrazione (assegnazione unica)
- **Tramite gift card**: codici validi fino alla data di scadenza indicata
- **Tramite codici promozionali**: sconto sugli acquisti di crediti
- **Tramite Stripe** (pagamento web sicuro — Stripe Managed Payments): abbonamenti e acquisti di crediti boost

Per gli acquisti web, Stripe agisce come **Merchant of Record**: gli acquisti appaiono come «Sold through Link» sulla ricevuta e sull'estratto conto bancario (LINK.COM*). Stripe incassa il pagamento, emette ricevuta e fattura, calcola, riscuote e versa l'IVA applicabile, e gestisce i rimborsi e i chargeback relativi al pagamento. GlowRate resta il fornitore del Servizio e il vostro interlocutore per la sua esecuzione. È possibile gestire ordini, abbonamenti e metodi di pagamento tramite il portale clienti del Servizio o tramite link.com.

### 4.3 Consumo
Ogni operazione consuma un numero di crediti mostrato prima della conferma. Le operazioni confermate sono **definitive** salvo i casi di rimborso automatico elencati di seguito.

### 4.4 Politica di ripristino crediti e rimborso
I crediti vengono consumati quando una richiesta di generazione viene elaborata con successo.

**Ripristino automatico dei crediti** (solo guasti tecnici):
| Caso | Limite | Riferimento tecnico |
|------|--------|---------------------|
| Generazione iniziale senza alcuna variante utilizzabile consegnata (guasto tecnico) | Fino a 20 crediti | `refund_credits_sse_failure` |
| Refinement a pagamento senza risultato consegnato | Importo esattamente addebitato, fino a 80 crediti | `refund_credits_refinement` |
| Auto-Pilot: risparmio attivato dal sistema | Fino a 15 crediti | `refund_credits_autopilot` |

I risultati generati dall'IA possono variare. L'insoddisfazione relativa allo stile, alla qualità, alla somiglianza o al risultato soggettivo **non** costituisce un caso di ripristino automatico dei crediti o di rimborso.

Le operazioni che non consumano crediti, così come gli account di test o di amministrazione, non danno luogo ad alcun ripristino automatico di crediti.

I rimborsi in contanti, i rimborsi degli abbonamenti e le controversie di fatturazione eccezionali vengono esaminati caso per caso. Contattare support@glowrate.io per aprire una richiesta.

### 4.5 Validità dei crediti
I crediti si suddividono in tre categorie distinte con proprie regole di validità:

- **Crediti di avvio**: i 12 crediti concessi ai nuovi account gratuiti alla registrazione sono un'assegnazione unica. Non si rinnovano automaticamente settimanalmente o mensilmente.
- **Crediti di abbonamento**: i crediti inclusi in un abbonamento attivo sono legati al diritto dell'abbonamento. Possono essere azzerati, scadere o diventare non disponibili quando l'abbonamento termina, viene cancellato o scade.
- **Crediti boost**: i crediti acquistati separatamente (pacchetti boost) sono distinti dai crediti di avvio e di abbonamento. Possono rimanere disponibili dopo la fine di un abbonamento, soggetti alle condizioni mostrate al momento dell'acquisto e ai limiti tecnici indicati nell'applicazione.

Le corrispondenti registrazioni di transazioni finanziarie sono conservate **10 anni** (obbligo contabile portoghese — Código IRC) — vedere [Informativa sulla Privacy](./PRIVACY_POLICY.it.md) articolo 5.

### 4.6 Cancellazione dell'abbonamento e rimborsi

Gli abbonamenti possono essere cancellati tramite il percorso di cancellazione disponibile nel Servizio o presso il fornitore di pagamento (checkout / portale clienti). La cancellazione interrompe i rinnovi futuri ma non dà automaticamente diritto al rimborso del periodo di fatturazione già iniziato, salvo che la legge applicabile lo richieda o sia espressamente indicato al momento del pagamento.

Ove tecnicamente supportato, i vantaggi dell'abbonamento restano disponibili fino alla fine del periodo di fatturazione pagato dopo la cancellazione, salvo sospensione dell'account per violazione delle presenti condizioni. I crediti di abbonamento sono legati al diritto dell'abbonamento attivo e possono essere azzerati, scadere o diventare indisponibili quando l'abbonamento termina, viene cancellato, scade, viene rimborsato o viene chiuso (cfr. articolo 4.5).

Il tempo di abbonamento non utilizzato, i crediti di abbonamento non utilizzati, il mancato utilizzo del Servizio o l'insoddisfazione per i risultati generati dall'IA non danno automaticamente diritto a un rimborso in denaro proporzionale.

Gli addebiti duplicati, gli addebiti errati, i pagamenti falliti incassati per errore o altri errori di fatturazione possono essere corretti o rimborsati dopo l'esame del supporto. Le richieste eccezionali di rimborso dell'abbonamento — inclusa l'indisponibilità prolungata del Servizio che incide materialmente su un abbonamento a pagamento (cfr. articolo 9) — vengono esaminate caso per caso.

Se un account viene sospeso o chiuso per violazione delle presenti condizioni, contenuti vietati, abuso, frode, abuso di chargeback o elusione dei limiti tecnici, nessun rimborso è dovuto, salvo che la legge imperativa disponga diversamente.

I rimborsi, quando approvati, vengono elaborati tramite il metodo di pagamento originale / il fornitore di pagamento, ove tecnicamente possibile.

Nulla nel presente articolo limita i diritti imperativi del consumatore, inclusi i diritti di recesso descritti all'articolo 7.

---

## 5. Proprietà intellettuale

### 5.1 Foto originali
L'utente **conserva l'insieme dei diritti** sulle foto che carica. Caricando, dichiara di possedere tutti i diritti necessari (autore, soggetti fotografati, marchi visibili).

### 5.2 Foto migliorate
**Le immagini generate dal Servizio appartengono interamente all'utente.** GlowRate concede all'utente una licenza mondiale, perpetua, trasferibile ed esclusiva sul risultato del ritocco per qualsiasi uso personale o commerciale.

### 5.3 Riutilizzo da parte di GlowRate
GlowRate **non riutilizza mai** le foto per addestrare i propri modelli. Nessuna foto viene resa pubblica a meno che l'utente non invii esplicitamente il proprio contenuto alla coda di moderazione comunitaria (`moderation_queue`).

### 5.4 Marchio GlowRate
Il nome «GlowRate», il logo, l'identità visiva e gli elementi grafici associati rimangono di esclusiva proprietà dell'editore. Qualsiasi riproduzione non autorizzata è vietata.

---

## 6. Impegni dell'utente

L'utente si impegna a non:
- Caricare contenuti illeciti, diffamatori, pornografici, pedopornografici o che violino i diritti di terzi
- Utilizzare il Servizio per creare deepfake dannosi o per ingannare sull'identità di terzi (cf. articolo 12)
- Tentare di aggirare i limiti tecnici del Servizio (rate limit, fingerprint, RLS)
- Rivendere o redistribuire crediti o funzionalità del Servizio
- Effettuare reverse engineering o estrazione massiva di dati

Qualsiasi violazione comporta la **sospensione immediata** senza preavviso.

---

## 7. Diritto di recesso (consumatori UE — Decreto-Lei n.º 24/2014)

### 7.1 Principio (Direito de Livre Resolução)
Ai sensi dell'**articolo 10 del Decreto-Lei n.º 24/2014, del 14 febbraio** (trasposizione portoghese della Direttiva 2011/83/UE), il consumatore dispone di un **termine di 14 giorni consecutivi** per esercitare il diritto di recesso a decorrere dalla data di conclusione del contratto (acquisto di crediti, pack boost o sottoscrizione di un piano di abbonamento idoneo), senza dover motivare la propria decisione.

### 7.2 Eccezione (articolo 17 DL 24/2014)
Tuttavia, questo diritto **non si applica, o può essere ridotto proporzionalmente**, nella misura in cui crediti, crediti boost, vantaggi dell'abbonamento o servizi digitali siano già stati **forniti, utilizzati o consumati** durante il periodo di recesso, qualora l'utente abbia prestato il proprio **accordo espresso preventivo** su supporto durevole all'esecuzione immediata del Servizio e riconosciuto di perdere il diritto di recesso nella misura della prestazione effettivamente fornita.

Al momento dell'acquisto verrà proposta una casella di spunta separata:
> ☐ Richiedo l'esecuzione immediata del Servizio e riconosco di perdere il mio diritto di recesso per i crediti effettivamente consumati (articolo 17 DL 24/2014).

### 7.3 Esercizio
Per esercitare il proprio diritto, il consumatore può inviare un'email a `support@glowrate.io` o utilizzare il modulo dedicato in `Impostazioni > Aiuto`. Il rimborso avviene entro 14 giorni dal ricevimento della richiesta, tramite il mezzo di pagamento inizialmente utilizzato (articolo 12 DL 24/2014).

---

## 8. Responsabilità — IA & Allucinazioni

### 8.1 Natura non deterministica
GlowRate si avvale di modelli di intelligenza artificiale generativa (Google Gemini, modelli via Replicate). Questi modelli producono risultati **non deterministici**: la stessa immagine sorgente può generare risultati diversi ad ogni esecuzione.

### 8.2 Limiti dell'IA
Nonostante i nostri sforzi (Quantum Scoring, Biometric Locks, Identity Pass), l'IA può:
- Produrre artefatti visivi inattesi («allucinazioni»)
- Non comprendere certe istruzioni complesse
- Fallire su foto molto degradate (rumore, sfocatura estrema, sovraesposizione)
- Modificare marginalmente la fedeltà dell'identità (categoria «stylistic tolerance» in modalità Creative)

### 8.3 Esonero
GlowRate **non può essere ritenuto responsabile** di un risultato IA giudicato insoddisfacente. I rimborsi automatici (cf. articolo 4.4) coprono i casi di **guasto tecnico** (interruzione, errore API). La mera insoddisfazione estetica non dà diritto a rimborso, salvo apprezzamento discrezionale del nostro supporto.

### 8.4 Responsabilità dell'utente
L'utente rimane **il solo responsabile** di:
- L'uso che fa delle immagini generate
- Il rispetto dei diritti di terzi (modelli, marchi visibili, ecc.)
- La conformità del contenuto con le leggi applicabili (in particolare in materia di deepfake)

---

## 9. Disponibilità del Servizio

GlowRate si impegna a garantire una disponibilità 24/7 ma non garantisce l'assenza totale di interruzioni (manutenzione, guasto di terze parti Gemini/Replicate, attacco DDoS). In caso di indisponibilità prolungata (> 24h), i crediti consumati durante tale periodo vengono rimborsati su richiesta.

---

## 10. Dati personali

Il trattamento dei dati personali è disciplinato dall'[Informativa sulla Privacy](./PRIVACY_POLICY.it.md), conforme al **RGPD** e alla **Lei n.º 58/2019**. In particolare:
- L'utente può **eliminare il proprio account in qualsiasi momento** da `Profilo > Elimina il mio account` (effetto immediato su account, profilo, foto Storage — incluse le immagini associate alla cronologia, nella misura tecnicamente possibile — e marker biometrici).
- Per gli account gratuiti o inattivi, la cronologia dei ritocchi può essere eliminata automaticamente dopo **180 giorni di inattività**, e le sessioni senza risultato selezionato dopo **30 giorni** — si veda l'[Informativa sulla Privacy](./PRIVACY_POLICY.it.md) articolo 5.
- Le **registrazioni di transazioni finanziarie** vengono **anonimizzate** (identificatore utente rimosso) e conservate 10 anni per l'obbligo contabile portoghese (Código IRC).
- Il trattamento dei marker biometrici («Character Lock») è **strettamente opt-in** e revocabile in qualsiasi momento.

---

## 11. Modifiche ai TdS

GlowRate si riserva il diritto di modificare i presenti TdS. Qualsiasi modifica sostanziale viene notificata via email con un preavviso di **30 giorni**. L'utente ha poi il diritto di recedere dal proprio account senza costi se rifiuta le nuove condizioni.

---

## 12. Contenuto IA & deepfake (Art. 50 Regolamento IA 2024)

Ai sensi del Regolamento (UE) 2024/1689 («Regolamento IA»):
- Le immagini generate da GlowRate costituiscono **contenuto generato da intelligenza artificiale**
- Quando il modello sorgente applica una marcatura (watermark, SynthID Google), GlowRate preserva tale marcatura
- L'utente si impegna a non utilizzare il Servizio per creare immagini ingannevoli che rappresentino persone reali senza il loro consenso

---

## 12.1 Politica di moderazione dei contenuti

### Contenuti severamente vietati

GlowRate vieta categoricamente:

**Minori (persone di età inferiore a 18 anni)**
- Caricare o generare immagini di minori a scopo di miglioramento estetico o modifica
- Utilizzare il Servizio per elaborare contenuti che coinvolgano una persona la cui età stimata sia inferiore a 18 anni
- In caso di rilevamento di un volto di minore, la generazione viene automaticamente rifiutata
- Questa verifica si basa su un'analisi automatizzata dell'immagine prima dell'elaborazione (stima di una fascia d'età apparente — nessuna identificazione biometrica, nessuna identificazione univoca della persona); quando un'immagine viene bloccata prima dell'elaborazione nel flusso normale, nessun credito viene addebitato

**Personalità pubbliche e celebrità**
- Creare immagini non consentite di personalità pubbliche, politici, artisti o celebrità
- Generare deepfake a scopo di usurpazione d'identità, diffamazione o manipolazione politica
- Utilizzare immagini di terzi senza il loro consenso esplicito

**Contenuti intimi non consentiti (NCII)**
- Creare immagini intime o sessualizzate non consentite di persone reali (art. 226-1 C. Pen.)
- Modificare foto per rappresentare persone in situazioni sessuali senza il loro consenso

### Segnalazione

Per segnalare contenuti inappropriati:
- **In-app**: pulsante 🚩 disponibile dai risultati di generazione
- **Email**: `support@glowrate.io` — tempo di elaborazione: 48 ore lavorative
- **Urgenza** (CSAM): segnalazione immediata alle autorità competenti (CNCPO in Italia, rete internazionale INHOPE)

GlowRate si riserva il diritto di sospendere immediatamente qualsiasi account in violazione, senza preavviso né rimborso.

---

## 13. Legge applicabile e foro competente

I presenti TdS sono disciplinati dal **diritto portoghese** (Direito português). Qualsiasi controversia è sottoposta al **Tribunal Judicial da Comarca de Lisboa** (Portogallo), fatte salve le disposizioni imperative applicabili ai consumatori (che possono adire le giurisdizioni del loro domicilio, ai sensi del Regolamento Bruxelles I bis 1215/2012).

### 13.1 Mediazione e arbitrato del consumo
Prima di qualsiasi contenzioso, le parti si impegnano a ricercare una soluzione amichevole. Il consumatore può anche ricorrere a un meccanismo alternativo di risoluzione delle controversie (articolo 18 DL 24/2014 + Lei n.º 144/2015):

- **CIAB** — Centro de Informação, Mediação e Arbitragem de Conflitos de Consumo: https://www.ciab.pt/
- **CNIACC** — Centro Nacional de Informação e Arbitragem de Conflitos de Consumo: https://www.cniacc.pt/
- **Piattaforma europea di risoluzione delle controversie online** (ODR): https://ec.europa.eu/consumers/odr/

---

## 14. Contatti

- **Supporto**: `support@glowrate.io`
- **Privacy / RGPD**: `privacy@glowrate.io`
- **Note legali e identità dell'editore**: footer dell'applicazione + sezione 1 sopra
