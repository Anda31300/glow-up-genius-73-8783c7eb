# Point de Sauvegarde - AVANT AUDIT GLOBAL
**Date**: 2025-12-11
**État**: PAUSE - Diagnostic des ruptures de logique globales avant de continuer

## ⚠️ PROBLÈME IDENTIFIÉ PAR L'UTILISATEUR

J'étais en train d'implémenter le framing-aware uniquement pour les dérivés PERSONNES (LinkedIn, Dating, etc.), mais l'utilisateur a identifié **4 RUPTURES DE LOGIQUE GLOBALES** qui affectent TOUT le système (personnes, food, products, spaces).

### Les 4 Ruptures à Réparer

**A. BACKGROUND LOGIC**
- Bug: En "Full Image" + Intense/Créatif, le fond ne change PAS
- Attendu: Mode Intense/Créatif devrait OVERRIDE la conservation du fond si le dérivé implique un lieu spécifique
- Test: LinkedIn + Full Image + Intense + Creative → DOIT transformer le fond en bureau

**B. STYLE MATCH**
- Bug: LinkedIn génère du bokeh artistique (pas professionnel)
- Attendu: Le style doit matcher le dérivé
  - Corporate/Pro = Net, propre, bureau flouté
  - Social/Dating = Bokeh, chaleureux
  - Immobilier/Produit = Grand angle, net, lumineux
- Test: LinkedIn ne doit PAS avoir de bokeh artistique

**C. BODY LANGUAGE**
- Bug: Mode Créatif garde la pose d'origine (mauvaise posture)
- Attendu:
  - Faithful: Ne touche PAS la pose (strength < 0.45)
  - Creative: Corrige la posture (strength > 0.65 + prompt "confident posture")
- Test: LinkedIn + Créatif doit corriger la posture

**D. FRAMING INTELLIGENT**
- Bug: Le système ignore les demandes "Visage" ou "Haut du corps"
- Attendu: subCategory dicte le cadrage strictement
  - Face = "Close-up portrait shot"
  - Upper Body = "Medium shot, waist up"
  - Full Body = "Full body shot, wide angle"
- Test: Face doit donner un vrai close-up

### Plan d'Action de l'Utilisateur

**ÉTAPE 1**: Audit de la matrice d'intensité
- Vérifier comment prompt_strength est calculé
- Distinction Subtle vs Intense, Faithful vs Creative
- Mode Créatif doit vraiment débloquer >0.65

**ÉTAPE 2**: Réparation du prompt intelligent
- Ordre de priorité: 1) Framing 2) Ambiance/Style 3) Liberté

**ÉTAPE 3**: Vérification globale
- Portrait LinkedIn (Pro, Net, Fond Bureau)
- Plat de Pâtes (Appétissant, Macro, Fond Table)
- Salon (Lumineux, Grand angle)

# Point de Sauvegarde - Intelligence Framing-Aware
**Date**: 2025-12-11
**État**: En cours d'implémentation des dérivés framing-aware (PAUSE pour audit)

## Contexte de la Session

### Objectif Initial
Améliorer l'intelligence du système pour que les dérivés respectent le framing:
- LinkedIn + Full Image → Transform TOUT (background, clothing, posture)
- LinkedIn + Full Body → Transform BODY uniquement, PRESERVE background
- LinkedIn + Face → Transform expression uniquement, PRESERVE tout le reste

### Modifications Complétées

#### 1. `contextualDerivatives.ts`
- ✅ Ajout du paramètre `framingType?: 'full-image' | 'full-body' | 'upper-body' | 'face-only' | 'none'` à `DerivativeTransformationParams` (ligne 34)
- ✅ Extraction de `framingType` dans `generateContextualDerivativePrompt` (ligne 146)
- ✅ Passage du `framingType` à TOUTES les fonctions de dérivés (15+ fonctions)

#### 2. Dérivés COMPLETS (3 branches: face/body/full-image)
- ✅ **Professional/LinkedIn** (lignes 376-458): Logique complète avec 3 branches
  - Face-only: Expression professionnelle uniquement
  - Body focus: Transform clothing/posture, PRESERVE background
  - Full-image: Peut transformer background en studio professionnel

- ✅ **Vacation** (lignes 254-371): Logique complète avec 3 branches
  - Face-only: Expression joyeuse vacation uniquement
  - Body focus: Transform outfit vacation, PRESERVE background
  - Full-image: Peut transformer background (montagne→chalet, urban→tourist city, etc.)

- ✅ **Dating** (lignes 463-557): JUSTE COMPLÉTÉ
  - Face-only: Expression séduisante/charmante
  - Body focus: Outfit attractif, PRESERVE background
  - Full-image: Background romantique (urban date, outdoor romantic, indoor cozy)

#### 3. `enhance-image/index.ts`
- ✅ Extraction early de `framingConstraint` et `framingType` (lignes 607-608)
- ✅ Passage de `framingType` à `generateContextualDerivativePrompt` (ligne 649)

### Dérivés EN ATTENTE d'implémentation framing-aware

**PRIORITÉ 1 - Personnes** (restent 6):
1. ⏳ Social Media
2. ⏳ Editorial
3. ⏳ Lookbook
4. ⏳ Portrait Studio
5. ⏳ Events
6. ⏳ Blog

**PRIORITÉ 2 - Mixtes** (3):
7. ⏳ Portfolio
8. ⏳ Ads
9. ⏳ E-commerce

**PRIORITÉ 3 - Pas nécessaire** (5):
- Restaurant Menu (food)
- Catalog (products)
- Adoption (pets)
- Generic (fallback)
- FaithfulMode (preserve by design)

## État Git
```
Changes not staged for commit:
  modified:   supabase/functions/_shared/contextualDerivatives.ts
  modified:   supabase/functions/enhance-image/index.ts
```

## Todo List Actuelle
1. ✅ Dating avec framing-aware complet
2. ⏳ Social Media avec framing-aware
3. ⏳ Editorial avec framing-aware
4. ⏳ Lookbook avec framing-aware
5. ⏳ Portrait Studio avec framing-aware
6. ⏳ Events avec framing-aware
7. ⏳ Blog avec framing-aware
8. ⏳ Portfolio, Ads, E-commerce
9. ⏳ Tester et valider

## PROBLÈME IDENTIFIÉ PAR L'UTILISATEUR

**Incohérence logique globale**: Le système a été optimisé pour les PERSONNES (portraits, LinkedIn, dating) mais doit aussi fonctionner intelligemment pour:
- **Food** (Plat de Pâtes): Appétissant, Macro, Fond Table
- **Spaces** (Salon): Lumineux, Grand angle
- **Products**: E-commerce, Catalog

**Question critique**: Le framing-aware est-il pertinent pour food/products/spaces? Ou est-ce une logique spécifique aux personnes?

## Analyses à Faire

### 1. Analyse des Catégories
- Quelles catégories utilisent quels dérivés?
- Les dérivés food (Restaurant Menu) ont-ils besoin de framing-aware?
- Les dérivés products (E-commerce, Catalog) ont-ils besoin de framing-aware?

### 2. Ordre de Priorité du Prompt
Actuellement implémenté:
1. Framing (de derivativeConstraints.ts)
2. Derivative (de contextualDerivatives.ts)
3. Technical enhancement

Est-ce le bon ordre? Vérifier que:
- Le Framing est dicté par la sous-catégorie
- L'Ambiance/Style est dictée par le dérivé
- La Liberté est dictée par le mode (faithful vs creative)

### 3. Faithful vs Creative
- **Faithful**: PRESERVE location, minimal changes, authentic
- **Creative**: AUDACIEUX, peut supprimer/ajouter objets, transformer radicalement

Est-ce bien respecté dans tous les dérivés?

## Points de Reprise Possibles

1. **Continuer l'implémentation actuelle**: Finir les 6 dérivés personnes restants
2. **Audit global**: Analyser TOUTES les catégories et leur compatibilité avec framing-aware
3. **Refactoring**: Séparer la logique personnes vs food vs products vs spaces

## Références Importantes
- `AUDIT_MATRICE_2D_COMPLETE.md`: Matrice complète des catégories/sous-catégories
- `SYSTEME_FINALISE_INTERCONNEXIONS.md`: Documentation du système d'interconnexions
- `derivativeConstraints.ts`: Définit les contraintes de framing par sous-catégorie
- `contextualDerivatives.ts`: Génère les prompts de dérivés
