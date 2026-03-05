# SCRIPT_EXEMPLES — Guide Complet de Génération des Images Hero

## 1. INSTRUCTIONS UTILISATEUR (À RESPECTER À LA LETTRE)

### Images "Before"
- **Source : Photos stock gratuites (Pexels/Unsplash)** — JAMAIS de génération IA (FLUX Dev produit des visages trop plastifiés/IA, même avec des prompts agressifs)
- Générer 2 candidats par catégorie, garder le meilleur
- La personne doit être **jolie** (beauté de la personne ≠ qualité de la photo)
- Qualité photo **médiocre** : compression JPEG, bruit, mauvais éclairage
- **Visages bien visibles et bien cadrés** : pas trop loin de la caméra, on doit bien voir les traits
- **Selfie = angle selfie** : bras tendu, caméra frontale, légèrement au-dessus des yeux
- **Peau réaliste** : texture naturelle avec pores visibles, PAS de lissage, PAS de peau plastique
- **PAS de boutons exagérés** : peau saine mais naturelle (pas d'acné, pas de rosacée exagérée)
- **PAS de peau grasse/brillante** : ça donne un effet lissé
- **Respect culturel** : adapter le contenu aux personnes (pas d'alcool si personne voilée, etc.)

### Images "After"
- Générer **~6-9 candidats** par mode (3 appels API × ~3 variants chacun), garder les **3 meilleurs**
- **Studio = toujours "intense"** — "balanced" est trop subtil, aucune différence visible
- **Magic = alterner balanced/intense** pour diversité
- **Subcategory crucial pour Magic** :
  - `"Face"` → INTERDIT pour magic (verrouille la pose, aucune transformation créative)
  - `"Full Body"` ou `"Upper Body"` → OBLIGATOIRE pour magic (permet changement de pose/scène)
  - `"Face"` → OK uniquement pour studio (enhancement fidèle du visage)
- Les résultats doivent être **variés** entre eux (pas 5× le même prompt)

---

## 2. BUGS CRITIQUES — PRÉVENTION

### BUG 1 : Boucle Infinie sur Rate Limit 429
**Cause** : `callFluxDev()` faisait un `return callFluxDev(prompt)` récursif sans compteur de retry.
**Fix** : `MAX_RETRIES = 2` + compteur `retryCount` passé en paramètre.
**Règle** : JAMAIS de retry récursif sans limite. Toujours `retryCount + 1` avec un cap.

### BUG 2 : Scripts Incontrôlables / Processus Orphelins
**Cause** : Scripts lancés en background sans suivi, impossible de les stopper.
**Fix obligatoire pour TOUT script** :
- `--run` flag requis (dry-run par défaut)
- `--only=category` filtre optionnel
- `SIGINT` handler (Ctrl+C = arrêt gracieux)
- `HARD_CAP` sur le nombre total d'appels API
- Vérifier `aborted` flag AVANT chaque appel
- **JAMAIS lancer en background** — toujours en foreground avec timeout

### BUG 3 : Timeout SSE Ne Fonctionne Pas
**Cause** : `await res.text()` sur un flux SSE ne respecte PAS `AbortController`.
**Fix** : Lire chunk par chunk avec `reader.read()` :
```typescript
const reader = res.body?.getReader();
const decoder = new TextDecoder();
let buffer = "";
while (true) {
  if (controller.signal.aborted) throw new Error("Aborted");
  const { done, value } = await reader.read();
  if (done) break;
  buffer += decoder.decode(value, { stream: true });
  // Process complete lines...
}
```

### BUG 4 : Aspect Ratio — Master Canvas Non Déclenché
**Cause** : `aspectRatio: "original"` dans le script → le Master Canvas ne se déclenche pas.
**Règle** : Le hero affiche en `aspect-square` → TOUJOURS `aspectRatio: "1:1"`.
- Selfie (1024×1024) : déjà carré, pas de MC nécessaire
- Couple (1024×1024) : déjà carré, pas de MC nécessaire
- Products (768×1024 = 3:4) : MC obligatoire pour outpainting en 1:1
- Nature (1024×576 = 16:9) : MC obligatoire pour outpainting en 1:1
- Pets (256×256) : déjà carré, pas de MC nécessaire

### BUG 5 : Subcategory "Face" Bloque la Créativité en Magic
**Cause** : `subcategory: "Face"` force le pipeline à se concentrer sur le visage uniquement.
**Résultat** : En mode magic, la pose ne change jamais, seul le fond change.
**Fix** : Pour magic → utiliser `"Full Body"` ou `"Upper Body"`.
**Mapping correct** :
```
selfie studio  → subCategory: "Face"
selfie magic   → subCategory: "Full Body" ou "Upper Body"
couple studio  → subCategory: "Couple"
couple magic   → subCategory: "Couple"
products       → subCategory: "Full Product"
nature         → subCategory: "Full View"
pets           → subCategory: "Dog"
```

### BUG 6 : Crédits Brûlés par Scripts Non Contrôlés
**Règle absolue** : Avant chaque lancement :
1. Dry-run d'abord (`npx tsx script.ts` sans `--run`)
2. Vérifier le nombre d'appels planifiés
3. Confirmer avec l'utilisateur
4. Lancer en foreground avec timeout max
5. Ne JAMAIS perdre le fil d'un script en cours

---

## 3. PARAMÈTRES PIPELINE CORRECTS

### retry_failed.ts — Configuration par Catégorie
```typescript
// INTENSITÉ
Studio → toujours "intense"
Magic  → alterner "balanced" / "intense"

// SUBCATEGORIES
const SUBCATEGORIES = {
  selfie_studio:  "Face",
  selfie_magic:   "Full Body",  // PAS "Face" !
  couple:         "Couple",
  products:       "Full Product",
  nature:         "Full View",
  pets:           "Dog",
};

// ASPECT RATIO — toujours 1:1 pour le hero
aspectRatio: "1:1"  // TOUJOURS

// DERIVATIVES (pour magic uniquement)
selfie:   ["Social Media"]
couple:   ["Social Media"]
products: ["Luxury"]
nature:   ["Travel Blog"]
pets:     ["Social Media"]
```

### generate_hero_before.ts — Sécurités Obligatoires
```
MAX_RETRIES = 2        // Pas de boucle infinie sur 429
HARD_CAP_CALLS = 4     // Cap absolu d'appels API
CALL_TIMEOUT_MS = 120s // Timeout par appel
--run flag requis       // Dry-run par défaut
SIGINT handler          // Ctrl+C = stop gracieux
```

---

## 4. CE QUI MARCHE vs CE QUI NE MARCHE PAS

### ✓ Ce Qui Marche
- **Photos stock Pexels/Unsplash pour "before"** : vrais humains, gratuit, réaliste
- **Studio intense** : amélioration visible (couleurs, netteté, tons chauds)
- **Couple magic avec "Couple" subcategory** : transformations dramatiques (piscine Santorini, rue colorée)
- **Master Canvas avec FLUX Fill Dev** : outpainting propre quand bien configuré
- **Pets magic** : bons résultats (after-2,3,4 gardés)

### ✗ Ce Qui Ne Marche Pas
- **FLUX Dev pour générer des humains "before"** : toujours trop IA malgré tous les prompts
- **Studio balanced** : trop subtil, aucune différence visible avant/après
- **Selfie magic avec subcategory "Face"** : verrouille la pose, zéro transformation créative
- **Scripts en background sans suivi** : processus orphelins, crédits brûlés
- **Retry infini sur 429** : boucle sans fin
- **aspectRatio "original"** pour products/nature : pas de Master Canvas, artefacts

---

## 5. ÉTAT ACTUEL DES IMAGES (Mars 2026)

### Before (sources Pexels — photos stock réelles)
| Catégorie | Source | Description |
|-----------|--------|-------------|
| selfie | Pexels #1310522 | Rousse avec chapeau, selfie outdoor avec café |
| couple | Pexels #8350774 | Close-up couple souriant, hijab, lumière chaude |
| products | Existant | before.jpg en place |
| nature | Existant | before.jpg en place |
| pets | Existant | before.jpg en place |

### After — État par Catégorie/Mode
| Catégorie | Mode | Images | Status |
|-----------|------|--------|--------|
| selfie | studio | 1/3 | after-1 OK. Manque 2 (regénérer en intense) |
| selfie | magic | 1/3 | after-1 OK (graffiti). Manque 2 (regénérer avec subCat "Full Body") |
| couple | studio | 1/3 | after-1 OK. Manque 2 (regénérer en intense) |
| couple | magic | 2/3 | after-1 (piscine) + after-2 (rue colorée). Manque 1 |
| products | studio | 1/3 | after-1 OK. Manque 2 |
| products | magic | 2/3 | after-2 (autumn) + after-3 (wood table). Manque 1 |
| nature | studio | 0/3 | Tous inutilisables (artefacts). Full regen nécessaire |
| nature | magic | 1/3 | Placeholder uniquement |
| pets | studio | 0/3 | Trop subtils, remplacés. Full regen nécessaire |
| pets | magic | 3/3 | ✓ Complet (after-2, after-3, after-4) |

### Prochaine Session — TODO
1. Recharger crédits Replicate/Supabase
2. Regénérer selfie magic avec `subCategory: "Full Body"` + intense
3. Compléter tous les slots manquants (voir tableau ci-dessus)
4. Regénérer nature studio/magic (tous échoués)
5. Regénérer pets studio (trop subtils)

---

## 6. AUDIT DES RÉSULTATS PASSÉS (Référence)

### Problèmes Identifiés par Catégorie
- **Selfie studio** : after-2,3 avaient watermark "Glow" → remplacés
- **Products studio** : after-1 avait coins noirs → MC manquant
- **Products magic** : after-2,3 avaient coins noirs → MC manquant
- **Nature studio** : TOUS les 3 inutilisables — artefacts glitch sévères + barres noires
- **Nature magic** : after-1 orbes, after-3 écureuil halluciné + toile d'araignée (contamination IRIS)
- **Pets studio** : TOUS les 3 trop subtils/inchangés → user a dit "on en veut pas"
