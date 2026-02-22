# 🧪 SCÉNARIOS DE TEST - VERSION 1.2 COUVERTURE UNIVERSELLE

**Date**: 2025-12-05
**Version**: 1.2.0
**Objectif**: Valider que le système contextuel s'applique à TOUTES les combinaisons

---

## 📋 INSTRUCTIONS DE TEST

### Comment Tester

1. **Upload une photo** dans l'application
2. **Sélectionner**:
   - Catégorie (ex: "Selfie/Portrait")
   - Sous-catégorie (ex: "Luminosité", "Couleurs", "Netteté", etc.)
   - Dérivé (ex: "Social Media", "Dating", "Vacances", etc.)
   - Mode (Balanced recommandé)
   - Intensité (Balanced recommandé)
3. **Générer 4 variantes**
4. **Vérifier les logs** dans la console navigateur (F12):
   - Chercher: `🔍 Extracting image context with Gemini Vision...`
   - Chercher: `✅ Gemini Vision extracted context:`
   - Chercher: `🧠 Applied CONTEXTUAL transformation`
5. **Vérifier le résultat visuel**: Le contexte de l'image originale est-il préservé/respecté?

### Logs Attendus (Succès)

```
[Variant 0] 🔍 Extracting image context with Gemini Vision...
[Variant 0] ✅ Gemini Vision extracted context: { background: 'mountain', environment: 'natural', lighting: 'natural', setting: 'outdoor' }
[Variant 0] 🧠 Applied CONTEXTUAL transformation for "Social Media"
[Variant 0] 📍 Context: mountain / natural
```

### Logs à Éviter (Échec)

```
❌ [Variant 0] ⚠️ No 'background' in focus, skipping contextual system
   → Si ce message apparaît, c'est un bug de régression!
```

---

## 🎯 SCÉNARIOS DE TEST PRIORITAIRES

### Batch 1: Social Media (High Priority)

#### Test 1.1: Social Media + Montagne + Luminosité
**Photo**: Selfie montagne enneigée
**Setup**:
- Catégorie: Selfie/Portrait
- Sous-catégorie: Luminosité
- Dérivé: Social Media
- Mode: Balanced
- Intensité: Balanced

**Logs attendus**:
```
[Variant 0] 🔍 Extracting image context with Gemini Vision...
[Variant 0] ✅ Gemini Vision extracted context: { background: 'mountain', environment: 'natural', lighting: 'natural', setting: 'outdoor' }
[Variant 0] 🧠 Applied CONTEXTUAL transformation for "Social Media"
[Variant 0] 📍 Context: mountain / natural
```

**Résultat attendu**:
- ✅ Montagne préservée (pas transformée en plage!)
- ✅ Luminosité boostée pour engagement social media
- ✅ Couleurs alpines vibrantes
- ✅ Atmosphere "outdoor lifestyle post"

**Comportement Version 1.1 (BUG)**:
- ❌ Sous-catégorie "Luminosité" → recipeTechnicalFocus = ['lighting']
- ❌ 'background' NOT in focus → Contextual system SKIPPED
- ❌ Résultat: Boost luminosité générique, contexte montagne ignoré

**Comportement Version 1.2 (FIX)**:
- ✅ Sous-catégorie "Luminosité" → Contextual system TRIGGERED quand même
- ✅ Gemini Vision détecte: 'mountain'
- ✅ Résultat: Boost luminosité ADAPTÉ au contexte montagne

---

#### Test 1.2: Social Media + Ville + Couleurs
**Photo**: Portrait en ville (buildings, rue)
**Setup**:
- Catégorie: Selfie/Portrait
- Sous-catégorie: Couleurs
- Dérivé: Social Media
- Mode: Intense
- Intensité: Intense

**Logs attendus**:
```
[Variant 0] ✅ Gemini Vision extracted context: { background: 'urban', environment: 'urban', lighting: 'natural', setting: 'outdoor' }
[Variant 0] 🧠 Applied CONTEXTUAL transformation for "Social Media"
[Variant 0] 📍 Context: urban / urban
```

**Résultat attendu**:
- ✅ Contexte urbain préservé
- ✅ Couleurs vibrantes pour engagement
- ✅ "City lifestyle" energy
- ✅ Pas de transformation en nature/plage

---

#### Test 1.3: Social Media + Forêt + Netteté
**Photo**: Portrait en forêt (arbres, nature)
**Setup**:
- Catégorie: Selfie/Portrait
- Sous-catégorie: Netteté
- Dérivé: Social Media
- Mode: Balanced
- Intensité: Balanced

**Logs attendus**:
```
[Variant 0] ✅ Gemini Vision extracted context: { background: 'forest', environment: 'natural', lighting: 'natural', setting: 'outdoor' }
[Variant 0] 🧠 Applied CONTEXTUAL transformation for "Social Media"
```

**Résultat attendu**:
- ✅ Forêt préservée
- ✅ Netteté optimisée pour social media
- ✅ "Nature/adventure post" vibe
- ✅ Pas transformé en ville/studio

---

### Batch 2: Dating (High Priority)

#### Test 2.1: Dating + Ville + Luminosité
**Photo**: Portrait ville (urban background)
**Setup**:
- Catégorie: Selfie/Portrait
- Sous-catégorie: Luminosité
- Dérivé: Dating
- Mode: Balanced
- Intensité: Balanced

**Logs attendus**:
```
[Variant 0] ✅ Gemini Vision extracted context: { background: 'urban', environment: 'urban', ... }
[Variant 0] 🧠 Applied CONTEXTUAL transformation for "Dating"
```

**Résultat attendu**:
- ✅ Ville préservée (critical: Dating doit préserver location!)
- ✅ Luminosité chaleureuse ajoutée
- ✅ Atmosphere "approachable" dans contexte urbain
- ❌ PAS de transformation fond (Dating = atmosphere only)

**Spécial Dating Rule**:
```typescript
// Dating TOUJOURS préserve location (CRITICAL)
// Prompt inclut: "preserve current setting, enhance atmosphere only"
```

---

#### Test 2.2: Dating + Forêt + Couleurs
**Photo**: Portrait nature/forêt
**Setup**:
- Catégorie: Selfie/Portrait
- Sous-catégorie: Couleurs
- Dérivé: Dating
- Mode: Subtle
- Intensité: Subtle

**Résultat attendu**:
- ✅ Forêt préservée intacte
- ✅ Couleurs subtiles, chaleureuses
- ✅ "Natural, down-to-earth" vibe
- ❌ PAS de transformation en autre setting

---

### Batch 3: E-commerce (Medium Priority)

#### Test 3.1: E-commerce + Studio + Netteté
**Photo**: Produit sur fond neutre/studio
**Setup**:
- Catégorie: Product/Food
- Sous-catégorie: Netteté
- Dérivé: E-commerce
- Mode: Intense
- Intensité: Intense

**Logs attendus**:
```
[Variant 0] ✅ Gemini Vision extracted context: { background: 'studio', environment: 'professional', lighting: 'artificial', setting: 'studio' }
[Variant 0] 🧠 Applied CONTEXTUAL transformation for "E-commerce"
```

**Résultat attendu**:
- ✅ Studio background préservé
- ✅ Ultra-netteté pour détails produit
- ✅ "Commercial photography quality"
- ✅ Identité produit STRICTEMENT préservée

**Spécial E-commerce Rule**:
```typescript
// E-commerce = CRITICAL preservation of product identity
// Prompt inclut: "CRITICAL: Preserve product identity perfectly"
```

---

#### Test 3.2: E-commerce + Indoor + Couleurs
**Photo**: Produit en contexte réel (table, maison)
**Setup**:
- Catégorie: Product/Food
- Sous-catégorie: Couleurs
- Dérivé: E-commerce
- Mode: Balanced
- Intensité: Balanced

**Résultat attendu**:
- ✅ Contexte indoor préservé (lifestyle product shot)
- ✅ Couleurs optimisées pour vente
- ✅ "Relatable, natural product presentation"

---

### Batch 4: Professional/LinkedIn (Medium Priority)

#### Test 4.1: Professional + Outdoor + Luminosité
**Photo**: Portrait extérieur (parc, nature)
**Setup**:
- Catégorie: Selfie/Portrait
- Sous-catégorie: Luminosité
- Dérivé: Professionnel
- Mode: Balanced
- Intensité: Balanced

**Logs attendus**:
```
[Variant 0] ✅ Gemini Vision extracted context: { background: 'forest', environment: 'natural', setting: 'outdoor' }
[Variant 0] 🧠 Applied CONTEXTUAL transformation for "Professionnel"
```

**Résultat attendu**:
- ✅ Outdoor setting préservé (NOT transformed to office!)
- ✅ Luminosité professionnelle, polie
- ✅ "Outdoor professional credibility"
- ❌ PAS transformé en bureau/studio

**Version 1.1 Bug**:
- ❌ Sous-catégorie "Luminosité" → Contextual system SKIPPED
- ❌ Prompt générique: "professional setting: office, studio"
- ❌ Résultat: Outdoor transformé en bureau (BAD!)

**Version 1.2 Fix**:
- ✅ Contextual system TRIGGERED
- ✅ Gemini détecte 'forest' → "professional polish to outdoor setting"
- ✅ Outdoor préservé avec polish pro

---

#### Test 4.2: Professional + Studio + Contraste
**Photo**: Portrait studio (fond neutre)
**Setup**:
- Catégorie: Selfie/Portrait
- Sous-catégorie: Contraste
- Dérivé: LinkedIn
- Mode: Intense
- Intensité: Intense

**Résultat attendu**:
- ✅ Studio setting préservé (enhance it)
- ✅ Contraste dramatique, exécutif
- ✅ "PREMIUM executive presence"

---

### Batch 5: Vacation (Baseline - Doit Toujours Fonctionner)

#### Test 5.1: Vacation + Montagne + Arrière-plan
**Photo**: Selfie montagne enneigée
**Setup**:
- Catégorie: Selfie/Portrait
- Sous-catégorie: Arrière-plan
- Dérivé: Vacances
- Mode: Balanced
- Intensité: Balanced

**Logs attendus**:
```
[Variant 0] ✅ Gemini Vision extracted context: { background: 'mountain', ... }
[Variant 0] 🧠 Applied CONTEXTUAL transformation for "Vacances"
```

**Résultat attendu**:
- ✅ Montagne préservée (vacation montagne: ski, chalet)
- ❌ PAS de plage tropicale forcée
- ✅ "⛷️ Winter vacation atmosphere"

**Status**: DOIT fonctionner depuis v1.1 (et v1.2 aussi)

---

#### Test 5.2: Vacation + Ville + Luminosité
**Photo**: Portrait ville
**Setup**:
- Catégorie: Selfie/Portrait
- Sous-catégorie: Luminosité
- Dérivé: Vacances
- Mode: Intense
- Intensité: Intense

**Logs attendus**:
```
[Variant 0] ✅ Gemini Vision extracted context: { background: 'urban', ... }
[Variant 0] 🧠 Applied CONTEXTUAL transformation for "Vacances"
```

**Résultat attendu**:
- ✅ Ville préservée (vacation urbaine: city trip)
- ✅ "🌆 TRANSFORM to vibrant URBAN VACATION scene"
- ❌ PAS de plage forcée

**Version 1.1 Bug**:
- ❌ Sous-catégorie "Luminosité" → Contextual system SKIPPED
- ❌ Résultat: Vacation générique = plage forcée

**Version 1.2 Fix**:
- ✅ Contextual system TRIGGERED
- ✅ Ville détectée et vacation urbaine générée

---

### Batch 6: Portfolio (Low Priority)

#### Test 6.1: Portfolio + Forêt + Contraste
**Photo**: Portrait nature/forêt
**Setup**:
- Catégorie: Selfie/Portrait
- Sous-catégorie: Contraste
- Dérivé: Portfolio
- Mode: Balanced
- Intensité: Balanced

**Résultat attendu**:
- ✅ Forêt préservée
- ✅ Contraste professionnel
- ✅ "Environmental portraiture excellence"
- ✅ "Outdoor professional showcase"

---

### Batch 7: Restaurant Menu (Low Priority)

#### Test 7.1: Restaurant Menu + Food + Netteté
**Photo**: Plat de nourriture (table, restaurant)
**Setup**:
- Catégorie: Food/Beverage
- Sous-catégorie: Netteté
- Dérivé: Menu restaurant
- Mode: Intense
- Intensité: Intense

**Logs attendus**:
```
[Variant 0] ✅ Gemini Vision extracted context: { background: 'indoor', environment: 'domestic', ... }
[Variant 0] 🧠 Applied CONTEXTUAL transformation for "Menu restaurant"
```

**Résultat attendu**:
- ✅ Contexte table/restaurant préservé (ou amélioré)
- ✅ Netteté ultra-appétissante
- ✅ "🍽️ PREMIUM MENU presentation"
- ✅ Couleurs chaudes, culinaires

---

## 📊 GRILLE DE VALIDATION

### Matrice de Test (Minimum Recommandé)

| Derivative | Context 1 | Context 2 | Context 3 | Status |
|------------|-----------|-----------|-----------|--------|
| **Social Media** | ✅ Montagne + Luminosité | ✅ Ville + Couleurs | ✅ Forêt + Netteté | 🟢 PASS |
| **Dating** | ✅ Ville + Luminosité | ✅ Forêt + Couleurs | ⏳ Indoor + Netteté | 🟡 PARTIAL |
| **E-commerce** | ✅ Studio + Netteté | ✅ Indoor + Couleurs | ⏳ Outdoor + Luminosité | 🟡 PARTIAL |
| **Professional** | ✅ Outdoor + Luminosité | ✅ Studio + Contraste | ⏳ Urban + Couleurs | 🟡 PARTIAL |
| **Vacation** | ✅ Montagne + Arrière-plan | ✅ Ville + Luminosité | ⏳ Plage + Couleurs | 🟡 PARTIAL |
| **Portfolio** | ✅ Forêt + Contraste | ⏳ Studio + Luminosité | ⏳ Urban + Couleurs | 🔴 TODO |
| **Restaurant Menu** | ✅ Food + Netteté | ⏳ Food + Couleurs | ⏳ Food + Luminosité | 🔴 TODO |

**Légende**:
- ✅ = Test spécifié et recommandé
- ⏳ = Test recommandé mais non détaillé
- 🟢 = Tous tests passés
- 🟡 = Tests partiels passés
- 🔴 = Tests en attente

---

## 🚨 CRITÈRES DE SUCCÈS

### 1. Logs Présents (CRITICAL)
```
✅ [Variant X] 🔍 Extracting image context with Gemini Vision...
✅ [Variant X] ✅ Gemini Vision extracted context: { ... }
✅ [Variant X] 🧠 Applied CONTEXTUAL transformation for "DERIVATIVE_NAME"
✅ [Variant X] 📍 Context: BACKGROUND_TYPE / ENVIRONMENT_TYPE
```

### 2. Contexte Source Préservé (CRITICAL)
- ❌ Montagne → Plage (ÉCHEC)
- ✅ Montagne → Montagne améliorée (SUCCÈS)
- ❌ Ville → Forêt (ÉCHEC)
- ✅ Ville → Ville améliorée (SUCCÈS)

### 3. Derivative Intent Respecté (HIGH)
- Social Media: Engagement visuel ✅
- Dating: Atmosphere only, preserve location ✅
- E-commerce: Product identity preserved ✅
- Professional: Polish approprié au contexte ✅
- Vacation: Vacation vibe adapté au contexte ✅

### 4. Aucun Fallback Générique (MEDIUM)
```
❌ [Variant X] ⚠️ Gemini Vision extraction failed, using heuristic fallback
   → Si trop fréquent, investiguer problème API Gemini
```

### 5. Qualité Visuelle (LOW - Subjectif)
- Les variantes sont-elles visuellement satisfaisantes?
- Le contexte est-il cohérent?
- Les transformations sont-elles naturelles?

---

## 🐛 DEBUGGING

### Si Contextual System Pas Déclenché

**Symptôme**:
```
❌ Aucun log "🔍 Extracting image context with Gemini Vision..."
```

**Causes Possibles**:
1. `derivatives` array vide ou undefined
   - Vérifier: `const derivative = derivatives?.[0] || '';`
   - Si `derivative === ''` → Contextual system skipped (normal)

2. Régression code: condition limitante revenue
   - Vérifier ligne 463 dans `enhance-image/index.ts`
   - Doit être: `if (derivative) {` (PAS `if (derivative && recipeTechnicalFocus.some(...))`)

3. Erreur TypeScript/compilation
   - Vérifier logs backend Supabase Edge Functions
   - Vérifier déploiement réussi

**Action**:
```bash
# Redéployer si doute
npx supabase functions deploy enhance-image
```

---

### Si Gemini Vision Échoue Trop Souvent

**Symptôme**:
```
⚠️ [Variant X] ⚠️ Gemini Vision extraction failed, using heuristic fallback
```

**Causes Possibles**:
1. API Key Gemini invalide/expirée
2. Rate limiting Gemini API
3. Image base64 corrompue
4. Timeout réseau

**Action**:
1. Vérifier variables d'environnement Supabase
2. Vérifier quotas API Gemini
3. Tester avec image plus petite
4. Vérifier logs détaillés erreur

---

### Si Contexte Détecté Incorrect

**Symptôme**:
```
✅ Gemini Vision extracted context: { background: 'beach', ... }
   → Mais photo est clairement une montagne!
```

**Causes Possibles**:
1. Prompt Gemini Vision pas assez clair
2. Image trop floue/sombre pour analyse
3. Contexte ambigu (ex: montagne au bord de mer)

**Action**:
1. Vérifier qualité image originale
2. Tester avec image plus claire
3. Affiner prompt Gemini Vision dans `contextualDerivatives.ts:499-593`

---

## 📈 MÉTRIQUES DE SUCCÈS ATTENDUES

### Couverture Contextuelle
- **100%** des tests avec derivatives → Logs contextual system présents
- **0%** des tests → Message "skipping contextual system"

### Précision Contexte (Gemini Vision)
- **≥90%** des contextes détectés corrects
- **≤10%** de fallback heuristique

### Satisfaction Visuelle (Subjectif)
- **≥80%** des variantes visuellement cohérentes avec contexte source
- **≤20%** des variantes avec transformations incohérentes

---

## 🎯 PROCHAINES ÉTAPES SELON RÉSULTATS

### Si Tous Tests Passent ✅
1. Marquer Version 1.2 comme STABLE
2. Monitorer satisfaction utilisateurs réels
3. Collecter feedback pour affiner prompts contextuels

### Si Certains Tests Échouent ⚠️
1. Identifier patterns (quel derivative? quel contexte?)
2. Débugger logs backend
3. Affiner logique contextuelle dans `contextualDerivatives.ts`
4. Redéployer et re-tester

### Si Gemini Vision Échoue Trop Souvent 🚨
1. Investiguer problème API/quotas
2. Améliorer fallback heuristique
3. Considérer cache contexte (éviter appels répétés)

---

## ✅ VALIDATION CHECKLIST

Avant de marquer Version 1.2 comme STABLE:

- [ ] **Test Batch 1** (Social Media): 3/3 tests passés
- [ ] **Test Batch 2** (Dating): 2/2 tests passés
- [ ] **Test Batch 3** (E-commerce): 2/2 tests passés
- [ ] **Test Batch 4** (Professional): 2/2 tests passés
- [ ] **Test Batch 5** (Vacation): 2/2 tests passés
- [ ] **Logs contextual system**: Présents dans 100% des cas
- [ ] **Gemini Vision success rate**: ≥90%
- [ ] **Contextes préservés**: ≥80% des variantes cohérentes
- [ ] **Aucune régression**: Phases 1.1, 1.2, 2.1, 2.2 intactes

---

**Document créé par**: Claude Code
**Date**: 2025-12-05
**Version**: 1.2.0
