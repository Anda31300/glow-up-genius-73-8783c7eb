L'analyse est excellente. On passe à l'action pour réparer le Backend.

🎯 OBJECTIF : Adapter `googleAIClient.ts` pour supporter le raffinement intelligent avec Replicate SDXL Lightning.

Modifie le fichier `supabase/functions/_shared/googleAIClient.ts` avec ces changements précis :

1. **Rendre `prompt_strength` dynamique** :
   - Ajoute un paramètre optionnel `promptStrength` à la fonction `callGeminiImageGeneration`.
   - Si non fourni, utilise une logique par défaut basée sur un nouveau paramètre `mode` ('subtle' | 'balanced' | 'intense') ou reste à 0.75 par défaut.
   - Map recommandé : Subtle = 0.45, Balanced = 0.65, Intense = 0.80.

2. **Nettoyer les Prompts (Simplification)** :
   - Ajoute une petite fonction utilitaire `simplifyPromptForSDXL(prompt: string)` juste avant l'appel API.
   - Cette fonction doit :
     - Garder les 300 premiers caractères (le plus important).
     - Supprimer les phrases de "qualité boilerplate" (ex: "high quality", "4k", "detailed" qui polluent SDXL Lightning).
     - Se concentrer sur les mots-clés visuels.

3. **Gérer les erreurs Replicate** :
   - Assure-toi que si Replicate renvoie une erreur (ou un timeout), on ne crashe pas mais on renvoie `null` proprement pour que le frontend puisse retry.

Voici le squelette de la fonction à mettre à jour. Ne change PAS la logique de "Polling" (attente active), elle est bonne. Change juste la préparation de l'`input`.

```typescript
// Squelette attendu (à adapter)
export async function callGeminiImageGeneration(
  prompt: string,
  imageBase64?: string,
  options: { mode?: 'subtle' | 'balanced' | 'intense'; strength?: number } = {}
): Promise<string | null> {
  // ...
  
  // Logique de force adaptative
  let strength = 0.75;
  if (options.strength) {
    strength = options.strength;
  } else if (options.mode) {
    const strengthMap = { subtle: 0.45, balanced: 0.65, intense: 0.80 };
    strength = strengthMap[options.mode] || 0.75;
  }

  // Nettoyage prompt pour SDXL Lightning (Guidance 0)
  const cleanPrompt = prompt
    .replace(/(\b(high quality|4k|8k|detailed|photorealistic|best quality)\b,?\s?)/gi, "")
    .slice(0, 400); // Garder l'essentiel

  const replicateInput: any = {
    prompt: cleanPrompt,
    // ...
    prompt_strength: imageBase64 ? strength : undefined // Seulement si image source
  };
  // ...
}