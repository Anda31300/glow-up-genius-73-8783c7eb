# AUDIT 360° - CATÉGORIES/SOUS-CATÉGORIES/DÉRIVÉS

## 📋 VUE D'ENSEMBLE DU SYSTÈME

### Architecture Actuelle
1. **Frontend** (`translations.ts`) : Définit UI labels pour catégories/sous-catégories/dérivés
2. **Frontend** (`CategorySelector.tsx`) : Gère la sélection utilisateur
3. **Backend** (`contextualWeights.ts`) : Matrice de poids contextuels pour scoring
4. **Backend** (`renderIntensityMatrix.ts`) : Matrice 2D (5 dimensions) pour génération

---

## ✅ CATÉGORIES ACTIVES (6)

| Catégorie | Frontend (translations) | Backend (contextualWeights) | Status |
|-----------|------------------------|----------------------------|--------|
| Selfie/Portrait | ✅ | ✅ | OK |
| Couple/Group | ✅ | ✅ | OK |
| Fashion/Outfit | ✅ | ✅ | OK |
| Food/Beverage | ✅ | ✅ | OK |
| Products | ✅ | ✅ | OK |
| Pets/Animals | ✅ | ✅ | OK |

---

## 🔍 ANALYSE DÉTAILLÉE PAR CATÉGORIE

### 1️⃣ SELFIE/PORTRAIT

#### Sous-catégories (Frontend - translations.ts:325/748)
- ✅ 'Full Image' / 'Image complète'
- ✅ 'Face' / 'Visage'
- ✅ 'Upper Body' / 'Haut du corps'
- ✅ 'Full Body' / 'Corps entier'
- ✅ 'Outfit' / 'Tenue'
- ✅ 'Make-up' / 'Maquillage'
- ✅ 'Hairstyle' / 'Coiffure'

#### Dérivés (Frontend - translations.ts:339/762)
- ✅ 'Social Media' / 'Réseaux sociaux'
- ✅ 'Dating Apps' / 'Applications de rencontre'
- ✅ 'Portfolio'
- ✅ 'LinkedIn'
- ✅ 'Events' / 'Événements'
- ✅ 'Vacation' / 'Vacances'

#### Backend contextualWeights.ts (lignes 36-94)
**Clés définies:**
- ✅ `Selfie/Portrait|Arrière-plan|`
- ✅ `Selfie/Portrait|Arrière-plan|Dating Apps`
- ✅ `Selfie/Portrait|Arrière-plan|Professional`
- ✅ `Selfie/Portrait|Éclairage|`
- ✅ `Selfie/Portrait|Éclairage|Portrait Studio`
- ✅ `Selfie/Portrait|Couleurs|`
- ✅ `Selfie/Portrait|Netteté/Détails|`
- ✅ `Selfie/Portrait|Photo Complète|`
- ✅ `Selfie/Portrait` (category fallback)

#### 🚨 INCOHÉRENCES DÉTECTÉES:

**1. Problème majeur - Traductions incohérentes:**
- **Frontend** utilise: `'Full Image'` (EN) / `'Image complète'` (FR)
- **Backend** utilise: `'Photo Complète'`, `'Arrière-plan'`, `'Éclairage'`, `'Couleurs'`, `'Netteté/Détails'`
- **CategorySelector.tsx ligne 153**: Ajoute automatiquement "Arrière-plan" mais le frontend affiche "Background"

**2. Sous-catégories manquantes dans backend:**
- ❌ `Selfie/Portrait|Face|` (pas de clé spécifique)
- ❌ `Selfie/Portrait|Upper Body|`
- ❌ `Selfie/Portrait|Full Body|`
- ❌ `Selfie/Portrait|Outfit|`
- ❌ `Selfie/Portrait|Make-up|`
- ❌ `Selfie/Portrait|Hairstyle|`

**3. Dérivés manquants dans backend:**
- ❌ `Selfie/Portrait|Arrière-plan|Social Media`
- ❌ `Selfie/Portrait|Arrière-plan|Portfolio`
- ❌ `Selfie/Portrait|Arrière-plan|LinkedIn`
- ❌ `Selfie/Portrait|Arrière-plan|Events`
- ❌ `Selfie/Portrait|Arrière-plan|Vacation`

---

### 2️⃣ COUPLE/GROUP

#### Sous-catégories (Frontend - translations.ts:326/749)
- ✅ 'Full Image' / 'Image complète'
- ✅ 'Faces Only' / 'Visages uniquement'
- ✅ 'Upper Body' / 'Haut du corps'
- ✅ 'Group Composition' / 'Composition de groupe'

#### Dérivés (Frontend - translations.ts:340/763)
- ✅ 'Social Media' / 'Réseaux sociaux'
- ✅ 'Events' / 'Événements'
- ✅ 'Dating' / 'Rencontres'
- ✅ 'Portfolio'

#### Backend contextualWeights.ts (lignes 96-126)
**Clés définies:**
- ✅ `Couple/Group|Full Body|`
- ✅ `Couple/Group|Full Body|Dating Apps`
- ✅ `Couple/Group|Faces Only|`
- ✅ `Couple/Group|Background|`
- ✅ `Couple/Group` (category fallback)

#### 🚨 INCOHÉRENCES:
**1. Sous-catégorie "Full Image" vs "Full Body":**
- Frontend: `'Full Image'`
- Backend: `'Full Body'`
- ⚠️ Mismatch potentiel

**2. "Background" pas dans frontend mais existe dans backend**

**3. Sous-catégories manquantes dans backend:**
- ❌ `Couple/Group|Upper Body|`
- ❌ `Couple/Group|Group Composition|`

---

### 3️⃣ FASHION/OUTFIT

#### Sous-catégories (Frontend - translations.ts:327/750)
- ✅ 'Full Outfit' / 'Tenue complète'
- ✅ 'Upper' / 'Haut'
- ✅ 'Lower' / 'Bas'
- ✅ 'Flat Lay'
- ✅ 'Accessories' / 'Accessoires'
- ✅ 'Footwear' / 'Chaussures'

#### Dérivés (Frontend - translations.ts:341/764)
- ✅ 'Social Media' / 'Réseaux sociaux'
- ✅ 'Lookbook'
- ✅ 'E-commerce'
- ✅ 'Ads' / 'Publicités'

#### Backend contextualWeights.ts (lignes 160-182)
**Clés définies:**
- ✅ `Fashion|Complete Look|`
- ✅ `Fashion|Complete Look|Editorial`
- ✅ `Fashion|Style Enhancement|`
- ✅ `Fashion` (category fallback)

#### 🚨 INCOHÉRENCES:
**1. Traductions différentes:**
- Frontend: `'Full Outfit'`
- Backend: `'Complete Look'`

**2. Sous-catégories manquantes:**
- ❌ `Fashion|Upper|`
- ❌ `Fashion|Lower|`
- ❌ `Fashion|Flat Lay|`
- ❌ `Fashion|Accessories|`
- ❌ `Fashion|Footwear|`

**3. Dérivés manquants:**
- ❌ `Fashion|Complete Look|Social Media`
- ❌ `Fashion|Complete Look|Lookbook`
- ❌ `Fashion|Complete Look|E-commerce`
- ❌ `Fashion|Complete Look|Ads`

---

### 4️⃣ PRODUCTS

#### Sous-catégories (Frontend - translations.ts:329/752)
- ✅ 'Full Product' / 'Produit complet'
- ✅ 'Close-up' / 'Gros plan'
- ✅ 'Packaging' / 'Emballage'
- ✅ 'Lifestyle/In-use' / 'Style de vie/Utilisation'

#### Dérivés (Frontend - translations.ts:343/766)
- ✅ 'Marketplace'
- ✅ 'E-commerce'
- ✅ 'Ads' / 'Publicités'
- ✅ 'Catalog' / 'Catalogue'

#### Backend contextualWeights.ts (lignes 128-158)
**Clés définies:**
- ✅ `Product|Full Product|`
- ✅ `Product|Full Product|E-commerce`
- ✅ `Product|Background|`
- ✅ `Product|Lighting|`
- ✅ `Product` (category fallback)

#### 🚨 INCOHÉRENCES:
**1. "Background" et "Lighting" pas dans frontend**

**2. Sous-catégories manquantes:**
- ❌ `Product|Close-up|`
- ❌ `Product|Packaging|`
- ❌ `Product|Lifestyle/In-use|`

**3. Dérivés manquants:**
- ❌ `Product|Full Product|Marketplace`
- ❌ `Product|Full Product|Ads`
- ❌ `Product|Full Product|Catalog`

---

### 5️⃣ FOOD/BEVERAGE

#### Sous-catégories (Frontend - translations.ts:328/751)
- ✅ 'Full Dish' / 'Plat complet'
- ✅ 'Close-up' / 'Gros plan'
- ✅ 'Drink' / 'Boisson'
- ✅ 'Dessert'
- ✅ 'Ingredients' / 'Ingrédients'
- ✅ 'Table Setting' / 'Dressage de table'

#### Dérivés (Frontend - translations.ts:342/765)
- ✅ 'Social Media' / 'Réseaux sociaux'
- ✅ 'Restaurant Menu' / 'Menu restaurant'
- ✅ 'Blogging' / 'Blog'
- ✅ 'Ads' / 'Publicités'

#### Backend contextualWeights.ts (lignes 229-254)
**Clés définies:**
- ✅ `Food/Beverage|Food Styling|`
- ✅ `Food/Beverage|Close-up|`
- ✅ `Food/Beverage|Background|`
- ✅ `Food/Beverage` (category fallback)

#### 🚨 INCOHÉRENCES:
**1. "Food Styling" vs "Full Dish":**
- Frontend: `'Full Dish'`
- Backend: `'Food Styling'`

**2. Sous-catégories manquantes:**
- ❌ `Food/Beverage|Drink|`
- ❌ `Food/Beverage|Dessert|`
- ❌ `Food/Beverage|Ingredients|`
- ❌ `Food/Beverage|Table Setting|`

**3. Dérivés manquants:**
- ❌ Tous les dérivés (Social Media, Restaurant Menu, Blogging, Ads)

---

### 6️⃣ PETS/ANIMALS

#### Sous-catégories (Frontend - translations.ts:335/758)
- ✅ 'Pet Portrait' / 'Portrait d\'animal'
- ✅ 'Owner+Pet' / 'Propriétaire+Animal'
- ✅ 'Action'
- ✅ 'Breed Detail' / 'Détail de race'

#### Dérivés (Frontend - translations.ts:349/772)
- ✅ 'Social Media' / 'Réseaux sociaux'
- ✅ 'Adoption'
- ✅ 'Pet Ads' / 'Publicités pour animaux'

#### Backend contextualWeights.ts (lignes 184-210)
**Clés définies:**
- ✅ `Pets/Animals|Full Pet|`
- ✅ `Pets/Animals|Background|`
- ✅ `Pets/Animals|Lighting|`
- ✅ `Pets/Animals` (category fallback)

#### 🚨 INCOHÉRENCES:
**1. "Pet Portrait" vs "Full Pet":**
- Frontend: `'Pet Portrait'`
- Backend: `'Full Pet'`

**2. Sous-catégories manquantes:**
- ❌ `Pets/Animals|Owner+Pet|`
- ❌ `Pets/Animals|Action|`
- ❌ `Pets/Animals|Breed Detail|`

**3. Dérivés manquants:**
- ❌ Tous les dérivés (Social Media, Adoption, Pet Ads)

---

## 🔥 PROBLÈMES CRITIQUES IDENTIFIÉS

### 1. **INCOHÉRENCE LINGUISTIQUE MAJEURE**
**Le backend utilise des clés FRANÇAISES**, alors que le frontend envoie des labels ANGLAIS:
- Frontend → Backend: `"Full Image"` → Cherche `"Full Image"` dans contextualWeights
- Backend a: `"Photo Complète"`, `"Arrière-plan"`, `"Éclairage"`
- ❌ **RÉSULTAT: FALLBACK SYSTÉMATIQUE** sur les poids par défaut au lieu des poids spécifiques

### 2. **CategorySelector.tsx ligne 108 - Mapping incorrect**
```typescript
onSelect(
  categoryKeysMap[selectedCategory],  // ✅ "Selfie/Portrait" (EN)
  selectedSubCategory,                // ❌ "Image complète" (FR) ou "Full Image" (EN) ?
  selectedDerivatives                 // ❌ "Vacances" (FR) ou "Vacation" (EN) ?
);
```
Les sous-catégories et dérivés sont envoyés **dans la langue UI active**, pas en anglais normalisé !

### 3. **CategorySelector.tsx ligne 153 - Ajout automatique "Arrière-plan"**
```typescript
const backgroundLabel = (t('manual.areas.background') as string) || 'Arrière-plan';
const merged = list.includes(backgroundLabel) ? list : [...list, backgroundLabel];
```
- Ajoute "Background" (EN) ou "Arrière-plan" (FR) à toutes les catégories
- Mais le backend a des clés spécifiques comme `Selfie/Portrait|Arrière-plan|`
- ⚠️ **Dépendance linguistique non documentée**

### 4. **Coverage des sous-catégories: ~20-30% seulement**
Sur 6 catégories × ~5-7 sous-catégories = **~36 combinaisons possibles**:
- ✅ Définies dans backend: **~12 clés** (33%)
- ❌ Manquantes: **~24 clés** (67%)

### 5. **Coverage des dérivés: ~5% seulement**
Sur 6 catégories × 4-6 dérivés × 5-7 sous-catégories = **~180 combinaisons possibles**:
- ✅ Définies dans backend: **~6 clés** (3%)
- ❌ Manquantes: **~174 clés** (97%)

---

## 📊 MATRICE DE FALLBACK ACTUELLE

Voici comment le système fonctionne RÉELLEMENT:

```
User sélectionne: Selfie/Portrait → "Image complète" → "Vacances"
                                    ↓
Backend cherche: "Selfie/Portrait|Image complète|Vacances"  ❌ NOT FOUND
                                    ↓
Fallback 1:      "Selfie/Portrait|Image complète|"          ❌ NOT FOUND
                                    ↓
Fallback 2:      "Selfie/Portrait"                          ✅ FOUND (generic)
```

**Résultat:**
- Poids génériques utilisés (preservation: 0.50, aesthetic: 0.30, technical: 0.15, theme: 0.05)
- **AUCUNE spécialisation** pour "Vacances" (qui devrait booster aesthetic + reduce preservation)

---

## 🎯 ÉVALUATION DU SYSTÈME

### ✅ CE QUI FONCTIONNE
1. **Architecture 2D Matrix** (renderIntensityMatrix.ts) avec JIT generation
2. **Fallback hiérarchique** (category → subCategory → derivative)
3. **Catégories principales** bien définies (6/6)
4. **UI/UX CategorySelector** fluide et intuitive
5. **Contextual Weights scientifiques** (sources citées)

### ❌ CE QUI NE FONCTIONNE PAS
1. **97% des combinaisons utilisent fallback générique** (pas de poids spécifiques)
2. **Incohérence linguistique** frontend (EN/FR) vs backend (FR uniquement)
3. **Mapping CategorySelector** envoie labels traduits au lieu de clés normalisées
4. **Aucune validation** que les clés backend correspondent aux labels frontend
5. **"Arrière-plan" auto-ajouté** mais pas toutes les sous-catégories ont cette logique

---

## 📦 DONNÉES STRUCTURÉES

### Sous-catégories par catégorie (Frontend)
```json
{
  "Selfie/Portrait": 7,
  "Couple/Group": 4,
  "Fashion/Outfit": 6,
  "Food/Beverage": 6,
  "Products": 4,
  "Pets/Animals": 4
}
```

### Dérivés par catégorie (Frontend)
```json
{
  "Selfie/Portrait": 6,
  "Couple/Group": 4,
  "Fashion/Outfit": 4,
  "Food/Beverage": 4,
  "Products": 4,
  "Pets/Animals": 3
}
```

### Coverage Backend (contextualWeights.ts)
```json
{
  "Selfie/Portrait": { "subCategories": 5, "derivatives": 2 },
  "Couple/Group": { "subCategories": 3, "derivatives": 1 },
  "Fashion/Outfit": { "subCategories": 2, "derivatives": 1 },
  "Food/Beverage": { "subCategories": 3, "derivatives": 0 },
  "Products": { "subCategories": 3, "derivatives": 1 },
  "Pets/Animals": { "subCategories": 3, "derivatives": 0 }
}
```

---

## 🏆 SYNTHÈSE - DIAGNOSTIC FINAL

### Score de Cohérence Globale: **4/10** 🟡

| Critère | Score | Notes |
|---------|-------|-------|
| Architecture | 8/10 | Solid JIT matrix + fallback |
| Coverage sous-catégories | 3/10 | 67% manquantes |
| Coverage dérivés | 1/10 | 97% manquantes |
| Cohérence linguistique | 2/10 | EN ↔ FR mismatch |
| Validation clés | 0/10 | Aucune validation |
| Documentation | 5/10 | Sources scientifiques citées |

### Urgence: **🔴 HAUTE**
Le système fonctionne en **mode dégradé permanent** - 97% des requêtes utilisent des poids génériques au lieu de poids contextuels optimisés.

---

## 🛠️ PROCHAINES ÉTAPES

Voir fichier séparé: `PLANS_ACTION_CATEGORIES.md`
