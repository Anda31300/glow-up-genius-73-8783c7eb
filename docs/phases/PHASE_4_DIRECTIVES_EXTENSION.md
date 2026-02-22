# 📝 PHASE 4 : EXTENSION DES DIRECTIVES SPÉCIFIQUES

**Fichier à modifier** : `supabase/functions/_shared/promptGenerator.ts`
**Fonction** : `buildSubCategoryModeDirectives()` (ligne ~171)

---

## 🎯 STRATÉGIE D'IMPLÉMENTATION SÉCURISÉE

### Principe
- ✅ **NE PAS TOUCHER** au code existant qui fonctionne
- ✅ **AJOUTER** uniquement les cas manquants
- ✅ **STRUCTURE IF/ELSE** pour éviter conflits
- ✅ **GARDER** la logique derivatives existante

---

## 📝 CODE À AJOUTER

### Remplacer la fonction `buildSubCategoryModeDirectives()` ENTIÈREMENT

```typescript
/**
 * Build subcategory × mode specific directives
 */
function buildSubCategoryModeDirectives(
  subCategory: string,
  intensityMode: string,
  derivatives: string[],
  language: string
): string {
  let directives = '🎯 DIRECTIVES SPÉCIFIQUES:\n';

  // ========== SELFIE/PORTRAIT ==========

  if (subCategory === 'Hairstyle' || subCategory === 'Coiffure') {
    directives += '💇 HAIR FOCUS:\n';
    directives += 'CRITICAL: Prioritize hair-specific improvements\n';
    directives += '- Hair definition and strand separation\n';
    directives += '- Natural hair shine and healthy appearance\n';
    directives += '- Hair texture enhancement (curly/straight/wavy)\n';
    directives += '- Hair color richness and depth\n';
    if (intensityMode === 'intense') {
      directives += '- DRAMATIC hair volume boost\n';
      directives += '- STRONG hair color vibrance\n';
    } else if (intensityMode === 'balanced') {
      directives += '- MODERATE hair volume and shine\n';
    } else {
      directives += '- SUBTLE hair refinement\n';
    }
    directives += '- PRESERVE: Face and facial features (NO changes to face)\n';
  }

  else if (subCategory === 'Face' || subCategory === 'Visage') {
    directives += '👤 FACE FOCUS:\n';
    directives += 'CRITICAL: Prioritize facial clarity and skin quality\n';
    directives += '- Facial clarity and definition\n';
    directives += '- Skin tone balance (reduce redness/discoloration)\n';
    directives += '- Natural skin glow and radiance\n';
    if (intensityMode === 'intense') {
      directives += '- STRONG skin refinement and clarity\n';
      directives += '- VISIBLE skin improvement\n';
    } else if (intensityMode === 'balanced') {
      directives += '- MODERATE skin smoothing (preserve texture)\n';
    } else {
      directives += '- SUBTLE skin refinement (naturalness CRITICAL)\n';
    }
    directives += '- PRESERVE: Facial identity, features, and recognizability\n';
  }

  else if (subCategory === 'Make-up' || subCategory === 'Maquillage') {
    directives += '💄 MAKE-UP FOCUS:\n';
    directives += 'CRITICAL: Enhance makeup visibility and definition\n';
    directives += '- Makeup color vibrance (lips, eyes, cheeks)\n';
    directives += '- Eye definition and clarity\n';
    directives += '- Eyebrow sharpness and definition\n';
    directives += '- Skin tone balance\n';
    if (intensityMode === 'intense') {
      directives += '- DRAMATIC makeup enhancement\n';
      directives += '- BOLD makeup colors and definition\n';
    } else {
      directives += '- NATURAL makeup enhancement\n';
    }
    directives += '- PRESERVE: Facial features and identity\n';
  }

  else if (subCategory === 'Outfit' || subCategory === 'Tenue') {
    directives += '👔 OUTFIT FOCUS:\n';
    directives += 'CRITICAL: Enhance clothing presentation\n';
    directives += '- Fabric texture and material definition\n';
    directives += '- Clothing contrast and color vibrancy\n';
    directives += '- Pattern clarity (if applicable)\n';
    directives += '- Garment details (seams, buttons)\n';
    if (intensityMode === 'intense') {
      directives += '- STRONG fabric definition and contrast\n';
    }
    directives += '- PRESERVE: Subject face and body (NO alterations)\n';
  }

  else if (subCategory === 'Upper Body' || subCategory === 'Haut du corps') {
    directives += '🧍 UPPER BODY FOCUS:\n';
    directives += '- Face clarity and definition\n';
    directives += '- Upper body composition\n';
    directives += '- Clothing/fabric (if visible)\n';
    directives += '- Posture and framing\n';
    directives += '- PRESERVE: Facial identity and body proportions\n';
  }

  else if (subCategory === 'Full Body' || subCategory === 'Corps entier') {
    directives += '🧘 FULL BODY FOCUS:\n';
    directives += '- Overall composition and framing\n';
    directives += '- Body silhouette and definition\n';
    directives += '- Full outfit presentation\n';
    directives += '- Background context\n';
    directives += '- PRESERVE: Facial identity and body proportions\n';
  }

  else if (subCategory === 'Full Image' || subCategory === 'Image complète') {
    directives += '🖼️ FULL IMAGE ENHANCEMENT:\n';
    directives += '- Balanced improvement across all elements\n';
    directives += '- Overall composition and harmony\n';
    directives += '- Flexibility for creative enhancements\n';
    directives += '- PRESERVE: Subject identity\n';
  }

  // ========== COUPLE/GROUP ==========

  else if (subCategory === 'Faces Only' || subCategory === 'Visages uniquement') {
    directives += '👥 MULTIPLE FACES FOCUS:\n';
    directives += 'CRITICAL: ALL faces must be clear and well-defined\n';
    directives += '- Balance lighting across all faces\n';
    directives += '- Ensure all faces are in focus\n';
    directives += '- Even skin tones across multiple people\n';
    directives += '- PRESERVE: ALL facial identities (MAXIMUM priority)\n';
  }

  else if (subCategory === 'Group Composition' || subCategory === 'Composition de groupe') {
    directives += '🎭 GROUP COMPOSITION FOCUS:\n';
    directives += '- Group arrangement and positioning\n';
    directives += '- Unified lighting across group\n';
    directives += '- Visual connection between people\n';
    directives += '- Group harmony and balance\n';
    directives += '- PRESERVE: All identities in group\n';
  }

  // ========== FASHION ==========

  else if (subCategory === 'Full Outfit' || subCategory === 'Tenue complète') {
    directives += '👗 FULL OUTFIT FOCUS:\n';
    directives += '- Complete outfit presentation\n';
    directives += '- Fabric texture and material\n';
    directives += '- Style coherence and harmony\n';
    directives += '- Fashion color balance\n';
    if (intensityMode === 'intense') {
      directives += '- DRAMATIC fashion impact\n';
    }
    directives += '- PRESERVE: Garment identity and style\n';
  }

  else if (subCategory === 'Upper' || subCategory === 'Haut') {
    directives += '👚 UPPER GARMENT FOCUS:\n';
    directives += '- Upper garment shape and fit\n';
    directives += '- Fabric detail and texture\n';
    directives += '- Top clothing presentation\n';
    directives += '- PRESERVE: Garment identity\n';
  }

  else if (subCategory === 'Lower' || subCategory === 'Bas') {
    directives += '👖 LOWER GARMENT FOCUS:\n';
    directives += '- Lower garment shape and fit\n';
    directives += '- Fabric detail and texture\n';
    directives += '- Bottom clothing presentation\n';
    directives += '- PRESERVE: Garment identity\n';
  }

  else if (subCategory === 'Flat Lay') {
    directives += '📐 FLAT LAY FOCUS:\n';
    directives += '- Overhead composition and arrangement\n';
    directives += '- Item placement and styling\n';
    directives += '- Color coordination\n';
    directives += '- Detail visibility from above\n';
    if (intensityMode === 'intense') {
      directives += '- CREATIVE arrangement and composition\n';
    }
  }

  else if (subCategory === 'Accessories' || subCategory === 'Accessoires') {
    directives += '💍 ACCESSORIES FOCUS:\n';
    directives += '- Accessory highlight and emphasis\n';
    directives += '- Jewelry sparkle and shine\n';
    directives += '- Metal/leather texture\n';
    directives += '- Detail sharpness\n';
    directives += '- PRESERVE: Accessory identity\n';
  }

  else if (subCategory === 'Footwear' || subCategory === 'Chaussures') {
    directives += '👟 FOOTWEAR FOCUS:\n';
    directives += '- Shoe detail and sharpness\n';
    directives += '- Material texture (leather, fabric)\n';
    directives += '- Sole and lace definition\n';
    directives += '- PRESERVE: Footwear identity\n';
  }

  // ========== FOOD ==========

  else if (subCategory === 'Full Dish' || subCategory === 'Plat complet') {
    directives += '🍽️ FULL DISH FOCUS:\n';
    directives += '- Appetizing appearance\n';
    directives += '- Plating composition\n';
    directives += '- Food color vibrancy\n';
    directives += '- Texture definition (crunchy, creamy)\n';
    directives += '- Garnish enhancement\n';
    if (intensityMode === 'intense') {
      directives += '- DRAMATIC food appeal\n';
    }
    directives += '- PRESERVE: Dish identity and recognizability\n';
  }

  else if (subCategory === 'Drink' || subCategory === 'Boisson') {
    directives += '🥤 DRINK FOCUS:\n';
    directives += '- Liquid clarity and transparency\n';
    directives += '- Bubble definition (if carbonated)\n';
    directives += '- Glass sparkle and shine\n';
    directives += '- Condensation (if cold)\n';
    directives += '- Drink color richness\n';
    directives += '- PRESERVE: Beverage identity\n';
  }

  else if (subCategory === 'Dessert') {
    directives += '🍰 DESSERT FOCUS:\n';
    directives += '- Dessert appeal and indulgence\n';
    directives += '- Frosting/topping definition\n';
    directives += '- Texture (smooth, layered)\n';
    directives += '- Color vibrancy\n';
    if (intensityMode === 'intense') {
      directives += '- MAXIMUM dessert appeal\n';
    }
    directives += '- PRESERVE: Dessert identity\n';
  }

  else if (subCategory === 'Ingredients' || subCategory === 'Ingrédients') {
    directives += '🥬 INGREDIENTS FOCUS:\n';
    directives += '- Ingredient freshness appearance\n';
    directives += '- Natural color enhancement\n';
    directives += '- Raw texture definition\n';
    directives += '- Detail clarity\n';
    directives += '- PRESERVE: Ingredient identity\n';
  }

  else if (subCategory === 'Table Setting' || subCategory === 'Dressage de table') {
    directives += '🍴 TABLE SETTING FOCUS:\n';
    directives += '- Overall table composition\n';
    directives += '- Setting harmony and balance\n';
    directives += '- Dining ambiance\n';
    directives += '- Context enhancement\n';
  }

  // ========== PRODUCTS ==========

  else if (subCategory === 'Full Product' || subCategory === 'Produit complet') {
    directives += '📦 FULL PRODUCT FOCUS:\n';
    directives += 'CRITICAL: Product identity MUST be preserved\n';
    directives += '- Logo clarity and readability\n';
    directives += '- Product detail definition\n';
    directives += '- Material texture\n';
    directives += '- PRESERVE: Product identity, logos, branding (CRITICAL)\n';
  }

  else if (subCategory === 'Packaging' || subCategory === 'Emballage') {
    directives += '📄 PACKAGING FOCUS:\n';
    directives += '- Label readability\n';
    directives += '- Packaging sharpness\n';
    directives += '- Print quality\n';
    directives += '- Box edges and definition\n';
    directives += '- PRESERVE: All text, logos, barcodes\n';
  }

  else if (subCategory === 'Lifestyle/In-use' || subCategory === 'Style de vie/Utilisation') {
    directives += '🛋️ LIFESTYLE FOCUS:\n';
    directives += '- Contextual harmony\n';
    directives += '- Usage demonstration\n';
    directives += '- Product in real-life context\n';
    directives += '- Authentic use appearance\n';
    directives += '- PRESERVE: Product identity\n';
  }

  // ========== PETS ==========

  else if (subCategory === 'Pet Portrait' || subCategory === 'Portrait d\'animal') {
    directives += '🐾 PET PORTRAIT FOCUS:\n';
    directives += 'CRITICAL: Pet identity MUST be preserved\n';
    directives += '- Fur texture and shine\n';
    directives += '- Eye sparkle and clarity\n';
    directives += '- Nose detail\n';
    directives += '- Whisker definition\n';
    directives += '- Pet expression and character\n';
    directives += '- PRESERVE: Pet identity (MAXIMUM priority)\n';
  }

  else if (subCategory === 'Owner+Pet' || subCategory === 'Propriétaire+Animal') {
    directives += '👤🐾 OWNER+PET FOCUS:\n';
    directives += '- Bond and connection emphasis\n';
    directives += '- Dual focus (person + pet)\n';
    directives += '- Interaction clarity\n';
    directives += '- PRESERVE: Both identities (person + pet)\n';
  }

  else if (subCategory === 'Action') {
    directives += '⚡ PET ACTION FOCUS:\n';
    directives += '- Motion freeze and clarity\n';
    directives += '- Dynamic composition\n';
    directives += '- Movement definition\n';
    directives += '- Athletic capture\n';
    if (intensityMode === 'intense') {
      directives += '- DRAMATIC action freeze\n';
    }
    directives += '- PRESERVE: Pet identity in motion\n';
  }

  else if (subCategory === 'Breed Detail' || subCategory === 'Détail de race') {
    directives += '🏆 BREED DETAIL FOCUS:\n';
    directives += 'CRITICAL: Breed-specific features MUST be preserved\n';
    directives += '- Breed characteristics emphasis\n';
    directives += '- Coat pattern definition\n';
    directives += '- Marking clarity\n';
    directives += '- Distinctive traits\n';
    directives += '- PRESERVE: Breed identity (CRITICAL)\n';
  }

  // ========== EXISTANT : BACKGROUND, LIGHTING, etc. (NE PAS SUPPRIMER) ==========

  else if (subCategory === 'Arrière-plan' || subCategory === 'Background') {
    if (intensityMode === 'intense') {
      directives += '⚡ ARRIÈRE-PLAN INTENSE:\n';
      directives += '- Si fond blanc/plat → PROPOSER un fond cohérent (couleurs complémentaires au sujet)\n';
      directives += '- Le nouveau fond DOIT être RADICALEMENT différent de l\'original\n';
      directives += '- Créer une NOUVELLE AMBIANCE forte et harmonieuse avec le sujet\n';
      directives += '- Bokeh prononcé si approprié (séparation sujet/fond)\n';
      directives += '- PRÉSERVER ABSOLUMENT le sujet/visage (aucune déformation)\n';
    } else if (intensityMode === 'balanced') {
      directives += '⚖️ ARRIÈRE-PLAN ÉQUILIBRÉ:\n';
      directives += '- Changer significativement l\'ambiance du fond\n';
      directives += '- Améliorer la profondeur et la séparation sujet/fond\n';
      directives += '- Modifications perceptibles mais naturelles\n';
      directives += '- Pas de déformation du sujet\n';
    } else {
      directives += '🍃 ARRIÈRE-PLAN SUBTIL:\n';
      directives += '- Retouches minimes (teinte/lumière)\n';
      directives += '- Pas de remplacement complet\n';
      directives += '- Légère amélioration de la profondeur uniquement\n';
    }
  }

  // ========== CATEGORIES CACHÉES (pour futur) ==========
  // Les directives pour Creative Art, Nature, Architecture, Events, Sports, Ads
  // peuvent être ajoutées ici si/quand les catégories sont activées

  // ========== DERIVATIVE-SPECIFIC DIRECTIVES (GARDER EXISTANT) ==========

  if (derivatives.length > 0) {
    directives += '\n📱 USAGE SPÉCIFIQUE:\n';
    for (const deriv of derivatives) {
      if (deriv === 'LinkedIn' || deriv === 'Professional') {
        directives += '- LINKEDIN/PRO: Fond neutre, éclairage doux, composition poitrine/visage, regard caméra si possible\n';
      } else if (deriv === 'Dating' || deriv === 'Dating Apps' || deriv === 'Applications de rencontre') {
        directives += '- DATING: Lumière chaude, fond harmonieux, naturel ET attrayant, authenticité\n';
      } else if (deriv === 'E-commerce') {
        directives += '- E-COMMERCE: Fond blanc/clean, pas de déformation produit, netteté maximale\n';
      } else if (deriv === 'Social Media' || deriv === 'Réseaux sociaux') {
        directives += '- SOCIAL MEDIA: Esthétique forte, couleurs vibrantes, composition dynamique\n';
      } else if (deriv === 'Portfolio') {
        directives += '- PORTFOLIO: Qualité professionnelle, composition soignée, présentation impeccable\n';
      } else if (deriv === 'Restaurant Menu' || deriv === 'Menu restaurant') {
        directives += '- MENU RESTAURANT: Présentation appétissante, éclairage professionnel, couleurs naturelles\n';
      } else if (deriv === 'Marketplace') {
        directives += '- MARKETPLACE: Fond neutre, produit bien visible, qualité commerciale\n';
      }
    }
  }

  return directives;
}
```

---

## ✅ VALIDATION

### Tests de cas

**Test 1** : `Hairstyle + LinkedIn + Faithful-Balanced`
- ✅ Directives hair spécifiques
- ✅ Directives LinkedIn
- ✅ Intensity balanced appliqué

**Test 2** : `Full Dish + Restaurant Menu + Creative-Intense`
- ✅ Directives food appetizing
- ✅ Directives menu restaurant
- ✅ Intensity intense appliqué

**Test 3** : `Pet Portrait + Social Media + Faithful-Subtle`
- ✅ Directives pet identity preservation
- ✅ Directives social media
- ✅ Intensity subtle appliqué

---

## 🎯 PRÊT POUR PHASE 5

Directives complètes pour toutes les sous-catégories actives ✅
