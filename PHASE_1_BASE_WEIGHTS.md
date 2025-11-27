# 🎯 PHASE 1 : POIDS DE BASE POUR 5 CATÉGORIES MANQUANTES

**Fichier à modifier** : `supabase/functions/_shared/weightGenerator.ts`

---

## 📊 LOGIQUE APPLIQUÉE

### Creative Art
- **Caractéristique** : Créativité maximale, liberté artistique
- **Preservation** : FAIBLE (comme Nature) - l'art permet transformation
- **Aesthetic** : TRÈS ÉLEVÉE - l'impact visuel prime
- **Technical** : MODÉRÉ - qualité importante mais pas critique
- **Theme** : Plus élevé que autres catégories (cohérence artistique)

### Architecture
- **Caractéristique** : Structure et composition, qualité technique
- **Preservation** : MODÉRÉE - préserver structure mais permettre amélioration
- **Aesthetic** : ÉLEVÉE - impact visuel architectural
- **Technical** : ÉLEVÉE - qualité technique critique (lignes, perspectives)
- **Theme** : Modéré (cohérence architecturale)

### Events
- **Caractéristique** : Moments humains, émotions, composition
- **Preservation** : ÉLEVÉE (proche Couple/Group) - identités importantes
- **Aesthetic** : MODÉRÉE - ambiance importante
- **Technical** : MODÉRÉE - qualité acceptable
- **Theme** : Plus élevé (cohérence événement)

### Sports/Fitness
- **Caractéristique** : Action, dynamisme, performance
- **Preservation** : MODÉRÉE-ÉLEVÉE - identité athlète + mouvement
- **Aesthetic** : MODÉRÉE - composition dynamique
- **Technical** : ÉLEVÉE - netteté du mouvement critique
- **Theme** : Modéré (contexte sportif)

### Ads/Marketing
- **Caractéristique** : Impact visuel maximal, attention captivante
- **Preservation** : Variable selon contenu (produit vs lifestyle)
- **Aesthetic** : TRÈS ÉLEVÉE - l'impact visuel est ROI
- **Technical** : ÉLEVÉE - qualité pro requise
- **Theme** : Plus élevé (message cohérent)

---

## 📝 CODE À AJOUTER

### Dans CREATIVE_BASE_PROFILES (après ligne 71)

```typescript
  // CREATIVE ART - Creative
  { category: 'Creative Art', renderMode: 'creative', intensityMode: 'subtle', weights: { preservation: 0.10, aesthetic: 0.55, technical: 0.28, theme: 0.07 } },
  { category: 'Creative Art', renderMode: 'creative', intensityMode: 'balanced', weights: { preservation: 0.05, aesthetic: 0.62, technical: 0.26, theme: 0.07 } },
  { category: 'Creative Art', renderMode: 'creative', intensityMode: 'intense', weights: { preservation: 0.02, aesthetic: 0.70, technical: 0.21, theme: 0.07 } },

  // ARCHITECTURE - Creative
  { category: 'Architecture', renderMode: 'creative', intensityMode: 'subtle', weights: { preservation: 0.32, aesthetic: 0.42, technical: 0.20, theme: 0.06 } },
  { category: 'Architecture', renderMode: 'creative', intensityMode: 'balanced', weights: { preservation: 0.25, aesthetic: 0.48, technical: 0.21, theme: 0.06 } },
  { category: 'Architecture', renderMode: 'creative', intensityMode: 'intense', weights: { preservation: 0.18, aesthetic: 0.54, technical: 0.22, theme: 0.06 } },

  // EVENTS - Creative
  { category: 'Events', renderMode: 'creative', intensityMode: 'subtle', weights: { preservation: 0.48, aesthetic: 0.35, technical: 0.12, theme: 0.05 } },
  { category: 'Events', renderMode: 'creative', intensityMode: 'balanced', weights: { preservation: 0.40, aesthetic: 0.42, technical: 0.13, theme: 0.05 } },
  { category: 'Events', renderMode: 'creative', intensityMode: 'intense', weights: { preservation: 0.32, aesthetic: 0.50, technical: 0.13, theme: 0.05 } },

  // SPORTS/FITNESS - Creative
  { category: 'Sports/Fitness', renderMode: 'creative', intensityMode: 'subtle', weights: { preservation: 0.38, aesthetic: 0.38, technical: 0.20, theme: 0.04 } },
  { category: 'Sports/Fitness', renderMode: 'creative', intensityMode: 'balanced', weights: { preservation: 0.30, aesthetic: 0.45, technical: 0.21, theme: 0.04 } },
  { category: 'Sports/Fitness', renderMode: 'creative', intensityMode: 'intense', weights: { preservation: 0.22, aesthetic: 0.52, technical: 0.22, theme: 0.04 } },

  // ADS/MARKETING - Creative
  { category: 'Ads/Marketing', renderMode: 'creative', intensityMode: 'subtle', weights: { preservation: 0.28, aesthetic: 0.48, technical: 0.18, theme: 0.06 } },
  { category: 'Ads/Marketing', renderMode: 'creative', intensityMode: 'balanced', weights: { preservation: 0.20, aesthetic: 0.55, technical: 0.19, theme: 0.06 } },
  { category: 'Ads/Marketing', renderMode: 'creative', intensityMode: 'intense', weights: { preservation: 0.12, aesthetic: 0.62, technical: 0.20, theme: 0.06 } },
```

### Dans FAITHFUL_BASE_PROFILES (après ligne 112)

```typescript
  // CREATIVE ART - Faithful
  { category: 'Creative Art', renderMode: 'faithful', intensityMode: 'subtle', weights: { preservation: 0.25, aesthetic: 0.48, technical: 0.22, theme: 0.05 } },
  { category: 'Creative Art', renderMode: 'faithful', intensityMode: 'balanced', weights: { preservation: 0.18, aesthetic: 0.55, technical: 0.22, theme: 0.05 } },
  { category: 'Creative Art', renderMode: 'faithful', intensityMode: 'intense', weights: { preservation: 0.12, aesthetic: 0.60, technical: 0.23, theme: 0.05 } },

  // ARCHITECTURE - Faithful
  { category: 'Architecture', renderMode: 'faithful', intensityMode: 'subtle', weights: { preservation: 0.48, aesthetic: 0.32, technical: 0.16, theme: 0.04 } },
  { category: 'Architecture', renderMode: 'faithful', intensityMode: 'balanced', weights: { preservation: 0.40, aesthetic: 0.38, technical: 0.18, theme: 0.04 } },
  { category: 'Architecture', renderMode: 'faithful', intensityMode: 'intense', weights: { preservation: 0.32, aesthetic: 0.42, technical: 0.22, theme: 0.04 } },

  // EVENTS - Faithful
  { category: 'Events', renderMode: 'faithful', intensityMode: 'subtle', weights: { preservation: 0.68, aesthetic: 0.22, technical: 0.08, theme: 0.02 } },
  { category: 'Events', renderMode: 'faithful', intensityMode: 'balanced', weights: { preservation: 0.58, aesthetic: 0.28, technical: 0.12, theme: 0.02 } },
  { category: 'Events', renderMode: 'faithful', intensityMode: 'intense', weights: { preservation: 0.48, aesthetic: 0.34, technical: 0.16, theme: 0.02 } },

  // SPORTS/FITNESS - Faithful
  { category: 'Sports/Fitness', renderMode: 'faithful', intensityMode: 'subtle', weights: { preservation: 0.52, aesthetic: 0.28, technical: 0.16, theme: 0.04 } },
  { category: 'Sports/Fitness', renderMode: 'faithful', intensityMode: 'balanced', weights: { preservation: 0.44, aesthetic: 0.32, technical: 0.20, theme: 0.04 } },
  { category: 'Sports/Fitness', renderMode: 'faithful', intensityMode: 'intense', weights: { preservation: 0.36, aesthetic: 0.36, technical: 0.24, theme: 0.04 } },

  // ADS/MARKETING - Faithful
  { category: 'Ads/Marketing', renderMode: 'faithful', intensityMode: 'subtle', weights: { preservation: 0.42, aesthetic: 0.38, technical: 0.15, theme: 0.05 } },
  { category: 'Ads/Marketing', renderMode: 'faithful', intensityMode: 'balanced', weights: { preservation: 0.34, aesthetic: 0.44, technical: 0.17, theme: 0.05 } },
  { category: 'Ads/Marketing', renderMode: 'faithful', intensityMode: 'intense', weights: { preservation: 0.26, aesthetic: 0.50, technical: 0.19, theme: 0.05 } },
```

---

## ✅ VALIDATION

### Vérification de la logique

**Creative Art** :
- Creative-Intense : P:2%, A:**70%** (liberté maximale)
- Faithful-Subtle : P:25%, A:48% (préserve plus mais reste créatif)

**Architecture** :
- Preservation modérée (structure importante)
- Technical élevé en Faithful (qualité lignes/perspectives)

**Events** :
- Proche de Couple/Group (identités multiples)
- Preservation élevée en Faithful (68% → 48%)

**Sports/Fitness** :
- Technical important (freeze motion)
- Preservation modérée (identité athlète)

**Ads/Marketing** :
- Aesthetic TRÈS élevé (impact visuel = ROI)
- Preservation variable selon contexte

---

## 📊 RÉSUMÉ

**Total ajouté** : 30 profils (5 catégories × 2 modes × 3 intensités)

**Nouveau total** : 42 + 30 = **72 profils de base**

**Prêt pour Phase 2** : Modulations de sous-catégories ✅
