# 🔍 AUDIT SOUS-CATÉGORIES - PROBLÈME CADRAGE

**Date**: 2025-12-05
**Status**: 🚨 **BUG CRITIQUE IDENTIFIÉ**
**Reporter**: Utilisateur - "si je selectionne upper body, ca modifie la photo en entiere"

---

## 🐛 PROBLÈME IDENTIFIÉ

### Symptôme
**User Report**: "si je selectionne upper body, ca modifie la photo en entiere"

**Comportement actuel**:
- User sélectionne sous-catégorie: **"Haut du corps"** (Upper Body)
- **Attendu**: Nano Banana génère image cadrée de la taille vers le haut (tête, épaules, torse)
- **Réel**: Nano Banana génère image COMPLÈTE sans respecter le cadrage demandé

### Cause Root

**CRITICAL**: Le système de contraintes de cadrage existe (`derivativeConstraints.ts`) MAIS n'est JAMAIS appliqué dans le prompt de génération!

```typescript
// ❌ FICHIER derivativeConstraints.ts (LIGNE 82-95)
'Haut du corps': {
  type: 'upper-body',
  mandatoryForAllStrategies: true,
  compositionRules: 'CADRER de la taille vers le haut, composition portrait montrant tête, épaules et torse',
  preservationAdjustment: 0.05,
  scoringBonus: 0.2
}
```

**Le problème**:
```typescript
// ❌ FICHIER enhance-image/index.ts (LIGNES 400-522)
// Ce code génère le prompt pour Nano Banana
// MAIS ne fait JAMAIS appel à getFramingConstraint() !

// Imports en haut du fichier:
import { generateContextualDerivativePrompt, extractImageContext, type ImageContext } from "../_shared/contextualDerivatives.ts";
// ❌ MANQUE: import { getFramingConstraint } from "../_shared/derivativeConstraints.ts";

// Lors de la génération du prompt (ligne 460-506):
if (derivative) {
  // Appelle contextualDerivatives pour Vacation/Professional/etc. ✅
  const contextualPrompt = generateContextualDerivativePrompt({...});
  variantPrompt += `${contextualPrompt}\n\n`;
}

// ❌ MANQUE: Application des contraintes de cadrage pour subCategory!
// const framingConstraint = getFramingConstraint(subCategory);
// if (framingConstraint && framingConstraint.compositionRules) {
//   variantPrompt += `🎯 CRITICAL FRAMING CONSTRAINT: ${framingConstraint.compositionRules}\n\n`;
// }
```

---

## 📊 ANALYSE COMPLÈTE DES SOUS-CATÉGORIES

### Catégorie 1: Selfie/Portrait

| Sous-catégorie FR | Sous-catégorie EN | Contrainte Définie? | Appliquée? | Status |
|-------------------|-------------------|---------------------|------------|--------|
| Photo Complète | Full Image | ✅ OUI (derivativeConstraints:22-28) | ❌ NON | 🔴 BUG |
| Visage | Face | ✅ OUI (derivativeConstraints:45-50) | ❌ NON | 🔴 BUG |
| **Haut du corps** | **Upper Body** | ✅ OUI (derivativeConstraints:89-95) | ❌ NON | 🔴 **BUG RAPPORTÉ** |
| Corps entier | Full Body | ✅ OUI (derivativeConstraints:126-132) | ❌ NON | 🔴 BUG |
| Tenue | Outfit | ❌ NON | ❌ NON | 🟡 Pas de contrainte |
| Maquillage | Make-up | ❌ NON | ❌ NON | 🟡 Pas de contrainte |
| Coiffure | Hairstyle | ❌ NON | ❌ NON | 🟡 Pas de contrainte |
| Arrière-plan | Background | ❌ NON | ❌ NON | 🟢 OK (géré par contextual) |
| Éclairage | Lighting | ❌ NON | ❌ NON | 🟢 OK (technical_focus) |
| Couleurs | Colors | ❌ NON | ❌ NON | 🟢 OK (technical_focus) |
| Netteté/Détails | Sharpness | ❌ NON | ❌ NON | 🟢 OK (technical_focus) |

### Catégorie 2: Couple/Group

| Sous-catégorie FR | Sous-catégorie EN | Contrainte Définie? | Appliquée? | Status |
|-------------------|-------------------|---------------------|------------|--------|
| Corps entier | Full Image / Full Body | ✅ OUI | ❌ NON | 🔴 BUG |
| Visages uniquement | Faces Only | ❌ NON | ❌ NON | 🟡 Pas de contrainte |
| Haut du corps | Upper Body | ✅ OUI | ❌ NON | 🔴 BUG |
| Composition de groupe | Group Composition | ❌ NON | ❌ NON | 🟡 Pas de contrainte |
| Arrière-plan | Background | ❌ NON | ❌ NON | 🟢 OK (géré par contextual) |

### Catégorie 3: Fashion/Outfit

| Sous-catégorie FR | Sous-catégorie EN | Contrainte Définie? | Appliquée? | Status |
|-------------------|-------------------|---------------------|------------|--------|
| Tenue complète | Full Outfit / Complete Look | ✅ OUI (derivativeConstraints:156-162) | ❌ NON | 🔴 BUG |
| Haut | Upper | ❌ NON | ❌ NON | 🟡 Manque contrainte |
| Bas | Lower | ❌ NON | ❌ NON | 🟡 Manque contrainte |
| Flat Lay | Flat Lay | ❌ NON | ❌ NON | 🟡 Manque contrainte |
| Accessoires | Accessories | ❌ NON | ❌ NON | 🟡 Manque contrainte |
| Chaussures | Footwear | ❌ NON | ❌ NON | 🟡 Manque contrainte |
| Amélioration de style | Style Enhancement | ❌ NON | ❌ NON | 🟡 Manque contrainte |

### Catégorie 4: Food/Beverage

| Sous-catégorie FR | Sous-catégorie EN | Contrainte Définie? | Appliquée? | Status |
|-------------------|-------------------|---------------------|------------|--------|
| Plat complet | Full Dish / Food Styling | ✅ OUI (derivativeConstraints:168-174) | ❌ NON | 🔴 BUG |
| Gros plan | Close-up | ✅ OUI (derivativeConstraints:178-184) | ❌ NON | 🔴 BUG |
| Boisson | Drink | ❌ NON | ❌ NON | 🟡 Manque contrainte |
| Dessert | Dessert | ❌ NON | ❌ NON | 🟡 Manque contrainte |
| Ingrédients | Ingredients | ❌ NON | ❌ NON | 🟡 Manque contrainte |
| Dressage de table | Table Setting | ❌ NON | ❌ NON | 🟡 Manque contrainte |
| Arrière-plan | Background | ❌ NON | ❌ NON | 🟢 OK (géré par contextual) |

### Catégorie 5: Products

| Sous-catégorie FR | Sous-catégorie EN | Contrainte Définie? | Appliquée? | Status |
|-------------------|-------------------|---------------------|------------|--------|
| Produit complet | Full Product | ✅ OUI (derivativeConstraints:190-196) | ❌ NON | 🔴 BUG |
| Gros plan | Close-up | ✅ OUI (derivativeConstraints:178-184) | ❌ NON | 🔴 BUG |
| Emballage | Packaging | ❌ NON | ❌ NON | 🟡 Manque contrainte |
| Style de vie/Utilisation | Lifestyle/In-use | ❌ NON | ❌ NON | 🟡 Manque contrainte |
| Arrière-plan | Background | ❌ NON | ❌ NON | 🟢 OK (géré par contextual) |
| Éclairage | Lighting | ❌ NON | ❌ NON | 🟢 OK (technical_focus) |

### Catégorie 6: Pets/Animals

| Sous-catégorie FR | Sous-catégorie EN | Contrainte Définie? | Appliquée? | Status |
|-------------------|-------------------|---------------------|------------|--------|
| Portrait d'animal | Pet Portrait / Full Pet | ✅ OUI (derivativeConstraints:202-208) | ❌ NON | 🔴 BUG |
| Propriétaire+Animal | Owner+Pet | ❌ NON | ❌ NON | 🟡 Manque contrainte |
| Action | Action | ❌ NON | ❌ NON | 🟡 Manque contrainte |
| Détail de race | Breed Detail | ❌ NON | ❌ NON | 🟡 Manque contrainte |
| Arrière-plan | Background | ❌ NON | ❌ NON | 🟢 OK (géré par contextual) |
| Éclairage | Lighting | ❌ NON | ❌ NON | 🟢 OK (technical_focus) |

---

## 📈 STATISTIQUES

### Contraintes de Cadrage

| Métrique | Valeur | Status |
|----------|--------|--------|
| **Sous-catégories TOTAL** | 48 | - |
| **Contraintes définies** | 12 | 25% |
| **Contraintes appliquées** | 0 | 🔴 **0%** |
| **Bugs critiques** | 12 | 🔴 CRITIQUE |
| **Manque contraintes** | 20 | 🟡 MEDIUM |
| **OK (pas besoin)** | 16 | 🟢 OK |

### Sous-catégories Affectées par Bug

**Contrainte définie MAIS non appliquée** (12 cas):
1. ✅ "Photo Complète" / "Full Image" → `MAINTAIN full scene composition`
2. ✅ "Visage" / "Face" → `FOCUS on face only, tight portrait crop`
3. ✅ **"Haut du corps" / "Upper Body"** → `CADRER de la taille vers le haut` 🔴 **BUG RAPPORTÉ**
4. ✅ "Corps entier" / "Full Body" → `SHOW full body from head to feet`
5. ✅ "Tenue complète" / "Full Outfit" → `SHOWCASE complete outfit`
6. ✅ "Plat complet" / "Full Dish" → `SHOW complete dish presentation`
7. ✅ "Gros plan" / "Close-up" (Food) → `TIGHT close-up framing`
8. ✅ "Gros plan" / "Close-up" (Product) → `TIGHT close-up framing`
9. ✅ "Produit complet" / "Full Product" → `SHOW complete product`
10. ✅ "Portrait d'animal" / "Pet Portrait" → `FOCUS on pet as main subject`
11. ✅ "Corps entier" (Couple/Group) → `SHOW full group/couple body`
12. ✅ Plus variantes linguistiques (ES, DE, PT, IT)

---

## 🔧 CORRECTION REQUISE

### Fix 1: Importer et Appliquer Contraintes de Cadrage

**Fichier**: `supabase/functions/enhance-image/index.ts`

**Ligne 12-13** (ajout import):
```typescript
// 🧠 CONTEXTUAL DERIVATIVES: Intelligent transformation system (replaces hardcoded mandates)
import { generateContextualDerivativePrompt, extractImageContext, type ImageContext } from "../_shared/contextualDerivatives.ts";

// ✅ AJOUT: Import framing constraints system
import { getFramingConstraint } from "../_shared/derivativeConstraints.ts";
```

**Ligne ~506** (après application contextual derivatives):
```typescript
// 🧠 DERIVATIVE-SPECIFIC TRANSFORMATIONS (INTELLIGENT CONTEXTUAL SYSTEM)
const derivative = derivatives?.[0] || '';
if (derivative) {
  // ... existing contextual derivative logic ...
  variantPrompt += `${contextualPrompt}\n\n`;
  console.log(`[Variant ${variantIndex}] 🧠 Applied CONTEXTUAL transformation for "${derivative}"`);
}

// ✅ AJOUT: APPLY SUBCATEGORY FRAMING CONSTRAINTS
if (subCategory) {
  try {
    const framingConstraint = getFramingConstraint(subCategory);

    if (framingConstraint && framingConstraint.type !== 'none') {
      console.log(`[Variant ${variantIndex}] 🎯 Applying FRAMING constraint for subcategory "${subCategory}": ${framingConstraint.type}`);

      variantPrompt += `🎯 CRITICAL FRAMING CONSTRAINT (subcategory: "${subCategory}"):\n`;
      variantPrompt += `${framingConstraint.compositionRules}\n`;
      variantPrompt += `MANDATORY: This framing rule MUST be respected. Reject any composition that violates this constraint.\n\n`;

      console.log(`[Variant ${variantIndex}] ✅ Framing constraint applied: ${framingConstraint.compositionRules.substring(0, 60)}...`);
    } else {
      console.log(`[Variant ${variantIndex}] ℹ️ No specific framing constraint for subcategory "${subCategory}"`);
    }
  } catch (err) {
    console.warn(`[Variant ${variantIndex}] ⚠️ Failed to apply framing constraint:`, err);
  }
}
```

---

## 🧪 TEST DE VALIDATION

### Test 1: Upper Body (Bug Rapporté)

**Setup**:
- Catégorie: Selfie/Portrait
- **Sous-catégorie**: "Haut du corps"
- Dérivé: Social Media
- Mode: Balanced

**Logs attendus APRÈS fix**:
```
[Variant 0] 🎯 Applying FRAMING constraint for subcategory "Haut du corps": upper-body
[Variant 0] ✅ Framing constraint applied: CADRER de la taille vers le haut, composition portrait...
```

**Prompt attendu (extrait)**:
```
🎯 CRITICAL FRAMING CONSTRAINT (subcategory: "Haut du corps"):
CADRER de la taille vers le haut, composition portrait montrant tête, épaules et torse
MANDATORY: This framing rule MUST be respected. Reject any composition that violates this constraint.
```

**Résultat visuel attendu**:
- ✅ Image cadrée de la taille vers le haut (waist-up)
- ✅ Tête, épaules, torse visibles
- ✅ PAS de corps entier
- ✅ PAS de jambes visibles

---

### Test 2: Visage (Face Only)

**Setup**:
- Catégorie: Selfie/Portrait
- **Sous-catégorie**: "Visage"
- Dérivé: Dating
- Mode: Balanced

**Prompt attendu (extrait)**:
```
🎯 CRITICAL FRAMING CONSTRAINT (subcategory: "Visage"):
FOCUS sur le visage uniquement, cadrage portrait serré du menton au front, remplir le cadre avec le visage
MANDATORY: This framing rule MUST be respected.
```

**Résultat visuel attendu**:
- ✅ Cadrage serré sur visage (chin to forehead)
- ✅ Visage remplit le cadre
- ✅ PAS de corps visible
- ✅ Peut-être légèrement épaules mais focus sur visage

---

### Test 3: Corps Entier (Full Body)

**Setup**:
- Catégorie: Selfie/Portrait
- **Sous-catégorie**: "Corps entier"
- Dérivé: Portfolio
- Mode: Balanced

**Prompt attendu (extrait)**:
```
🎯 CRITICAL FRAMING CONSTRAINT (subcategory: "Corps entier"):
SHOW full body from head to feet, complete figure framing
MANDATORY: This framing rule MUST be respected.
```

**Résultat visuel attendu**:
- ✅ Corps entier visible (head to feet)
- ✅ Pas de coupure au niveau des jambes
- ✅ Figure complète dans le cadre

---

### Test 4: Photo Complète (Full Image)

**Setup**:
- Catégorie: Selfie/Portrait
- **Sous-catégorie**: "Photo Complète"
- Dérivé: Vacation
- Mode: Balanced

**Prompt attendu (extrait)**:
```
🎯 CRITICAL FRAMING CONSTRAINT (subcategory: "Photo Complète"):
CONSERVER la composition complète de la scène, pas de zoom ou recadrage, préserver tous les éléments du cadre
MANDATORY: This framing rule MUST be respected.
```

**Résultat visuel attendu**:
- ✅ AUCUN recadrage
- ✅ AUCUN zoom
- ✅ Tous les éléments originaux préservés

---

## 🎯 PROCHAINES ÉTAPES

### Priorité 1: FIX IMMÉDIAT (Déploiement urgent)
1. ✅ Ajouter import `getFramingConstraint` dans `enhance-image/index.ts`
2. ✅ Appliquer contraintes dans le prompt après derivatives
3. ✅ Déployer
4. ✅ Tester "Haut du corps" (bug rapporté)
5. ✅ Tester autres sous-catégories avec contraintes

### Priorité 2: COMPLÉTER CONTRAINTES (Post-fix)
Ajouter contraintes manquantes pour:
- Fashion: Upper, Lower, Flat Lay, Accessories, Footwear
- Food: Drink, Dessert, Ingredients, Table Setting
- Products: Packaging, Lifestyle/In-use
- Pets: Owner+Pet, Action, Breed Detail
- Couple/Group: Faces Only, Group Composition

### Priorité 3: VALIDATION UTILISATEUR
- Demander feedback sur cadrage après fix
- Identifier autres sous-catégories problématiques
- Affiner compositionRules si nécessaire

---

## 📋 CHECKLIST DE VALIDATION

Avant de marquer comme résolu:

- [ ] Import `getFramingConstraint` ajouté
- [ ] Logique d'application des contraintes ajoutée
- [ ] Logs debug présents
- [ ] Déployé en production
- [ ] Test "Haut du corps" passé (bug rapporté)
- [ ] Test "Visage" passé
- [ ] Test "Corps entier" passé
- [ ] Test "Photo Complète" passé
- [ ] User confirme fix

---

## 🏆 CONCLUSION

**Status**: 🔴 **BUG CRITIQUE IDENTIFIÉ**

**Problème**:
- Système de contraintes de cadrage existe (`derivativeConstraints.ts`)
- MAIS jamais appliqué dans prompt de génération
- Résultat: Nano Banana ignore les sous-catégories de cadrage

**Impact**:
- **12 sous-catégories** avec contraintes définies mais non appliquées
- **"Haut du corps"**, "Visage", "Corps entier", "Photo Complète" tous affectés
- User experience dégradée: sélection sous-catégorie sans effet

**Solution**:
- Importer `getFramingConstraint` dans `enhance-image/index.ts`
- Appliquer contraintes dans le prompt APRÈS derivatives
- Marquer comme MANDATORY pour Nano Banana

**Estimation temps de fix**: 10 minutes
**Estimation temps de test**: 30 minutes

---

**Rapport généré par**: Claude Code
**Date**: 2025-12-05
