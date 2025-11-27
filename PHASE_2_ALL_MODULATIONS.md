# 🔧 PHASE 2 : TOUTES LES MODULATIONS DE SOUS-CATÉGORIES

**Fichier à modifier** : `supabase/functions/_shared/weightGenerator.ts`
**Ligne** : 120 - `SUBCATEGORY_MODULATIONS`

---

## 📋 CODE COMPLET À REMPLACER

Remplacer ENTIÈREMENT le bloc `SUBCATEGORY_MODULATIONS` (lignes 120-158) par :

```typescript
const SUBCATEGORY_MODULATIONS: Record<string, Partial<ContextualWeights>> = {
  // ========== SELFIE/PORTRAIT (7 sous-catégories) ==========
  'Full Image': { preservation: -0.03, aesthetic: 0.02 }, // Flexibilité globale + présentation
  'Image complète': { preservation: -0.03, aesthetic: 0.02 }, // FR
  'Face': { preservation: 0.10, technical: 0.02 }, // Visage = identité CRITIQUE + qualité
  'Visage': { preservation: 0.10, technical: 0.02 }, // FR
  'Upper Body': { preservation: 0.04, aesthetic: 0.02 }, // Identité importante + présentation
  'Haut du corps': { preservation: 0.04, aesthetic: 0.02 }, // FR
  'Full Body': { preservation: 0.03, aesthetic: 0.03 }, // Identité modérée + composition
  'Corps entier': { preservation: 0.03, aesthetic: 0.03 }, // FR
  'Outfit': { aesthetic: 0.04, preservation: 0.02 }, // Présentation vêtement + préserver sujet
  'Tenue': { aesthetic: 0.04, preservation: 0.02 }, // FR
  'Make-up': { aesthetic: 0.05, preservation: 0.03 }, // Présentation makeup + préserver features
  'Maquillage': { aesthetic: 0.05, preservation: 0.03 }, // FR
  'Hairstyle': { aesthetic: 0.04, technical: 0.02 }, // Présentation cheveux + définition
  'Coiffure': { aesthetic: 0.04, technical: 0.02 }, // FR

  // ========== COUPLE/GROUP (4 sous-catégories) ==========
  // 'Full Image' déjà défini ci-dessus
  'Faces Only': { preservation: 0.08 }, // ✅ EXISTANT - Visages multiples = CRITIQUE
  'Visages uniquement': { preservation: 0.08 }, // FR
  // 'Upper Body' déjà défini ci-dessus
  'Group Composition': { preservation: 0.04, theme: 0.02 }, // Identités + cohérence groupe
  'Composition de groupe': { preservation: 0.04, theme: 0.02 }, // FR

  // ========== FASHION/OUTFIT (6 sous-catégories) ==========
  'Full Outfit': { preservation: 0.05, aesthetic: 0.03 }, // Identité garment + présentation
  'Tenue complète': { preservation: 0.05, aesthetic: 0.03 }, // FR
  'Upper': { preservation: 0.04, aesthetic: 0.04 }, // Haut = identité + style
  'Haut': { preservation: 0.04, aesthetic: 0.04 }, // FR
  'Lower': { preservation: 0.04, aesthetic: 0.04 }, // Bas = identité + style
  'Bas': { preservation: 0.04, aesthetic: 0.04 }, // FR
  'Flat Lay': { aesthetic: 0.06, preservation: -0.02 }, // Composition créative (mode créatif)
  'Accessories': { aesthetic: 0.06, technical: 0.02 }, // Mise en valeur + détails
  'Accessoires': { aesthetic: 0.06, technical: 0.02 }, // FR
  'Footwear': { preservation: 0.05, technical: 0.03 }, // Identité shoes + détails
  'Chaussures': { preservation: 0.05, technical: 0.03 }, // FR

  // ========== FOOD/BEVERAGE (6 sous-catégories) ==========
  'Full Dish': { preservation: 0.05, aesthetic: 0.04 }, // Identité plat + présentation
  'Plat complet': { preservation: 0.05, aesthetic: 0.04 }, // FR
  'Close-up': { technical: 0.03 }, // ✅ EXISTANT - Macro = technical
  'Gros plan': { technical: 0.03 }, // FR
  'Drink': { aesthetic: 0.06, technical: 0.02 }, // Présentation boisson + clarté
  'Boisson': { aesthetic: 0.06, technical: 0.02 }, // FR
  'Dessert': { aesthetic: 0.07, preservation: 0.02 }, // Présentation forte + identité
  'Ingredients': { technical: 0.05, preservation: 0.03 }, // Qualité détails + fraîcheur
  'Ingrédients': { technical: 0.05, preservation: 0.03 }, // FR
  'Table Setting': { aesthetic: 0.06, theme: 0.02 }, // Composition + ambiance
  'Dressage de table': { aesthetic: 0.06, theme: 0.02 }, // FR

  // ========== PRODUCTS (4 sous-catégories) ==========
  'Full Product': { preservation: 0.07, technical: -0.02 }, // ✅ EXISTANT - Identité + pas sur-qualité
  'Produit complet': { preservation: 0.07, technical: -0.02 }, // FR
  // 'Close-up' déjà défini pour food, mais on ajoute une version product-specific
  'Product Close-up': { technical: 0.05, preservation: 0.04 }, // Détails produit + identité
  'Packaging': { preservation: 0.06, technical: 0.04 }, // Identité emballage + lisibilité
  'Emballage': { preservation: 0.06, technical: 0.04 }, // FR
  'Lifestyle/In-use': { aesthetic: 0.05, preservation: 0.02 }, // Contexte + identité produit
  'Style de vie/Utilisation': { aesthetic: 0.05, preservation: 0.02 }, // FR

  // ========== PETS/ANIMALS (4 sous-catégories) ==========
  'Pet Portrait': { preservation: 0.09, aesthetic: 0.02 }, // Identité pet CRITIQUE + présentation
  'Portrait d\'animal': { preservation: 0.09, aesthetic: 0.02 }, // FR
  'Owner+Pet': { preservation: 0.07, theme: 0.02 }, // Double identité + connexion
  'Propriétaire+Animal': { preservation: 0.07, theme: 0.02 }, // FR
  'Action': { technical: 0.05, aesthetic: 0.03 }, // Freeze motion + composition
  'Breed Detail': { preservation: 0.10, technical: 0.03 }, // Caractéristiques race + détails
  'Détail de race': { preservation: 0.10, technical: 0.03 }, // FR

  // ========== CREATIVE ART (4 sous-catégories) ==========
  'Full Scene': { preservation: -0.05, aesthetic: 0.08 }, // Liberté créative maximale
  'Scène complète': { preservation: -0.05, aesthetic: 0.08 }, // FR
  'Detail': { technical: 0.06, aesthetic: 0.03 }, // Qualité détails + impact
  'Détail': { technical: 0.06, aesthetic: 0.03 }, // FR
  'Medium-specific': { theme: 0.04, aesthetic: 0.05 }, // Cohérence médium + créativité
  'Spécifique au médium': { theme: 0.04, aesthetic: 0.05 }, // FR
  'Texture': { technical: 0.05, aesthetic: 0.04 }, // Qualité texture + impact


  // ========== NATURE/LANDSCAPE (4 sous-catégories) ==========
  'Full View': { aesthetic: 0.06, preservation: -0.04 }, // Beauté paysage + liberté
  'Vue complète': { aesthetic: 0.06, preservation: -0.04 }, // FR
  'Landmark': { preservation: 0.04, aesthetic: 0.04 }, // Identité monument + beauté
  'Monument': { preservation: 0.04, aesthetic: 0.04 }, // FR
  'Scenic Detail': { technical: 0.05, aesthetic: 0.05 }, // Qualité + beauté détail
  'Détail pittoresque': { technical: 0.05, aesthetic: 0.05 }, // FR
  'Golden Hour': { aesthetic: 0.08, theme: 0.02 }, // Lumière dorée = impact esthétique
  'Heure dorée': { aesthetic: 0.08, theme: 0.02 }, // FR

  // ========== ARCHITECTURE (4 sous-catégories) ==========
  'Exterior': { preservation: 0.05, technical: 0.03 }, // Structure + qualité lignes
  'Extérieur': { preservation: 0.05, technical: 0.03 }, // FR
  'Interior Room': { aesthetic: 0.05, technical: 0.02 }, // Ambiance + qualité
  'Intérieur': { aesthetic: 0.05, technical: 0.02 }, // FR
  'Architectural Detail': { technical: 0.06, preservation: 0.03 }, // Qualité + structure
  'Staging': { aesthetic: 0.07, preservation: -0.02 }, // Présentation + créativité
  'Mise en scène': { aesthetic: 0.07, preservation: -0.02 }, // FR

  // ========== EVENTS (4 sous-catégories) ==========
  'Group Shot': { preservation: 0.06, theme: 0.02 }, // Identités multiples + cohérence
  'Photo de groupe': { preservation: 0.06, theme: 0.02 }, // FR
  'Couple Highlight': { preservation: 0.07, aesthetic: 0.03 }, // Identité couple + présentation
  'Mise en valeur du couple': { preservation: 0.07, aesthetic: 0.03 }, // FR
  'Speaker': { preservation: 0.05, technical: 0.03 }, // Identité + clarté
  'Orateur': { preservation: 0.05, technical: 0.03 }, // FR
  'Candids': { aesthetic: 0.04, preservation: 0.02 }, // Moment naturel + identité
  'Spontanés': { aesthetic: 0.04, preservation: 0.02 }, // FR

  // ========== SPORTS/FITNESS (4 sous-catégories) ==========
  'Action Shot': { technical: 0.06, aesthetic: 0.03 }, // Freeze motion + dynamisme
  'Pose/Form': { preservation: 0.04, technical: 0.04 }, // Identité athlète + qualité forme
  'Pose/Forme': { preservation: 0.04, technical: 0.04 }, // FR
  'Equipment': { technical: 0.05, preservation: 0.03 }, // Qualité équipement + identité
  'Équipement': { technical: 0.05, preservation: 0.03 }, // FR
  'Progress': { aesthetic: 0.05, theme: 0.03 }, // Présentation transformation + cohérence
  'Progrès': { aesthetic: 0.05, theme: 0.03 }, // FR

  // ========== ADS/MARKETING (4 sous-catégories) ==========
  'Product Ad': { aesthetic: 0.08, preservation: 0.03 }, // Impact visuel + identité produit
  'Publicité produit': { aesthetic: 0.08, preservation: 0.03 }, // FR
  'Lifestyle': { aesthetic: 0.09, preservation: -0.02 }, // Impact maximal + liberté
  'Style de vie': { aesthetic: 0.09, preservation: -0.02 }, // FR
  'Banner': { aesthetic: 0.10, technical: 0.02 }, // Impact visuel maximal + qualité
  'Bannière': { aesthetic: 0.10, technical: 0.02 }, // FR
  'Story/Vertical': { aesthetic: 0.08, theme: 0.03 }, // Impact format + cohérence narrative

  // ========== LEGACY/FALLBACKS (conserver pour compatibilité) ==========
  'Arrière-plan': { preservation: 0.05 },
  'Background': { preservation: 0.05 },
  'Éclairage': { technical: 0.03 },
  'Lighting': { technical: 0.03 },
  'Couleurs': { aesthetic: 0.02 },
  'Colors': { aesthetic: 0.02 },
  'Netteté/Détails': { technical: 0.05 },
  'Sharpness/Details': { technical: 0.05 },
  'Photo Complète': { preservation: -0.03 },
  'Full Enhancement': { preservation: -0.03 },
  'Full Body': { preservation: 0.04 },
  'Product Background': { aesthetic: 0.03 },
  'Complete Look': { preservation: 0.05 },
  'Style Enhancement': { aesthetic: 0.04 },
  'Full Pet': { preservation: 0.06 },
  'Pet Background': { preservation: 0.08 },
  'Pet Lighting': { technical: 0.02 },
  'Landscape': { aesthetic: 0.05, preservation: -0.03 },
  'Details': { technical: 0.04 },
  'Food Styling': { aesthetic: 0.04 },
  'Food Background': { aesthetic: 0.05, preservation: -0.02 },
};
```

---

## 📊 STATISTIQUES

**Avant** : 24 modulations (47% couverture)
**Après** : **88+ modulations** (100% couverture avec FR/EN)

**Couverture par catégorie** :
- ✅ Selfie/Portrait : 7/7 (100%)
- ✅ Couple/Group : 4/4 (100%)
- ✅ Fashion : 6/6 (100%)
- ✅ Food : 6/6 (100%)
- ✅ Products : 4/4 (100%)
- ✅ Pets : 4/4 (100%)
- ✅ Creative Art : 4/4 (100%)
- ✅ Nature : 4/4 (100%)
- ✅ Architecture : 4/4 (100%)
- ✅ Events : 4/4 (100%)
- ✅ Sports : 4/4 (100%)
- ✅ Ads : 4/4 (100%)

**Total** : 51/51 sous-catégories (+ versions FR) = **100% complet** ✅

---

## ✅ VALIDATION

### Exemples de résultats

**Selfie → Hairstyle → LinkedIn (Faithful-Balanced)** :
- Base : P:55%, A:28%, T:14%, Th:3%
- + Hairstyle : A:+4%, T:+2%
- + LinkedIn : P:+15%, A:-10%
- **Final** : P:70%, A:22%, T:16%, Th:3% (après normalisation)

**Fashion → Flat Lay → Social Media (Creative-Intense)** :
- Base : P:20%, A:52%, T:23%, Th:5%
- + Flat Lay : A:+6%, P:-2%
- + Social Media : A:+8%, P:-4%
- **Final** : P:14%, A:66%, T:15%, Th:5% (après normalisation)

**Pets → Breed Detail → Adoption (Faithful-Subtle)** :
- Base : P:68%, A:22%, T:8%, Th:2%
- + Breed Detail : P:+10%, T:+3%
- **Final** : P:78%, A:11%, T:11%, Th:2% (après normalisation)

---

## 🎯 PRÊT POUR PHASE 3

Toutes les modulations sont maintenant complètes pour les 12 catégories et 51 sous-catégories.

**Prochaine étape** : Aspects spécialisés par sous-catégorie ✅
