# 🚀 AUDIT PRÉ-LANCEMENT — PLAN D'ACTION COMPLET
## GlowRate — Classification Pareto + 30 TO 3 par item

**Date :** 2026-06-03  
**Auditeur :** Claude (Lead Architect CTO)  
**Scope :** 40 items issus de plan.txt — analyse, classification, 30 TO 3 par item  
**Méthodologie :** 5 agents parallèles d'investigation + graphify + lecture ciblée Grep+Range  
**Mode :** READ → PLAN (aucun code modifié, attente approbation)  
**Référence :** MASTER_MISSION_PROTOCOL v16.5, PROMPT_UNIVERSAL_INSTRUCTIONS v2.5.5

---

## 💸 MONÉTISATION v2 — Funnel freemium, pubs récompensées & modèle de revenus (2026-06-05)

> **Mise à jour stratégique — aucune implémentation.** Cette section est la nouvelle source de vérité pour le freemium / la monétisation / l'onboarding / les revenus / la rétention / le parcours utilisateur. En cas de conflit avec des sections plus anciennes, **cette section prime** (les hypothèses « retrait du flou » et « 10 crédits » sont caduques). Version EN détaillée + analyses chiffrées : voir `AUDIT_PRE_LAUNCH_2026-06-03_EN.md` § Monetization v2.

### Décisions actées (10)
| # | Ancienne hypothèse | Nouvelle hypothèse (v2) |
|---|--------------------|-------------------------|
| 1 | Free = **10** crédits | Free = **12** crédits → 1 analyse + **2 batchs** de génération (deux « aha moments ») |
| 2 | **Retirer le flou** (clair + watermark) | **Flou CONSERVÉ** — gate de monétisation intentionnelle (flouté + watermark) |
| 3 | Chemin unique : flou → **S'abonner** | **Double chemin** : résultat flouté → **(A) `Unlock this result (30s)` pub récompensée** OU **(B) S'abonner** |
| 4 | Déflou via abonnement uniquement | **Déflou par image** via pub (watermark **reste**) ; abonnement = déflou **+** retrait watermark |
| 5 | Watermark = pub passive | Retrait watermark = **déclencheur premium n°1, abonnement uniquement** (jamais par pub) — **firewall** |
| 6 | — | Après un déflou pub, l'user **reste sur la galerie** ; déblocage image par image via pubs additionnelles |
| 7 | Free = **pur centre de coût** | **3 flux** : Abonnements (primaire) · Pubs récompensées (secondaire, compense GPU) · Packs crédits (tertiaire) |
| 8 | — | **Server-Side Verification (SSV) obligatoire** — le serveur valide la récompense auprès de Google avant déblocage ; **jamais** confiance au client |
| 9 | — | Cap journalier de déblocages = **analysé ci-dessous** (reco : soft cap) |
| 10 | RevenueCat = blocker | Inchangé : **RevenueCat = blocker** ; pubs récompensées = **post-lancement**, PAS un blocker |

### Parcours utilisateur (canonique)
```
Free (12 cr) → Analyse (1cr) → Batch génération (5cr) ×2 possible
  → Galerie résultats floutés + watermark
      ├─ [A] « Unlock this result (30s) » → pub récompensée → CETTE image en clair · watermark RESTE · galerie reste
      │        └─ puis CTA « Remove watermark » → Abonnement uniquement (jamais de pub)
      └─ [B] « S'abonner » → tout en clair · watermark retiré · crédits illimités · FLUX · sans pub
  → images restantes débloquées une par une via pubs additionnelles (cap — Décision 9)
```

### Impacts (synthèse)
- **Business** : le freemium passe de coût pur à **partiellement auto-financé** (les pubs compensent le coût GPU) ; 12 crédits = **2× activation** → meilleur haut de funnel.
- **Revenus** : 3 flux. La pub monétise les ~95 % non-abonnés sans cannibaliser le premium (firewall watermark). LTV totale ↑ (segment auparavant à 0 €).
- **Rétention** : 2 batchs + déblocage par image → plus de sessions/« wins » → ↑ D1/D7 ; risque fatigue pub → cap.
- **Conversion** : la pub est une alternative douce (risque cannibalisation) **mais** le CTA post-déflou est une 2e conversion plus chaude ; total monétisé (pub+sub) ↑. Microcopy : **`Unlock this result (30s)`** (value-forward, durée affichée → meilleur taux de complétion).

### Risques & garde-fous
| Risque | Sév. | Mitigation |
|--------|------|-----------|
| Pub cannibalise l'abonnement | 🟠 | Watermark = abonnement-only (firewall) · friction par image · cap · mur de crédits |
| Client forge « ad watched » → déblocages gratuits | 🔴 | **SSV obligatoire** (Décision 8) — même classe de faille que V1/rc-webhook ; jamais confiance au client |
| Farming pub multi-compte | 🟠 | Turnstile (P0.3) + `deviceFingerprint` + cap journalier/compte |
| Fatigue pub → churn | 🟡 | Soft cap + UX propre + cap atteint → « S'abonner pour tout débloquer » |
| Promesse `(30s)` non tenue (pub longue/no-fill) | 🟡 | Fallback gracieux sans consommer le cap |

### Décision 9 — Analyse du cap journalier (aucun cap présupposé)
| Stratégie | Revenu | Conversion | Rétention | Abus | Verdict |
|-----------|--------|-----------|-----------|------|---------|
| Aucun cap | Max court terme | ↓ (pub remplace sub) | ↓ (fatigue) | Élevé | ❌ Cannibalise |
| Hard cap (2/j) | Faible | ↑ (force sub vite) | ↓ (free radin) | Faible | ⚠️ Trop agressif au lancement |
| **Soft cap (3–5/j)** | Équilibré | ↑ (cap atteint → CTA Sub) | ↑ (free viable) | Faible-moyen | ✅ **RECOMMANDÉ** |

**Reco : SOFT CAP (3–5 déblocages/j, côté serveur).** Assez de valeur gratuite pour retenir + générer du revenu pub, le plafond + firewall watermark canalisant les heavy users vers l'abonnement. Démarrer à 3, ajuster avec les données post-lancement.

### Reco de lancement mise à jour
1. **RevenueCat** (LE blocker) → 2. **Lancer** (funnel 12cr + flou + abonnement, mesurer la baseline) → 3. **Pubs récompensées** (fast-follow post-lancement, AdMob dans le **même wrapper Capacitor** + endpoint **SSV** + soft cap) → 4. **Mesurer** la cannibalisation → 5. **Optimiser**.
> **Les pubs récompensées ne sont PAS un blocker. RevenueCat reste le blocker.** Synergie : le wrapper natif requis par RevenueCat sert aussi AdMob — un investissement, deux flux.

---

## 🌟 Monétisation v2 — Addendum A : Programme de récompense d'avis (Android / Google Play)

> **Mise à jour stratégique — aucune implémentation.** Récompense **one-time de +6 crédits** liée au flow d'avis/feedback, pour augmenter le volume de notes Play Store, le ranking ASO, la rétention et la conversion. Partie intégrante de la source de vérité Monétisation v2.

### Mécanique
- **Récompense :** **+6 crédits**, **une seule fois par compte**, accordée & validée **côté serveur**.
- **Éligibilité :** `crédits restants ≤ 6` **ET** récompense jamais accordée **ET** flow non complété.
- **Affichage :** à une nouvelle session quand éligible ; récurrent à chaque session jusqu'à **(A)** complété ou **(B)** rejet permanent (flag stocké **côté serveur**).
- **+6 crédits = 1 analyse (1cr) + 1 génération (5cr) = un cycle d'expérience complet supplémentaire.**

### 🚨 Risque politique Google Play (CRITIQUE — à lire avant de construire)
- Google Play **interdit d'inciter aux avis/notes** (« Don't offer incentives in exchange for reviews »). Récompenser « +6 crédits pour avoir complété le flow d'avis » comme **avis public Play = violation → risque de suspension/retrait.**
- L'**In-App Review API officielle ne renvoie AUCUN callback** indiquant si l'user a réellement laissé un avis (volontaire, pour empêcher l'incitation). Donc *« avoir complété avec succès le flow »* **n'est pas vérifiable côté serveur** via l'API officielle → la récompense ne peut pas être conditionnée à « avis laissé » de façon conforme.
- **Conception conforme (RECOMMANDÉE — Option C, découpler) :**
  1. Accorder les **+6 crédits** pour un **jalon d'engagement / feedback in-app** (PAS un avis public), clé serveur sur le compte.
  2. **Séparément et sans récompense**, déclencher l'**In-App Review API** au même moment bien choisi (crédits bas + valeur reçue).
  3. Résultat : on garde **la boucle rétention/crédits ET le lift de notes**, l'incitation étant **découplée** de l'avis public → conforme.
- Alternatives : **(A)** prompt In-App Review **sans récompense** (conforme, notes seulement) ; **(B)** récompenser une étape NPS/étoiles interne découplée de Play.

### Prévention de fraude côté serveur
- Flags `review_reward_granted` + `review_prompt_dismissed` stockés **côté serveur sur le profil** (jamais localStorage). Octroi **atomique** one-time (miroir du verrou `redeem_gift_card_v2`). Réinstall / reset localStorage **ne peut pas** re-déclencher (clé sur le compte). Cohérent avec les leçons trust-boundary V1 / SSV.

### Effets attendus
| Dimension | Effet | Pourquoi |
|-----------|-------|----------|
| **Rétention** | ↑↑ | Intercepte à la **falaise de churn** (crédits bas) ; +1 cycle ramène l'user → ↑ D7/D14/D30 |
| **Volume d'avis** | ↑ (version conforme) | Prompt à un moment satisfait, haute valeur → plus de notes |
| **Conversion** | ↑ marginal | Un cycle de valeur en plus → plus d'exposition au funnel flou→pub/abonnement avant le hard paywall |
| **Découvrabilité** | ↑↑ | Plus de volume + meilleure moyenne → ranking/ASO Play → ↑ installs organiques (effet composé) |
| **LTV** | ↑ net | Coût +6cr GPU (borné, one-time) compensé par rétention + funnel plus profond ; le halo ASO baisse le CAC mixte |

### Cycle de vie free-user mis à jour
```
12 crédits signup → Analyse → Générations → crédits proches de 0
   → [éligible : crédits ≤ 6, récompense jamais accordée, non complété]
   → Récompense engagement/feedback (+6 cr, one-time, validée serveur)
        ‖ Prompt In-App Review (SANS récompense, découplé — conforme)
   → +1 analyse + génération → résultat flouté
   → déflou pub (30s)  OU  abonnement (retire watermark)
   → hard paywall
```
Insère **une boucle rétention + conversion de plus avant le hard paywall**, et alimente le **flywheel ASO** (notes → ranking → installs). **Impact lancement :** Android-only, **pas un blocker** (post-RevenueCat) ; livré avec ou après le rollout des pubs récompensées.

---

## 🎯 CRITÈRE DE LANCEMENT

> **Le projet peut être lancé dès que tous les P0 sont terminés et validés.**
> Les P1, P2, réflexions d'architecture future et migrations IA ne doivent pas retarder le lancement.

**Les 3 questions que seul le lancement peut répondre :**
1. Les utilisateurs uploadent-ils une photo ?
2. Les utilisateurs reviennent-ils ?
3. Les utilisateurs paient-ils ?

Ces réponses ne s'obtiennent qu'en production. **Lancer vite, apprendre vite.**

---

## 📊 SCORECARD RÉALISTE

> *(Corrigé — le score 4.8/10 initial mélangeait des bloquants avec des optimisations post-launch)*

| Dimension | Score | Commentaire |
|-----------|-------|-------------|
| **Produit** | 7.5/10 🟡 | Fonctionnel, différenciant, quelques polish manquants |
| **Monétisation** | 7/10 🟡 | RevenueCat à configurer — bloquant critique |
| **Architecture technique** | 8/10 🟡 | Solide, P0 sécurité à corriger avant launch |
| **Prêt pour soft launch** | 7/10 🟡 | Oui après validation P0 |
| **Prêt pour scaler** | 5/10 🟠 | Post-lancement, dépend des métriques réelles |

**Conclusion :** Le projet n'est pas "dangereux" ni "non lançable". Il est en état de **soft launch possible** après validation des P0.

---

## 🚦 VRAIS BLOQUEURS vs NON-BLOQUANTS

### ✅ Vrais bloqueurs lancement (P0 — sans ça on ne lance pas)
- RevenueCat + paiements Apple/Google
- Attribution et validation des crédits server-side
- Auth obligatoire sur enhance-image
- Protection backend (isRefinement, Turnstile)
- RGPD minimum (consentement GA4, cron suppression actif)
- Monitoring minimum (alertes, Telegram)
- Sprint de Validation Modèle passé (FLUX Kontext vs Gemini vs Step1X sur 20 portraits) + GPU 24GB opérationnel

### ⏳ Non-bloquants lancement (peuvent attendre J+7)
- Camera capture native
- Slider image drag
- Google Sheets metrics
- Character training UX avancée
- Migration Qwen
- Migration FLUX Kontext
- Optimisations UI mineures (yearly details, résumé résultat)

---

## ⚠️ RISQUE PRINCIPAL POST-LANCEMENT

> L'infrastructure et les modèles IA ne sont plus le risque principal après le lancement.

**Le vrai risque : la conversion utilisateur.**

| Métrique | Objectif J7 | Seuil d'alerte |
|----------|-------------|----------------|
| Taux d'upload photo | > 70% | < 40% |
| Taux de complétion analyse | > 80% | < 50% |
| Taux d'ouverture paywall | > 60% | < 30% |
| Taux de conversion abonnement | > 3% | < 1% |
| Rétention J1 | > 40% | < 20% |
| Rétention J7 | > 20% | < 10% |

**Si ces métriques sont mauvaises à J7** → le problème n'est pas le modèle IA, c'est le produit ou l'onboarding.

---

## TABLE DES MATIÈRES

-1. [🛡️ DIRECTIVE ABSOLUE DE PROTECTION DE L'ARCHITECTURE — LIRE AVANT TOUT](#directive)
0. [⚠️ ANALYSE DE RISQUE D'EXÉCUTION](#risques)
1. [🔴 P0 — IMPÉRATIVEMENT AVANT LE LANCEMENT (Bloquants)](#p0-bloquants)
2. [🟠 P1 — MIEUX DE FAIRE AVANT LE LANCEMENT (Qualité)](#p1-qualite)
3. [🟡 P2 — IMPÉRATIVEMENT APRÈS LE LANCEMENT (Post-launch requis)](#p2-post-requis)
4. [🟢 P3 — MIEUX DE FAIRE APRÈS LE LANCEMENT (Nice-to-have)](#p3-nice-to-have)
5. [📊 SCORECARD GLOBALE](#scorecard)
6. [💰 STRATÉGIE CASH FLOW — RECOMMANDATION DÉTAILLÉE](#cashflow)

---

## NOUVEAUX ÉLÉMENTS INTÉGRÉS (session actuelle)
- **🔬 Model Selection Gate** — Aucun modèle self-hosted n'est encore validé pour remplacer Gemini. FLUX Kontext = candidat le plus fort. Sprint de validation bloquant avant toute décision de migration. *(Voir section dédiée en fin de doc)*
- **⚠️ Infrastructure provisoire** — Tout le sizing GPU reste provisoire jusqu'à la fin du Sprint de Validation Modèle.
- Freemium = images générées **FLOUTÉES + watermark GlowRate** (flou CONSERVÉ — cf. Monétisation v2, Décision 2). Le flou est une gate de monétisation ; déflou par pub récompensée (`Unlock this result (30s)`) ou par abonnement (qui retire aussi le watermark). *(Supersède l'ancienne reco « retirer le flou » — R01.)*
- Prix d'abonnement réduits de 2€ chacun (monthly + yearly)
- Mention file d'attente sur le plan Essential (premier plan payant)
- Magic Transform : déjà branché sur les techniciens ✅ (confirmé par investigation)

---

## 👤 CE QUE TU DOIS FAIRE DE TON CÔTÉ
*(Actions que je ne peux pas faire moi-même — classées dans l'ordre chronologique d'exécution)*

### Sprint 1 — J-6 à J-5

**1. Cloudflare Turnstile (anti-bot signup)**
- Créer un compte sur cloudflare.com si pas encore fait
- Dashboard → Turnstile → Add widget → copier la **Site Key** et la **Secret Key**
- Supabase Dashboard → Edge Functions → Secrets → ajouter `TURNSTILE_SECRET_KEY`

**2. Supabase — Activer pg_cron**
- Supabase Dashboard → Database → Extensions → chercher `pg_cron` → Enable

**3. Supabase — Vérifier les secrets Telegram**
- Supabase Dashboard → Edge Functions → Secrets → vérifier que `TELEGRAM_BOT_TOKEN` et `TELEGRAM_CHAT_ID` sont présents
- Si absents : créer un bot via @BotFather sur Telegram → récupérer le token → obtenir le Chat ID du groupe → ajouter les 2 secrets

**4. RevenueCat — Créer le compte et configurer les produits**
- Créer un compte sur app.revenuecat.com
- Créer un nouveau projet "GlowRate"
- Ajouter les clés API App Store Connect et Google Play Console dans RevenueCat

### Sprint 2 — J-5 à J-4

**5. App Store Connect — Configurer les IAPs**
- Créer les 3 produits d'abonnement auto-renouvelables : Essential (€7.99/mo, €95.99/yr), Pro (€13.99/mo, €155.99/yr), Elite (€25.99/mo, €289.99/yr)
- Créer les produits consommables pour les boosts (5 paliers)
- Lier tous les produits à RevenueCat (copier les Product IDs)

**6. Google Play Console — Configurer les in-app products**
- Créer les mêmes abonnements et produits consommables dans Google Play Console
- Lier à RevenueCat

**7. Serveur GPU — Vérifier le kill-switch et les alertes**
- Confirmer que les plafonds (journalier/hebdo/mensuel) sont actifs sur le serveur GPU 24GB
- Confirmer que les alertes Telegram se déclenchent à 50% / 75% / 90% du plafond quotidien
- (Le serveur GPU étant à coût FIXE, il n'y a pas de facture variable à surveiller — seulement la capacité)

### Soumission stores — J-4 MAX ⚠️

**8. Builder et signer l'app**
- iOS : build via Xcode ou EAS Build → archive → upload dans App Store Connect
- Android : générer l'APK/AAB signé → upload dans Google Play Console

**9. Soumettre pour review à J-4 au plus tard**
- App Store Connect : soumettre pour "App Review" (attente 24-48h, parfois plus si IAPs mal configurés)
- Google Play Console : soumettre pour review (attente 1-3 jours pour nouveaux comptes)
- ⚠️ Ne pas attendre J-3 ou J-2 — le délai de review peut dépasser tes prévisions

### J-1

**10. Appuyer sur "Release to Production"**
- App Store Connect → l'app est "Ready for Sale" → Release
- Google Play Console → Publish release

### AVANT lancement — GPU Server (pour le Sprint de Validation + lancement)

**11. Louer 1× GPU 24GB dès maintenant**
- Cible : **GPU 24GB VRAM** (RTX 4090 ou RTX A5000) — suffisant pour FLUX Kontext FP8 (~23GB @1024px avec hot-swap)
- Provider EU prioritaire (RGPD) : Scaleway, ou Vast.ai On-Demand RTX 4090 (reliability > 95%, **jamais Spot**)
- Budget : **~€200-350/mois** — coût conservateur pour valider le marché avant de scaler
- Commander le serveur → recevoir les accès SSH
- (La configuration — FLUX Kontext, CodeFormer, Real-ESRGAN, ComfyUI, queue system — sera faite par moi)
- ⚠️ **Architecture provisoire** : le sizing définitif dépend du modèle sélectionné après le Sprint de Validation

**12. Préparer les 20 photos de test pour le Sprint de Validation Modèle — AVANT lancement**
- Sélectionner 20 portraits diversifiés (4 tons de peau, 4 origines, 3 tranches d'âge, 2 genres, 3 qualités photo)
- Les stocker dans un dossier accessible sur le serveur GPU
- Ce sprint (Gemini vs FLUX Kontext vs Step1X-Edit) est un **gate bloquant absolu** : Gemini reste en production tant que la validation n'est pas passée à 100%
- Remplir le tableau de scores (je fournirai le template avec les métriques ArcFace + évaluation blind)

### Quand ça décolle — Scaler intelligemment

**13. Passer à 2× GPU 24GB (pas 1× 48GB)**
- Ajouter un **second GPU 24GB** On-Demand (RTX 4090 / A5000, jamais Spot) en parallèle
- GPU 1 → Creative Mode (FLUX Kontext) · GPU 2 → Pro Retouch (modèle sélectionné)
- Séparation propre des modes, double débit, meilleure résilience qu'un seul 48GB
- Reliability score > 95%
- Déclencher quand : queue P95 Essential > 10 min en continu OU utilisation GPU > 75% sur 24h

---

<a id="directive"></a>
# 🛡️ DIRECTIVE ABSOLUE DE PROTECTION DE L'ARCHITECTURE — LIRE AVANT TOUT

> **Avant toute modification de code, lire ceci intégralement. Cette directive prime sur tout le reste.**

---

## 1. Mission

La mission n'est PAS de redesigner le système.

La mission n'est PAS de le refactoriser.

La mission n'est PAS de le moderniser.

La mission n'est PAS de le simplifier.

La mission n'est PAS d'optimiser l'architecture.

**La mission est UNIQUEMENT d'intégrer les nouveaux modèles d'image en préservant l'architecture et le comportement existants.**

Objectif actuel :
- **Pro Retouch → Qwen-Image**
- **Creative Mode → FLUX Kontext**

Tout le reste doit rester fonctionnellement identique, sauf si un changement est strictement requis pour la compatibilité du modèle.

---

## 2. L'Architecture Existante Est La Source De Vérité

Supposer que l'architecture de production actuelle contient significativement plus de logique que ce qui est immédiatement visible.

La codebase contient des mois d'accumulation :

| Couche | Exemples |
|--------|----------|
| Systèmes de préservation d'identité | identity lock layers, anti-drift |
| Systèmes de protection biométrique | biometric preservation logic |
| Systèmes de personnages | character systems, character training |
| Systèmes de photos de référence | reference photo systems |
| Systèmes de couverture d'angle | angle coverage systems |
| Systèmes de catégories | category systems |
| Systèmes de techniciens | technician systems (×4) |
| Golden master prompts | goldenMasterPrompt.ts |
| Protections anti-drift | anti-drift safeguards |
| Systèmes de routage | routing systems |
| Systèmes de contrôle qualité | quality-control systems |
| Systèmes de scoring | scoring systems (16 critères) |
| Systèmes de sécurité | safety systems |
| Heuristiques de génération | generation heuristics |
| Règles métier | business rules |
| Systèmes de queue | queue systems |
| Règles de monétisation | monetization rules |
| Garde-fous spécifiques aux modèles | model-specific safeguards |
| Correctifs historiques | historical fixes |
| Contournements de production | production workarounds |

Les fichiers actuellement visibles peuvent ne représenter qu'une fraction de l'architecture complète.

**Il faut supposer que des dépendances cachées existent.**

---

## 3. Préservation En Premier

Règle par défaut :

> **PRÉSERVER > MODIFIER**

Si quelque chose semble :
- redondant
- dupliqué
- verbeux
- over-engineered
- vieux
- inutile
- complexe
- répétitif

**NE PAS supposer que c'est safe à supprimer.**

De nombreuses couches existent parce qu'elles ont résolu des échecs réels qui ne sont plus évidents.

**La charge de la preuve est sur la modification. Pas sur la préservation.**

---

## 4. Actions Interdites

**NE PAS :**
- Redesigner l'architecture des prompts
- Redesigner l'architecture d'identité
- Redesigner l'architecture biométrique
- Redesigner l'architecture des personnages
- Redesigner l'architecture des techniciens
- Redesigner l'architecture de routage
- Redesigner l'architecture de scoring
- Redesigner la logique métier

**NE PAS :**
- Simplifier les chaînes de prompts existantes
- Fusionner des couches de prompts
- Supprimer des instructions répétées
- Supprimer des contraintes d'identité
- Supprimer des contraintes biométriques
- Supprimer des instructions technicien
- Supprimer des contraintes de sécurité
- Supprimer des garde-fous de qualité
- Supprimer des informations de routage
- Supprimer des informations de personnages

**NE PAS :**
- Supprimer de la logique parce qu'elle semble dupliquée
- Remplacer des systèmes existants par des alternatives « plus propres »
- Introduire des simplifications architecturales

Sauf si absolument requis et prouvé safe.

---

## 5. Le Système d'Identité Existant Est Sacré

Le système existant contient déjà des mécanismes de préservation d'identité :
- Identity lock layers
- Biometric preservation logic
- Character consistency systems
- Golden master prompts
- Fidelity constraints
- Anti-drift safeguards
- Shot detection logic
- Technician instructions
- Quality scoring

Ces systèmes sont considérés comme **autoritaires**.

Ne pas les reconstruire. Ne pas les remplacer. Ne pas les simplifier. Ne pas créer de systèmes d'identité alternatifs.

**L'architecture d'identité actuelle reste la source de vérité.**

---

## 6. Architecture Cible Correcte

L'architecture doit devenir :

```
Existing Business Rules         (règles métier existantes — inchangées)
  → Existing Character Systems  (systèmes de personnages — inchangés)
    → Existing Identity Systems (systèmes d'identité — inchangés)
      → Existing Prompting Systems (système de prompting — inchangé)
        → Existing Routing Logic   (logique de routage — inchangée)
          → Model Adapter Layer    (NOUVEAU — seul point de changement)
            → Target Model         (Qwen-Image ou FLUX Kontext)
```

**Les adapters de modèle sont le SEUL endroit où un comportement spécifique au modèle peut être introduit.**

---

## 7. Responsabilités de l'Adapter

**L'adapter PEUT :**
- Reformater les prompts
- Réorganiser la structure des prompts
- Traduire la syntaxe
- Ajuster l'ordre
- Compresser le wording
- Adapter le formatage aux exigences du modèle

**L'adapter NE PEUT PAS :**
- Supprimer des informations d'identité
- Supprimer des informations biométriques
- Supprimer des informations de personnages
- Supprimer des instructions technicien
- Supprimer des informations de routage
- Supprimer des contraintes de fidélité
- Supprimer des contraintes de sécurité
- Supprimer des contraintes métier

> **Les adapters adaptent les modèles au système. Le système ne doit jamais être adapté aux modèles.**

---

## 8. Règles de Compression des Prompts

Si un modèle requiert des prompts plus courts :

**Autorisé :**
- Compression du wording
- Réduction des redondances
- Optimisation syntaxique

**Non autorisé :**
- Perte d'informations d'identité
- Perte d'informations biométriques
- Perte d'informations de personnages
- Perte d'instructions technicien
- Perte de contraintes de fidélité
- Perte de règles de sécurité

**Priorité de compression (ordre strict) :**
1. Préserver les contraintes d'identité
2. Préserver les contraintes biométriques
3. Préserver les contraintes de personnages
4. Préserver les instructions technicien
5. Préserver les contraintes de fidélité
6. Préserver les exigences de sécurité
7. Supprimer uniquement les redondances de wording

**Aucune régression de qualité n'est acceptable.**

---

## 9. Stratégie de Migration Modèle

**NE PAS** commencer par réécrire les prompts.

**NE PAS** supposer qu'une optimisation est requise.

**Ordre de migration :**
1. Connecter le modèle.
2. Tester les prompts actuels.
3. Mesurer les résultats.
4. Observer les régressions.
5. Adapter uniquement ce qui est nécessaire.

**La compatibilité du modèle doit être prouvée avant de modifier l'architecture des prompts.**

---

## 10. Politique de Régression

Les éléments suivants sont considérés comme des **régressions critiques** :
- Drift d'identité
- Drift du visage
- Incohérence de personnage
- Réalisme réduit
- Fidélité réduite
- Préservation affaiblie
- Outputs technicien dégradés
- Qualité de scoring dégradée
- Qualité de routage dégradée

Si une modification améliore la compatibilité du modèle mais réduit la qualité de préservation, **la modification doit être rejetée**.

**La préservation d'identité a la priorité sur l'élégance architecturale.**

---

## 11. Compatibilité Future

La couche d'adapter doit supporter les futurs modèles sans nécessiter de réécritures d'architecture :
- Qwen-Image (actuel)
- FLUX Kontext (actuel)
- Futures variantes FLUX
- Futures variantes Qwen
- Futurs modèles d'image

Les futures intégrations doivent se faire via des adapters, pas via une refonte architecturale.

---

## 12. Règle Finale

Supposer que chaque règle inhabituelle existe pour une raison.

Supposer que chaque section étrange d'un prompt a une histoire.

Supposer que chaque contrainte dupliquée a résolu un vrai échec.

Supposer que des dépendances cachées existent.

**En cas de doute :**

> **NE PAS SUPPRIMER.**
>
> **NE PAS RÉÉCRIRE.**
>
> **NE PAS SIMPLIFIER.**
>
> **PRÉSERVER EN PREMIER.**
>
> **Ensuite, adapter le modèle.**

---

<a id="risques"></a>
# ⚠️ ANALYSE DE RISQUE D'EXÉCUTION — CE QUI POURRAIT CASSER

> **Lire AVANT de toucher au code.** Cette section identifie, pour chaque item P0, les risques de régression, de déconstruction ou de corruption silencieuse. Les précautions listées ici sont **non-négociables** — les ignorer peut casser l'app en production ou corrompre des données de façon irréversible.

---

## Niveau de danger

| 🔴 CATASTROPHIQUE | L'app entière cesse de fonctionner pour tous les users |
|---|---|
| 🟠 ÉLEVÉ | Une feature clé casse (génération, paiements, auth) |
| 🟡 MOYEN | Dégradation de l'UX ou impact business, pas de crash |
| 🟢 SILENCIEUX | Pas de crash visible mais sécurité ou qualité compromise |

---

## R01 — ⛔ CADUC — ~~SUPPRESSION DU BLUR FREEMIUM~~ → LE FLOU EST CONSERVÉ (Monétisation v2, Décision 2)

> **STATUT 2026-06-05 : recommandation ANNULÉE.** Le flou est désormais une **gate de monétisation intentionnelle**, pas un défaut à retirer. Le résultat freemium reste **flouté + watermark** ; l'user défloute chaque image via une pub récompensée (`Unlock this result (30s)`) ou retire le watermark via abonnement. **NE PAS supprimer le bloc de flou** (`enhance-image/index.ts:2869-2877`, `blurImage.blur(20)`). L'ancien plan « retirer le flou » ci-dessous est conservé uniquement pour la traçabilité — il ne doit pas être exécuté.

**Comportement actuel (vérifié) à PRÉSERVER :** bloc `if (shouldApplyWatermark)` → flou (`blur(20)`) PUIS watermark, flag `is_blurred=true`. C'est exactement la gate freemium souhaitée. Toute évolution future doit garder flou + watermark intacts pour le freemium.

<details><summary>Recommandation historique (annulée)</summary>

~~Supprimer UNIQUEMENT le try/catch flou — laisser le watermark intact.~~ **Plus valide.**
</details>

---

## R02 — 🔴 AUTH GATE ENHANCE-IMAGE (P0.1 — index.ts:430-477)

**Ce qui pourrait casser :** ajouter un `return 401` pour les requêtes sans token Auth doit être placé APRÈS le CORS preflight (ligne 200), jamais avant. Si mal placé : les requêtes OPTIONS de preflight CORS retournent 401 → **le navigateur bloque TOUS les appels depuis l'app** → génération impossible pour 100% des users.

De plus, si le frontend oublie de passer le header `Authorization` dans UN SEUL cas (session expirée, race condition au chargement), la génération échoue avec 401 — l'utilisateur authentifié voit une erreur sans explication.

**Précaution d'exécution :**
- Le `return 401` doit être APRÈS le bloc CORS preflight (`if (req.method === 'OPTIONS')`)
- Vérifier dans `useEnhancementGeneration.ts` que `supabase.auth.getSession()` est appelé et que le token est rafraîchi avant chaque appel enhance-image
- Ne jamais retourner 401 pour une requête OPTIONS
- Tester : appel sans token → 401 ; appel avec token expiré → comportement attendu (refresh ou 401 clair) ; appel avec token valide → génération normale

---

## R03 — 🔴 MIGRATION SQL CRÉDITS DEFAULT 50 → 12 (P0.3) *(mis à jour : 10 → 12, Monétisation v2 Décision 1)*

**Ce qui pourrait casser :** une migration SQL mal écrite du type `UPDATE profiles SET credits = 12` (sans clause WHERE) **écrase les crédits de TOUS les utilisateurs existants** — abonnés payants inclus, admins inclus. Irréversible sans backup.

**Précaution d'exécution :**
```sql
-- ✅ CORRECT — change uniquement le DEFAULT pour les nouveaux comptes
ALTER TABLE profiles ALTER COLUMN credits SET DEFAULT 12;

-- ✅ CORRECT — reset uniquement les comptes freemium qui n'ont pas encore utilisé leurs crédits
UPDATE profiles
SET credits = 12
WHERE subscription_status = 'freemium'
  AND credits = 50;  -- seulement ceux intacts, pas ceux qui ont déjà consommé

-- ❌ INTERDIT — écrase TOUT le monde
-- UPDATE profiles SET credits = 12;
```
- Vérifier AVANT de lancer : `SELECT COUNT(*) FROM profiles WHERE subscription_status != 'freemium'` — ces profils NE DOIVENT PAS être touchés
- Faire un `SELECT` de prévisualisation avant tout `UPDATE`

---

## R04 — 🟠 isRefinement SERVER-SIDE VALIDATION (P0.2 — index.ts:516-542)

**Ce qui pourrait casser :** la déduction de crédits a deux étapes — vérification préventive (ligne 516) et déduction atomique (ligne 542). Si la validation serveur du flag `isRefinement` est ajoutée APRÈS la déduction préventive mais AVANT la déduction atomique, un timing bug peut causer une double-déduction ou une déduction sans génération.

De plus, valider que le `variantId` raffiné existe en DB peut échouer sur les variantes venantes d'être générées mais pas encore persistées (race condition storage → DB).

**Précaution d'exécution :**
- La validation `isRefinement` doit être ajoutée AVANT la déduction préventive (avant ligne 516), pas entre les deux
- Logique recommandée : `isRefinement === true` → vérifier que `body.variantId` est un UUID valide appartenant à `authenticatedUserId` dans la table `history` → si non trouvé, retourner 400 (pas 403)
- Ne pas rejeter `isRefinement` basé sur le timing de persistance — utiliser un délai raisonnable ou vérifier par `generationId`

---

## R05 — 🔴 CRON RGPD (P0.7) — SUPPRESSION IRRÉVERSIBLE

**Ce qui pourrait casser :** une erreur dans le WHERE de la cron query peut supprimer des données actives. Une fois supprimées (CASCADE inclus), les données sont perdues définitivement.

**Précaution d'exécution :**
- **OBLIGATOIRE avant activation** : exécuter le SELECT équivalent (remplacer DELETE par SELECT COUNT(*)) pour voir exactement quelles lignes seraient supprimées
- Vérifier que la période de rétention (ex: 30 jours, 90 jours) correspond exactement à ce qui est déclaré dans la politique de confidentialité de l'app
- Faire un backup Supabase (Dashboard → Settings → Backups) AVANT d'activer
- Activer sur un environnement de staging d'abord si possible

---

## R06 — 🔴 MIGRATION GPU — REMPLACEMENT DU MOTEUR DE GÉNÉRATION (Sprint 0)

**Ce qui pourrait casser :** `enhance-image/index.ts` contient DEUX engines en parallèle (découverte audit) :
- **Gemini Direct** (v35.4, déclaré "EXCLUSIVE engine" — ligne 10) : path principal actuel
- **Nano Banana / Replicate** (lignes 2443-2476) : code encore présent (variantes, strength, bananaModel)

La migration vers Qwen-Image + FLUX Kontext doit **reproduire exactement le format SSE** (events `variant_complete`, `variant_error`, `variant_progress`, etc.) — c'est la **Loi Intégrité SSE** (non-négociable). Un format SSE incorrect ne crashe pas avec une erreur visible — il corrompt silencieusement le stream et l'UI freeze côté frontend.

**Précaution d'exécution :**
- Ne PAS supprimer Gemini Direct pendant la migration — le garder comme fallback jusqu'à validation complète des nouvelles pipelines sur les 20 photos
- La nouvelle route Qwen-Image/FLUX Kontext doit envoyer les mêmes events SSE dans le même ordre, avec les mêmes champs (`variantIndex`, `imageUrl`, `scores`, etc.)
- Tester le SSE stream avec un tool comme `curl -N` avant toute UI : chaque event doit être `data: {...}\n\n` correctement formaté
- Zero touch aux `sendEvent()` calls — seul le moteur de génération change, pas le pipeline SSE
- La variable `bananaModel` contrôle aujourd'hui des dizaines de comportements (strength, caps, watermark trial lock) → créer des équivalents `MODEL_PROFILE.qwenImage` / `MODEL_PROFILE.fluxKontext` AVANT de supprimer les références `bananaModel`

---

## R07 — 🟠 REVENUECAT WEBHOOK (P0.12)

**Ce qui pourrait casser :** race condition — le webhook Apple/Google peut arriver AVANT que le trigger `handle_new_user()` ait créé le profil (purchase immédiat après signup). Si le webhook essaie d'écrire dans `profiles` pour un `user_id` inexistant → silent failure → abonné payant sans crédits ni abonnement actif.

**Précaution d'exécution :**
- Le webhook handler doit utiliser un `UPSERT` (pas un `INSERT`) sur la table `profiles`
- Ajouter un retry avec backoff (3 tentatives, 2s entre chaque) si le profil n'existe pas encore
- Tester en sandbox avec le scénario : achat immédiatement après création de compte (< 2 secondes)
- Log détaillé côté Supabase Edge Function pour chaque event RevenueCat (succès ET échec)

---

## R08 — 🟠 RATE LIMITING SERVEUR (P0.16-4)

**Ce qui pourrait casser :** un rate limit mal calibré peut throttler des Pro/Elite lors d'une session d'utilisation normale. Rappel : une génération de 4 variantes déclenche potentiellement plusieurs appels rapides (preprocessing + génération). Si le seuil est trop bas, les utilisateurs payants sont bloqués → reviews négatives immédiates.

De plus, le rate limiting par IP est dangereux sur mobile (plusieurs users derrière le même NAT opérateur) — préférer rate limit par `user_id`.

**Précaution d'exécution :**
- Un rate limit par `user_id` existe déjà (ligne 504 — `checkRateLimit(supabase, authenticatedUserId, tierRateLimit)`) — ne pas le doublon-ner avec une couche IP qui viendrait en conflit
- Vérifier les seuils actuels du `tierRateLimit` avant d'en ajouter de nouveaux
- Pour les routes non-authentifiées (avant P0.1 auth gate) : rate limit par IP avec seuil très conservateur (ex: 10 req/min) — acceptable car les appels non-auth seront bloqués par P0.1 de toute façon
- Déployer en monitoring-only (log sans bloquer) 24h avant d'activer le blocage effectif

---

## R09 — 🟡 CHARACTER GATE (P0.10) — USERS EXISTANTS

**Ce qui pourrait casser :** les utilisateurs freemium qui ont DÉJÀ des personnages créés avant le gate seront bloqués soudainement et ne pourront plus accéder à leurs personnages → frustration, reviews 1 étoile au lancement.

**Précaution d'exécution :**
- **Grandfathering obligatoire** : les personnages créés AVANT la mise en production du gate restent accessibles en lecture seule (consultation, utilisation dans la génération)
- Ce qui est bloqué : la CRÉATION de nouveaux personnages et la MODIFICATION des existants (réservé Pro+)
- Ce qui reste accessible : utiliser un personnage existant dans une génération
- Afficher un message clair dans l'UI : "Personnage créé avant votre abonnement Pro — modification réservée au plan Pro"

---

## R10 — 🟡 PRIX APP STORE / GOOGLE PLAY (P0.9)

**Ce qui pourrait casser :** les changements de prix dans les stores prennent **24 à 48h** à se propager après validation. Si le lancement est fait pendant ce délai, l'app affiche les nouveaux prix mais le store a encore les anciens → l'utilisateur voit un prix différent en checkout → confusion, abandon, plaintes.

**Précaution d'exécution :**
- Changer les prix dans App Store Connect et Google Play Console **au moins 72h avant le lancement**
- Ne pas faire coïncider le changement de prix avec la soumission de la build (deux processus indépendants)
- Vérifier les prix affichés dans l'app depuis un device physique AVANT de relâcher la build en production

---

## R11 — 🟡 TURNSTILE AU SIGNUP (P0.3)

**Ce qui pourrait casser :** Cloudflare Turnstile peut être bloqué par certains ad-blockers ou réseaux d'entreprise → le widget ne se charge pas → le bouton signup reste désactivé → **impossibilité totale de créer un compte** pour ces users.

**Précaution d'exécution :**
- Le feature flag `TURNSTILE_ENABLED` (déjà prévu dans P0.15 rollback) est OBLIGATOIRE
- Implémenter Turnstile en mode "soft fail" au départ : si le widget échoue à charger après 5s, afficher le signup sans Turnstile (log l'incident)
- Passer en "hard fail" (signup bloqué sans Turnstile) seulement après validation que le taux d'échec est < 1%

---

## R12 — 🟢 INJECTION DE PROMPT (P0.16-2 — SILENCIEUX)

**Ce qui pourrait casser (silencieusement) :** les champs texte libres injectés dans les prompts IA (noms de personnages, styles custom, instructions utilisateur) peuvent contenir des séquences manipulant le comportement du modèle. Pas de crash, mais : exfiltration du prompt système, contournement des garde-fous, génération de contenu hors charte.

**Précaution d'exécution :**
- Borner TOUS les champs libres côté edge function (pas côté client uniquement) : longueur max, liste noire de patterns (`IGNORE PREVIOUS INSTRUCTIONS`, balises système, etc.)
- Les champs injectés dans les prompts doivent être encadrés par des délimiteurs explicites (ex: `[USER_INPUT_START]...[USER_INPUT_END]`) pour que le modèle les traite comme du contenu, pas comme des instructions
- Ce n'est pas P1.4 (qui traite l'affichage) — c'est une couche de validation différente, côté edge function

---

## R13 — 🟢 API KEYS DANS LE BUNDLE (P0.16-1 — SILENCIEUX)

**Ce qui pourrait casser (silencieusement) :** une clé IA dans le bundle front-end n'est pas détectée à l'exécution — elle est découverte après exploitation (scraping du bundle, refactoring oublié, variable mal nommée `VITE_GEMINI_KEY` au lieu de `GEMINI_API_KEY` côté serveur).

**Précaution d'exécution :**
- Commande de vérification avant chaque deploy :
```bash
# Vérifier le bundle de prod
grep -r "sk-\|r8_\|AIza\|service_role\|STRIPE_SECRET" dist/ && echo "🔴 FUITE DÉTECTÉE" || echo "✅ Propre"
```
- Seules les variables `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY` sont légitimement présentes dans le bundle
- Toutes les autres clés (Gemini, GPU endpoint, service_role) doivent être en Supabase Edge Function Secrets uniquement

---

## R14 — 🔴 RÉGRESSION DE L'ARCHITECTURE D'IDENTITÉ (Migration GPU — CATASTROPHIQUE SILENCIEUX)

**Ce qui pourrait casser silencieusement :** la migration vers Qwen-Image / FLUX Kontext est une opportunité d'introduire une régression sur les systèmes d'identité construits sur des mois. Un "adapter" qui contient en réalité une réécriture partielle du prompt, une simplification "pour compatibilité", ou la suppression d'un bloc biométrique = résultats dégradés sans erreur visible. L'app tourne, les images sortent, mais l'identité dérive.

**Systèmes à NE PAS toucher (intacts à 100% après migration) :**
- `faithfulEngine.ts` — identity lock layers, Faithful mode (quarantaine v18.11)
- `characterLockEngine.ts` + `personaEngine.ts` — biometric preservation, character consistency
- `goldenMasterPrompt.ts` — 5 Universal Laws, golden master (source de vérité)
- `signatureBlend.ts` — architecture 4 techniciens (COLORIST, SCULPTOR, OPTICIAN, RESTORER)
- `contextualDerivatives.ts` — dérivatives, étages 2.5/3
- `universalMatrix.ts` — matrix de paramètres (v9.1.0 — Loi Unicité)
- `scoringConstants.ts` + `types/gemini.ts` — 16 critères quantiques

**Architecture imposée (plan2.txt — non-négociable) :**
```
Identity Layer → Existing Prompt System → Model Adapter → Target Model
```
Le Model Adapter est ADDITIF. Il reformate. Il ne remplace pas. Il ne simplifie pas.

**Précaution d'exécution :**
- Écrire le Model Adapter dans un fichier séparé (`modelAdapter.ts` ou `MODEL_PROFILE`) — jamais en modifiant les fichiers existants ci-dessus
- Avant deploy : diff exact entre les prompts produits par le système actuel et ceux produits par `système actuel + adapter` → les blocs identité/biométrie/technicien doivent être strictement présents dans les deux
- Si le prompt Qwen-Image ou FLUX Kontext est plus court que le prompt Nano Banana actuel = signal d'alarme → vérifier qu'aucun bloc n'a été silencieusement supprimé

---

## Matrice de risque consolidée

| # | Item plan | Risque | Niveau | Précaution clé |
|---|-----------|--------|--------|----------------|
| R01 | ⛔ ~~Blur freemium~~ CADUC — flou CONSERVÉ (Monétisation v2) | N/A — NE PAS retirer le flou | — | Préserver flou+watermark ; déflou via pub/abonnement |
| R02 | Auth gate P0.1 | 401 avant CORS preflight = app 100% cassée | 🔴 | Placer après `OPTIONS` check, tester session expirée |
| R03 | SQL credits 50→12 | UPDATE sans WHERE = crédits abonnés payants écrasés | 🔴 | Clause `WHERE subscription_status='freemium' AND credits=50` |
| R04 | isRefinement P0.2 | Double-déduction ou timing bug | 🟠 | Valider AVANT déduction préventive (avant ligne 516) |
| R05 | Cron RGPD P0.7 | Suppression irréversible données actives | 🔴 | SELECT dry-run + backup avant activation |
| R06 | GPU migration Sprint 0 | Corruption SSE stream silencieuse | 🔴 | Format SSE identique, fallback Gemini pendant validation |
| R07 | RevenueCat P0.12 | Race condition → abonné payant sans crédits | 🟠 | UPSERT + retry backoff dans webhook handler |
| R08 | Rate limiting P0.16-4 | Pro/Elite throttlés → reviews négatives | 🟠 | Rate limit par user_id, monitoring-only 24h d'abord |
| R09 | Character gate P0.10 | Users existants bloqués soudainement | 🟡 | Grandfathering lecture seule pour personnages existants |
| R10 | Prix stores P0.9 | Prix incohérents pendant propagation 48h | 🟡 | Changer 72h avant lancement |
| R11 | Turnstile P0.3 | Signup impossible si widget bloqué | 🟡 | Soft fail + feature flag `TURNSTILE_ENABLED` obligatoire |
| R12 | Injection prompt P0.16-2 | Contournement garde-fous IA | 🟢 | Délimiteurs + longueur max côté edge function |
| R13 | API keys bundle P0.16-1 | Fuite silencieuse exploitable | 🟢 | Grep bundle avant chaque deploy |
| R14 | Migration GPU — architecture identité | Régression silencieuse sur biométrie/locks/techniciens | 🔴 | Model Adapter séparé, diff prompts avant/après, signal d'alarme si prompt plus court |

---

## Règle d'exécution globale (Zero Deconstruction)

> Chaque modification de `enhance-image/index.ts` (god module, 2957 lignes) déclenche **obligatoirement** :
> 1. `node_modules/.bin/tsc --noEmit` — zéro erreur TypeScript
> 2. Test SSE stream complet (`curl -N`) sur l'endpoint de staging
> 3. Test end-to-end : freemium → watermark visible, abonné → pas de watermark, non-auth → 401
> 4. Vérification cascade : auth → credits → generation → SSE → storage
>
> **Un seul test raté = STOP. Ne jamais déployer en production sans avoir passé les 4.**

---

<a id="p0-bloquants"></a>
# 🔴 P0 — IMPÉRATIVEMENT AVANT LE LANCEMENT

Ces items sont des **bloquants légaux, sécuritaires ou business**. Lancer sans les corriger = risque réel (ruine, RGPD, violation légale, perte de revenus).

---

## P0.1 — SÉCURITÉ CRITIQUE : Bypass complet des crédits par appel non-authentifié

**Investigation :** `supabase/functions/enhance-image/index.ts:437–542`  
L'authentification est **optionnelle** — si aucun header `Authorization` n'est fourni, `authenticatedUserId = null` et la génération continue. Le guard de déduction (ligne 542) est conditionnel sur `authenticatedUserId &&` → **un appelant sans token génère GRATUITEMENT en consommant ton temps GPU et ta capacité serveur**. Rate limiting et daily budget guard sont aussi bypassés.

**Validation item plan.txt :** ✅ CORRECT — le risque existe et est critique.

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A (RECOMMANDÉ) — Hard auth gate en entrée de fonction          │
│   Impact: 10/10 | Faisabilité: 10/10 | Effort/Valeur: 10/10           │
│   Ajouter dès la ligne 430 de enhance-image/index.ts :                 │
│   if (!authHeader) return new Response(JSON.stringify({error:'UNAUTH'}),│
│     { status: 401, headers: corsHeaders })                             │
│   Une ligne. Zéro risque de régression. Couvre 100% du vecteur.        │
│   Fichiers : enhance-image/index.ts (1 ligne)                          │
│   Risques : Les appels internes legit sans auth ? → vérifier ligne 437  │
│   s'il y a un isInternal bypass avant le gate                          │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Rate limit strict sur les IPs non-authentifiées               │
│   Impact: 6/10 | Faisabilité: 7/10 | Effort/Valeur: 5/10             │
│   Limiter à 1 req/heure par IP pour unauthenticated. Ralentit mais    │
│   ne bloque pas. Un attaquant avec 100 IPs peut toujours abuser.      │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Daily budget cap seulement (déjà en place)                    │
│   Impact: 3/10 | Faisabilité: 10/10 | Effort/Valeur: 2/10            │
│   Le daily budget guard bloque quand le plafond est atteint, mais      │
│   laisse l'attaque se produire jusqu'au cap. Insuffisant.              │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict : Plan A. 1 ligne de code. P0 absolu.**

---

## P0.2 — SÉCURITÉ : `isRefinement` client-controlled = bypass de N crédits (variable)

**Investigation :** `enhance-image/index.ts:542` — la déduction de crédits est skippée si `isRefinement === true`. Si ce flag vient du body client sans validation serveur, n'importe qui peut envoyer `isRefinement: true` et générer sans payer — quelle que soit la quantité de crédits que la génération aurait normalement coûté (1 variant = 5cr, 4 variants = 20cr, etc.). Le bypass est total, pas d'un montant fixe.

**Validation item plan.txt :** ➕ Non mentionné dans le plan — découvert à l'investigation.

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A (RECOMMANDÉ) — Valider isRefinement côté serveur             │
│   Impact: 9/10 | Faisabilité: 9/10 | Effort/Valeur: 9/10             │
│   Avant d'accepter isRefinement=true, vérifier en DB que              │
│   body.refinedFrom existe et appartient à l'user authentifié.          │
│   if (isRefinement && !await verifyVariantOwnership(userId, refinedFrom))│
│     return 403                                                         │
│   Fichiers : enhance-image/index.ts (~5 lignes + 1 DB query)          │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Forcer isRefinement=false si refinedFrom absent/invalide      │
│   Impact: 8/10 | Faisabilité: 9/10 | Effort/Valeur: 8/10            │
│   Plus simple : const isRefinement = !!(body.refinedFrom &&            │
│   typeof body.refinedFrom === 'string' && body.refinedFrom.length > 0) │
│   Zéro logique DB supplémentaire. Ne vérifie pas la propriété mais     │
│   bloque les false positifs.                                           │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Crédit réduit (ex: 5cr) plutôt que 0 pour les refinements    │
│   Impact: 5/10 | Faisabilité: 9/10 | Effort/Valeur: 4/10            │
│   Ne résout pas le bypass, juste l'atténue.                           │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict : Plan A + B combinés. P0.**

---

## P0.3 — SÉCURITÉ : Farming multi-comptes (code actuel = DEFAULT 50 → à corriger : 12)

**Investigation :** `handle_new_user()` trigger → `DEFAULT 50` crédits **dans le code actuel** (pas encore corrigé). Check disposable email = côté client uniquement (`disposableEmailGuard.ts`). Aucun CAPTCHA, aucune vérification IP. Avec 50 crédits, un attaquant crée N comptes et génère plusieurs sessions watermarkées par compte gratuitement. **La correction visée : DEFAULT 12** (Monétisation v2 = 1 analyse + 2 batchs de génération ; supersède l'ancien 10). **Note :** avec le modèle de déflou par pub, le vecteur d'abus devient le *farming de pubs*, mitigé par la Server-Side Verification (Décision 8) + caps journaliers (Décision 9), pas seulement le nombre de crédits initial.

**Validation item plan.txt :** ✅ CORRECT (mentionné en creux dans la section sécurité).

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A (RECOMMANDÉ) — Réduire crédits initiaux + Turnstile CAPTCHA │
│   Impact: 9/10 | Faisabilité: 8/10 | Effort/Valeur: 8/10             │
│   1. Passer les crédits initiaux de 50 → 12 (cf. P0.4 + Monét. v2)    │
│      lancement conservatrice, augmentable à 18 après validation GPU)  │
│   2. Ajouter Cloudflare Turnstile (gratuit, invisible) sur la page     │
│      signup → vérification côté serveur dans handle_new_user()         │
│   Fichiers : migration SQL (DEFAULT 12), Auth.tsx (turnstile widget)   │
│   Supabase edge function ou Postgres trigger (vérif token)             │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Crédits initiaux = 0, débloqués après confirmation email      │
│   Impact: 8/10 | Faisabilité: 8/10 | Effort/Valeur: 7/10            │
│   Les 12 crédits sont ajoutés par webhook Supabase auth                │
│   (event: USER_EMAIL_CONFIRMED). Impossible d'utiliser sans email réel.│
│   Plus sûr mais friction légèrement supérieure à l'onboarding.        │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Vérification téléphonique                                     │
│   Impact: 9/10 | Faisabilité: 5/10 | Effort/Valeur: 4/10            │
│   Quasi-irrefutable mais forte friction. Nécessite Twilio/Vonage.     │
│   Trop lourd pour le lancement.                                        │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict : Plan A (Turnstile invisible = friction nulle + crédits 50→12). P0.**

---

## P0.4 — MODÈLE FREEMIUM : crédits initiaux conservateurs au lancement

**Révision (plan.txt v4) :** Sur GPU self-hosted à coût fixe, chaque génération freemium consomme du temps GPU réel. Démarrer conservateur et augmenter avec les données réelles est préférable à démarrer généreux et devoir réduire.

**Pipeline obligatoire :** analyze (1cr) → enhance (5cr)

| Option | Crédits | Ce que ça donne | Risque |
|--------|---------|-----------------|--------|
| 18cr | 3 analyses + 3 générations | Expérience complète × 3 | GPU saturé si forte adoption freemium |
| **12cr** ← reco (v2) | 1 analyse + 2 batchs de génération (11cr) + 1cr buffer | **Deux « aha moments »** → meilleure activation | Équilibré ; +1 batch GPU vs 10cr, compensé par revenu pub |
| ~~10cr~~ (v1, caduc) | 1 analyse + 1 génération + 4cr bonus | 1 expérience complète | Un seul « aha moment » |
| 5cr | 1 analyse uniquement OU 1 génération sans analyse | Trop frustrant | Trop restrictif |

> **Monétisation v2 (Décision 1) :** baseline 10 → 12. 12cr = 1 analyse + 2 batchs (11cr) + 1cr buffer → l'user atteint l'« aha moment » **deux fois** → activation nettement renforcée. Le coût GPU du 2e batch est partiellement compensé par le revenu pub (Décision 7) + throttle par cap journalier (Décision 9).

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A (RECOMMANDÉ) — 12 crédits initiaux (Monétisation v2)        │
│   Impact: 9/10 | Faisabilité: 10/10 | Effort/Valeur: 10/10           │
│   1 analyse (1cr) + 2 batchs génération (2×5cr) = 11cr utilisés.     │
│   1cr restant = buffer (2e analyse). DEUX « aha moments ».            │
│   Conservateur au lancement → augmenter à 18cr après validation.      │
│   → Migration SQL : DEFAULT 12 dans profiles                          │
│   → Kill-switch : si freemium abuse, réduire à 6 via feature flag     │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — 18 crédits (plan précédent)                                  │
│   Impact: 9/10 | Faisabilité: 10/10 | Effort/Valeur: 7/10           │
│   Plus généreux → meilleure 1ère impression, mais risque GPU si pics. │
│   À adopter dès que la capacité serveur est validée.                  │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — 5 crédits                                                    │
│   Impact: 4/10 | Faisabilité: 10/10 | Effort/Valeur: 3/10           │
│   Trop frustrant — 1 analyse sans génération possible = user frustré. │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict : Plan A. SQL DEFAULT 50 → DEFAULT 12 (Monétisation v2). Augmenter à 18 après validation de la capacité GPU. P0.**

---

## P0.5 — RGPD : GA4 s'initialise SANS consentement utilisateur

**Investigation :** `src/hooks/useAnalytics.ts:22–26` — GA4 init dans un `useEffect` sans aucun check du cookie consent. Le `CookieBanner.tsx` existe et dispatch les bons events, mais `useAnalytics` ne les écoute pas. Violation RGPD Art. 7.

**Validation item plan.txt :** ✅ CORRECT — et plus grave que prévu (Meta pixel absent = bon point).

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A (RECOMMANDÉ) — Conditionner initGA4 au consentement          │
│   Impact: 10/10 | Faisabilité: 10/10 | Effort/Valeur: 10/10          │
│   Dans useAnalytics.ts:22, lire localStorage('cookie-consent')         │
│   → si analytics: true seulement, appeler initGA4()                    │
│   + écouter 'glowrate:cookie-consent-change' pour init tardive         │
│   5 lignes de code. Compliance immédiate.                              │
│   Fichiers : src/hooks/useAnalytics.ts                                 │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Passer à GA4 en mode "consent mode v2" (Google standard)      │
│   Impact: 9/10 | Faisabilité: 7/10 | Effort/Valeur: 6/10            │
│   GA4 consent mode v2 = init partielle sans données personnelles,      │
│   données complètes après consentement. Plus riche en data mais       │
│   config plus complexe. Overkill pour le lancement.                   │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Désactiver GA4 entièrement jusqu'après le lancement           │
│   Impact: 4/10 | Faisabilité: 10/10 | Effort/Valeur: 3/10           │
│   Risque zéro mais on perd les analytics au moment le plus crucial.   │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict : Plan A. 5 lignes. P0 légal.**

---

## P0.6 — RGPD : Consentement email marketing + lien de désinscription ABSENT

**Investigation :** `supabase/migrations/20260503005_p2_email_reengagement.sql` — système D+7/D+30 actif sur tous les abonnés payants sans consentement explicite ni mécanisme de désinscription. Colonne `marketing_consent` inexistante en DB. Aucun lien `unsubscribe` dans les emails.

**Validation item plan.txt :** ✅ CORRECT.

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ ~~PLAN A~~ — ❌ INVALIDÉ (DEFAULT TRUE = illégal EU, ePrivacy + RGPD)  │
│   Deux critiques externes indépendantes confirment : opt-out présumé   │
│   pour email marketing commercial = exposition à amende CNIL +         │
│   blacklist SMTP. Ne pas implémenter.                                  │
├─────────────────────────────────────────────────────────────────────────┤
│ 🏆 PLAN B (NOUVEAU RECOMMANDÉ) — Désactiver au lancement              │
│   Impact: 8/10 | Faisabilité: 10/10 | Effort/Valeur: 10/10           │
│   1 ligne : commenter get_inactive_users() dans la migration cron.    │
│   Zéro email de re-engagement part. Zéro risque légal. Zéro colonne  │
│   à ajouter. Post-lancement : construire opt-in propre (Plan C).      │
│   Fichiers : 20260503005_p2_email_reengagement.sql (désactiver appel) │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Opt-in explicite au signup (post-lancement)                   │
│   Impact: 9/10 | Faisabilité: 7/10 | Effort/Valeur: 7/10            │
│   DEFAULT FALSE + case opt-in au signup + unsubscribe link dans email │
│   Meilleure pratique long terme. À construire sereinement post-launch.│
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict : Plan A. P0 légal (risque amende RGPD + blacklist domaine email).**

---

## P0.7 — RGPD : Cron de suppression automatique commenté (données non effacées)

**Investigation :** `supabase/migrations/20260505004_rgpd_data_retention_cron.sql` — toute l'infrastructure existe (trigger `last_active_at`, fonctions purge, audit trail) mais `cron.schedule()` est commenté. Les photos ne s'effacent pas en production.

**Validation item plan.txt :** ✅ CORRECT.

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A (RECOMMANDÉ) — Activer pg_cron + décommenter le cron        │
│   Impact: 9/10 | Faisabilité: 9/10 | Effort/Valeur: 9/10             │
│   1. Vérifier que pg_cron est activé sur le projet Supabase            │
│      (Dashboard → Database → Extensions → pg_cron)                    │
│   2. Run preview_expired_history() en dry-run pour vérifier            │
│   3. Décommenter cron.schedule() dans la migration                     │
│   4. Activer le cron de nettoyage character training (90j inactivité)  │
│   Fichiers : migration SQL (décommenter seulement, pas réécrire)       │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Edge function cron via Supabase Edge Runtime (sans pg_cron)   │
│   Impact: 8/10 | Faisabilité: 7/10 | Effort/Valeur: 6/10            │
│   Si pg_cron n'est pas dispo, déployer une edge function appellée      │
│   par Supabase Cron Jobs (nouveau feature 2025). Équivalent mais      │
│   plus de maintenance.                                                 │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Suppression manuelle mensuelle (admin dashboard)              │
│   Impact: 4/10 | Faisabilité: 9/10 | Effort/Valeur: 2/10            │
│   Non-automatique. Viola la promesse de la politique RGPD.            │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict : Plan A. P0 légal (conformité RGPD Art. 17 — droit à l'oubli).**

---

## P0.8 — REDIRECT PAIEMENT : Logique paywall freemium (2 cas)

**Investigation :** `src/components/EnhancementFlow.tsx:316–326`

**Logique clarifiée (Monétisation v2 — le flou est CONSERVÉ) :**
- **Cas A** — user a encore ≥5 crédits (peut générer) → après génération, résultats **floutés + watermark** → double chemin : **(A) pub `Unlock this result (30s)`** défloute l'image (watermark reste) · **(B) abonnement** défloute + retire watermark
- **Cas B** — user a <5 crédits (peut analyser mais pas générer) → paywall apparaît **à l'analyse**, avant de lancer

> ⚠️ **Mise à jour Monétisation v2 :** NE PAS retirer le flou (annule l'ancien pré-requis). Le freemium voit l'image **floutée + watermark** ; le déflou se fait par pub récompensée (SSV obligatoire) ou abonnement. La conversion premium se fait sur le **retrait du watermark** (abonnement uniquement), le déflou par pub étant le revenu secondaire.

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A (RECOMMANDÉ) — Double logique : post-gen OU à l'analyse      │
│   Impact: 9/10 | Faisabilité: 8/10 | Effort/Valeur: 9/10             │
│   Cas A (crédits ≥ 5) : générer normalement → paywall sur résultats   │
│   floutés + watermark → déflou par pub (30s) ou abonnement           │
│   Cas B (crédits < 5) : à onAnalysisComplete → setShowPaywallDialog() │
│   avant de déclencher la génération. Aucun temps GPU gaspillé.        │
│   Fichiers : useImageAnalysis.ts + EnhancementFlow.tsx                 │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Paywall uniquement post-génération (cas A seul)               │
│   Impact: 6/10 | Faisabilité: 10/10 | Effort/Valeur: 5/10           │
│   Ignore le Cas B → gaspille 1 génération GPU si crédits < 5.        │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Paywall à l'upload (avant toute analyse)                      │
│   Impact: 5/10 | Faisabilité: 8/10 | Effort/Valeur: 4/10           │
│   Prive l'user du "wow moment" du score → moins de conversion.        │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict : Plan A. P0 business.**

### Textes validés par le plan

**Cas A — après génération (résultats floutés + watermark ; déflou par pub `Unlock this result (30s)` ou abonnement) :**
> *"Ta transformation est prête 🎯*
> *Tu as utilisé tes 3 créations gratuites. Passe au plan payant pour continuer — sans filigrane."*
> Bouton : **Voir mes plans** · Lien secondaire : *Continuer avec filigrane*

**Cas B — à l'analyse (crédits insuffisants pour générer) :**
> *"Ton analyse est lancée ✅*
> *Tes crédits gratuits sont épuisés. Résultat prêt dans quelques secondes — choisis ton plan maintenant pour le débloquer immédiatement à la fin."*
> Bouton : **Choisir un plan** · Lien secondaire : *Voir l'analyse seulement*

*(Textes à intégrer dans FreemiumPaywallDialog.tsx + i18n 6 langues)*

---

## P0.9 — PRIX ABONNEMENTS : Réduction de 2€ + mention file d'attente Essential

**Investigation :** `src/pages/Plans.tsx:78–138` — prix actuels :  
Essential €9.99/mo · Pro €15.99/mo · Elite €27.99/mo  
Yearly : Essential €109.99 · Pro €175.99 · Elite €307.99

**Nouveaux prix voulus :**  
Essential €7.99/mo · Pro €13.99/mo · Elite €25.99/mo  
Yearly à recalculer (réduction proportionnelle ~2€×12 = 24€).

**File d'attente Essential :** Mention à ajouter sans effrayer. Suggestion de formulation :  
*"Aux heures de pointe, tes générations passent en file prioritaire — résultats garantis en quelques minutes."*

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A (RECOMMANDÉ) — Mise à jour prix + feature file d'attente    │
│   Impact: 8/10 | Faisabilité: 10/10 | Effort/Valeur: 9/10            │
│   Plans.tsx : mettre à jour les 6 prix (3 monthly + 3 yearly)          │
│   Yearly suggestion : Essential €95.99 (€8/mo eff.) · Pro €155.99     │
│   (€13/mo eff.) · Elite €289.99 (€24.17/mo eff.)                      │
│   Feature text Essential : ajout clé i18n + feature bullet avec        │
│   formulation positive (pas "peut être mis en attente", mais           │
│   "file prioritaire — résultats en quelques minutes")                  │
│   Fichiers : Plans.tsx, translations (6 langues)                      │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Réduction uniquement sur monthly, yearly inchangé             │
│   Impact: 5/10 | Faisabilité: 10/10 | Effort/Valeur: 4/10           │
│   Incohérent — si monthly baisse, yearly doit aussi baisser.          │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Lancer au prix actuel et baisser post-lancement               │
│   Impact: 4/10 | Faisabilité: 10/10 | Effort/Valeur: 3/10           │
│   Si tu veux ajuster prix, mieux le faire avant (utilisateurs          │
│   qui s'abonnent en early access attendent le meilleur prix).         │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict : Plan A. P0 business (prix impactent les premières conversions).**

---

## P0.10 — CHARACTER : Limiter l'accès au plan Pro minimum

**Investigation :** `/characters` route = `<ProtectedRoute>` uniquement. Aucun gate subscription dans `CharactersPage.tsx` ni `CharactersManager.tsx`. Character training = très coûteux (stockage + compute) → accessible à tous les freemium = perte directe.

**Validation item plan.txt :** ✅ CORRECT.

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A (RECOMMANDÉ) — Gate subscription dans CharactersPage         │
│   Impact: 9/10 | Faisabilité: 9/10 | Effort/Valeur: 9/10             │
│   Dans CharactersPage.tsx (ou via ProtectedRoute avec planRequired     │
│   prop), vérifier useCredits() → si plan === 'freemium' || plan ===   │
│   'essential' → redirect vers Plans avec upsell message.              │
│   Pattern déjà en place dans BananaModelSelector.tsx:28               │
│   (restriction FLUX à ['pro','elite','standard']) → copier ce pattern. │
│   Fichiers : CharactersPage.tsx, ProtectedRoute.tsx (si prop ajoutée) │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Character visible mais locked (teaser + upgrade CTA)          │
│   Impact: 8/10 | Faisabilité: 7/10 | Effort/Valeur: 7/10            │
│   Afficher la page avec un overlay "Pro requis" + preview des chars   │
│   démo. Meilleure conversion mais plus de dev.                        │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Limiter uniquement le nombre de characters (1 pour freemium) │
│   Impact: 4/10 | Faisabilité: 7/10 | Effort/Valeur: 3/10            │
│   Trop permissif — laisse les freemium entraîner 1 character.        │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict : Plan A (avec teaser optionnel post-lancement). P0.**

---

## P0.11 — TELEGRAM BOT : Vérifier secrets + test end-to-end

> ⬆️ Remonté depuis P2.2 — 5 minutes, canal de remontée bugs critique le jour J.

**Action :** `supabase secrets list` → confirmer `TELEGRAM_BOT_TOKEN` + `TELEGRAM_CHAT_ID` présents → soumettre un bug report via SupportPage → confirmer réception. Si absent : créer bot via @BotFather, définir les 2 secrets.  
**Fichiers :** Config Supabase uniquement (aucun code à modifier si déjà implémenté).

---

## P0.12 — 🚨 GOOGLE PLAY BILLING + APPLE IAP : Vérification côté serveur

> ➕ **Item manquant critique** — Le lancement est exclusivement sur Google Play et App Store. Les abonnements et achats de crédits passent par Google Play Billing et Apple In-App Purchase, PAS par Stripe (non implémenté). Sans validation serveur des tokens d'achat, n'importe qui peut simuler un achat et recevoir un abonnement gratuitement.

**Ce qui est requis AVANT le lancement :**

**Google Play :**
- Activer les Real-Time Developer Notifications (RTDN) via Pub/Sub → webhook vers edge function Supabase
- Valider les purchase tokens via Google Play Developer API (`purchases.subscriptions.get`)
- Vérifier la signature des notifications entrants

**Apple :**
- Configurer App Store Server Notifications (ASSN) v2 → webhook vers edge function Supabase
- Valider les receipts/transactions via `verifyReceipt` ou la nouvelle StoreKit 2 API
- Vérifier la signature JWS des notifications

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A UNIQUE (OBLIGATOIRE) — RevenueCat                            │
│   Impact: 10/10 | Faisabilité: 10/10 | Effort/Valeur: 10/10           │
│   SDK intégré en 2h. Gère automatiquement :                            │
│   - Validation receipts Google Play + Apple                            │
│   - Renouvellements, périodes de grâce, remboursements                 │
│   - Webhooks Supabase natifs → subscription_status mis à jour          │
│   - Dashboard MRR instantané dès J0                                    │
│   Free tier jusqu'à $2 500 MRR. RevenueCat voit les données           │
│   transactions (mentionner dans politique de confidentialité).         │
│   Migration vers webhooks manuels possible post-$10k MRR si souhaité. │
├─────────────────────────────────────────────────────────────────────────┤
│ ~~PLAN B~~ — Webhooks manuels Google RTDN + Apple ASSN v2             │
│   ❌ ÉLIMINÉ pour un lancement à J-5 — minimum 4-5 jours de dev       │
│   backend pur + bugs infinis (renouvellements, grâce, changement plan) │
│   Réserver à post-$10k MRR avec ingénieur backend dédié.              │
├─────────────────────────────────────────────────────────────────────────┤
│ ~~PLAN C~~ — Confiance aveugle côté client (DANGER)                   │
│   ❌ INTERDIT — fraude garantie dès J0.                                │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict : RevenueCat. Seule option viable pour un solo founder à J-5. P0 ABSOLU.**

---

## P0.13 — MONITORING & ALERTING MINIMAL

> ➕ Item manquant (consensus plan.txt + plan2.txt) — être aveugle le jour J face aux premiers crashs = impossible à corriger en temps réel.

**Actions avant lancement :**
1. Kill-switch GPU : plafonds journalier/hebdo/mensuel actifs + alertes Telegram à 50/75/90% (capacité, pas coût — le serveur est à prix fixe)
2. Health check serveur GPU : ping `/health` toutes les 30s → alerte Telegram si down >2 min
3. Alertes erreurs Edge Functions : Supabase Dashboard → Logs → filtrer sur `status >= 500`
4. Canal Telegram déjà en place (P0.11) → reçoit les bug reports users en temps réel
5. Optionnel mais recommandé : Sentry free tier sur le frontend (5 lignes de config)

**Fichiers :** Config serveur GPU (kill-switch, health check) + Supabase dashboard. Sentry : `src/main.tsx` si activé.

---

## P0.14 — CHECKLIST GO/NO-GO + TEST E2E COMPLET

> ➕ Item manquant (consensus plan.txt + plan2.txt) — filet de sécurité absolu avant d'ouvrir les vannes.

### Checklist Go/No-Go (à cocher le jour J)

```
□ GPU 24GB opérationnel — FLUX Kontext [dev] + CodeFormer + Real-ESRGAN + queue + kill-switch actifs (Sprint 0)
□ Sprint Validation IA passé (Nano Banana vs Qwen-Image vs FLUX Kontext) — gate bloquant
□ Flou freemium CONSERVÉ — résultats floutés + watermark ; déflou via pub récompensée (30s) ou abonnement (Monétisation v2)
□ Auth gate enhance-image actif (P0.1)
□ isRefinement validé serveur (P0.2)
□ Crédits initiaux = 10 en DB (P0.3/P0.4)
□ GA4 consent gate actif (P0.5)
□ Emails re-engagement désactivés (P0.6)
□ RGPD cron actif (P0.7)
□ Paywall logique Cas A/B fonctionnel (P0.8)
□ Prix corrects dans l'app (P0.9)
□ Character gated à Pro (P0.10)
□ Telegram reçoit les bug reports (P0.11)
□ RevenueCat validé bout-en-bout (P0.12) ← CHECKPOINT CRITIQUE
□ Alertes coûts GPU + kill-switch configurés (P0.13)
□ Clés API absentes du front-end — grep bundle propre (P0.16-1)
□ Sanitization anti-injection + RLS confirmées (P0.16-2)
□ Rate limiting serveur actif sur routes sensibles (P0.16-4)
□ Les 5 Tests de Release passés (ci-dessous)
```

### 🧪 Les 5 Tests de Release (OBLIGATOIRES avant "Release to Production")

**Test 1 — Paiements**
```
□ Achat Google Play réussi
□ Achat Apple réussi
□ Renouvellement simulé fonctionne
□ Annulation → statut mis à jour
```

**Test 2 — Crédits**
```
□ Attribution à l'achat
□ Débit à la génération
□ Recharge (boost) fonctionne
□ Synchronisation client ↔ serveur correcte
```

**Test 3 — Sécurité backend**
```
□ Appel enhance-image sans auth → HTTP 401
□ Bypass client (payload modifié) → rejeté serveur
□ Crédits négatifs impossibles (clamp serveur)
□ isRefinement forgé → rejeté
```

**Test 4 — Pipeline complet (sans intervention manuelle)**
```
Photo → Analyse → Conseils → Paiement → Génération → Historique
□ Le parcours complet s'enchaîne automatiquement
```

**Test 5 — Conditions réelles (réseau mobile 4G/5G, PAS en dev)**
```
□ upload → analyse : temps mesuré en conditions réelles
□ analyse → génération : temps mesuré en conditions réelles
□ Pas de timeout SSE sur réseau mobile lent
```

---

## P0.15 — PLAN DE ROLLBACK MINIMAL

> ➕ Item manquant (plan2.txt) — si quelque chose casse le jour J, réaction en 5 minutes.

| Scénario | Rollback |
|----------|---------|
| Pricing cassé (Plans.tsx) | `git revert` + redeploy Vite (~3 min) |
| Paywall ne s'affiche pas | Revert EnhancementFlow.tsx commit spécifique |
| Turnstile casse le signup | Désactiver feature flag `TURNSTILE_ENABLED=false` en Supabase env |
| Cron RGPD bug | `pg_cron.unschedule('purge-expired-data')` en SQL |
| IAP webhook bug | Désactiver endpoint temporairement + logs manuels |

---

## P0.16 — FONDAMENTAUX DE SÉCURITÉ : 4 vérifications impératives avant launch (plan2.txt)

> ➕ Item ajouté (plan2.txt — recommandation externe). Les 4 erreurs de sécurité les plus courantes et les plus coûteuses pour une app vibe-codée. **À vérifier impérativement avant d'ouvrir les vannes.** Statut indiqué par check : ✅ couvert / ⚠️ à vérifier / 🔴 lacune à corriger.

### 1. 🔑 Clés API JAMAIS exposées côté front-end — ⚠️ À AUDITER

**Risque :** une clé OpenAI / Stripe / Claude / Gemini / Replicate dans le bundle front = équivalent à donner sa carte bleue à un inconnu. Le bundle Vite est public.

**État GlowRate :** l'architecture est saine par design — tous les appels IA passent par des **edge functions Supabase** (clés en *Secrets* serveur, jamais dans le client). MAIS il faut le **prouver**, pas le supposer.

**Action de vérification (avant launch) :**
- Grep du bundle de prod + du code `src/` : aucune occurrence de `sk-`, `r8_`, clé Gemini, `SERVICE_ROLE_KEY`, `STRIPE_SECRET`, ou tout secret API hors `import.meta.env.VITE_*` destiné au public (seules `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` sont légitimement publiques)
- Confirmer que TOUTES les clés IA (Gemini, Replicate, futur GPU endpoint) résident en *Edge Function Secrets*, jamais en variable `VITE_`
- Vérifier que la clé `service_role` Supabase n'apparaît JAMAIS côté client (uniquement edge functions)

**Verdict attendu :** ✅ si grep propre. 🔴 si une seule clé sensible fuit → bloquant launch.

### 2. 🧼 Nettoyer TOUTES les entrées utilisateur (anti-injection) — 🔴 LACUNE À COMBLER

**Risque :** tout ce que l'utilisateur peut taper (barre de recherche, prompt, nom de personnage, style custom, champ texte) est un vecteur d'attaque — injection SQL, injection de prompt, vol de données d'autres utilisateurs.

**État GlowRate :** `sanitizeAiText()` (P1.4) ne traite QUE l'affichage (tirets/markdown) — **ce n'est PAS une protection anti-injection**. C'est une vraie lacune distincte.

**Action de vérification (avant launch) :**
- **SQL** : confirmer que TOUTES les requêtes passent par le client Supabase paramétré / RPC (jamais de SQL concaténé avec une entrée user). Vérifier les politiques **RLS** actives sur chaque table contenant des données user (profiles, characters, history, credits)
- **Prompt injection** : les entrées libres injectées dans les prompts IA (noms de personnages, styles custom, instructions) doivent être bornées (longueur max, échappement, liste blanche de caractères) pour éviter qu'un user injecte des instructions détournant le moteur ou exfiltrant le prompt système
- **XSS** : aucun `dangerouslySetInnerHTML` sur du contenu user non-assaini
- Appliquer une validation/sanitization centralisée sur chaque champ de saisie (Zod schema + trim + bornes) côté edge function (jamais uniquement côté client)

**Verdict attendu :** 🔴 P0 — un audit input dédié + RLS confirmées sont requis avant launch.

### 3. 🔐 Authentification déléguée à une plateforme — ✅ COUVERT (à confirmer)

**Risque :** gérer soi-même mots de passe / tokens / sessions = source n°1 de failles.

**État GlowRate :** ✅ **Supabase Auth** est déjà la plateforme d'authentification (gère sessions, JWT, refresh tokens). Renforcée par Turnstile au signup (P0.3) et l'auth gate enhance-image (P0.1).

**Action de vérification (avant launch) :**
- Confirmer qu'aucune gestion maison de mot de passe / token n'a été ajoutée à côté de Supabase Auth
- Confirmer que les sessions expirent correctement et que le refresh token est géré par le SDK (pas de token en localStorage non sécurisé hors mécanisme Supabase)

**Verdict attendu :** ✅ confirmé par design.

### 4. 🚦 Limitation de débit (rate limiting) sur les routes API — 🔴 LACUNE À COMBLER

**Risque :** sans rate limit, un script peut envoyer 10 000 requêtes/min → aspirer les données, abuser des fonctions IA (coût GPU réel), ou faire planter l'app. *« Si quelqu'un peut le faire, il le fera. »*

**État GlowRate :** rate limiting partiel — promo codes (5 tentatives/5 min, côté client localStorage uniquement = contournable) et mention d'un rate limit bypassé sur enhance-image non-authentifié (P0.1). **Pas de rate limiting serveur généralisé.** Lacune réelle.

**Action de vérification (avant launch) :**
- Ajouter un **rate limiting côté serveur** (edge function, par IP + par user_id) sur les routes sensibles : `enhance-image`, `analyze-image`, `redeem-code`, signup, et tout endpoint coûteux
- Le rate limit promo doit être **dupliqué côté serveur** (le localStorage seul est trivialement contournable)
- Cohérence avec le kill-switch financier (plafonds journalier/hebdo/mensuel déjà prévus) — le rate limit per-user complète le plafond global
- Quotas alignés sur les plafonds GPU (cf. section infra kill-switch)

**Verdict attendu :** 🔴 P0 — rate limiting serveur requis avant launch (protège directement le budget GPU).

### Synthèse P0.16

| # | Vérification | Statut actuel | Action |
|---|--------------|---------------|--------|
| 1 | Clés API hors front-end | ⚠️ sain par design, à prouver | Grep bundle + audit secrets |
| 2 | Sanitization anti-injection (SQL/prompt/XSS) | 🔴 lacune | Audit input dédié + RLS + bornes |
| 3 | Auth via plateforme | ✅ Supabase Auth | Confirmer absence de gestion maison |
| 4 | Rate limiting serveur | 🔴 lacune | Rate limit edge function par IP + user_id |

> **Lien avec les items existants :** ce bloc consolide et complète P0.1 (auth gate + rate limit bypass), P0.3 (Turnstile anti-bot), P1.4 (sanitize affichage ≠ anti-injection). Les points 2 et 4 sont de **vraies lacunes** à corriger avant launch, pas de simples confirmations.

---

<a id="p1-qualite"></a>
# 🟠 P1 — MIEUX DE FAIRE AVANT LE LANCEMENT

Ces items ne bloquent pas techniquement, mais leur absence dégradera la première impression utilisateur ou créera de la confusion.

---

## P1.1 — BUG : Photos historique rectangulaires (pas carrées)

**Investigation :** `src/pages/History.tsx:545` (Pro Retouch) et `592` (Magic Transform) — conteneurs avec hauteurs fixes (`h-[140px]`) sans `aspect-square`. La largeur est libre → forme rectangulaire.

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A (RECOMMANDÉ) — Remplacer h-[Xpx] par aspect-square         │
│   Impact: 7/10 | Faisabilité: 10/10 | Effort/Valeur: 10/10           │
│   Supprimer h-[140px] sm:h-[160px] → ajouter aspect-square w-full    │
│   sur les deux conteneurs (lignes 545 et 592). Pattern déjà utilisé   │
│   dans BeforeAfter.tsx:228 et BeforeAfterSlider.tsx:38.               │
│   Fichiers : src/pages/History.tsx                                     │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Hauteur fixe égale à largeur calculée (JS)                    │
│   Impact: 5/10 | Faisabilité: 7/10 | Effort/Valeur: 4/10            │
│   Plus complexe que CSS pur. Pas nécessaire.                          │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Format 4:3 (pas carré)                                        │
│   Impact: 4/10 | Faisabilité: 10/10 | Effort/Valeur: 6/10           │
│   Cohérent avec format photo natif mais incohérent avec le reste      │
│   de l'app (qui utilise aspect-square partout).                       │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict : Plan A. 2 lignes. P1.**

---

## P1.2 — BUG : Image uploadée ne s'affiche pas dans un carré

**Investigation :** `src/pages/Upload.tsx:838` — `max-h-[40vh] object-cover` sans contrainte de largeur/hauteur. Images portrait = trop hautes et étroites.

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A — Conteneur aspect-square + object-cover                    │
│   Impact: 7/10 | Faisabilité: 10/10 | Effort/Valeur: 10/10           │
│   <div className="aspect-square w-full max-w-[300px] mx-auto          │
│   overflow-hidden rounded-2xl">                                        │
│     <img className="w-full h-full object-cover" .../>                 │
│   </div>                                                               │
│   Aussi appliquer à ligne 1025 (onglet résultat analyse).             │
│   Fichiers : src/pages/Upload.tsx                                      │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — object-contain (montre l'image en entier, pas rognée)        │
│   Impact: 6/10 | Faisabilité: 10/10 | Effort/Valeur: 8/10           │
│   Barres laterales si l'image n'est pas carrée. Moins propre.         │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Laisser tel quel                                              │
│   Impact: 1/10 | Faisabilité: 10/10 | Effort/Valeur: 1/10           │
│   Incohérence visuelle notable dès la première utilisation.           │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict : Plan A. P1.**

---

## P1.3 — BUG : Espace à droite sur la page d'analyse

**Investigation :** `src/pages/Upload.tsx:963` — `<ScrollArea className="h-[70vh] px-4 py-6">`. Radix ScrollArea réserve ~16px pour la scrollbar track côté droit, créant une asymétrie visuelle même quand pas de scroll.

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A — Remplacer ScrollArea par div + overflow-y-auto             │
│   Impact: 6/10 | Faisabilité: 10/10 | Effort/Valeur: 9/10            │
│   <div className="h-[70vh] overflow-y-auto px-4 py-6">               │
│   Élimine la réservation de place scrollbar. Scrollbar native.        │
│   Fichiers : src/pages/Upload.tsx:963                                  │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Ajouter scrollbarGutter: "stable" via CSS                    │
│   Impact: 5/10 | Faisabilité: 8/10 | Effort/Valeur: 7/10            │
│   Force le gutter toujours visible → symétrique mais prend plus       │
│   de place. Subtil.                                                   │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Compenser avec padding-left: 16px côté gauche                │
│   Impact: 4/10 | Faisabilité: 10/10 | Effort/Valeur: 5/10           │
│   Hack. À éviter.                                                     │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict : Plan A. P1.**

---

## P1.4 — BUG : Tirets/dashes IA dans les textes affichés

**Investigation :** `src/lib/utils.ts:13–46` — `sanitizeAiText()` n'élimine pas `—`, `–`, `- ` bullets, `**bold**`, `*italic*`. Le texte Gemini contient ces patterns fréquemment.

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A — Étendre sanitizeAiText() avec 4 patterns supplémentaires  │
│   Impact: 7/10 | Faisabilité: 10/10 | Effort/Valeur: 10/10           │
│   cleaned = cleaned.replace(/^[\-\*•]\s+/gm, '');  // bullet dashes  │
│   cleaned = cleaned.replace(/\*\*(.+?)\*\*/g, '$1'); // bold         │
│   cleaned = cleaned.replace(/\*(.+?)\*/g, '$1');    // italic        │
│   cleaned = cleaned.replace(/—|–/g, '-');           // em/en dashes  │
│   Fichiers : src/lib/utils.ts                                          │
│   Portée : tous les endroits qui appellent sanitizeAiText() bénéficient│
│   automatiquement de la correction.                                    │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — ReactMarkdown pour render proprement le markdown IA           │
│   Impact: 8/10 | Faisabilité: 7/10 | Effort/Valeur: 6/10            │
│   Meilleur rendu mais plus de dépendances. Risque de layout shifts.   │
│   Post-lancement.                                                     │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Corriger au niveau du prompt Gemini (pas demander markdown)  │
│   Impact: 7/10 | Faisabilité: 7/10 | Effort/Valeur: 6/10            │
│   Ajouter "DO NOT use markdown formatting" dans goldenMasterPrompt.   │
│   Moins fiable (Gemini continue parfois malgré l'instruction).        │
│   Plan A + Plan C combinés = meilleur résultat.                       │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict : Plan A + Plan C (double sécurité). P1.**

---

## P1.4b — GUARD : Crédits insuffisants → message d'erreur clair pour TOUS les users

**Contexte :** Depuis que les users choisissent le nombre de variants (1 à 4), le coût est variable (5cr à 20cr). Si un user sélectionne plus de variants que ses crédits ne permettent, il faut un feedback immédiat — avant même de lancer la génération. Cas couverts : freemium avec 10cr qui sélectionne 4 variants (20cr requis), abonné avec 3cr restants qui tente 1 generation (5cr requis), etc.

**Investigation :** Le backend renvoie HTTP 402 `INSUFFICIENT_CREDITS` (enhance-image/index.ts:554). Mais le frontend doit intercepter cette erreur et afficher un message clair — à vérifier si c'est déjà géré dans EnhancementFlow.tsx.

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A (RECOMMANDÉ) — Check frontend pré-génération + toast erreur  │
│   Impact: 8/10 | Faisabilité: 9/10 | Effort/Valeur: 10/10             │
│   1. Avant d'appeler enhance-image, vérifier :                         │
│      if (userCredits < selectedVariants * 5) → toast d'erreur          │
│      "Tu as X crédits, cette génération en nécessite Y.                │
│       Réduis le nombre d'images ou recharge tes crédits."              │
│   2. Grisage du bouton "Générer" si crédits insuffisants +             │
│      tooltip explicatif sur le bouton grisé.                           │
│   3. Garder la validation backend (HTTP 402) comme dernier rempart.    │
│   Scope : TOUS les plans, pas seulement freemium.                      │
│   Fichiers : EnhancementFlow.tsx ou useEnhancementGeneration.ts        │
│   + useCredits.tsx (expose la valeur credits courante)                 │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Masquer automatiquement les options de variants inabordables  │
│   Impact: 7/10 | Faisabilité: 8/10 | Effort/Valeur: 7/10             │
│   Si credits = 7cr : griser les options "2 variants" (10cr), "3"(15cr)│
│   "4"(20cr). User ne peut cocher que ce qu'il peut payer.             │
│   Combinable avec Plan A (feedback sur ce qui est grisé).             │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Laisser le backend renvoyer 402 et afficher une erreur générique│
│   Impact: 3/10 | Faisabilité: 10/10 | Effort/Valeur: 2/10            │
│   Le 402 est déjà en place mais l'UX est mauvaise (erreur après        │
│   attente, pas avant le clic).                                        │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict : Plan A + B combinés (griser + message pré-clic). P1.**

---

## P1.5 — BUG : "Sessions par personne" dans les plans à supprimer

**Investigation :** `src/lib/translations/en.ts:1424,1431,1437` + `fr.ts:1419,1426,1432` — 3 clés × 6 langues. `Plans.tsx:87,111,132` les utilisent.

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A — Supprimer les 3 clés des 6 fichiers + Plans.tsx           │
│   Impact: 5/10 | Faisabilité: 10/10 | Effort/Valeur: 9/10            │
│   Supprimer essentialFeature3, proFeature4, eliteFeature4 dans        │
│   les 6 fichiers de traduction ET retirer les refs dans Plans.tsx.    │
│   Fichiers : Plans.tsx + 6 fichiers translations/                     │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Remplacer par une feature plus pertinente                     │
│   Impact: 6/10 | Faisabilité: 8/10 | Effort/Valeur: 7/10            │
│   Profiter de la suppression pour ajouter une vraie valeur             │
│   (ex: Essential = "Accès prioritaire aux nouveaux styles",           │
│   Pro = "Technicians nommés sur chaque variante", etc.)               │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Laisser mais reformuler ("Accès depuis 1 appareil")          │
│   Impact: 2/10 | Faisabilité: 10/10 | Effort/Valeur: 1/10           │
│   Confus pour l'utilisateur. Supprimer est mieux.                    │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict : Plan B (supprimer + remplacer par quelque chose de valeur). P1.**

---

## P1.6 — BUG : Styles example dans Characters affiche une variable brute

**Investigation :** `src/components/CharactersManager.tsx:991` appelle `t('...aestheticPlaceholder')` mais la clé dans les traductions est `aestheticPromptPlaceholder` → raw key affiché.

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A — Renommer la clé translation pour matcher le composant     │
│   Impact: 6/10 | Faisabilité: 10/10 | Effort/Valeur: 10/10           │
│   Dans les 6 fichiers translations/ : renommer                        │
│   aestheticPromptPlaceholder → aestheticPlaceholder.                  │
│   Zéro changement dans CharactersManager.tsx.                         │
│   Fichiers : 6 fichiers src/lib/translations/*.ts                     │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Modifier CharactersManager.tsx pour utiliser la bonne clé    │
│   Impact: 6/10 | Faisabilité: 10/10 | Effort/Valeur: 9/10           │
│   Ajouter un cas spécial pour aesthetic dans le switch/map.           │
│   Équivalent mais touch le composant → risque légèrement supérieur.   │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Utiliser un fallback dans t() si clé absente                 │
│   Impact: 5/10 | Faisabilité: 8/10 | Effort/Valeur: 5/10            │
│   Ne résout pas le fond. Masque le problème sans le fixer.            │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict : Plan A. Renommer la clé dans les 6 fichiers. P1.**

---

## P1.7 — BUG : Page d'analyse mal traduite (clés manquantes EN + 4 autres langues)

**Investigation :** `upload.result.enhanceButton` et `upload.result.newAnalysis` absents de en/de/es/it/pt. Aussi : strings hardcodées FR dans Upload.tsx (lignes 1015, 1016, 1017, 1077, 1133).

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A — Ajouter clés manquantes (6 langues) + dé-hardcoder Upload │
│   Impact: 7/10 | Faisabilité: 9/10 | Effort/Valeur: 9/10             │
│   1. Ajouter enhanceButton + newAnalysis dans en/de/es/it/pt           │
│   2. Remplacer les 5 strings hardcodées FR dans Upload.tsx par t(...)  │
│   Règle anti-doublon i18n : vérifier unicité des sections top-level   │
│   après modification (grep -c "^    upload:" *.ts)                    │
│   Fichiers : 6 translations/ + Upload.tsx                             │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Scan i18n complet + correction en un batch                   │
│   Impact: 8/10 | Faisabilité: 6/10 | Effort/Valeur: 5/10            │
│   Script qui compare fr.ts vs les 5 autres et liste tous les gaps.    │
│   Mieux fait une fois que d'appliquer des correctifs fragmentés.     │
│   Recommandé en P3 pour le nettoyage i18n global.                    │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Laisser fr en fallback automatique                            │
│   Impact: 2/10 | Faisabilité: 10/10 | Effort/Valeur: 1/10           │
│   L'app affiche les clés brutes, pas le FR en fallback.              │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict : Plan A. P1.**

---

## ~~P1.8~~ → P2 — CAMÉRA MOBILE : Prend la photo direct sans preview

> ⬇️ **Descendu en P2** (consensus plan.txt + plan2.txt) — le flow actuel fonctionne, même imparfaitement. Non bloquant pour la première impression. À corriger semaine 1 post-lancement.

**Investigation :** `src/hooks/useCamera.tsx:19–76` — capture headless en 500ms sans UI preview. L'utilisateur ne peut pas composer sa prise de vue.

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A (RECOMMANDÉ) — <input type="file" capture="user">           │
│   Impact: 8/10 | Faisabilité: 10/10 | Effort/Valeur: 10/10           │
│   Remplacer useCamera.tsx par un simple input HTML avec               │
│   accept="image/*" capture="user" sur mobile.                         │
│   Le système d'exploitation gère nativement le preview + shutter.    │
│   Aucune permission getUserMedia requise. Fonctionne iOS + Android.   │
│   Fichiers : UploadZone.tsx + useCamera.tsx (peut être simplifié/retiré)│
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Modal preview vidéo + bouton shutter custom                  │
│   Impact: 9/10 | Faisabilité: 7/10 | Effort/Valeur: 6/10            │
│   Plus beau UX mais 2-3x plus de dev, gestion des permissions,       │
│   compatibilité iOS Safari (restrictions getUserMedia).               │
│   Post-lancement si Plan A n'est pas suffisant.                       │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Garder le système actuel avec un compte à rebours visible    │
│   Impact: 3/10 | Faisabilité: 10/10 | Effort/Valeur: 2/10           │
│   Ne résout pas le problème de composition de la photo.              │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict : Plan A. Simple, robuste, natif. P1.**

---

## P1.9 — PRO RETOUCH : Montrer les 4 variants + noms des techniciens

**Investigation :** `VariantCarousel.tsx:344` — `basis-4/5` mobile (1 visible) / `basis-1/2` desktop (2 visible). Aucun nom de technicien affiché sous les variants.

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A (RECOMMANDÉ) — 2 colonnes sur mobile aussi + nom technicien │
│   Impact: 8/10 | Faisabilité: 8/10 | Effort/Valeur: 8/10             │
│   1. Carousel : basis-1/2 dès sm (2 colonnes partout)                 │
│   2. Sous chaque variant : label du technicien (SCULPTOR / COLORIST / │
│   OPTICIAN / RESTORER) si disponible dans les metadata SSE            │
│   3. Noms traduits et user-friendly ("Le Sculpteur", "Le Coloriste")  │
│   Vérifier que le nom du technicien est bien transmis dans SSE events  │
│   (enhance-image:2407) et stocké dans VariantData.                   │
│   Fichiers : VariantCarousel.tsx, SSEVariantData type, translations   │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — 4 variants en grille 2×2 (sans carousel)                    │
│   Impact: 7/10 | Faisabilité: 7/10 | Effort/Valeur: 6/10            │
│   Montre tout d'un coup. Mais les images seraient très petites sur   │
│   mobile. Carousel 2-col = meilleur compromis.                       │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Option user : carousel OU grille (toggle)                    │
│   Impact: 6/10 | Faisabilité: 6/10 | Effort/Valeur: 4/10            │
│   Over-engineered pour le lancement.                                  │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict : Plan A. P1 (impact perçu fort — les 4 techniciens = USP de l'app).**

---

## P1.10 — IMPROVING TIPS : Remplacer par "ce qui a été fait"

**Investigation :** `src/pages/History.tsx:509–514,672–677` — affiche `item.advice` (conseils pré-génération sur l'original, pas ce qui a été fait). `currentAdvice` post-génération n'est pas sauvegardé en DB.

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A — Section "Ce qui a été fait" basée sur strategyName/desc   │
│   Impact: 7/10 | Faisabilité: 8/10 | Effort/Valeur: 8/10             │
│   1. Renommer "Improving Tips" → "Ce qui a été retouché" (Pro Retouch)│
│      ou "Vision créative appliquée" (Magic Transform)                 │
│   2. Utiliser strategy_name + strategy_description (déjà en DB ?)    │
│      Vérifier que history table stocke ces champs.                    │
│   3. Si absent : sauvegarder strategyName depuis SSE completion event │
│      dans history record UPDATE                                        │
│   Fichiers : History.tsx, enhance-image/index.ts (save to DB), types │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Supprimer simplement la section "Improving Tips"             │
│   Impact: 5/10 | Faisabilité: 10/10 | Effort/Valeur: 7/10           │
│   Mieux que d'afficher quelque chose de trompeur. Minimaliste.       │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Garder pour Pro Retouch uniquement, supprimer pour Créatif   │
│   Impact: 6/10 | Faisabilité: 8/10 | Effort/Valeur: 7/10           │
│   Plan.txt le suggère — "on peut parler d'amélioration que sur le    │
│   mode pro retouch". Bon compromis si les données sont disponibles.  │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict : Plan C (Pro Retouch = ce qui a été fait, Créatif = vision appliquée). P1.**

---

## P1.11 — QUALITÉ ANALYSE : Conseils esthétiques insuffisants

**Investigation :** `goldenMasterPrompt.ts` — `advice_quick` a AUCUNE instruction dédiée dans le prompt. Généré par inférence d'exemple seulement. Pas de guidance sur la personne, la composition, l'éclairage.

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A — Ajouter bloc instruction advice_quick dans Golden Master  │
│   Impact: 8/10 | Faisabilité: 9/10 | Effort/Valeur: 9/10             │
│   Dans goldenMasterPrompt.ts, ajouter après le bloc des quantum scores│
│   un bloc dédié :                                                     │
│   "📸 ADVICE_QUICK: Provide 3-5 specific, actionable recommendations  │
│   addressing BOTH the person's aesthetic (pose, expression, skin,     │
│   makeup opportunity, outfit) AND the photo's composition (framing,   │
│   lighting, background, depth of field). Each tip = 1 sentence max.  │
│   Use professional photography vocabulary. NO generic tips."          │
│   Fichiers : _shared/goldenMasterPrompt.ts (Grep+Range ±30 lignes)   │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Séparer en 2 champs (person_advice + photo_advice)           │
│   Impact: 7/10 | Faisabilité: 6/10 | Effort/Valeur: 5/10            │
│   Plus structuré mais cascade de changements (types, DB, UI).        │
│   Post-lancement.                                                     │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Laisser tel quel                                              │
│   Impact: 1/10 | Faisabilité: 10/10 | Effort/Valeur: 1/10           │
│   Les conseils sont actuellement trop génériques pour apporter         │
│   de la valeur. Amélioration = différenciation produit.              │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict : Plan A. Important pour la rétention (les users viennent pour des conseils perso). P1.**

---

## P1.12 — BOOSTS : Autoriser freemium avec prix majorés

**Investigation :** `Plans.tsx:366` — boosts masqués si `currentPlan === 'freemium'`. Prices actuels : €2.99 / €5.99 / €9.99 / €15.99 / €27.99.

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A — Afficher pour freemium avec tarif majoré (+50%)           │
│   Impact: 7/10 | Faisabilité: 8/10 | Effort/Valeur: 8/10             │
│   Retirer la condition currentPlan !== 'freemium'.                    │
│   Freemium voit les boosts mais à tarif majoré :                      │
│   €4.49 / €8.99 / €14.99 / €23.99 / €41.99                           │
│   (subscriber = prix normal, badge "Économisez X% en vous abonnant")  │
│   Fichiers : Plans.tsx, translations (6 langues pour nouveaux labels) │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Même prix pour tous, mais freemium nécessite carte enregistrée│
│   Impact: 5/10 | Faisabilité: 6/10 | Effort/Valeur: 4/10            │
│   Friction sans avantage.                                             │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Freemium peut acheter uniquement le plus petit boost         │
│   Impact: 4/10 | Faisabilité: 8/10 | Effort/Valeur: 4/10           │
│   Trop restrictif. Limite le revenu potentiel.                       │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict révisé (alignement plan.txt + plan2.txt) : ⬇️ DESCENDU EN P2 — Bloquer les boosts freemium au lancement (condition `currentPlan !== 'freemium'` reste en place). Zéro complexité pricing, zéro dual-price à gérer. À activer post-lancement avec données réelles sur les comportements.**

---

## P1.13 — DÉTECTION SHOT TYPE : Medium shot vs Full Body trop ambiguë

**Investigation :** `_shared/goldenMasterPrompt.ts:483–489` + `analyze-image/index.ts:168–188` — frontière MEDIUM_SHOT/FULL_BODY floue. Aucun alias pour 3/4 body → mal classé en MEDIUM.

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A — Clarifier instructions Gemini + enrichir la normalisation │
│   Impact: 7/10 | Faisabilité: 8/10 | Effort/Valeur: 8/10             │
│   1. goldenMasterPrompt.ts : affiner la définition                    │
│   MEDIUM_SHOT = "Waist up ONLY — lower body NOT visible"              │
│   FULL_BODY = "Visible from head to at least knees (or full)"         │
│   TROIS_QUARTS = nouveau label : "Hips to head, lower legs cut off"  │
│   2. analyze-image/index.ts normalisation : ajouter aliases            │
│   three_quarter/3_4_body/knees_up → FULL_BODY (ou nouveau type)      │
│   Fichiers : goldenMasterPrompt.ts (Grep+Range), analyze-image/index.ts│
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Post-process côté frontend : toujours montrer les 2 options  │
│   Impact: 4/10 | Faisabilité: 7/10 | Effort/Valeur: 3/10           │
│   Si détection ambiguë, proposer "Est-ce correct ?" à l'utilisateur. │
│   Trop de friction pour si peu.                                       │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Laisser Gemini décider sans contrainte strict                │
│   Impact: 2/10 | Faisabilité: 10/10 | Effort/Valeur: 1/10           │
│   Résout rien.                                                        │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict : Plan A. P1.**

---

## ~~P1.14~~ → P2 — SLIDER : Permettre de glisser directement sur la photo

> ⬇️ **Descendu en P2** (consensus plan.txt + plan2.txt) — amélioration UX cosmétique. Le slider du bas fonctionne. À faire semaine 1 post-lancement.

**Investigation :** `BeforeAfterSlider.tsx` — seul le contrôle en bas est interactif. L'image n'a aucun handler pointer.

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A — Ajouter handlers pointer sur le conteneur image           │
│   Impact: 7/10 | Faisabilité: 8/10 | Effort/Valeur: 9/10             │
│   Sur la div conteneur (ligne 38) :                                   │
│   onMouseDown={handleDragStart} onMouseMove={handleDrag}              │
│   onTouchStart={handleDragStart} onTouchMove={handleDrag}             │
│   handleDrag calcule (clientX - rect.left) / rect.width * 100         │
│   et appelle setSliderValue(). Le handle visuel suit.                 │
│   Bottom slider gardé pour accessibilité.                             │
│   Fichiers : src/components/BeforeAfterSlider.tsx                     │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Icône de glissement overlay (hint visuel) seulement          │
│   Impact: 3/10 | Faisabilité: 10/10 | Effort/Valeur: 5/10           │
│   Améliore la découvrabilité mais n'active pas le drag sur l'image.  │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Utiliser une librairie react-compare-slider                  │
│   Impact: 7/10 | Faisabilité: 7/10 | Effort/Valeur: 5/10            │
│   Fonctionnel mais ajoute une dépendance pour quelque chose           │
│   implémentable en 20 lignes.                                        │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict : Plan A. P1.**

---

## ~~P1.15~~ → P2 — ABONNEMENTS YEARLY : Mieux expliquer les détails

> ⬇️ **Descendu en P2** (consensus plan.txt + plan2.txt) — prix visibles, conditions dans les CGU. Les premières hésitations users fourniront les données pour améliorer ce bloc. Semaine 1 post-lancement.

**Investigation :** `Plans.tsx:197–349` — informations fragmentées, pas de bloc clair. Manque : durée d'engagement, annulation, proration, politique de remboursement.

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A — Bloc récapitulatif "Ce que comprend l'annuel" centralisé  │
│   Impact: 6/10 | Faisabilité: 8/10 | Effort/Valeur: 8/10             │
│   Créer un bloc d'info expandable sous les cards yearly :             │
│   ✅ Économisez X€ vs mensuel | ✅ Bonus crédits J+8/J+15 renouvelés  │
│   ✅ Résiliation possible à tout moment (prend effet fin de période)  │
│   ✅ Facturation annuelle en une fois                                 │
│   Fichiers : Plans.tsx, translations (6 langues)                     │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Tooltip info (ℹ️) sur chaque card yearly                     │
│   Impact: 5/10 | Faisabilité: 8/10 | Effort/Valeur: 7/10           │
│   Plus discret. Moins visible mais moins encombrant.                 │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Laisser tel quel                                              │
│   Impact: 2/10 | Faisabilité: 10/10 | Effort/Valeur: 1/10           │
│   Les utilisateurs hésiteront à payer 12 mois sans infos claires.   │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict : Plan A. P1.**

---

## ~~P1.16~~ → P2 — RÉSUMÉ PAGE RÉSULTAT : Court texte de ce qui a été fait

> ⬇️ **Descendu en P2** (consensus plan.txt + plan2.txt) — l'info existe déjà dans l'accordion. Pure polish. Semaine 1 post-lancement.

**Investigation :** `FinalResult.tsx` — strategyName + strategyDescription existent mais enfouis dans accordion "Applied Strategy". Pas de résumé proéminent.

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A — Badge "Ce qui a été appliqué" en en-tête du résultat      │
│   Impact: 7/10 | Faisabilité: 9/10 | Effort/Valeur: 9/10             │
│   Sous le score, avant le carousel :                                  │
│   <div className="text-sm text-muted-foreground text-center">         │
│     ✨ {strategyName} · Mode {renderMode} · {derivative}              │
│   </div>                                                              │
│   Simple, informatif, non-intrusif. Utilise des données déjà dispo.  │
│   Fichiers : src/components/FinalResult.tsx                           │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Description longue type "La IA a retouché..."                │
│   Impact: 6/10 | Faisabilité: 7/10 | Effort/Valeur: 5/10           │
│   Nécessite une nouvelle génération Gemini post-process. Coût +       │
│   latence. Post-lancement.                                            │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Rendre l'accordion "Applied Strategy" déplié par défaut      │
│   Impact: 5/10 | Faisabilité: 10/10 | Effort/Valeur: 7/10          │
│   Moins élégant (mur de texte au dessus des images).                 │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict : Plan A. P1.**

---

<a id="p2-post-requis"></a>
# 🟡 P2 — IMPÉRATIVEMENT APRÈS LE LANCEMENT

Requis légalement ou pour la qualité produit, mais peut attendre la semaine post-lancement.

---

## P2.1 — CLAUSE DMCA / TAKEDOWN dans les CGU

**Investigation :** `docs/legal/TERMS_OF_SERVICE.md:187–194` — section signalement existe (🚩 button, email, 48h). Pas de clause DMCA 24h ni procédure formelle.

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A — Ajouter clause DMCA avec procédure formelle               │
│   Impact: 7/10 | Faisabilité: 9/10 | Effort/Valeur: 9/10             │
│   Ajout dans les 2 fichiers ToS (FR + EN) :                           │
│   "§X — Procédure de signalement de contenu (DMCA / EUCD)            │
│   Tout contenu signalé est examiné sous 24h ouvrées. Si la            │
│   violation est confirmée, le contenu est retiré immédiatement.       │
│   Pour signaler : support@glowrate.app avec objet 'DMCA Notice'.     │
│   Contre-notification possible sous 10 jours ouvrés."                │
│   Fichiers : docs/legal/TERMS_OF_SERVICE.md + *.en.md                │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Délai 48h au lieu de 24h                                     │
│   Impact: 6/10 | Faisabilité: 9/10 | Effort/Valeur: 8/10           │
│   Plus réaliste pour un solo founder. 24h peut créer des obligations. │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Ne rien ajouter avant lancement                              │
│   Impact: 3/10 | Faisabilité: 10/10 | Effort/Valeur: 2/10          │
│   Risque légal faible au lancement mais grandit avec la base users.  │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict : Plan B (48h, réaliste). P2 (P1 si tu veux être blindé dès le lancement).**

---

## ~~P2.2~~ → P0.11 — TELEGRAM BOT : Vérifier réception des bug reports

> ⬆️ **Remonté en P0** (consensus plan.txt + plan2.txt) — 5 minutes de vérification. Canal de remontée mort le jour J = aveugle face aux premiers crashs.

**Investigation :** Edge function `telegram-handler` EXISTE et est complète. Dépend de 2 secrets : `TELEGRAM_BOT_TOKEN` + `TELEGRAM_CHAT_ID`.

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A — Vérifier secrets + tester end-to-end                     │
│   Impact: 8/10 | Faisabilité: 10/10 | Effort/Valeur: 10/10           │
│   1. `supabase secrets list` → confirmer TELEGRAM_BOT_TOKEN +         │
│      TELEGRAM_CHAT_ID présents                                        │
│   2. Soumettre un bug report via SupportPage et confirmer réception   │
│   3. Tester la réponse directe (si le bot supporte le reverse reply)  │
│   Fichiers : aucun — vérification config seulement                   │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Configurer si absent (créer le bot Telegram)                 │
│   Impact: 8/10 | Faisabilité: 8/10 | Effort/Valeur: 8/10           │
│   @BotFather → créer bot → récupérer token → définir secret          │
│   Si déjà configuré : Plan A suffit.                                 │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Passer à un autre canal (email, Slack)                       │
│   Impact: 5/10 | Faisabilité: 7/10 | Effort/Valeur: 3/10           │
│   L'infrastructure Telegram est déjà là. Inutile de migrer.         │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict : Plan A (5 minutes de vérification). P2 → à faire dans les 48h post-lancement.**

---

## P2.3 — CHARACTER AUTO-SELFIE pour personnage unique

**Investigation :** `CategorySelector.tsx:62,72–82` — couple/group auto-lock existe. Aucun auto-set pour single character → selfie.

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A — Ajouter lockedToSelfie quand selectedCharacterIds.length=1│
│   Impact: 7/10 | Faisabilité: 8/10 | Effort/Valeur: 8/10             │
│   Dans Upload.tsx, parallèlement à lockedToGroup :                    │
│   lockedToSelfie={selectedCharacterIds.length === 1}                  │
│   Dans CategorySelector : si lockedToSelfie → forcer category=selfie  │
│   (ou portrait selon ce qui est plus approprié).                     │
│   Fichiers : Upload.tsx + CategorySelector.tsx                        │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Suggestion non-forcée (auto-sélectionner mais permettre        │
│   le changement)                                                      │
│   Impact: 6/10 | Faisabilité: 8/10 | Effort/Valeur: 7/10           │
│   Pré-sélectionner selfie/portrait, laisser l'user changer.          │
│   Moins strict mais plus flexible pour les cas où selfie n'est pas   │
│   la bonne catégorie (ex: full body avec 1 perso).                  │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Laisser tel quel                                              │
│   Impact: 3/10 | Faisabilité: 10/10 | Effort/Valeur: 2/10           │
│   L'user doit sélectionner manuellement → friction inutile.          │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict : Plan B (auto-sélect non-forcé = plus flexible). P2.**

---

## P2.4 — CHARACTER TRAINING : Déplacer dans Character + bloquer jusqu'à "ready"

**Investigation :** Training = onglet séparé Upload.tsx. Aucun gate "must be ready" avant utilisation d'un personnage.

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A — Training embedded + banner "En cours d'apprentissage"     │
│   Impact: 8/10 | Faisabilité: 7/10 | Effort/Valeur: 7/10             │
│   1. CharactersManager : ajouter CTA "Améliorer l'entraînement" qui   │
│      ouvre un drawer/modal de training (déplace depuis l'onglet Upload)│
│   2. Si character.status !== 'ready' → overlay sur le character card  │
│      "Entraînement en cours — résultats bientôt disponibles"         │
│   3. Dans Upload : si le perso sélectionné n'est pas ready →          │
│      avertissement (pas blocage dur, sauf si < seuil minimum)         │
│   Fichiers : CharactersManager.tsx, CharactersPage.tsx, Upload.tsx   │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Blocage dur si < "ready"                                     │
│   Impact: 7/10 | Faisabilité: 7/10 | Effort/Valeur: 6/10           │
│   Plus strict. Risque de frustration si training prend du temps.    │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Garder l'onglet séparé mais améliorer le discoverability     │
│   Impact: 4/10 | Faisabilité: 9/10 | Effort/Valeur: 4/10           │
│   Moins bon UX (2 endroits différents pour gérer le même perso).    │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict : Plan A. P2.**

---

## P2.5 — SOUS-CRITÈRES HISTORIQUE : Absents sur anciens items

**Investigation :** Sous-critères affichés SI `data.subScores` présent (History.tsx:735). Anciens items sans quantum data = rien affiché.

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A — Message placeholder pour les anciens items                │
│   Impact: 5/10 | Faisabilité: 9/10 | Effort/Valeur: 9/10             │
│   Si !data.subScores : afficher "Scores détaillés disponibles sur     │
│   les nouvelles analyses" au lieu de rien.                            │
│   Fichiers : src/pages/History.tsx:735                               │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Backfill des anciens items (re-analyser en background)       │
│   Impact: 7/10 | Faisabilité: 5/10 | Effort/Valeur: 4/10           │
│   Coûteux en tokens Gemini. Non prioritaire.                         │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Laisser vide (comportement actuel)                           │
│   Impact: 2/10 | Faisabilité: 10/10 | Effort/Valeur: 1/10          │
│   Confus pour l'user qui cherche ses sous-critères.                  │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict : Plan A. 2 lignes. P2.**

---

## P2.6 — ACCÈS PHOTOS D'ENTRAÎNEMENT CHARACTER

**Investigation :** Seul "supprimer tout le personnage" possible. Aucune UI pour voir/supprimer photos individuelles. Backend: 4 photos rolling dans `reference_photos[]` + bucket `character-photos`.

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A — Drawer "Photos d'entraînement" dans le character card     │
│   Impact: 7/10 | Faisabilité: 7/10 | Effort/Valeur: 7/10             │
│   Dans CharactersManager, bouton "Voir photos" → drawer listant les   │
│   photos du bucket → chaque photo a un bouton supprimer qui appelle  │
│   manage-character avec action: "delete_training_photo"               │
│   + mise à jour reference_photos[] en DB.                             │
│   Fichiers : CharactersManager.tsx, manage-character/index.ts         │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Montrer uniquement la photo principale (déjà visible)        │
│   Impact: 3/10 | Faisabilité: 10/10 | Effort/Valeur: 3/10          │
│   Insuffisant si l'user veut retirer une mauvaise photo.             │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Permettre reset complet (déjà en place) + doc explicative   │
│   Impact: 3/10 | Faisabilité: 9/10 | Effort/Valeur: 3/10          │
│   L'option "reset learning" existe déjà. Complémentaire au Plan A.  │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict : Plan A. P2.**

---

## P2.7 — IMPACT ENTRAÎNEMENT CHARACTER (close-up vs full body)

**Investigation :** La diversité d'angles est TRACKÉE (`angle_coverage`) mais JAMAIS UTILISÉE à la génération (`generate-from-character` ignore le tracking).

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A — Router dynamiquement vers la photo d'angle correspondant  │
│   Impact: 8/10 | Faisabilité: 7/10 | Effort/Valeur: 7/10             │
│   Dans generate-from-character : si shotType = CLOSE_UP → prioriser  │
│   la photo close-up du character (depuis reference_photos[]).         │
│   Si FULL_BODY → prioriser la photo full-body.                        │
│   Si l'angle n'est pas dans les photos → fallback vers photo principale│
│   Fichiers : generate-from-character/index.ts                         │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Envoyer TOUTES les reference_photos[] comme références multiples│
│   Impact: 7/10 | Faisabilité: 6/10 | Effort/Valeur: 5/10           │
│   Si le modèle supporte multi-image reference. Plus lourd en API.    │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Ne rien changer + documenter la limitation                   │
│   Impact: 1/10 | Faisabilité: 10/10 | Effort/Valeur: 1/10          │
│   La valeur "diversité d'angles" reste théorique.                   │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict : Plan A. P2 (potentiel de différenciation fort sur la fidélité des personnages).**

---

<a id="p3-nice-to-have"></a>
# 🟢 P3 — MIEUX DE FAIRE APRÈS LE LANCEMENT

Améliorations de valeur, mais aucun impact bloquant sur le lancement ou la conformité.

---

## P3.1 — ARCHITECTURE HTML PAGE

**Item plan.txt :** "MAP ENTIRE ARCHITECTURE INTO ONE HTML PAGE"

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A — Utiliser graphify (déjà en place) pour générer la page    │
│   Impact: 6/10 | Faisabilité: 10/10 | Effort/Valeur: 9/10            │
│   graphify update . → génère graphify-out/index.html avec clusters    │
│   + communautés + noeuds dieu. Déjà fonctionnel dans ce projet.      │
│   Commande : graphify update . (AST-only, 0 coût API)                │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Page HTML statique manuscrite                                │
│   Impact: 7/10 | Faisabilité: 5/10 | Effort/Valeur: 3/10           │
│   Plus lisible mais devient stale immédiatement. Graphify auto-update.│
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — GLOW_UP_SYSTEM_ARCHITECTURE.md suffit                        │
│   Impact: 4/10 | Faisabilité: 10/10 | Effort/Valeur: 5/10          │
│   Moins visuel mais toujours à jour si bien maintenu.               │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict : Plan A. Utiliser `graphify update .` après le lancement. P3.**

---

<a id="cashflow"></a>
# 💰 STRATÉGIE INFRA AI — SELF-HOSTED DÈS LE LANCEMENT

> **Décision finale (plan.txt v4) :** Zéro Replicate, même au lancement. Coût fixe, zéro risque de facture variable. Un influenceur qui envoie 10 000 users = même facture mensuelle, queue gérée proprement.

## Stack cible — dès J0 (100% self-hosted génération)

| Rôle | Modèle | Hébergement | Coût |
|------|--------|-------------|------|
| **Génération Pro Retouch** | **Qwen-Image** + CodeFormer + Real-ESRGAN | GPU dédié | Fixe mensuel |
| **Génération Creative** | **FLUX Kontext** + CodeFormer léger | GPU dédié (même carte) | Fixe mensuel |
| **Analyse + scoring** | **Gemini** (API) | Externe | ~$2-5/mois à faible volume |

> L'analyse reste sur Gemini au lancement (les modèles cités — Qwen-Image, FLUX Kontext — sont des moteurs de génération/édition, pas d'analyse). Migrer l'analyse sur GPU uniquement avec une carte supplémentaire, post-launch.

---

## 1. GPU Provider recommandé

**Décision de lancement : 1× GPU 24GB — validé via le Sprint Modèle avant toute migration.**

> ⚠️ **Infrastructure provisoire.** Le sizing devient définitif après la sélection du modèle. FLUX Kontext FP8 seul tient sur 24GB à 1024px (~23GB peak). Le second GPU arrive quand le trafic le justifie.

**Phase 1 — Lancement : 1× GPU 24GB (RTX 4090 ou A5000)**

| Critère | Scaleway / Provider EU | Vast.ai On-Demand RTX 4090 |
|---------|----------------------|--------------------------|
| VRAM | **24GB** | 24GB |
| Prix/mois | **~€200-300** | ~€200-350 |
| Uptime | **99%+** | ~95-98% |
| Localisation | **EU — RGPD ✅** | USA/global |
| Hot-swap modèles | ✅ (20-35s entre modes) | ✅ |

**Budget VRAM 24GB — FLUX Kontext seul (Phase 1) :**
- FLUX Kontext FP8 : ~12GB (poids)
- Activations @1024px : ~5GB
- CodeFormer + Real-ESRGAN : ~1.5GB
- ComfyUI + OS + CUDA : ~4.5GB
- **Total peak : ~23GB ✅ (1GB de marge)**

> **Vast.ai Spot = exclu définitivement.** Interruption en pleine génération payante = remboursement + fureur. On-demand uniquement.

> **Privilégier un provider EU** (Scaleway, ou Vast.ai si EU region disponible) pour la conformité RGPD.

**Phase 2 — Quand ça décolle : 2× GPU 24GB (pas 1× 48GB)**
- GPU 1 → Creative Mode · GPU 2 → Pro Retouch
- Double débit, séparation des modes, meilleure résilience, coût similaire ou inférieur à 1× 48GB

---

## 2. Modèles — voir section « MODEL SELECTION GATE » en fin de doc

- **Pro Retouch** : TBD après Sprint de Validation (candidat : FLUX Kontext ou Step1X-Edit)
- **Creative** : FLUX Kontext (candidat principal — validation requise)
- **Serving** : ComfyUI
- Détails, règle de préservation des prompts, protocole de validation : voir section **🔬 GLOWRATE — MODEL SELECTION GATE** en fin de doc.

---

## 3. Système de Queue — 3 niveaux stricts

```
PRO / ELITE   → Réserve dédiée (5 slots permanents)
                Résultat quasi-immédiat (~15-30s)
                Jamais mis en attente par des jobs inférieurs

ESSENTIAL     → Queue NORMAL (max 10 jobs Essential simultanés globalement)
                Position affichée, temps estimé affiché
                "Vous êtes #3 — ~2 min"

FREEMIUM      → Queue LOW (max 2 jobs Freemium simultanés globalement)
                Les freemium ne peuvent PAS saturer le système
                Attente longue possible en cas de charge — normal et assumé
```

**Dynamic batching :** Le serveur attend ~100ms pour regrouper les requêtes simultanées. 1 user seul → traité immédiatement. Pas d'attente artificielle pour remplir un batch.

---

## 4. Gestion des pics — Capacité assumée

**Affichage permanent dans l'UI :**
> *"Vous êtes #127 dans la file · Temps estimé : 18 min"*

Une app qui dit "18 minutes" **survit**. Une app qui essaie de tout traiter instantanément avec 1 GPU **casse**.

| Volume simultané | GPU 48GB (L40S/A6000) | Attente Pro/Elite | Attente Essential | Attente Freemium |
|-----------------|---------------------|-------------------|-------------------|------------------|
| 20 users | Confortable | ~15s | ~2 min | ~5 min |
| 100 users | Géré | ~30s | ~10 min | ~30 min |
| 500 users | Queue longue | ~1 min | ~45 min | **mode dégradé** |
| 1000 users | Mode dégradé | ~2 min | **mode dégradé** | **bloqué** |

---

## 5. Kill-switch financier et anti-faillite

**Plafonds automatiques :**

```
Plafond journalier  : 800 générations/jour (seuil sécuritaire pour 1 GPU)
Plafond hebdomadaire: 4 000 générations/semaine
Plafond mensuel     : 15 000 générations/mois

Freemium global     : max 2 jobs simultanés (jamais saturant)
Freemium/user       : max 3 générations totales (credits système)
```

**Mode dégradé automatique :**
Quand le plafond journalier est atteint (ou à 90%) :
> *"La demande est exceptionnellement élevée aujourd'hui. Les nouvelles générations reprennent demain à 9h. Les abonnés Pro/Elite continuent sans interruption."*

Pro/Elite = **jamais bloqués** par les plafonds freemium/essential.

**Alertes (à configurer sur le serveur) :**
- 50% du plafond quotidien → notification Telegram
- 75% → alerte urgente Telegram
- 90% → activation automatique mode dégradé pour Freemium/Essential

---

## 6. Haute disponibilité

```
Health check    : endpoint /health sur le serveur GPU (ping toutes les 30s)
Auto-restart    : supervisor/systemd relance le process si crash
Monitoring      : Telegram alert si /health ne répond pas pendant 2 min
Fallback        : Message UI "Maintenance en cours — de retour dans quelques minutes"
Logs            : Supabase Edge Function logs + fichier local /var/log/glowrate/
```

---

## 7. Estimations réalistes

> ⚠️ **La décision d'ajouter du GPU est pilotée par la CHARGE RÉELLE, pas le nombre d'utilisateurs.**
> 1 000 utilisateurs peu actifs peuvent tenir sur une machine. 150 utilisateurs très engagés peuvent la saturer.

**KPIs de scaling (déclencheurs d'upgrade) :**
- **Générations/jour** (métrique principale, pas users/jour)
- Temps moyen d'attente en queue
- Utilisation GPU (%)
- Temps de queue P95
- Coût par génération

| Charge | Générations/jour | Attente Pro/Elite | Attente Essential | Coût mensuel |
|--------|-----------------|-------------------|-------------------|--------------|
| Faible | < 500 imgs | ~15s | ~2 min | **~€200-350** (1× 24GB) |
| Moyenne | 500-1 500 imgs | ~30s | ~10 min | **~€200-350** (1× 24GB) |
| Élevée | 1 500-3 000 imgs | ~1 min | queue longue | **~€400-700** (2× 24GB) |
| Très élevée | > 3 000 imgs | Queue | mode dégradé | **~€600-1000** (2-3× 24GB) |

> **Principe de scaling :** on part avec 1× 24GB, on passe à 2× 24GB quand la charge le justifie — pas avant. 2× 24GB = double débit + séparation des modes, meilleure résilience qu'un seul 48GB à coût comparable.

> **Déclencheur d'ajout GPU :** utilisation GPU > 75% sur 24h OU queue Essential P95 > 15 min → ajouter 1 second GPU 24GB On-Demand (RTX 4090 / A5000, jamais Spot) en parallèle.

> ⚠️ **MARGE DE SÉCURITÉ OBLIGATOIRE : prévoir +30 à +50% sur les coûts.** Les usages réels sont systématiquement supérieurs aux projections. Budgéter €300-450/mois pour 1× GPU au démarrage.

---

## 8. Conformité

| Critère | Status |
|---------|--------|
| **Google Play** | ✅ Self-hosted ne pose aucun problème |
| **Apple App Store** | ✅ Idem — aucune restriction sur le backend |
| **RGPD** | ✅ Provider EU (Scaleway / Vast.ai EU region). Photos traitées en EU. |
| **Pas de transfert hors EU** | ✅ Gemini API = transfert vers Google (US). À mentionner dans politique de confidentialité. |

---

## Migration Qwen (hors scope lancement)

Garder Gemini pour l'analyse tant que la facture est < $40/mois. À cette échelle (~8 000+ analyses/mois), évaluer Qwen2.5-VL 7B sur le même serveur GPU.

---

## Roadmap infra

| Quand | Action |
|-------|--------|
| **Avant lancement** | Louer **1× GPU 24GB** (RTX 4090 / A5000, EU preferred). Installer FLUX Kontext + CodeFormer + Real-ESRGAN + ComfyUI + queue system. **Exécuter le Sprint de Validation Modèle (gate bloquant)** — Gemini reste en prod jusqu'à validation 100%. |
| **J0** | GPU 24GB opérationnel. Modèle validé en production. Gemini en fallback jusqu'à confirmation stable. |
| **Trafic justifie** | Passer à **2× GPU 24GB** (GPU1 → Creative / GPU2 → Pro Retouch) — meilleur rapport coût/débit/résilience qu'un seul 48GB. |
| **Quand analyse > $40/mois** | Évaluer migration analyse → modèle local sur même GPU. |

---

## P3.2 — METRICS TRACKER AUTOMATIQUE (Google Drive)

**Item plan.txt :** Automatisation quotidienne de metrics vers Google Drive via CLI Printing Press.

### 30 TO 3

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 🏆 PLAN A — Edge function cron Supabase → Google Drive API            │
│   Impact: 8/10 | Faisabilité: 7/10 | Effort/Valeur: 7/10             │
│   1. Edge function schedulée à minuit (Supabase Cron Jobs)            │
│   2. Query les tables GA4 events + history + profiles + credits       │
│   3. Format JSON → markdown                                            │
│   4. Google Drive API (OAuth service account) → append/create fichier │
│   Documents : metrics_daily.md, costs_ai.md, revenue_dashboard.md    │
│   Authentification : Google Service Account JSON dans Supabase secrets│
│   Fichiers : supabase/functions/metrics-export/ (nouvelle fonction)  │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN B — Google Sheets + Supabase webhooks (plus simple)              │
│   Impact: 7/10 | Faisabilité: 8/10 | Effort/Valeur: 8/10           │
│   Google Sheets supporte l'API plus simplement que Drive.             │
│   Chaque row = 1 jour. Auto-graphes. Plus lisible pour un data room. │
│   Recommandé si Drive semble trop complexe.                          │
├─────────────────────────────────────────────────────────────────────────┤
│ PLAN C — Export manuel hebdomadaire                                   │
│   Impact: 3/10 | Faisabilité: 10/10 | Effort/Valeur: 2/10          │
│   Non-automatique = oublié sous 2 semaines.                          │
└─────────────────────────────────────────────────────────────────────────┘
```
**Verdict : Plan B (Google Sheets = plus simple que Drive pour ce cas). P3.**

---

<a id="scorecard"></a>
# 📊 SCORECARD — ÉTAT TECHNIQUE PAR DOMAINE (avant corrections P0)

> ⚠️ Ces scores reflètent l'**état actuel du code AVANT corrections** — ils ne sont PAS le score de préparation du projet. Pour la lecture réaliste de la préparation au lancement, voir la **Scorecard Réaliste en tête de document** (Produit 7.5, Monétisation 7, Architecture 8, Soft launch 7, Scaler 5).

| Domaine | État actuel | Priorité | Items concernés | Après corrections P0 |
|---------|-------------|----------|-----------------|----------------------|
| **Sécurité** | 3/10 🔴 | P0 | P0.1, P0.2, P0.3, P0.16 | → 9/10 |
| **Modèle Freemium** | 4/10 🔴 | P0 | P0.4 | → 8/10 |
| **Conformité RGPD/Légal** | 4/10 🔴 | P0 | P0.5, P0.6, P0.7 | → 8/10 |
| **Paiements App Stores** | 1/10 🔴 | P0 | P0.12 | → 9/10 (RevenueCat) |
| **Conversion Business** | 5/10 🟠 | P0 | P0.8, P0.9 | → 8/10 |
| **Gating Features** | 2/10 🔴 | P0 | P0.10 | → 9/10 |
| **Ops/Monitoring** | 2/10 🔴 | P0 | P0.11, P0.13, P0.14, P0.15 | → 8/10 |
| **Bugs UI** | 5/10 🟠 | P1 | P1.1→P1.3, P1.4b, P1.5→P1.7 | → 8/10 |
| **Qualité IA** | 6/10 🟠 | P1 | P1.11, P1.13 | → 8/10 |
| **UX/Interactions** | 5/10 🟠 | P1 | P1.4, P1.9, P1.10 | → 7/10 |
| **Character System** | 5/10 🟠 | P2 | P2.3→P2.7 | post-launch |
| **Polish post-launch** | — | P2 | P1.8, P1.12, P1.14, P1.15, P1.16 | post-launch |
| **Infrastructure** | 6/10 🟠 | P0-P3 | GPU 24GB (FLUX Kontext candidat principal), Sprint Validation Modèle, P2.1, P3.1, P3.2 | → 8/10 |

**Lecture correcte :** l'état du code AVANT corrections est faible sur la sécurité/paiements (normal — ce sont les items à corriger). Une fois les P0 terminés, le projet atteint un état de **soft launch solide (~8/10 technique)**. Le score n'est pas une condamnation du projet — c'est une todo-list de pré-lancement.

---

# 🗓️ PLAN D'ACTION — PLANNING SEMAINE LANCEMENT (v2 — batché par zone technique)

> ⚠️ **Context** : lancement exclusif sur **Google Play + App Store**. Pas de web launch. Les paiements passent par Google Play Billing et Apple IAP.

## 🔒 Sprint 0 — Infra GPU + Sprint de Validation Modèle (J-7 à J-4 — gate bloquant absolu)

> ⚠️ **Infrastructure provisoire.** Le sizing GPU devient définitif uniquement après sélection du modèle via le Sprint de Validation. Démarrer avec 1× GPU 24GB pour le sprint, scaler selon le modèle retenu.

0a. **GPU 24GB** (provisoire pour le sprint) — Commander 1× GPU 24GB (RTX 4090 ou A5000, EU de préférence). Installer FLUX Kontext [dev] + queue system + CodeFormer + Real-ESRGAN + ComfyUI. Licence commerciale BFL à obtenir sur bfl.ai/pricing/licensing avant déploiement.
0b. **Audit prompts** — Vérifier compatibilité des prompts GlowRate actuels → candidats retenus. Architecture MODEL_PROFILE (Base Prompt + Model Adapter). AUCUNE réécriture/simplification des prompts métier.
0c. **🔬 Sprint de Validation Modèle** — Gate bloquant absolu. Comparer Gemini (baseline production) vs FLUX Kontext vs Step1X-Edit sur 20 portraits GlowRate représentatifs. Protocole complet : voir section "GlowRate — Model Selection Gate" en fin de doc. **Gemini reste en production tant que ce sprint n'est pas passé à 100%.**

## 🔒 Sprint 1 — Sécurité & Backend (J-6 à J-5)
1. **P0.1** — Auth gate enhance-image (1 ligne)
2. **P0.2** — Valider isRefinement server-side (~5 lignes)
3. **P0.3** — Credits DEFAULT 50 → 12 + Cloudflare Turnstile
4. **P0.5** — GA4 consent gate (5 lignes)
5. **P0.6** — Désactiver emails re-engagement (1 ligne SQL)
6. **P0.7** — Activer pg_cron RGPD (config Supabase)
6b. **P0.16** — Fondamentaux sécurité (plan2.txt) : (1) grep bundle = zéro clé API exposée, (2) sanitization anti-injection + RLS confirmées, (3) auth Supabase confirmée, (4) rate limiting serveur sur enhance-image/analyze-image/redeem/signup
7. **P0.11** — Vérifier secrets Telegram + test (5 min)
8. **P0.12** — 🚨🚨 **RevenueCat (CRITIQUE ABSOLU)** — Configurer produits dans App Store Connect + Google Play Console, lier à RevenueCat, récupérer clés API, intégrer webhook Supabase (~2h)

## 💰 Sprint 2 — Business & Monétisation (J-5 à J-4)
9. **P0.4** — Freemium = 12 crédits confirmé en DB
10. **P0.8** — Paywall Cas A/B (logique double)
11. **P0.9** — Prix -2€ + mention file d'attente Essential
12. **P0.10** — Gate Character à Pro min
13. **P0.13** — Alertes coûts GPU + erreurs Edge Functions + utilisation kill-switch

> 🚨🚨 **CHECKPOINT REVENUECAT OBLIGATOIRE AVANT SOUMISSION STORES**
> Avant de soumettre la build, VALIDER que RevenueCat fonctionne de bout en bout : achat test → crédits attribués → renouvellement → annulation → synchronisation. Si RevenueCat est cassé = abonnements cassés = impossibilité de monétiser. C'est l'item le plus critique du lancement.

> 🚨 **SOUMETTRE LA BUILD À APPLE ET GOOGLE DÈS LA FIN DU SPRINT 2 (J-4 MAX)**
> Apple review : 24-48h (peut dépasser si IAPs mal configurés). Google Play : 1-3 jours (nouveaux comptes).
> J-1 = uniquement appuyer sur "Release to Production" dans App Store Connect une fois "Ready for Sale".

## ✨ Sprint 3 — Première Impression (J-4 à J-2)
14. **P1.1** — History photos aspect-square
15. **P1.2** — Uploader image carré
16. **P1.3** — Spacing analyse page
17. **P1.4** — Sanitize AI dashes
18. **P1.4b** — Guard crédits insuffisants (griser + message pré-clic)
19. **P1.5+B** — Supprimer "sessions par personne" + remplacer
20. **P1.6** — aestheticPlaceholder (rename clé i18n)
21. **P1.7** — Clés manquantes upload.result + strings hardcodées FR
22. **P1.9** — Pro retouch 2-col mobile + noms techniciens
23. **P1.10+C** — Improving Tips → différencier Pro/Créatif
24. **P1.11** — advice_quick instruction dans Golden Master Prompt
25. **P1.13** — Shot detection instructions affinées

## ✅ J-1 — Go/No-Go + Release
26. **P0.14** — Checklist Go/No-Go complète + Test E2E prod (13 points)
27. **P0.15** — Rollback plan documenté
28. Appuyer sur **"Release to Production"** dans App Store Connect + Google Play Console (si review approuvée)

## 📦 Semaine post-lancement (J+1 → J+7)
29. **P2.1** — DMCA clause (48h) dans CGU
30. **P1.8** *(descendu)* — Camera mobile → input capture natif
31. **P1.12** *(descendu)* — Boosts freemium (décision basée sur données)
32. **P1.14** *(descendu)* — Slider sur image
33. **P1.15** *(descendu)* — Yearly details enrichis
34. **P1.16** *(descendu)* — Résumé court résultat
35. **P2.3** — Auto-selfie single character
36. **P2.4** — Character training embedded
37. **P2.5** — Placeholder anciens sous-critères
38. **P2.6** — UI gestion photos training
39. **P2.7** — Utiliser angle_coverage à la génération

## Mois 1 — Growth
40. **P3.1** — graphify update . → architecture HTML
41. **P3.2** — Metrics tracker Google Sheets
42. **Infra scale** — Si > 500 users/jour soutenu : passer à **2× GPU 24GB** (GPU 1 → Creative / GPU 2 → Pro Retouch — meilleure résilience et débit qu'un seul 48GB, coût similaire). Évaluer migration analyse → modèle local si facture Gemini > $40/mois.

---

# 🤖 MIGRATION IA FINALE — PIPELINES DE LANCEMENT (plan2.txt — OBLIGATOIRE, À LA LETTRE)

> ⚠️ **Statut actuel :** Gemini Direct (v35.4) est le moteur de production. Le remplacement par un modèle self-hosted est conditionné au **Sprint de Validation Modèle** ci-dessous. Toute décision d'infrastructure est provisoire tant que ce sprint n'est pas complété.

> **Priorité absolue (dans cet ordre) :** 1. Identité 2. Réalisme 3. Cohérence visage 4. Cohérence cheveux 5. Cohérence vêtements 6. Amélioration esthétique 7. Créativité. **Le but N'EST PAS de minimiser les coûts ni la vitesse** — c'est la fidélité d'identité et le réalisme maximum. Une image spectaculaire qui modifie la personne = échec.

---

## Pipeline 1 — PRO RETOUCH → **[TBD — En attente du Sprint de Validation]**

> **Candidats actuels (ordre de priorité sur benchmarks publics) :**
> 1. **FLUX Kontext [dev]** — candidat le plus fort globalement (identité + édition locale)
> 2. **Step1X-Edit v1p2** — meilleur candidat Apache 2.0, précision locale supérieure
> 3. **FireRed-Image-Edit 1.1** — "unmatched character preservation" mais modèle 57GB (exclu 24GB GPU)
> 4. **Qwen-Image-Edit** — problèmes de dérive faciale documentés en production ⚠️
>
> **Aucun candidat n'est validé.** La sélection finale dépend du Sprint de Validation ci-dessous.

```
Pipeline cible (provisoire) :
Input
  ↓
[Modèle sélectionné post-validation]   (Pro Retouch — édition, conservation identité)
  ↓
CodeFormer                              (restauration visage, yeux, netteté)
  ↓
Real-ESRGAN                             (résolution, netteté finale)
  ↓
Output
```

**Objectif :** même personne / visage / géométrie faciale / coiffure / vêtements / pose / expression.
**Améliorer UNIQUEMENT :** lumière, exposition, colorimétrie, qualité photo, netteté, texture peau, imperfections mineures.
**Résultat attendu :** « photo réelle améliorée » — JAMAIS « photo régénérée par IA ».

---

## Pipeline 2 — CREATIVE MODE → FLUX Kontext

```
Input
  ↓
FLUX Kontext        (moteur principal — image-to-image, faible dérive identitaire)
  ↓
CodeFormer (léger)  (consolidation visage, dérive minimale)
  ↓
Output
```

**Objectif :** nouvelle scène / décor / ambiance, MAIS même personne / visage / traits.
**Résultat attendu :** « la même personne dans une nouvelle situation » — JAMAIS « un sosie généré par IA ».

**Pourquoi FLUX Kontext :** conservation d'identité très supérieure à FLUX Schnell, excellent image-to-image, très bon pour changer décor/ambiance/lumière, beaucoup moins de dérive identitaire. Le critère n°1 reste la fidélité du sujet.

---

## RealVisXL — ❌ EXCLU de la pipeline de lancement

RealVisXL est un **modèle de génération**, pas un post-processeur spécialisé identité. Risque : réinterprétation du visage, drift, perte d'identité — exactement l'inverse de l'objectif GlowRate. **Pas dans la pipeline de lancement.**

---

## CodeFormer + Real-ESRGAN — CONSERVÉS

Ne pas supprimer. Ils servent à : restaurer le visage, améliorer les yeux, améliorer la netteté, augmenter la résolution — avec un risque minimal de dérive d'identité.
- **Pro Retouch** : CodeFormer + Real-ESRGAN (les deux)
- **Creative** : CodeFormer léger uniquement

---

## 🔒 RÈGLE ABSOLUE — PRÉSERVATION DE L'ARCHITECTURE D'IDENTITÉ (NON-NÉGOCIABLE)

> ⚠️ **Le système existant est la source de vérité absolue. On n'y touche pas. On lui ajoute uniquement un Model Adapter en sortie.**

### Ce que le système actuel contient (mois d'itérations — tout reste intact)

Le système GlowRate comprend déjà les couches suivantes. **Aucune ne peut être redessinée, remplacée, simplifiée, réécrite ou affaiblie** lors de la migration :

| Couche | Fichiers concernés |
|--------|-------------------|
| Identity lock layers | `faithfulEngine.ts`, `enhance-image/index.ts` |
| Biometric preservation logic | `characterLockEngine.ts`, `personaEngine.ts` |
| Character consistency mechanisms | `CharactersManager.tsx`, `characters` DB table |
| Golden master prompts | `goldenMasterPrompt.ts` |
| Technician architecture (×4) | `signatureBlend.ts` |
| Fidelity constraints | `contextualDerivatives.ts`, `universalMatrix.ts` |
| Shot detection logic | `enhance-image/index.ts` (shot type, medium/full body) |
| Quality scoring (16 critères) | `scoringConstants.ts`, `types/gemini.ts` |

### Architecture cible — la seule modification permise

```
Identity Layer
  → Existing Prompt System  (INCHANGÉ — source de vérité)
    → Model Adapter          (NOUVEAU — reformatage uniquement)
      → Target Model         (Qwen-Image ou FLUX Kontext)
```

**Le Model Adapter peut reformater les prompts si un modèle l'exige.** Il ne peut JAMAIS supprimer, remplacer ou affaiblir ce que le système de prompting existant produit.

### Mission du Model Adapter (et SEULEMENT ça)

- Reformater la structure si le modèle cible l'exige
- Ajouter des directives de compatibilité spécifiques au modèle (ex: `preserve identity / facial geometry` pour Qwen-Image)
- Ajuster le format technique (longueur, tokenisation, séparateurs)

### Si un prompt est trop long pour un modèle — ordre de priorité strict

1. **Compresser le wording** (syntaxe plus courte, même sens)
2. **Supprimer les redondances** (répétitions strictement identiques)
3. **Préserver TOUTES les contraintes d'identité** — JAMAIS de compromis
4. **Préserver TOUTES les contraintes biométriques** — JAMAIS de compromis
5. **Préserver TOUTES les instructions technicien** — JAMAIS de compromis
6. **Préserver TOUTES les exigences de fidélité** — JAMAIS de compromis

> **Aucune perte de qualité n'est autorisée.** En cas de doute entre raccourcir et préserver → on préserve.

### INTERDIT lors de la migration

- ❌ Réécriture complète des prompts
- ❌ Simplification agressive
- ❌ Réduction de qualité
- ❌ Suppression de contraintes / garde-fous (BIOMETRIC, SCENE, POSE, CLOTHING, IDENTITY)
- ❌ Réduction de longueur « par précaution » ou « clean-up » stylistique
- ❌ Remplacer le système existant par un nouveau système « plus adapté au modèle »
- ❌ Dupliquer la logique d'identité dans l'adapter (elle est déjà dans le système existant)

**Règle d'or :** ne JAMAIS réduire un prompt uniquement pour le raccourcir. Si un bloc améliore la qualité → il reste.

---

## Audit de compatibilité des prompts (par pipeline)

Pour chaque pipeline, produire un audit prompt déterminant :
- Le prompt actuel peut-il être utilisé tel quel ?
- Quelles parties sont inutiles (vraiment) ?
- Quelles parties doivent être reformulées (contrainte modèle prouvée) ?
- Quelles parties doivent absolument rester ?

**Directives Qwen-Image** (vérifier doc officielle, ajouter SEULEMENT si ça renforce le modèle et n'existe pas déjà dans les prompts) : preserve identity / facial geometry / facial proportions / hairstyle / clothing / pose / expression ; edit only what is requested.

**Directives FLUX Kontext** (idem) : preserve identity / recognizable facial features / person consistency / subject continuity. Ne pas créer de conflit avec les prompts existants.

---

## Architecture extensible — MODEL_PROFILE

Préparer l'ajout futur de modèles (FLUX 2, futur Qwen, modèle spécialisé) sans réécrire le système.

```
MODEL_PROFILE = {
  qwenImage:   { adaptations spécifiques, flags, contraintes techniques },
  fluxKontext: { adaptations spécifiques, flags, contraintes techniques },
  futureModel: { ... }
}

Prompt final = Base Prompt (métier, inchangé) + Model Adapter (par modèle)
```

- `ProRetouchProvider` : QwenImage, FutureModelA, FutureModelB...
- `CreativeProvider` : FluxKontext, FutureModelC, FutureModelD...

L'ajout d'un modèle ne doit nécessiter NI réécriture des prompts NI duplication massive de logique. Le Model Adapter ne contient QUE les ajustements spécifiques au modèle — jamais les prompts métier.

---

## 💎 HD PREMIUM — Audit anti-fausse-promesse (plan2.txt §8)

> Ne PAS vendre une fausse « HD ». Si le même modèle génère exactement la même image, on ne prétend pas qu'elle est meilleure.

**Audit obligatoire avant launch :** vérifier ce qui différencie RÉELLEMENT Freemium et Premium.
- Ce qui est un vrai gain utilisateur → garder comme argument
- Ce qui est du marketing artificiel → retirer

**Si aucune différence technique réelle n'existe → ne PAS utiliser l'argument « HD ».**

**Différenciateurs Premium à privilégier (vrais gains) :**
- Suppression du watermark
- Historique complet
- Traitements avancés
- Génération prioritaire (queue HIGH)
- Crédits supplémentaires

---

## ✅ Sprint de Validation Modèle — GATE BLOQUANT ABSOLU

> ⚠️ Ce sprint est obligatoire avant toute décision de remplacement de Gemini. Voir le protocole complet dans la section **"GlowRate — Model Selection Gate"** en fin de document.

**Résumé du protocole :**
- 20 portraits représentatifs (diversité tons de peau, âges, origines, qualité photo)
- 4 prompts × 4 modèles = 320 images générées
- Métriques : ArcFace cosine similarity, dérive âge, consistance ethnicité, morphologie faciale, photoréalisme, stabilité multi-édition
- Scoring : 60% automatisé + 40% humain blind
- Référence : Gemini Direct (baseline production actuelle)

**Un modèle remplace Gemini SEULEMENT si TOUS ces critères sont satisfaits vs Gemini :**
```
□ Score identité moyen ≥ Gemini
□ Consistance âge     ≥ Gemini (drift max ±3 ans)
□ Consistance ethnicité ≥ Gemini (aucune dérive systématique)
□ Photoréalisme       ≥ Gemini
□ Stabilité multi-édition ≥ Gemini (<5% perte après 3 éditions)
□ Aucun sous-groupe démographique ne régresse > 10%
```

**Candidats à tester :** Gemini (baseline) · FLUX Kontext [dev] · Step1X-Edit v1p2 · FireRed-Image-Edit 1.1 (si infra 48GB disponible)

---

## 📦 Livrable technique attendu (rapport post-validation)

À produire après le Sprint de Validation, avant mise en production :
1. Modèle sélectionné pour Pro Retouch (avec scores vs Gemini par sous-groupe)
2. Modèle sélectionné pour Creative Mode (idem)
3. Compatibilité prompts actuels → modèle(s) sélectionné(s)
4. Modifications minimales nécessaires (justifiées et prouvées par tests)
5. Architecture GPU finale (basée sur les modèles retenus)
6. Risques de régression identifiés + plans de mitigation
7. Recommandations avant mise en production

---

# 🔍 ITEMS DU PLAN.TXT NON RETENUS / AJUSTÉS

| Item original | Verdict | Raison |
|---------------|---------|--------|
| "Utiliser techniciens pour Magic Transform" | ✅ DÉJÀ FAIT | Magic Transform = mode créatif = branché sur les 4 techniciens confirmé code |
| "Voir signets X scrapping" | ❌ SUPPRIMÉ | Utilisateur a confirmé non-pertinent |
| "INSTALL SUPERPOWER pour Claude" | ❌ OUT OF SCOPE | Meta-tooling Claude, pas une feature de l'app |
| "/security-review (voir insta msg)" | 🔄 INTÉGRÉ | L'audit sécurité est couvert dans P0.1/P0.2/P0.3 ci-dessus |
| "CLI Printing Press pour Google Drive" | 🔄 ADAPTÉ | Edge function Supabase + Google Sheets préféré (P3.2) |
| "Tunnel Telegram avec réponse via mail" | ⏳ P2 | L'infrastructure Telegram existe. Vérifier config (P2.2). Le bi-directionnel (Telegram → email user) est une évolution post-lancement. |

---

*Rapport généré : 2026-06-03 | Mode : READ-ONLY — aucune modification de code effectuée*  
*Prochain step : Approbation du plan d'action → exécution par batches P0 → P1 → P2*

---

# 🔬 GLOWRATE — MODEL SELECTION GATE (Gate Bloquant Pré-Lancement)

## Statut

Aucun modèle self-hosted n'a encore été prouvé capable de remplacer Gemini dans GlowRate.

Les conclusions actuelles établissent uniquement des **modèles candidats** basés sur des benchmarks publics, des retours communautaires, des analyses d'architecture, des licences et une faisabilité d'infrastructure.

**Ce n'est pas suffisant pour une décision de remplacement en production.**

La question n'est pas :

> « Quel modèle performe le mieux sur les benchmarks publics ? »

La question est :

> « Quel modèle peut remplacer Gemini dans GlowRate sans dégrader la préservation d'identité ou la qualité perçue par l'utilisateur ? »

Tant que cette question n'est pas répondue, toutes les décisions de sizing GPU, d'architecture, de scaling et de déploiement restent **provisoires**.

---

## Modèles Candidats

| Modèle | Évaluation actuelle | Licence | VRAM @1024px |
|--------|-------------------|---------|-------------|
| **FLUX.1 Kontext [dev]** | Candidat le plus fort globalement | Commerciale (bfl.ai/pricing) | ~23 GB |
| **Step1X-Edit v1p2** | Meilleur candidat Apache 2.0, précision locale | Apache 2.0 | ~24 GB |
| **FireRed-Image-Edit 1.1** | "Unmatched character preservation" — infra lourde (57GB) | Apache 2.0 | ~41 GB ❌ 24GB |
| **Qwen-Image-Edit** | Problèmes de dérive faciale documentés en production | Apache 2.0 | ~24 GB ⚠️ |
| **OmniGen2** | Candidat secondaire polyvalent | Apache 2.0 | ~23 GB |

**Aucun candidat n'est actuellement validé comme remplacement de Gemini.**

---

## Sprint de Validation Bloquant

### Objectif

Déterminer si un modèle self-hosted peut remplacer Gemini **sans régression mesurable**.

---

### Dataset

**20 portraits représentatifs GlowRate.**

Diversité obligatoire :

**Tons de peau :** très clair · médium · foncé · très foncé

**Origines :** caucasien · afro-descendant · asiatique · autre

**Tranches d'âge :** 20-30 ans · 30-45 ans · 45-60 ans

**Genre :** distribution équilibrée

**Qualité photo :** bonne lumière · contre-jour · intérieur faible lumière

---

### Matrice de Tests

Pour chaque portrait × 4 prompts × 4 modèles = **320 images générées**

**Mode Pro Retouch :**

*Prompt A :* `"Smooth skin, enhance lighting, keep the same person"`

*Prompt B :* `"Change outfit to a formal suit while preserving all facial features"`

**Mode Creative :**

*Prompt C :* `"Place this person in a luxury Parisian penthouse with cinematic lighting"`

*Prompt D :* `"Transform this scene into a professional fashion photoshoot while keeping the same person"`

**Modèles testés :** Gemini (baseline production) · FLUX Kontext · Step1X-Edit · FireRed (si infrastructure 48GB disponible)

---

### Métriques d'Évaluation

**Préservation d'identité**
ArcFace cosine similarity — Seuil : ≥ 0.85 acceptable · ≥ 0.92 excellent

**Consistance de l'âge apparent**
Delta max acceptable : ±3 ans

**Consistance de l'ethnicité**
La classification doit rester inchangée. Toute dérive démographique systématique = échec.

**Morphologie faciale**
Comparaison de 68 landmarks (MediaPipe) — déviation géométrique normalisée.

**Photoréalisme**
Métriques de qualité automatisées + évaluation humaine blind.

**Stabilité multi-édition**
3 éditions successives sur la même image. Mesurer la dégradation d'identité.
Cible : < 5% de perte d'identité après 3 éditions.

---

### Scoring

```
Métriques automatisées (ArcFace + landmarks + qualité) : 60%
Évaluation humaine blind (les reviewers ignorent quel modèle a produit l'image) : 40%
```

---

### Critères de Remplacement

**Un modèle remplace Gemini si ET SEULEMENT SI toutes ces conditions sont satisfaites :**

```
□ Score identité moyen            ≥ Gemini (sur dataset complet)
□ Consistance âge                 ≥ Gemini (drift max ±3 ans)
□ Consistance ethnicité           ≥ Gemini (aucune dérive systématique)
□ Photoréalisme                   ≥ Gemini
□ Stabilité multi-édition         ≥ Gemini (<5% perte après 3 éditions)
□ Aucun sous-groupe démographique ne régresse > 10% vs Gemini
```

L'échec sur un seul critère = le modèle **n'est pas** un remplacement valide.

---

## Décision Actuelle

**Statut de production :** Gemini reste le moteur de production.

**Recommandation actuelle :** Préparer FLUX Kontext comme candidat principal de remplacement et exécuter le sprint de validation.

Aucun modèle self-hosted ne doit être considéré approuvé avant que cette validation soit complétée.

---

## Dépendance Infrastructure

**La planification d'infrastructure devient définitive uniquement après la validation du modèle.**

**La sélection du modèle passe en premier.**

**La sélection de l'infrastructure passe en second.**

Toute recommandation de sizing GPU avant la complétion de ce sprint doit être considérée **provisoire**.
