# STRATEGIC VALIDATION PROTOCOL — GlowRate
**Version 1.0**

> La couche de **validation stratégique**. Répond à : « Est-ce le bon problème ? Est-ce le meilleur usage du temps ? Quel impact business réel ? Ce sujet mérite-t-il d'être développé maintenant ? »
> Position workflow : **MASTER → STRATEGIC_VALIDATION → COMPLIANCE → EXECUTION → POST_VERIFICATION**.

---

## AUTORITÉ

**Strategic Authority** — ce protocole est souverain sur :
- la priorisation
- l'impact business
- le coût d'opportunité
- la validation des hypothèses

CLAUDE.md (bootstrap) délègue ici toute décision de priorité métier.

---

## AUTO-ACTIVATION

S'exécute automatiquement :
- après un audit
- après une recherche
- avant toute implémentation importante

Aucune demande utilisateur nécessaire. **Une recommandation technique ne peut plus être exécutée sans évaluation stratégique préalable.**

---

## ÉTAPE 1 — HYPOTHESIS AUDIT

Pour chaque recommandation, identifier et documenter explicitement **quelle hypothèse est réellement testée**.

Exemples :
- « Les utilisateurs comprennent les 4 techniciens »
- « Le Turnstile est nécessaire maintenant »
- « Le texte du paywall améliore la conversion »

---

## ÉTAPE 2 — EVIDENCE AUDIT

Pour chaque hypothèse, documenter les preuves existantes et les classer :

| Type de preuve | Force |
|----------------|-------|
| analytics · retours utilisateurs · benchmarks concurrents · doc officielle · expérience produit observée | **Forte / Moyenne / Faible / Inexistante** |

Une hypothèse à preuve **Inexistante** sur un item « critique » est un signal d'alarme.

---

## ÉTAPE 3 — OPPORTUNITY COST REVIEW

Questions obligatoires :
1. Si nous ne faisions PAS cette modification → que perdrait **réellement** le produit ?
2. Que pourrions-nous faire d'autre avec ce temps ?
3. Comparer les deux.

**Contexte de lancement à toujours garder en tête :**
- Aucun utilisateur → probabilité d'attaque = quasi nulle
- Aucun trafic → problèmes de performance = théoriques
- Aucune charge → rate limiting = prématuré
- Aucun revenu → optimisations = post-lancement

---

## ÉTAPE 4 — BUSINESS IMPACT SCORE

Évaluer 5 axes (0 à 5 chacun) :

```
Revenue Impact        : 0-5
Cost Reduction Impact : 0-5
Acquisition Impact    : 0-5
Retention Impact      : 0-5
Security Impact       : 0-5

Business Impact Score : Σ / 25
```

Justifier chaque note avec une preuve (pas une opinion).

---

## ÉTAPE 5 — LAUNCH CLASSIFICATION

| Catégorie | Définition |
|-----------|-----------|
| **Launch Blocker** | Empêche raisonnablement le lancement |
| **Important Before Launch** | Doit idéalement être fait avant lancement |
| **Can Wait Post Launch** | Peut être repoussé sans impact majeur |

**Règle absolue :** ne jamais proposer de corriger un « Can Wait » avant qu'un « Launch Blocker » / « Important » validé ne soit terminé.

---

## ÉTAPE 6 — KILL TEST

Question obligatoire : **si cette fonctionnalité n'existait jamais, le produit serait-il réellement moins performant ?**

Réponse : Oui / Non / Incertain — avec justification.

Un « Non » ou « Incertain » sur un item proposé en priorité haute = candidat à la dépriorisation.

---

## ÉTAPE 7 — STRATEGIC RECOMMENDATION

Recommandation finale par item :

| Verdict | Sens |
|---------|------|
| **Build Now** | Impact prouvé + bloquant/important + coût d'opportunité favorable |
| **Build Soon** | Important mais pas bloquant ; planifier |
| **Build Later** | Réel mais faible ROI immédiat |
| **Do Not Build** | Kill Test = Non + preuve faible/inexistante |

Distinction fondamentale (héritée de Proof of Necessity) :
- Ingénieur : « Est-ce qu'on **peut** le faire ? » → faisabilité
- Tech lead : « Est-ce qu'on **doit** le faire maintenant ? » → nécessité

---

## OBJECTIF — ce que ce protocole empêche

- ❌ l'optimisation de détails sans impact
- ❌ les faux P0
- ❌ les audits techniquement corrects mais stratégiquement faibles
- ❌ les semaines de développement à faible ROI

Le système vérifie désormais, dans l'ordre :
1. Est-ce **réellement important** ? (STRATEGIC)
2. Est-ce conforme / bien implémenté ? (COMPLIANCE)
3. Est-ce vérifié ? (POST_VERIFICATION)

---

## REQUIRED OUTPUT (par item évalué)

```
STRATEGIC VALIDATION — [item]

Hypothèse testée :     ...
Force de preuve :      Forte / Moyenne / Faible / Inexistante
Coût d'opportunité :   [ce qu'on perd vs ce qu'on ferait à la place]
Business Impact Score: X/25
Launch Classification: Blocker / Important / Can Wait
Kill Test :            Oui / Non / Incertain
Recommandation :       Build Now / Soon / Later / Do Not Build
```
