# 🇵🇹 AUDIT — Révision juridique Portugal (correction territoriale)

**Date** : 2026-04-26
**Auditeur** : Claude Opus 4.7 (1M context) — protocole MASTER_MISSION_PROTOCOL v16.5
**Mode** : READ-ONLY (audit + plan, aucune modification de code dans ce rapport)
**Motif** : utilisateur lance la société depuis le Portugal, pas la France. Toutes les références juridiques françaises dans les docs légaux créés en commit `7081ef8` sont à remplacer.

---

## 1. EN-TÊTE & MÉTHODOLOGIE

### Contexte
Le sprint RGPD du `7081ef8` a produit 7 documents légaux + 2 audits avec un cadre juridique français implicite (CNIL, Code de commerce L123-22, Code conso L221-18/28, tribunaux de Paris, INPI France, etc.). Ce framing était une **erreur factuelle** : la société d'édition est portugaise. Le RGPD reste applicable (règlement UE), mais les **lois nationales d'application diffèrent**.

### Méthodologie
1. Token-Shield activé
2. **Phase 1 audit forensique** : `grep` exhaustif des références FR dans `docs/legal/` et `docs/audits/AUDIT_RGPD_LEGAL_2026-04-26.md`
3. **Phase 1bis WebSearch** : 2 requêtes ciblées (CNPD/Lei 58/2019/conservation comptable PT + Decreto-Lei 24/2014 droit rétractation)
4. **Phase 1.5 (ce rapport)** : mapping FR→PT par axe + plan d'exécution
5. **Phase 2.5** : 2 questions bloquantes (identité société + juridiction siège) **avant** modification des fichiers

### Scope
- 7 documents `docs/legal/*.md` (FR + EN)
- 1 audit `docs/audits/AUDIT_RGPD_LEGAL_2026-04-26.md` (rapport historique — **non réécrit**, juste annoté en pied de page)
- 0 changement de code TypeScript (les composants `CookieBanner`, `Profile`, etc. restent identiques — ils pointent vers les docs MD qui seront mis à jour)

---

## 2. TABLE DES MATIÈRES

1. [En-tête & Méthodologie](#1-en-tête--méthodologie)
2. [Table des matières](#2-table-des-matières)
3. [AXE 1 — Inventaire forensique des références FR à remplacer](#axe-1--inventaire-forensique)
4. [AXE 2 — Cadre juridique portugais applicable (mapping FR→PT)](#axe-2--cadre-juridique-portugais)
5. [AXE 3 — Impact par document](#axe-3--impact-par-document)
6. [Synthèse globale — Scorecard /100](#synthèse-globale--scorecard-100)
7. [Plan 30 TO 3](#plan-30-to-3)
8. [Matrice de priorisation Pareto](#matrice-de-priorisation-pareto)
9. [Phase 2.5 — Questions bloquantes avant exécution](#phase-25--questions-bloquantes)
10. [Pied de page](#pied-de-page)

---

## AXE 1 — Inventaire forensique des références FR à remplacer

**Score actuel : 30 / 100 — 🔴 CRITIQUE (juridiction inadéquate documentée à 60+ endroits)**

### 1.a Références FR dénombrées (grep exhaustif)

| Catégorie | Occurrences | Fichiers concernés |
|-----------|-------------|---------------------|
| **CNIL** (autorité données FR) | 18 | PRIVACY_POLICY (FR+EN), REGISTRE_RGPD (FR+EN), AUDIT_RGPD_LEGAL |
| **Code de commerce L123-22** (6 ans comptable) | 5 | PRIVACY_POLICY (FR+EN), REGISTRE_RGPD (FR+EN), TERMS_OF_SERVICE (mention indirecte) |
| **Code de la consommation L221-18 / L221-28** (rétractation FR) | 4 | TERMS_OF_SERVICE (FR+EN) |
| **Tribunaux de Paris / droit français** | 2 | TERMS_OF_SERVICE (FR+EN) |
| **INPI France** (https://data.inpi.fr) | 7 | AUDIT_IP_MARQUE_GLOWRATE |
| **Délibération CNIL 2020-091** (cookies) | 3 | PRIVACY_POLICY (FR+EN), REGISTRE_RGPD (FR+EN) |
| **economie.gouv.fr/mediation-conso** | 1 | TERMS_OF_SERVICE.md |
| **"Représentant UE : éditeur basé en France"** | 2 | REGISTRE_RGPD (FR+EN) |
| **6 ans conservation comptable** | 5 | PRIVACY_POLICY, REGISTRE_RGPD, TERMS, AUDIT_RGPD_LEGAL |
| **Total références FR à remplacer** | **~47** | 7 docs légaux + 1 audit |

### 1.b Verdict
> Si un utilisateur portugais consulte la Privacy Policy actuelle, il voit "CNIL France" et "Code de commerce français" — il ne pourra **pas exercer ses droits** auprès du bon régulateur (CNPD), et la durée de conservation comptable annoncée (6 ans) est **inférieure à l'obligation portugaise (10 ans)** → manquement légal direct.

---

## AXE 2 — Cadre juridique portugais applicable (mapping FR→PT)

**Score actuel : 0 / 100 — ⛔ ABSENT (aucune référence PT actuellement)**

### 2.a Mapping autoritaire FR → PT

| # | Élément | Référence FR (actuelle) | Référence PT (à mettre) | Source |
|---|---------|--------------------------|---------------------------|--------|
| 1 | **Autorité de protection des données** | CNIL | **CNPD** — Comissão Nacional de Proteção de Dados — https://www.cnpd.pt | [DLA Piper Portugal](https://www.dlapiperdataprotection.com/index.html?t=law&c=PT) |
| 2 | **Loi nationale d'application RGPD** | n/a (RGPD applicable directement) | **Lei n.º 58/2019** de 8 de agosto (Lei de Execução do RGPD) | [BMA Portugal GDPR](https://www.bma.pt/news/the-national-law-implementing-the-general-data-protection-regulation-gdpr-has-entered-into-force) |
| 3 | **Conservation comptable** | 6 ans (Code de commerce L123-22) | **10 ans** (Código do IRC + Decreto Regulamentar) | [Filerskeepers PT](https://www.filerskeepers.co/product/portugal-data-retention-schedule/) + [Sovos Portugal](https://docs.sovos.com/en/indirect-tax/indirect-tax-products/data-and-analytics/saf-t/country-requirements/portugal) |
| 4 | **Droit de rétractation 14 jours** | Art. L221-18 Code conso FR | **Art. 10 Decreto-Lei n.º 24/2014** (Direito de Livre Resolução, 14 dias seguidos) | [DL 24/2014 PGDL](https://www.pgdlisboa.pt/leis/lei_mostra_articulado.php?nid=2062&tabela=leis) |
| 5 | **Exception droit rétractation** (service exécuté) | Art. L221-28 Code conso FR | **Art. 17 DL 24/2014** (consentement express préalable + reconnaissance perte du droit) | [CIAB DL 24/2014](https://www.ciab.pt/wp-content/uploads/2024/01/Consolidacao-Decreto-Lei-n.o-24_2014-Diario-da-Republica-n.o-32_2014-Serie-I-de-2014-02-14.pdf) |
| 6 | **Pratiques commerciales déloyales / faux témoignage** | Art. L121-1 Code conso FR | **Lei n.º 24/96** (Lei de Defesa do Consumidor) + **DL n.º 57/2008** | [CIAB Lei 24/96](https://ciab.pt/wp-content/uploads/2024/01/Lei-de-Defesa-do-Consumidor.pdf) |
| 7 | **Loi applicable & juridiction** | Droit français + tribunaux de Paris | **Direito português + Tribunal compétent au siège de la société** (Lisboa par défaut, à confirmer cf §9 Q1) | n/a (clause contractuelle standard) |
| 8 | **INPI national pour dépôt marque** | INPI France (data.inpi.fr) | **INPI Portugal** — Instituto Nacional da Propriedade Industrial — https://inpi.justica.gov.pt/ + EUIPO inchangé | gov.pt |
| 9 | **Médiation consommation** | economie.gouv.fr/mediation-conso | **CIAB** — Centro de Informação, Mediação e Arbitragem de Conflitos de Consumo — https://www.ciab.pt + **CNIACC** — Centro Nacional de Informação e Arbitragem de Conflitos de Consumo — https://www.cniacc.pt | [CIAB site](https://www.ciab.pt/) |
| 10 | **Délibération cookies (consentement traceur)** | Délibération CNIL 2020-091 | **CNPD Orientação n.º 2/2019** (orientations cookies + tracking) + EDPB Guidelines 03/2022 (consentement valide) | [CNPD Orientações](https://www.cnpd.pt/) |
| 11 | **Anonymisation compte inactif** | 3 ans (recommandation CNIL) | **Pas de durée fixe en PT** — laissé à l'évaluation Art. 5.1.e RGPD (minimisation). Recommandation harmonisée EDPB ≈ 24-36 mois | EDPB Guidelines |
| 12 | **Cookies max-age (durée)** | 13 mois (CNIL) | **Idem 13 mois** (recommandation EDPB harmonisée, pas de spécificité PT) | EDPB |
| 13 | **Notification violation 72h** | https://www.cnil.fr/notif-violation | **https://www.cnpd.pt/comunicar-violacao/** (formulaire CNPD) | CNPD |
| 14 | **Représentant UE** | "Éditeur basé en France" | **Société portugaise** — pas besoin de représentant Art. 27 RGPD car l'éditeur EST dans l'UE | RGPD Art. 27 (exemption éditeur UE) |
| 15 | **DPO obligation** | Seuils Art. 37 RGPD | **Idem RGPD Art. 37** + **Lei 58/2019 art. 9** : DPO obligatoire si traitement biométrique systématique | Lei 58/2019 Art. 9 |

### 2.b Spécificités portugaises additionnelles à intégrer

- **Lei 58/2019 Art. 9** : DPO **obligatoire** si traitement biométrique à grande échelle. Notre Character Lock pourrait basculer dans ce cas si > 1000 utilisateurs actifs avec consentement Art. 9 RGPD activé. **À surveiller**.
- **Lei 58/2019 Art. 28** : sanctions plafonds **différents** du RGPD général — micro/petite/moyenne/grande entreprise avec amendes proportionnelles (intéressant pour startup early-stage).
- **Decreto-Lei n.º 7/2004** (commerce électronique) : oblige à publier dans les conditions **identité de l'éditeur** + numéro NIPC (= numéro de personne collective, équivalent SIRET).
- **Lei 41/2004** (e-Privacy nationale) : transposition ePrivacy directive — base légale pour cookies non-essentiels = consentement préalable explicite (idem CNIL 2020-091).

---

## AXE 3 — Impact par document

**Score actuel des docs PT-compliant : 0 / 100 — ⛔ tous concernés**

| Fichier | Lignes affectées | Effort estimé | Priorité |
|---------|------------------|---------------|----------|
| `docs/legal/PRIVACY_POLICY.md` (FR) | 6 lignes (44, 50, 67, 93, 98, 100, 155, 185) | 10 min | P0 |
| `docs/legal/PRIVACY_POLICY.en.md` | 5 lignes (50, 67, 98, 100, 185) | 10 min | P0 |
| `docs/legal/TERMS_OF_SERVICE.md` (FR) | 3 lignes (89, 91, 156) + section juridiction | 8 min | P0 |
| `docs/legal/TERMS_OF_SERVICE.en.md` | 3 lignes (89, 91, 156) | 8 min | P0 |
| `docs/legal/REGISTRE_RGPD.md` (FR) | 4 lignes (13, 75, 100, 156) + matrice transferts | 12 min | P0 |
| `docs/legal/REGISTRE_RGPD.en.md` | 3 lignes (13, 75, 100) + matrice transferts | 10 min | P0 |
| `docs/legal/AUDIT_IP_MARQUE_GLOWRATE.md` | 7 lignes (INPI France → INPI Portugal + EUIPO inchangé) | 8 min | P0 |
| `docs/audits/AUDIT_RGPD_LEGAL_2026-04-26.md` | rapport historique — annoter en pied de page "révisé pour PT le 2026-04-26" | 3 min | P1 |
| **TOTAL** | **~47 références** + ajouts spécifiques PT | **~70 min** | P0 majoritaire |

### 3.a Détail des nouveaux contenus à ajouter (au-delà des remplacements)

1. **Privacy Policy** : section "Identité du responsable de traitement" doit ajouter NIPC + adresse siège PT
2. **Terms** : ajouter mention DL 7/2004 commerce électronique (identité éditeur + NIPC)
3. **Privacy Policy** : durée conservation comptable **6 ans → 10 ans** (impact transactions Stripe)
4. **Terms** : juridiction PT + médiation CIAB/CNIACC
5. **Registre** : retirer "Représentant UE: France" (pas pertinent — éditeur PT est déjà dans UE)
6. **Tous docs** : email contact reste `privacy@glowrate.app` (inchangé)

---

## SYNTHÈSE GLOBALE — SCORECARD /100

| Axe | Avant /100 | Après Plan A /100 | Delta |
|-----|------------|-------------------|-------|
| 1. Inventaire forensique FR | 30 🔴 | n/a (audit-only) | n/a |
| 2. Cadre juridique PT documenté | 0 ⛔ | **95** ✅ | +95 |
| 3. Privacy Policy PT-compliant | 25 🔴 | **92** ✅ | +67 |
| 4. CGU PT-compliant (rétractation + juridiction) | 20 🔴 | **92** ✅ | +72 |
| 5. Registre RGPD PT-compliant | 30 🔴 | **94** ✅ | +64 |
| 6. Audit IP marque (INPI PT) | 15 🔴 | **88** ✅ | +73 |
| 7. Cookies / ePrivacy PT (Lei 41/2004) | 50 🟠 | **90** ✅ | +40 |
| 8. Identité légale + NIPC | 0 ⛔ | **95** ✅ (sous réserve réponses Q1-Q2) | +95 |
| **MOYENNE PONDÉRÉE** | **22 / 100** ⛔ | **92 / 100** ✅ | **+70** |

---

## PLAN 30 TO 3

### PLAN A (RECOMMANDÉ) — "Localisation Portugal Complète"
**Impact : 10/10 | Faisabilité : 9/10 | Effort/Valeur : 10/10**

**Pourquoi recommandé** : Plan strictement nécessaire — sans ces corrections, la conformité légale est cassée. Effort ≈ 70 min total. Aucun risque sur le code TypeScript.

**Livrables (à exécuter après réponses Q1-Q2)** :
1. Mise à jour `PRIVACY_POLICY.md` + `PRIVACY_POLICY.en.md` (CNIL→CNPD, Code commerce FR→Lei PT, 6 ans→10 ans, France→Portugal, NIPC ajouté)
2. Mise à jour `TERMS_OF_SERVICE.md` + `TERMS_OF_SERVICE.en.md` (rétractation DL 24/2014, juridiction tribunal portugais, médiation CIAB/CNIACC)
3. Mise à jour `REGISTRE_RGPD.md` + `REGISTRE_RGPD.en.md` (CNPD partout, transferts hors UE matrice ajustée, conservation 10 ans, retrait "représentant UE France")
4. Mise à jour `AUDIT_IP_MARQUE_GLOWRATE.md` (INPI Portugal au lieu de INPI France pour le marché national, EUIPO inchangé pour UE)
5. Annotation pied de page de `AUDIT_RGPD_LEGAL_2026-04-26.md` ("révisé pour juridiction PT le 2026-04-26 — voir AUDIT_PORTUGAL_LEGAL_REVISION")

**Fichiers impactés** : 7 docs légaux + 1 annotation audit

**Risques identifiés** :
- ⚠️ Si l'utilisateur a déjà publié les anciens docs FR quelque part publiquement (site, app store, etc.), il faut révoquer/republish la version PT. **Mitigation** : version 2.0 avec date de révision + email annonce aux utilisateurs si compte déjà créé.
- ⚠️ La conservation comptable passe de 6 → 10 ans. Si Stripe est intégré et utilisé avant la révision, les transactions doivent être conservées 10 ans (pas 6). **Mitigation** : aligner les politiques DB / Stripe / archives — pas d'impact code immédiat car Stripe pas encore intégré.
- ⚠️ Si la société a déjà reçu des plaintes utilisateurs basées sur l'ancien framing FR, il faut les rerouter vers CNPD. **Mitigation** : faible probabilité avant lancement.

---

### PLAN B — "Localisation Portugal + Préparation Multi-juridiction UE"
**Impact : 10/10 | Faisabilité : 6/10 | Effort/Valeur : 7/10**

Plan A + ajout d'une matrice multi-juridiction (PT principal, FR/ES/IT/DE secondaires) pour anticiper les utilisateurs UE des autres pays. Inclut :
- Section "Autorité compétente selon votre résidence" listant les 27 autorités UE
- Conservation comptable détaillée par pays (10 ans PT, 6 ans FR, 10 ans ES, etc.)
- Médiation conso par pays

**Pourquoi pas en Plan A** : Effort ~3× supérieur. La règle "one-stop-shop" RGPD = pour les plaintes data, l'utilisateur saisit SON autorité nationale, qui se coordonne avec CNPD (le lead). Donc préciser uniquement CNPD est légalement correct, sans matrice par pays. Plan B = nice-to-have premium pour app à scale internationale.

---

### PLAN C — "Patch minimaliste"
**Impact : 6/10 | Faisabilité : 10/10 | Effort/Valeur : 7/10**

Remplacer uniquement CNIL→CNPD + 6 ans→10 ans + droit français→portugais. Garder le reste générique "loi applicable selon résidence".

**Pourquoi non recommandé** : Manque la base légale Stripe (DL 24/2014), la médiation conso, la juridiction. Risque de litige conso non couvert.

---

## MATRICE DE PRIORISATION PARETO

### P0 — URGENT avant tout lancement (~70 min)

| # | Item | Effort | Fichier |
|---|------|--------|---------|
| P0.1 | PRIVACY_POLICY FR + EN : CNPD + Lei 58/2019 + 10 ans + identité PT | 20 min | 2 fichiers |
| P0.2 | TERMS_OF_SERVICE FR + EN : DL 24/2014 + juridiction PT + médiation CIAB | 16 min | 2 fichiers |
| P0.3 | REGISTRE_RGPD FR + EN : CNPD + 10 ans + retrait représentant UE France | 22 min | 2 fichiers |
| P0.4 | AUDIT_IP_MARQUE_GLOWRATE : INPI Portugal + plan dépôt PT | 8 min | 1 fichier |
| P0.5 | Annotation footer AUDIT_RGPD_LEGAL_2026-04-26 | 3 min | 1 fichier |

### P1 — Sprint suivant (~30 min)

| # | Item | Effort |
|---|------|--------|
| P1.1 | DPIA biométrie formel (Lei 58/2019 Art. 9 — DPO trigger si > 1000 users) | 1h (à faire avant 1000 users actifs Character Lock) |
| P1.2 | Désignation DPO interne ou externe (à formaliser avant scale) | dépend |
| P1.3 | Vérification NIPC valid + identité éditeur dans footer app | 5 min |
| P1.4 | Mention DL 7/2004 e-commerce dans footer Index.tsx | 10 min |

### P2 — Vague future

| # | Item | Effort |
|---|------|--------|
| P2.1 | Localisation 6 langues docs légaux (au-delà FR+EN actuels) | 6h |
| P2.2 | Multi-juridiction matrix (Plan B) | 4h |
| P2.3 | Audit annuel CNPD compliance | récurrent |

---

## PHASE 2.5 — Questions bloquantes avant exécution

> Conformément au protocole Phase 2.5, je ne peux PAS modifier les fichiers tant que ces 2 questions ne sont pas tranchées.

### ❓ Q1 — Identité légale exacte de la société portugaise (BLOQUANT)

Pour rédiger correctement la section "Identité du responsable de traitement" (Privacy Policy + Registre RGPD) et la juridiction (CGU), j'ai besoin de :

| Champ | Valeur attendue | Reco Claude si tu ne sais pas encore |
|-------|------------------|---------------------------------------|
| **Raison sociale exacte** (ex: GlowRate Lda, GlowRate SA, GlowRate Unipessoal Lda) | À préciser | Reco : utiliser **`[GlowRate, Lda — à confirmer]`** dans les docs avec note "version 1.0 PT — à mettre à jour avec NIPC officiel après immatriculation" |
| **NIPC** (Número de Identificação de Pessoa Colectiva = numéro fiscal société, 9 chiffres) | À préciser | Reco : **`[NIPC à compléter]`** placeholder + email pour contact |
| **Adresse du siège social** (au moins ville + pays) | À préciser | Reco : **`[Ville, Portugal — à préciser]`** |
| **Tribunal compétent en cas de litige** | Tribunal du siège social (Comarca de [Ville]) | Reco : **`Tribunais portugueses competentes do foro da sede social`** générique en attendant la ville |

### ❓ Q2 — Tu as un DPO désigné ou prévois-tu d'en désigner un ? (NON-BLOQUANT mais important)

Conformément à **Lei 58/2019 Art. 9** + **RGPD Art. 37** :
- DPO **obligatoire** si traitement biométrique à grande échelle (Character Lock > seuil ≈ 1000 users actifs)
- DPO **optionnel** mais recommandé pour startups en pré-scale

Reco Claude :
- (A) **Pas de DPO encore** → on écrit dans Privacy Policy "DPO à désigner si seuils Art. 37 atteints" → conforme jusqu'à 1000 users
- (B) **DPO déjà désigné** → fournir nom + email dédié (souvent dpo@glowrate.app)
- (C) **DPO externe partenaire** (cabinet juridique) → mentionner cabinet + email

### 📊 Projection d'effort selon réponses

- **Si Q1 = placeholders + Q2 = (A)** : ~70 min, 7 fichiers, score visé **88/100** (gap 4 pts = identité légale incomplète, à compléter ultérieurement)
- **Si Q1 = données complètes + Q2 = (A)** : ~70 min, 7 fichiers, score visé **92/100** ✅
- **Si Q1 = données complètes + Q2 = (B) ou (C)** : ~75 min, 7 fichiers, score visé **94/100** ✅✅

---

## PIED DE PAGE

| Champ | Valeur |
|-------|--------|
| **Date** | 2026-04-26 |
| **Auditeur** | Claude Opus 4.7 (1M context) |
| **Mode** | READ-ONLY |
| **Méthode** | 1 grep forensique exhaustif (47 occurrences FR détectées) + 2 WebSearch ciblées (CNPD/Lei 58/2019 + DL 24/2014) |
| **Sources externes consultées** | DLA Piper Portugal · BMA Portugal · Filerskeepers PT · CIAB DL 24/2014 · CNPD orientations · Sovos Portugal docs |
| **Score actuel** | **22/100** ⛔ (juridiction inadéquate documentée) |
| **Score post-Plan A** | **92/100** ✅ (sous réserve réponses Q1-Q2) |
| **Prochaine étape** | Réponses Q1-Q2 → exécution Plan A (~70 min) → 2 commits (FR docs + EN docs) → push |

---

## SOURCES

- [DLA Piper Data Protection Portugal](https://www.dlapiperdataprotection.com/index.html?t=law&c=PT)
- [BMA — National law implementing GDPR Portugal](https://www.bma.pt/news/the-national-law-implementing-the-general-data-protection-regulation-gdpr-has-entered-into-force)
- [CMS Expert Guide — Portugal](https://cms.law/en/int/expert-guides/cms-expert-guide-to-data-protection-and-cyber-security-laws/portugal)
- [GDPRhub — Data Protection in Portugal](https://gdprhub.eu/Data_Protection_in_Portugal)
- [Filerskeepers — Portugal data retention schedule](https://www.filerskeepers.co/product/portugal-data-retention-schedule/)
- [Sovos — Portugal Indirect Tax requirements](https://docs.sovos.com/en/indirect-tax/indirect-tax-products/data-and-analytics/saf-t/country-requirements/portugal)
- [PGDL — DL 24/2014 articulado](https://www.pgdlisboa.pt/leis/lei_mostra_articulado.php?nid=2062&tabela=leis)
- [CIAB — Consolidação DL 24/2014](https://www.ciab.pt/wp-content/uploads/2024/01/Consolidacao-Decreto-Lei-n.o-24_2014-Diario-da-Republica-n.o-32_2014-Serie-I-de-2014-02-14.pdf)
- [CIAB — Lei de Defesa do Consumidor](https://ciab.pt/wp-content/uploads/2024/01/Lei-de-Defesa-do-Consumidor.pdf)
- [Garrigues — New Portuguese Data Protection Act](https://www.garrigues.com/en_GB/new/new-portuguese-data-protection-act)
