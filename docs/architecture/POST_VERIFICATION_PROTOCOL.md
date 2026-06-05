# POST-VERIFICATION PROTOCOL — GlowRate
**Version 1.0**

> Concerne la **validation des corrections après exécution** — pas la phase d'exécution elle-même.
> Extrait de MASTER_MISSION_PROTOCOL / COMPLIANCE_PROTOCOL pour clarté de responsabilité.

---

## RÈGLE GLOBALE — AUTO-ACTIVATION

Après chaque batch de corrections issu :
- d'un audit
- d'une review
- d'un rapport de conformité
- d'une mission de correction

→ Claude DOIT exécuter automatiquement ce protocole. **Aucune demande utilisateur nécessaire. Obligatoire.**

Une mission ne peut être déclarée `Completed ✅` sans avoir traversé les 6 étapes ci-dessous.

---

## ÉTAPE 1 — VÉRIFICATION CROISÉE (4 agents)

### Agent Audit-Source
Vérifier item par item que la correction est **réellement présente dans le code**.
Interdiction de considérer un item résolu sur simple déclaration.
Outils : grep, recherche de symboles, inspection des fichiers concernés.

### Agent Regression
Vérifier que la correction n'a pas cassé : fonctionnalités existantes · flux utilisateurs · appels backend · UI existante.

### Agent Type-Safety
`tsc --noEmit` + cohérence interfaces, types, compatibilité des nouveaux champs.

### Agent Cross-Module
Vérifier : props · hooks · state · SSE · DB queries · API contracts.

### Validation séquentielle
1. code-explorer → 2. code-architect → 3. code-reviewer
Chaque étape confirme la précédente.

---

## ÉTAPE 2 — BEFORE / AFTER SCORING

Pour chaque item corrigé, documenter : score avant · score après · justification · preuve.
Les preuves pointent vers : fichiers · lignes · résultats grep.

Si le gain estimé est **< +0.5** → revue supplémentaire pour vérifier que la correction était suffisante.

---

## ÉTAPE 3 — CONFLICT DETECTION (checklist obligatoire)

```
- [ ] Nouveau champ SSE → optionnel (field?: type) avec fallback ?
- [ ] Mutation d'état → ajout ou modification ?
- [ ] Changement scoring → impact calculateRefinementGoal() ?
- [ ] Changement UI → cohérence Carousel / DetailsTab / ScoreBreakdown ?
- [ ] Changement i18n → 6 langues synchronisées ?
- [ ] Changement backend → frontend compatible ?
- [ ] Suppression de code → aucun consommateur dépendant ?
```

Aucune vérification ne peut être clôturée sans cette checklist.

---

## ÉTAPE 4 — EXPERT VALIDATION (si domaine spécialisé)

Si le changement touche : ML · scoring · image processing · sécurité · SSE · SEO · UX · i18n
→ revue des bonnes pratiques du domaine. Résumé ≤5 lignes par domaine AVANT application.

| Domaine | Source | Quoi chercher |
|---------|--------|---------------|
| Scoring/ML | Papers (arXiv), MDN, Gemini docs | Best practices multi-criteria scoring, mode-aware evaluation |
| Image Processing | Replicate docs, FLUX/Nano docs | Paramètres optimaux, limites connues, edge cases |
| SSE/Streaming | MDN EventSource, Supabase docs | Reconnexion, timeout, format de données |
| Security/DB | OWASP, Supabase RLS docs | Race conditions, atomic operations, RLS patterns |
| SEO | Google Search Central, web.dev | Core Web Vitals impact, canonical/hreflang specs |
| UX | Nielsen Norman Group, Baymard Institute | Patterns de scoring UI, information disclosure, cognitive load |
| i18n | MDN Intl, CLDR | Pluralization, RTL, format standards |

---

## ÉTAPE 5 — LAUNCH READINESS ASSESSMENT (NOUVEAU — obligatoire)

Ne JAMAIS conclure uniquement avec `X % compliant`. Produire 3 scores distincts :

### Compliance Score
Conformité au plan / à l'audit. (« Ce qui était demandé est-il fait ? »)

### Launch Readiness Score
Capacité réelle à lancer le produit. (« Peut-on ouvrir les portes ? »)

### Business Risk Score
Impact : revenus · coûts · acquisition · rétention · sécurité. (Low / Medium / High)

### Classification par gap
Pour chaque gap résiduel :
- **Launch Blocker** — empêche le lancement
- **Important Before Launch** — dégrade fortement mais ne bloque pas
- **Can Wait Post Launch** — optimisation / polish

---

## ÉTAPE 6 — VERIFICATION REPORT

Créer `docs/audits/VERIFICATION_[SCOPE].md` avec :
- **Before / After Scorecard**
- **Résolutions confirmées** (avec preuves)
- **Résolutions partielles** (avec preuves)
- **Résolutions non effectuées** (avec plan exact)
- **Risques résiduels**
- **Pareto Matrix** (P0 / P1 / P2)
- **Launch Recommendation** — conclusion explicite : `Launch Ready` / `Launch Ready With Known Risks` / `Not Launch Ready`

---

## ANTI-PATTERNS (interdits)

- ❌ "C'est probablement résolu"
- ❌ "Le commit existe donc c'est bon"
- ❌ Validation sans preuve
- ❌ Champs SSE non backward-compatible
- ❌ i18n incomplète (oublier les 6 langues)
- ❌ Changement scoring sans cascade check `calculateRefinementGoal()`
- ❌ Conclusion basée uniquement sur un score de conformité
- ❌ Conclusion basée uniquement sur la réussite du build

---

## REQUIRED FINAL OUTPUT (obligatoire avant clôture de mission)

```
MISSION STATUS

Execution:          ✅ Completed
Verification:       ✅ Passed / ⚠️ Partial / ❌ Failed
Launch Readiness:   Ready / Ready With Risks / Not Ready
Business Risk:      Low / Medium / High
Residual Issues:    N items
Verification Report: docs/audits/VERIFICATION_[SCOPE].md
```

Une mission ne peut être marquée `Completed ✅` que si Execution + Verification + Readiness + Report sont tous réalisés.
