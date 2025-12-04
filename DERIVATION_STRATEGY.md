# STRATÉGIE DE DÉRIVATION DES POIDS - Plan B

## Principe: Réutiliser et interpoler l'existant

Au lieu de créer de nouvelles valeurs, je vais **dériver mathématiquement** les poids manquants à partir des poids existants validés.

---

## MÉTHODOLOGIE

### 1. Patterns identifiés dans contextualWeights.ts existant

#### Pattern A: "Photo Complète" vs sous-catégories spécifiques
```
Selfie/Portrait (base):
  preservation: 0.50, aesthetic: 0.30, technical: 0.15, theme: 0.05

Selfie/Portrait|Photo Complète|:
  preservation: 0.40, aesthetic: 0.35, technical: 0.20, theme: 0.05
  ⚠️ Différence: -10% preservation, +5% aesthetic, +5% technical
```

**Interprétation**: "Photo Complète" = plus de liberté créative → réduit preservation, boost aesthetic/technical

#### Pattern B: "Arrière-plan" (focus identité maximale)
```
Selfie/Portrait|Arrière-plan|:
  preservation: 0.65, aesthetic: 0.20, technical: 0.10, theme: 0.05
  ⚠️ Différence: +15% preservation, -10% aesthetic, -5% technical
```

**Interprétation**: Modifier arrière-plan = identité faciale DOIT rester intacte

#### Pattern C: "Éclairage" (modification modérée)
```
Selfie/Portrait|Éclairage|:
  preservation: 0.55, aesthetic: 0.25, technical: 0.15, theme: 0.05
  ⚠️ Différence: +5% preservation, -5% aesthetic
```

**Interprétation**: Éclairage peut altérer features → preservation légèrement augmentée

#### Pattern D: "Netteté/Détails" (focus technique)
```
Selfie/Portrait|Netteté/Détails|:
  preservation: 0.45, aesthetic: 0.20, technical: 0.30, theme: 0.05
  ⚠️ Différence: -5% preservation, -10% aesthetic, +15% technical
```

**Interprétation**: Netteté = qualité technique prime sur aesthetic

---

## RÈGLES D'INTERPOLATION DÉRIVÉES

### Règle 1: Focus Identité (Visage, Haut du corps)
**Base**: Category fallback
**Ajustement**: `preservation: +0.10 to +0.15, aesthetic: -0.05 to -0.08`

**Exemples à générer**:
```typescript
// Dérive de: Selfie/Portrait (0.50, 0.30, 0.15, 0.05)
"Selfie/Portrait|Visage|": {
  preservation: 0.60,  // +0.10 (identité faciale critique)
  aesthetic: 0.25,     // -0.05 (moins liberté)
  technical: 0.13,     // -0.02 (compensatoire)
  theme: 0.02          // -0.03 (compensatoire)
}

// Dérive de: Selfie/Portrait (0.50, 0.30, 0.15, 0.05)
"Selfie/Portrait|Haut du corps|": {
  preservation: 0.55,  // +0.05 (identité importante mais pas que visage)
  aesthetic: 0.27,     // -0.03
  technical: 0.15,     // =0 (inchangé)
  theme: 0.03          // -0.02
}
```

**✅ Validation requise**: Ces valeurs sont-elles acceptables ?

---

### Règle 2: Focus Technique (Gros plan, Détails)
**Base**: Category fallback
**Ajustement**: `technical: +0.10 to +0.15, preservation: -0.05 to -0.08`

**Exemples à générer**:
```typescript
// Products - Dérive de: Product (0.45, 0.30, 0.20, 0.05)
"Product|Gros plan|": {
  preservation: 0.40,  // -0.05 (moins critique en gros plan)
  aesthetic: 0.28,     // -0.02
  technical: 0.30,     // +0.10 (qualité technique critique)
  theme: 0.02          // -0.03
}

// Food - Dérive de: Food/Beverage (0.32, 0.46, 0.18, 0.04)
"Food/Beverage|Gros plan|": {
  // ✅ EXISTE DÉJÀ: preservation: 0.38, aesthetic: 0.42, technical: 0.16, theme: 0.04
  // On le garde tel quel
}
```

**✅ Validation requise**: Le nouveau Product|Gros plan| est-il cohérent ?

---

### Règle 3: Dérivés critiques (Dating Apps, E-commerce)
**Base**: SubCategory weights
**Ajustement**: Modulations légères (±0.05 max)

**Exemples à générer**:
```typescript
// Dating Apps = identité MAXIMALE
// Dérive de: Selfie/Portrait|Visage| (0.60, 0.25, 0.13, 0.02)
"Selfie/Portrait|Visage|Applications de rencontre": {
  preservation: 0.65,  // +0.05 (identité critique dating)
  aesthetic: 0.23,     // -0.02
  technical: 0.10,     // -0.03
  theme: 0.02          // =0
}

// E-commerce = produit reconnaissable + qualité
// Dérive de: Product|Produit complet| (0.45, 0.30, 0.20, 0.05)
"Product|Produit complet|Marketplace": {
  preservation: 0.48,  // +0.03 (produit doit être reconnu)
  aesthetic: 0.28,     // -0.02
  technical: 0.20,     // =0 (déjà élevé)
  theme: 0.04          // -0.01
}
```

**✅ Validation requise**: Ces micro-ajustements sont-ils justifiés ?

---

## LISTE PRIORITAIRE - 20 CLÉS À AJOUTER

### Selfie/Portrait (6 clés)
1. `Selfie/Portrait|Visage|` → Dérive de base +10% preservation
2. `Selfie/Portrait|Haut du corps|` → Dérive de base +5% preservation
3. `Selfie/Portrait|Corps entier|` → Dérive de base +0% (= base)
4. `Selfie/Portrait|Maquillage|` → Dérive de "Visage" (identité faciale)
5. `Selfie/Portrait|Visage|Applications de rencontre` → Dérive de "Arrière-plan|Dating Apps" (existe)
6. `Selfie/Portrait|Haut du corps|Réseaux sociaux` → Dérive de "Haut du corps" + aesthetic boost

### Couple/Group (3 clés)
7. `Couple/Group|Haut du corps|` → Dérive de "Corps entier" (existe)
8. `Couple/Group|Composition de groupe|` → Dérive de "Corps entier" + theme boost
9. `Couple/Group|Visages uniquement|Réseaux sociaux` → Dérive de "Visages uniquement" (existe)

### Products (4 clés)
10. `Product|Gros plan|` → Dérive de base + technical boost
11. `Product|Emballage|` → Dérive de "Produit complet" légèrement différent
12. `Product|Produit complet|Marketplace` → Dérive de "E-commerce" (existe)
13. `Product|Gros plan|E-commerce` → Combine "Gros plan" + "E-commerce" modifiers

### Fashion (3 clés)
14. `Fashion|Haut|` → Dérive de "Tenue complète" (existe)
15. `Fashion|Bas|` → Clone de "Haut"
16. `Fashion|Tenue complète|E-commerce` → Dérive de "Editorial" (existe)

### Food (2 clés)
17. `Food/Beverage|Boisson|` → Dérive de "Plat complet" (exists as "Food Styling")
18. `Food/Beverage|Dessert|` → Clone de "Boisson"

### Pets (2 clés)
19. `Pets/Animals|Propriétaire+Animal|` → Dérive de "Portrait d'animal" (exists as "Full Pet")
20. `Pets/Animals|Action|` → Dérive de base + aesthetic boost (mouvement)

---

## VALIDATION DEMANDÉE

Avant de générer le code, j'ai besoin de ta **permission** pour ces ajustements:

### Question 1: Règle "Focus Identité"
Les valeurs proposées pour `Visage` et `Haut du corps` (preservation +0.10/+0.05) te semblent-elles cohérentes avec l'existant ?

### Question 2: Règle "Focus Technique"
Le boost de `technical: +0.10` pour les gros plans te paraît-il approprié ?

### Question 3: Dérivés Dating/E-commerce
Les micro-ajustements ±0.03 à ±0.05 sont-ils suffisamment subtils ou trop faibles ?

### Question 4: Clonage
Pour des cas très similaires (ex: Fashion|Haut| et Fashion|Bas|), est-ce OK de cloner les poids exactement ou préfères-tu de légères différences ?

Réponds-moi et je génère le code immédiatement après validation !
