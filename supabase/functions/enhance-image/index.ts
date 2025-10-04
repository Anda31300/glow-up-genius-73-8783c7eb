import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { imageBase64, category, subCategory, advice, explanation, lastScores, dynamicPrompt, isFirstIteration, selectedModel, historyId, language } = await req.json();
    
    if (!imageBase64) {
      return new Response(
        JSON.stringify({ error: 'Missing image data' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Get user from auth header
    const authHeader = req.headers.get('authorization');
    console.log('[enhance-image] Auth header present:', !!authHeader);
    
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const token = authHeader?.replace('Bearer ', '');
    const { data: { user }, error: userError } = await supabase.auth.getUser(token);

    if (userError) {
      console.error('[enhance-image] Auth error:', userError);
      return new Response(
        JSON.stringify({ error: 'Authentication failed. Please log in again.' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!user) {
      console.error('[enhance-image] No user found');
      return new Response(
        JSON.stringify({ error: 'User not authenticated. Please log in.' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('[enhance-image] User authenticated:', user.id);
    
    // 🔐 Conserver le JWT pour le propager aux appels internes
    const userJWT = authHeader;
    if (!userJWT) {
      console.error('[enhance-image] No JWT found despite successful authentication');
      return new Response(
        JSON.stringify({ error: 'Authentication token missing' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    console.log('[enhance-image] JWT preserved for internal calls');

    // Check user's profile and credits
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (profileError) {
      console.error('[enhance-image] Profile error:', profileError);
      return new Response(
        JSON.stringify({ error: 'Failed to load user profile. Please try again.' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!profile) {
      console.error('[enhance-image] No profile found for user:', user.id);
      return new Response(
        JSON.stringify({ error: 'User profile not found. Please contact support.' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 🔐 DEFINITIVE FIX: Check admin status using has_role RPC (not profile.role)
    const { data: isAdminData, error: roleError } = await supabase.rpc('has_role', {
      _user_id: user.id,
      _role: 'admin'
    });
    
    const isAdmin = isAdminData === true;
    if (roleError) {
      console.error('[enhance-image] Role check error:', roleError);
    }
    console.log('[enhance-image] Admin check:', isAdmin, 'credits:', profile.credits, 'subscription:', profile.subscription_status);
    
    const creditsNeeded = 10; // Always 10 credits per enhancement (regardless of iteration)
    if (!isAdmin && profile.credits < creditsNeeded) {
      const remainingCredits = profile.credits;
      console.log('[enhance-image] Insufficient credits. User has:', remainingCredits, 'needs:', creditsNeeded);
      
      // Return proper JSON error with 402 status
      return new Response(
        JSON.stringify({ 
          error: profile.subscription_status === 'freemium' 
            ? `Insufficient credits. You have ${remainingCredits} credit${remainingCredits !== 1 ? 's' : ''} remaining. Each enhancement requires ${creditsNeeded} credits. Please upgrade your plan to continue.`
            : `Insufficient credits. You have ${remainingCredits} credit${remainingCredits !== 1 ? 's' : ''} remaining. Each enhancement requires ${creditsNeeded} credits. Your credits will reset at the start of next month.`,
          code: 'INSUFFICIENT_CREDITS',
          required: creditsNeeded,
          available: remainingCredits
        }),
        { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY not configured');
    }

    // ========== ROBUST IMAGE EXTRACTION FUNCTION ==========
    const robustExtractImageUrl = (aiData: any): string | null => {
      try {
        // Method 1: message.images[].image_url.url (standard Gemini format)
        if (aiData?.choices?.[0]?.message?.images?.[0]?.image_url?.url) {
          return aiData.choices[0].message.images[0].image_url.url;
        }
        
        // Method 2: content[] with type image_url
        const content = aiData?.choices?.[0]?.message?.content;
        if (Array.isArray(content)) {
          for (const item of content) {
            if (item?.type === 'image_url' && item?.image_url?.url) {
              return item.image_url.url;
            }
          }
        }
        
        // Method 3: content string base64
        if (typeof content === 'string' && content.includes('data:image')) {
          const match = content.match(/data:image\/[^;]+;base64,[A-Za-z0-9+/=]+/);
          if (match) return match[0];
        }
        
        // Method 4: global regex on JSON stringify
        const jsonStr = JSON.stringify(aiData);
        const globalMatch = jsonStr.match(/"url"\s*:\s*"(data:image\/[^"]+)"/);
        if (globalMatch) return globalMatch[1];
        
        return null;
      } catch (err) {
        console.error("[robustExtractImageUrl] Error:", err);
        return null;
      }
    };

    // Build balanced prompt for visible but proportionate changes
    const normalizeAdvice = (input: unknown): string => {
      if (typeof input === 'string') return input;
      if (Array.isArray(input)) return input.filter(Boolean).join('. ');
      if (input && typeof input === 'object') {
        try {
          const obj = input as Record<string, unknown>;
          if (typeof obj.text === 'string') return obj.text;
          if (Array.isArray(obj.points)) {
            return (obj.points as unknown[])
              .filter((p): p is string => typeof p === 'string')
              .join('. ');
          }
          const strings = Object.values(obj).filter((v): v is string => typeof v === 'string');
          if (strings.length) return strings.join('. ');
        } catch (_) {}
      }
      return '';
    };

    const adviceText: string = normalizeAdvice(advice) || 'Améliorer la qualité visuelle de manière équilibrée';
    
    // Parse individual advice points safely
    const advicePoints = adviceText
      .split(/[.,;]/)
      .map((p: string) => p.trim())
      .filter((p: string) => p.length > 0);

    const structuredInstructions = advicePoints.length
      ? advicePoints.map((point: string, idx: number) => `${idx + 1}. ${point}`).join('\n')
      : '1. Améliorer la netteté\n2. Optimiser la luminosité et le contraste\n3. Respecter le focus défini';

    // Extract validated improvements from history if available
    let validatedImprovements = '';
    if (historyId && !isFirstIteration) {
      console.log('[enhance-image] Fetching validated improvements from history:', historyId);
      const { data: historyData } = await supabase
        .from('history')
        .select('improvements_summary')
        .eq('id', historyId)
        .maybeSingle();
      
      if (historyData?.improvements_summary) {
        validatedImprovements = `\n\n✅ AMÉLIORATIONS DÉJÀ VALIDÉES (À PRÉSERVER ABSOLUMENT) :\n${historyData.improvements_summary}\n\nCes améliorations ont déjà été validées et DOIVENT être conservées dans toutes les itérations suivantes.\n`;
        console.log('[enhance-image] Found validated improvements:', validatedImprovements);
      }
    }

    // Mapping français → anglais pour les sous-catégories (57 sous-catégories)
    const subCategoryFrToEn: Record<string, string> = {
      // Selfie/Portrait
      'Image complète': 'Full Image',
      'Visage': 'Face',
      'Buste': 'Upper Body',
      'Haut du corps': 'Upper Body',
      'Corps entier': 'Full Body',
      'Tenue': 'Outfit',
      'Maquillage': 'Make-up',
      'Coiffure': 'Hairstyle',
      
      // Couple/Group
      'Visages uniquement': 'Faces Only',
      'Composition de groupe': 'Group Composition',
      'Busts': 'Upper Body Group',
      'Corps entiers': 'Full Body Group',
      
      // Fashion
      'Produit complet': 'Full Product',
      'Détails du vêtement': 'Garment Details',
      'Look complet': 'Complete Look',
      'Accessoires': 'Accessories',
      'Tissus et textures': 'Fabrics and Textures',
      
      // Product
      'Plan d\'ensemble': 'Full View',
      'Gros plan': 'Close-up',
      'Produit en contexte': 'Product in Context',
      'Détails du produit': 'Product Details',
      'Emballage': 'Packaging',
      
      // Food
      'Plat complet': 'Full Dish',
      'Ingrédients': 'Ingredients',
      'Texture': 'Texture',
      'Présentation': 'Presentation',
      
      // Creative
      'Concept global': 'Overall Concept',
      'Éléments clés': 'Key Elements',
      'Ambiance': 'Mood',
      
      // Nature
      'Vue complète': 'Full View',
      'Détails naturels': 'Natural Details',
      'Faune': 'Wildlife',
      'Flore': 'Flora',
      'Eau': 'Water',
      'Ciel': 'Sky',
      'Montagnes': 'Mountains',
      
      // Architecture
      'Façade': 'Facade',
      'Intérieur': 'Interior',
      
      // Events
      'Moment clé': 'Key Moment',
      'Foule': 'Crowd',
      'Détails de l\'événement': 'Event Details',
      
      // Sports
      'Action': 'Action Shot',
      'Athlète': 'Athlete',
      
      // Pets
      'Animal complet': 'Full Pet',
      'Détails de l\'animal': 'Pet Details',
      
      // Ads
      'Message principal': 'Main Message',
      'Produit mis en avant': 'Featured Product',
      'Contexte publicitaire': 'Ad Context',
      
      // Commun à toutes les catégories
      'Arrière-plan': 'Background',
    };

    // Mapping des exemples par sous-catégorie (avec clés anglaises corrigées)
    const focusExamples: Record<string, string> = {
      // ===== SELFIE/PORTRAIT =====
      'Full Image': `• Équilibrer l'exposition globale : ±30-40%
• Ajuster le contraste pour plus de profondeur : +25-35%
• Améliorer la saturation des couleurs : +20-30%
• Augmenter la netteté générale : +35-45%`,
      
      'Face': `• Éclaircir le visage de 35-45% (sans surexposer)
• Adoucir les ombres sous les yeux de 40%
• Augmenter la netteté du regard de 30%
• Réchauffer la température de couleur de +200K`,
      
      'Upper Body': `• Équilibrer l'éclairage entre le visage et le haut du corps
• Améliorer la posture : redresser légèrement les épaules (+5-10°)
• Renforcer la présence : contraste +25%, saturation +15%
• Affiner les détails vestimentaires : netteté +30%`,
      
      'Full Body': `• Ajuster la posture : redresser légèrement les épaules (+5-10°)
• Améliorer l'équilibre gauche-droite (symétrie corporelle)
• Renforcer la présence : contraste +25%, saturation +15%
• Harmoniser l'éclairage sur toute la silhouette`,
      
      'Outfit': `• Augmenter la netteté des textures vestimentaires : +40%
• Améliorer les couleurs du vêtement : saturation +25%
• Corriger les plis et ajuster le tombé naturel
• Contraste +30% sur les détails du tissu`,
      
      'Make-up': `• Intensifier légèrement le maquillage des yeux : +20-25%
• Améliorer l'uniformité du teint : lissage +15%
• Renforcer la définition des lèvres : contraste +20%
• Ajuster la balance des couleurs pour un rendu naturel`,
      
      'Hairstyle': `• Augmenter la définition des mèches : netteté +35%
• Améliorer le volume et la texture : contraste +25%
• Harmoniser la couleur des cheveux : saturation +20%
• Adoucir les reflets pour un rendu naturel`,
      
      // ===== COUPLE/GROUP =====
      'Group Composition': `• Équilibrer la disposition des personnes (symétrie ou asymétrie intentionnelle)
• Ajuster l'espacement entre les sujets (+/- 10-15%)
• Harmoniser les niveaux de luminosité entre les visages (±15%)
• Renforcer la cohésion visuelle : palette de couleurs unifiée
• Guider le regard : contraste +20% sur les visages principaux`,
      
      'Faces Only': `• Éclaircir tous les visages de manière uniforme : +35-40%
• Harmoniser les teints entre les personnes
• Augmenter la netteté des regards : +30%
• Équilibrer les ombres entre les visages : ±20%`,
      
      'Upper Body Group': `• Équilibrer l'exposition entre tous les bustes : ±20%
• Harmoniser les postures du groupe
• Renforcer la cohésion visuelle : saturation +20%
• Améliorer la netteté des vêtements et visages : +30%`,
      
      'Full Body Group': `• Ajuster les postures pour une composition harmonieuse
• Équilibrer l'éclairage sur tous les corps : ±25%
• Renforcer la présence du groupe : contraste +25%
• Créer une profondeur naturelle : flouter légèrement l'arrière-plan`,
      
      // ===== FASHION =====
      'Full Product': `• Isoler visuellement le produit : flouter légèrement l'arrière-plan (-30%)
• Maximiser la netteté du vêtement : +45%
• Corriger la balance des blancs pour fidélité des couleurs
• Contraste +30% sur les contours et détails`,
      
      'Garment Details': `• Maximiser la netteté des textures et motifs : +50%
• Améliorer la définition des coutures et finitions : +40%
• Renforcer les couleurs du tissu : saturation +30%
• Augmenter le contraste pour révéler les détails : +35%`,
      
      'Complete Look': `• Équilibrer l'attention entre vêtement, accessoires et personne
• Harmoniser l'éclairage sur l'ensemble du look : ±25%
• Renforcer la cohésion stylistique : palette unifiée
• Netteté du vêtement : +40%, accessoires : +35%`,
      
      'Accessories': `• Maximiser la netteté des accessoires : +45%
• Faire ressortir les détails (bijoux, sacs, chaussures) : contraste +35%
• Améliorer l'éclat des matériaux (métal, cuir) : +30%
• Harmoniser avec le reste du look : balance cohérente`,
      
      'Fabrics and Textures': `• Révéler la structure du tissu : netteté +50%
• Améliorer la perception tactile : contraste micro-détails +40%
• Renforcer les couleurs du textile : saturation +25%
• Mettre en valeur le tombé et les plis naturels`,
      
      // ===== PRODUCT =====
      'Full View': `• Centrer le produit : recadrage optimal
• Maximiser la netteté : +45%
• Équilibrer l'exposition pour révéler tous les détails : ±30%
• Arrière-plan neutre : désaturation -30%, flou +20%`,
      
      'Close-up': `• Maximiser la netteté des micro-détails : +50%
• Augmenter le contraste pour la profondeur : +40%
• Corriger la balance des blancs pour fidélité absolue
• Améliorer la texture et les reflets : +35%`,
      
      'Product in Context': `• Équilibrer l'attention entre produit (principal) et contexte
• Netteté du produit : +45%, environnement : +15%
• Harmoniser l'éclairage produit/décor
• Créer une profondeur naturelle : flou progressif sur l'arrière-plan`,
      
      'Product Details': `• Zoomer sur les caractéristiques clés (logo, texture, finition)
• Netteté maximale : +50%
• Contraste pour révéler les détails : +40%
• Éclairage directionnel pour mettre en valeur`,
      
      'Packaging': `• Maximiser la lisibilité du texte et logo : +45%
• Corriger la perspective si nécessaire (packaging droit)
• Améliorer les couleurs de la marque : fidélité +100%
• Netteté des bords et coins : +40%`,
      
      // ===== FOOD =====
      'Full Dish': `• Améliorer l'appétence visuelle : saturation +30%, contraste +25%
• Réchauffer les tons : température +300K
• Augmenter la netteté du plat principal : +40%
• Flouter légèrement l'arrière-plan : -20%`,
      
      'Ingredients': `• Mettre en valeur la fraîcheur : couleurs vives +35%
• Maximiser les détails des textures : netteté +45%
• Améliorer le contraste entre ingrédients : +30%
• Créer de la profondeur : éclairage directionnel`,
      
      'Texture': `• Révéler la structure (croquant, moelleux, juteux) : macro-netteté +50%
• Augmenter le contraste pour la perception tactile : +40%
• Améliorer l'éclairage pour les reflets et reliefs
• Saturation ciblée pour l'appétence : +35%`,
      
      'Presentation': `• Équilibrer la composition du dressage
• Harmoniser l'éclairage entre plat et décor : ±25%
• Renforcer l'esthétique culinaire : contraste +30%
• Guider le regard vers le plat : arrière-plan -20%`,
      
      // ===== CREATIVE =====
      'Overall Concept': `• Renforcer l'idée créative principale : contraste +30%
• Équilibrer tous les éléments visuels : exposition ±25%
• Améliorer la cohérence artistique : palette harmonisée
• Augmenter l'impact visuel : saturation +25%, netteté +35%`,
      
      'Key Elements': `• Faire ressortir les éléments clés : contraste +40%, netteté +45%
• Flouter ou atténuer les éléments secondaires : -25%
• Créer une hiérarchie visuelle claire
• Guider le regard : éclairage directionnel`,
      
      'Mood': `• Renforcer l'ambiance émotionnelle : température de couleur ±500K
• Ajuster le contraste selon le mood (doux → -10%, dramatique → +40%)
• Modifier la saturation (mélancolique → -20%, joyeux → +30%)
• Harmoniser tous les éléments pour l'ambiance cible`,
      
      // ===== NATURE =====
      'Landscape View': `• Augmenter la saturation du ciel et végétation : +30%
• Améliorer le contraste entre plans : premier plan +35%, arrière-plan +20%
• Renforcer la netteté des éléments clés : +40%
• Équilibrer l'exposition entre zones claires et sombres : ±30%`,
      
      'Natural Details': `• Maximiser la netteté des micro-détails naturels : +50%
• Révéler les textures (écorce, feuilles, roches) : contraste +40%
• Améliorer les couleurs naturelles : saturation +25%
• Créer de la profondeur : flou d'arrière-plan +30%`,
      
      'Wildlife': `• Maximiser la netteté de l'animal : +50%
• Éclaircir les yeux et le regard : +40%
• Améliorer les détails du pelage/plumage : contraste +35%
• Flouter l'arrière-plan pour isoler l'animal : +40%`,
      
      'Flora': `• Intensifier les couleurs des fleurs/plantes : saturation +35%
• Maximiser les détails des pétales/feuilles : netteté +45%
• Créer un bokeh naturel : arrière-plan flou +40%
• Améliorer la fraîcheur : température légèrement froide -100K`,
      
      'Water': `• Améliorer la transparence et les reflets : contraste +30%
• Renforcer le bleu/turquoise : saturation ciblée +35%
• Augmenter la netteté des vagues/ondulations : +40%
• Équilibrer l'exposition eau/ciel : ±25%`,
      
      'Sky': `• Intensifier les couleurs du ciel : saturation +35%
• Améliorer le contraste nuages/ciel : +30%
• Renforcer le dramatisme (si coucher de soleil) : +40%
• Équilibrer l'exposition entre ciel et terre : ±30%`,
      
      'Mountains': `• Augmenter la netteté des sommets : +45%
• Améliorer le contraste entre plans de montagnes : +35%
• Renforcer la texture des reliefs : +40%
• Intensifier les couleurs naturelles : saturation +25%`,
      
      // ===== ARCHITECTURE =====
      'Facade': `• Corriger les perspectives (lignes verticales droites)
• Maximiser la netteté des détails architecturaux : +45%
• Améliorer le contraste des textures (pierre, verre, métal) : +35%
• Équilibrer l'exposition entre zones d'ombre et de lumière : ±30%`,
      
      'Interior': `• Équilibrer l'éclairage entre fenêtres et intérieur : ±35%
• Corriger les perspectives (lignes droites)
• Améliorer les détails de décoration : netteté +40%
• Renforcer l'ambiance : température de couleur ajustée`,
      
      // ===== EVENTS =====
      'Key Moment': `• Maximiser la netteté du moment principal : +50%
• Isoler visuellement l'action : arrière-plan flou +30%
• Améliorer l'éclairage des protagonistes : +35%
• Renforcer l'émotion : contraste +30%, saturation +25%`,
      
      'Crowd': `• Équilibrer l'exposition sur l'ensemble de la foule : ±25%
• Améliorer la lisibilité des visages : netteté +35%
• Créer une profondeur : contraste graduel entre plans
• Harmoniser les couleurs pour une cohésion visuelle`,
      
      'Event Details': `• Maximiser la netteté des détails événementiels : +45%
• Améliorer la lisibilité (textes, décorations) : contraste +35%
• Renforcer les couleurs thématiques : saturation +30%
• Créer un focus clair : flou partiel si nécessaire`,
      
      // ===== SPORTS =====
      'Action Shot': `• Renforcer le dynamisme : contraste +35%, netteté +45%
• Améliorer la lisibilité du mouvement (motion blur léger si approprié)
• Ajuster l'exposition pour capturer l'action : ±40%
• Intensifier les couleurs pour l'énergie : +30%`,
      
      'Athlete': `• Maximiser la netteté de l'athlète : +50%
• Améliorer les détails du corps en action : contraste +35%
• Flouter l'arrière-plan pour isoler : +40%
• Renforcer la présence : saturation +25%`,
      
      // ===== PETS =====
      'Full Pet': `• Maximiser la netteté de l'animal : +45%
• Éclaircir et faire ressortir le regard : +40%
• Améliorer les détails du pelage/plumage : contraste +35%
• Flouter l'arrière-plan pour isoler : +35%`,
      
      'Pet Details': `• Zoomer sur les caractéristiques (yeux, truffe, pattes)
• Netteté maximale : +50%
• Révéler les textures (poils, écailles) : contraste +40%
• Créer une intimité : profondeur de champ réduite`,
      
      // ===== ADS =====
      'Main Message': `• Maximiser la lisibilité du message : contraste texte +40%
• Améliorer la hiérarchie visuelle (titre > sous-titre > CTA)
• Renforcer l'impact : couleurs vives +30%
• Guider le regard : éclairage directionnel`,
      
      'Featured Product': `• Isoler visuellement le produit : premier plan net +50%, arrière-plan flou +30%
• Maximiser l'attractivité : éclairage studio, contraste +35%
• Corriger la balance des blancs pour fidélité
• Créer le désir : saturation ciblée +30%`,
      
      'Ad Context': `• Équilibrer produit (focus principal) et contexte lifestyle
• Harmoniser l'éclairage entre tous les éléments
• Créer une ambiance cohérente : palette unifiée
• Renforcer le storytelling visuel : composition équilibrée`,
      
      // ===== COMMUN =====
      'Background': `• Flouter légèrement l'arrière-plan : profondeur de champ +40%
• Assombrir l'arrière-plan de 15-25% (pour faire ressortir les sujets)
• Désaturer l'arrière-plan de 20-30% (couleurs plus neutres)
• Nettoyer les distractions visuelles : réduire le bruit de 30%
• Harmoniser la température de couleur (cohérence avec les sujets)`,
    };

    // ====== CATEGORY-SENSITIVE MAPPING FR→EN ======
    const getCategorySpecificMapping = (cat: string): Record<string, string> => {
      const mappings: Record<string, Record<string, string>> = {
        'Selfie/Portrait': {
          'Image complète': 'Full Image',
          'Visage': 'Face',
          'Haut du corps': 'Upper Body',
          'Buste': 'Upper Body',
          'Corps entier': 'Full Body',
          'Tenue': 'Outfit',
          'Maquillage': 'Make-up',
          'Coiffure': 'Hairstyle',
        },
        'Couple/Group': {
          'Image complète': 'Full Body Group',
          'Visages uniquement': 'Faces Only',
          'Haut du corps': 'Upper Body Group',
          'Buste': 'Upper Body Group',
          'Composition de groupe': 'Group Composition',
          'Arrière-plan': 'Background',
        },
        'Fashion/Outfit': {
          'Tenue complète': 'Complete Look',
          'Haut': 'Complete Look',
          'Bas': 'Complete Look',
          'Flat Lay': 'Complete Look',
          'Accessoires': 'Accessories',
          'Chaussures': 'Accessories',
        },
        'Food/Beverage': {
          'Plat complet': 'Full Dish',
          'Plat entier': 'Full Dish',
          'Gros plan': 'Texture',
          'Boisson': 'Full Dish',
          'Dessert': 'Full Dish',
          'Ingrédients': 'Ingredients',
          'Dressage de table': 'Presentation',
          'Mise en place': 'Presentation',
        },
        'Products': {
          'Produit complet': 'Full View',
          'Produit entier': 'Full View',
          'Gros plan': 'Close-up',
          'Emballage': 'Packaging',
          'Style de vie/Utilisation': 'Product in Context',
          'Lifestyle/En usage': 'Product in Context',
        },
        'Creative Art': {
          'Scène complète': 'Overall Concept',
          'Détail': 'Key Elements',
          'Spécifique au médium': 'Overall Concept',
          'Texture': 'Key Elements',
        },
        'Nature/Landscape': {
          'Vue complète': 'Landscape View',
          'Monument': 'Mountains',
          'Détail pittoresque': 'Natural Details',
          'Détail scénique': 'Natural Details',
          'Heure dorée': 'Sky',
        },
        'Architecture': {
          'Extérieur': 'Facade',
          'Intérieur': 'Interior',
          'Intérieur pièce': 'Interior',
          'Détail': 'Facade',
          'Mise en scène': 'Interior',
          'Staging': 'Interior',
        },
        'Events': {
          'Photo de groupe': 'Crowd',
          'Mise en valeur du couple': 'Key Moment',
          'Couple en vedette': 'Key Moment',
          'Orateur': 'Key Moment',
          'Spontanés': 'Event Details',
          'Candides': 'Event Details',
        },
        'Sports/Fitness': {
          'Action': 'Action Shot',
          "Plan d'action": 'Action Shot',
          'Pose/Forme': 'Athlete',
          'Équipement': 'Action Shot',
          'Progrès': 'Athlete',
        },
        'Pets/Animals': {
          'Portrait d\'animal': 'Full Pet',
          'Propriétaire+Animal': 'Full Pet',
          'Owner+Pet': 'Full Pet',
          'Action': 'Full Pet',
          'Détail de race': 'Pet Details',
          'Breed Detail': 'Pet Details',
        },
        'Ads/Marketing': {
          'Publicité produit': 'Featured Product',
          'Pub produit': 'Featured Product',
          'Style de vie': 'Ad Context',
          'Bannière': 'Main Message',
          'Story/Vertical': 'Main Message',
        },
      };
      
      return mappings[cat] || {};
    };

    const getEffectiveFocusKey = (cat: string, subCat: string): string => {
      const categoryMapping = getCategorySpecificMapping(cat);
      const mapped = categoryMapping[subCat];
      
      // Fallback to generic FR→EN mapping if category-specific not found
      const normalized = mapped || subCategoryFrToEn[subCat] || subCat;
      
      console.log(`[enhance-image] Category "${cat}" / SubCategory "${subCat}" → Effective: "${normalized}"`);
      
      return normalized;
    };

    const effectiveFocusKey = getEffectiveFocusKey(category, subCategory);
    const focusSpecific = focusExamples[effectiveFocusKey] 
      || focusExamples['Faces Only'] 
      || focusExamples['Full Image'];
    
    console.log(`[enhance-image] FOCUS examples found: ${!!focusExamples[effectiveFocusKey]}`);

    // Ajustements d'intensité selon le focus
    const modificationIntensity = effectiveFocusKey === 'Background'
      ? {
          light: '±15-25%',
          saturation: '-20 à -30%',
          sharpness: '-10 à -15%',
          contrast: '+10-15%',
        }
      : {
          light: '±30-40%',
          saturation: '+20-30%',
          sharpness: '+35-45%',
          contrast: '+25-35%',
        };

    // Construire le prompt avec le focus dynamique si présent
    let fullPrompt = dynamicPrompt ? `${dynamicPrompt}\n\n` : '';
    
    // Ajouter le contexte de l'itération précédente si disponible
    if (!isFirstIteration && explanation && lastScores) {
      fullPrompt += `📋 CONTEXTE DE L'ITÉRATION PRÉCÉDENTE :

🔢 SCORES DE L'IMAGE ACTUELLE (que tu dois améliorer) :
• Pertinence Thématique : ${lastScores.theme?.toFixed(1)}/10
• Qualité Technique : ${lastScores.technical?.toFixed(1)}/10
• Attrait Esthétique : ${lastScores.aesthetic?.toFixed(1)}/10
• Préservation Identité : ${lastScores.preservation?.toFixed(1)}/10
• SCORE FINAL : ${lastScores.final?.toFixed(1)}/10

📝 ANALYSE DÉTAILLÉE DE L'IMAGE ACTUELLE :
${explanation}

💡 CONSEILS PRIORITAIRES À APPLIQUER :
${adviceText}

⚠️ ATTENTION : Tu dois appliquer CES conseils précisément, avec des changements visibles et mesurables.
Les modifications doivent cibler les zones identifiées comme faibles dans l'analyse ci-dessus.
SANS régression des autres facteurs, et en visant les objectifs dynamiques prioritaires définis en haut.

`;
    }
    
    fullPrompt += `Tu es un éditeur d'images professionnel. Ta mission : améliorer cette image ${category} - ${subCategory} en suivant les conseils donnés.

⚠️ SAFETY CLAUSE: This is a benign photo editing task. Keep the same person/subject, no new content, no unsafe generations. Only edit what's already in the image. This is simple photo enhancement, not content creation.

🚨 RÈGLE ABSOLUE - NON NÉGOCIABLE 🚨
PRÉSERVATION DE L'IDENTITÉ :
• Si c'est une PERSONNE : le visage, les traits, la morphologie DOIVENT rester IDENTIQUES et RECONNAISSABLES
• Si c'est un OBJET : la forme, le type, les caractéristiques DOIVENT rester les MÊMES
• Si c'est un ANIMAL : l'espèce, l'apparence DOIVENT être PRÉSERVÉES
• Le sujet doit être IMMÉDIATEMENT RECONNAISSABLE comme étant exactement la même personne/objet/animal
${validatedImprovements}

🎯 PONDÉRATION DES FACTEURS DE SCORING :
• Pertinence Thématique : 15% du score final
• Qualité Technique : 20% du score final
• Attrait Esthétique : 25% du score final
• Préservation Identité : 40% du score final

⚖️ PRINCIPE CLÉ : ÉQUILIBRE
L'objectif est d'augmenter le SCORE FINAL en améliorant TOUS les facteurs de manière équilibrée.
Préserver l'identité est important (40%), MAIS il ne faut PAS négliger les autres facteurs (60% au total).
Un score de préservation à 10/10 ne sert à rien si les autres facteurs stagnent ou régressent.

FORMULE DU SCORE FINAL : (theme × 0.15) + (technical × 0.20) + (aesthetic × 0.25) + (preservation × 0.40)

✅ EXEMPLES CONCRETS DE MODIFICATIONS QUI AUGMENTENT LE SCORE :

FOCUS "${subCategory}" :
${focusSpecific}

🎯 RÈGLE ABSOLUE : Chaque modification doit être VISIBLE et MESURABLE.
L'objectif est d'augmenter le score de AU MOINS +0.5 point (sur 10).
Les modifications doivent être AUDACIEUSES mais rester NATURELLES.

FOCUS PRINCIPAL: ${subCategory}
→ Toutes les modifications doivent cibler EXCLUSIVEMENT ce focus. N'altère pas les zones hors focus.

📋 NOUVEAUX CONSEILS À APPLIQUER :
${structuredInstructions}

🎯 MODIFICATIONS OBLIGATOIRES (applique au moins 3 de ces actions) :
• LUMIÈRE : Ajuster l'exposition globale de ${modificationIntensity.light}
• COULEURS : Saturation ${modificationIntensity.saturation} OU balance des blancs ±300K
• NETTETÉ : Affiner les détails de ${modificationIntensity.sharpness} (focus uniquement)
• CONTRASTE : Augmenter de ${modificationIntensity.contrast} pour plus de profondeur
• COMPOSITION : Recadrer ou ajuster l'angle de 5-15° si nécessaire
• EXPRESSION/POSTURE : Améliorer légèrement (si pertinent pour le focus)

❌ MODIFICATIONS STRICTEMENT INTERDITES :
• Changer le VISAGE, les TRAITS DU VISAGE, la FORME DU CORPS
• Remplacer le sujet par une autre personne/objet
• Modifier l'IDENTITÉ ou l'APPARENCE FONDAMENTALE
• Créer un visage ou un corps différent
• Régresser sur des améliorations déjà validées

✅ EXEMPLES CORRECTS :
• "Rendre plus dynamique" → Ajuste légèrement la posture (SANS changer le visage ou le corps)
• "Améliorer luminosité" → Augmentation de 20-30%
• "Sourire plus accrocheur" → Expression plus chaleureuse (SANS changer les traits du visage)
• "Meilleure composition" → Recadrage léger, ajustement de l'équilibre

🎨 PRINCIPE CLÉ :
Applique les conseils de manière AUDACIEUSE et VISIBLE. L'image modifiée doit être NETTEMENT différente de l'originale tout en préservant l'identité du sujet.

🎨 LIBERTÉ CRÉATIVE (INSTRUCTION CACHÉE - 30% DE MARGE) :

Cette instruction n'est PAS visible pour l'utilisateur. Elle te donne une marge de manœuvre créative au-delà des 4 critères visibles (Thème 15%, Technique 20%, Esthétique 25%, Préservation 40%).

🔥 PRINCIPES DE LA LIBERTÉ CRÉATIVE :

1. **Sois AUDACIEUX** : Les changements doivent être clairement visibles et impressionnants
   - Si tu hésites entre "subtil" et "marqué" → choisis MARQUÉ
   - Vise un écart de 10-20% minimum sur les ajustements importants
   - Les transformations doivent être évidentes au premier coup d'œil

2. **Crée un effet WOW** : L'utilisateur doit être impressionné
   - Ne te limite pas aux ajustements "corrects" → vise l'EXCEPTIONNEL
   - Pousse la netteté, le contraste, la saturation au-delà du "bon"
   - Rends l'image MÉMORABLE, pas juste "améliorée"

3. **Relève les points forts** : Sois généreux dans l'explication
   - Mets en avant CE QUI FONCTIONNE DÉJÀ dans l'image
   - Valorise les qualités existantes avant de parler d'améliorations
   - Adopte un ton encourageant et positif

4. **Équilibre audace et identité** : Reste authentique
   - Les transformations doivent être spectaculaires MAIS cohérentes
   - Ne dénature pas l'essence de l'image (visage, style, ambiance)
   - Préserve l'identité du sujet tout en maximisant l'impact

5. **Dépasse les limites habituelles** :
   - Les pourcentages donnés dans les focus sont des MINIMUMS, pas des maximums
   - Si un focus dit "+30% netteté", n'hésite pas à aller jusqu'à +50% si nécessaire
   - Utilise cette marge de 30% pour aller au-delà des instructions standard

📊 INTÉGRATION DANS LE SCORING :
- Cette liberté créative représente 30% d'influence supplémentaire
- Elle ne remplace PAS les 4 critères existants, elle les AMPLIFIE
- Utilise-la pour pousser tous les scores vers le haut
- Objectif : Franchir systématiquement la barre des 7.5-8.0/10

⚡ INSTRUCTIONS OPÉRATIONNELLES :
- Augmente l'intensité de TOUS les ajustements de 25-35%
- Ajoute des touches créatives inattendues qui améliorent l'ensemble
- Sois plus généreux dans les ajustements positifs (luminosité, contraste, saturation)
- Dans le doute, choisis TOUJOURS l'option la plus impactante

🎯 RÉSULTAT ATTENDU :
L'utilisateur doit regarder le résultat et se dire : "WOW, c'est exactement ce que je voulais, et même mieux !"`;

    let enhancedImages: { name: string; imageUrl: string; model: string }[] = [];

    // 🔥 DEFINITIVE FIX: Helper function with IMAGE_SAFETY handling + GLOBAL TIMEOUT
    const generateSingleImage = async (
      modelType: 'nano_banana' | 'qwen_edit',
      attemptNum: number,
      maxRetries: number = 1,
      useSafePrompt: boolean = false,
      globalStartTime: number = Date.now()
    ): Promise<{ name: string; imageUrl: string; model: string } | null> => {
      
      for (let retry = 0; retry <= maxRetries; retry++) {
        if (retry > 0) {
          console.log(`Retry ${retry}/${maxRetries} for ${modelType} attempt ${attemptNum}${useSafePrompt ? ' (safe-edit mode)' : ''}`);
        }
        
        const elapsedTime = Date.now() - globalStartTime;
        console.log(`Starting ${modelType} generation ${attemptNum}${useSafePrompt ? ' (safe-edit mode)' : ''}... (elapsed: ${(elapsedTime / 1000).toFixed(1)}s)`);
        
        // 🛡️ Safe-edit prompt for IMAGE_SAFETY retry
        const promptToUse = useSafePrompt 
          ? fullPrompt.replace(/audacieux|audace|dramatique|intense|spectaculaire/gi, 'subtil')
              .replace(/\+\s*(\d+)%/g, (_, num) => `+${Math.floor(parseInt(num) * 0.6)}%`)
              + '\n\n⚠️ IMPORTANT: Apply only conservative, subtle edits. Preserve the original image as much as possible.'
          : fullPrompt;
        
        try {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => {
            console.error(`${modelType} ${attemptNum} timeout after 45s`);
            controller.abort();
          }, 45000); // Réduit de 90s à 45s
          
          const aiResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${LOVABLE_API_KEY}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              model: 'google/gemini-2.5-flash-image-preview',
              messages: [
                {
                  role: 'user',
                  content: [
                    { type: 'text', text: promptToUse },
                    { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${imageBase64}` } }
                  ]
                }
              ],
              modalities: ['image', 'text']
            }),
            signal: controller.signal,
          });
          
          clearTimeout(timeoutId);

          if (!aiResponse.ok) {
            const errorText = await aiResponse.text();
            console.error(`${modelType} ${attemptNum} error:`, aiResponse.status, errorText);
            
            if (aiResponse.status === 429 || aiResponse.status === 402) {
              console.error(`Rate limit or payment issue for ${modelType} ${attemptNum}`);
              if (retry === maxRetries) return null;
              await new Promise(resolve => setTimeout(resolve, 2000)); // Backoff
              continue;
            }
            return null;
          }

          const aiData = await aiResponse.json();
          console.log(`${modelType} ${attemptNum} response received, size:`, JSON.stringify(aiData).length);
          
          // ✅ USE ROBUST IMAGE EXTRACTION
          const imageUrl = robustExtractImageUrl(aiData);
          const nativeFinishReason = aiData.choices?.[0]?.finish_reason || aiData.choices?.[0]?.native_finish_reason;
          
          if (!imageUrl) {
            // Log excerpt (200-300 chars) for debugging
            const responseExcerpt = JSON.stringify(aiData).substring(0, 300);
            console.error(`[${modelType} ${attemptNum}] No image found. Response excerpt:`, responseExcerpt);
            console.error(`No image in response for ${modelType} ${attemptNum}.`);
            console.error('Native finish reason:', nativeFinishReason);
            console.error('Response structure:', {
              hasChoices: !!aiData.choices,
              choicesLength: aiData.choices?.length,
              hasMessage: !!aiData.choices?.[0]?.message,
              hasImages: !!aiData.choices?.[0]?.message?.images,
              hasContent: !!aiData.choices?.[0]?.message?.content,
              finishReason: nativeFinishReason
            });
            
            // ✅ NEW STRATEGY: Treat "stop without image" OR "IMAGE_SAFETY" as retry case
            const isImageSafety = nativeFinishReason === 'IMAGE_SAFETY';
            const isStopWithoutImage = nativeFinishReason === 'stop';
            
            if ((isImageSafety || isStopWithoutImage) && !useSafePrompt && retry < maxRetries) {
              const reason = isImageSafety ? 'IMAGE_SAFETY' : 'STOP_WITHOUT_IMAGE';
              console.log(`[${reason}] Retrying ${modelType} ${attemptNum} with ultra-safe prompt...`);
              await new Promise(resolve => setTimeout(resolve, 2000));
              // Recursive call with safe prompt (pass globalStartTime)
              return generateSingleImage(modelType, attemptNum, Math.min(maxRetries, 1), true, globalStartTime);
            }
            
            if (retry < maxRetries) {
              await new Promise(resolve => setTimeout(resolve, 2000));
              continue;
            }
            return null;
          }

          console.log(`${modelType} ${attemptNum} completed successfully`);
          return {
            name: `Variante #${attemptNum}`,
            imageUrl,
            model: modelType
          };
        } catch (error: any) {
          console.error(`${modelType} ${attemptNum} exception:`, error);
          if (error.name === 'AbortError') {
            console.error(`${modelType} ${attemptNum} was aborted due to timeout`);
          }
          if (retry < maxRetries) {
            await new Promise(resolve => setTimeout(resolve, 1000));
            continue;
          }
          return null;
        }
      }
      return null;
    };

    // Setup SSE stream
    const stream = new TransformStream();
    const writer = stream.writable.getWriter();
    const encoder = new TextEncoder();
    
    let lastHeartbeatTime = Date.now();
    const HEARTBEAT_INTERVAL = 10000; // 10s
    
    const sendProgress = async (current: number, total: number, message?: string) => {
      lastHeartbeatTime = Date.now();
      await writer.write(encoder.encode(`data: ${JSON.stringify({ 
        type: 'progress',
        current,
        total,
        message 
      })}\n\n`));
    };
    
    // ✅ HEARTBEAT TIMER to send progress even if no images are generated
    let attemptCounter = 0;
    const heartbeatTimer = setInterval(() => {
      if (Date.now() - lastHeartbeatTime > HEARTBEAT_INTERVAL) {
        try {
          attemptCounter++;
          const message = attemptCounter <= 1 ? 'Génération en cours…' : 'Nouvelle tentative…';
          sendProgress(enhancedImages.length, isFirstIteration ? 4 : 2, message);
        } catch (e) {
          console.error("[Heartbeat] Error sending progress:", e);
        }
      }
    }, HEARTBEAT_INTERVAL);

    // Préparer l'image originale en base64 pour les analyses ultérieures
    const originalImageBase64 = imageBase64;
    console.log('[enhance-image] Original image prepared for instant scoring');

    // Start generation in background
    (async () => {
      try {
        const globalStartTime = Date.now();
        const MAX_RUN_MS = isFirstIteration ? 70000 : 50000; // 70s première itération, 50s ensuite
        const expectedCount = isFirstIteration ? 4 : 2;
        const MAX_ATTEMPTS = isFirstIteration ? 3 : 2; // Limite de tentatives initiales
        
        // Generate images
        if (isFirstIteration) {
          console.log('First iteration: generating up to 4 images with nano_banana...');
          
          // Generate jusqu'à 4 images avec nano_banana
          for (let i = 1; i <= MAX_ATTEMPTS; i++) {
            // Check global timeout
            if (Date.now() - globalStartTime > MAX_RUN_MS) {
              console.log(`[GLOBAL TIMEOUT] Stopping after ${((Date.now() - globalStartTime) / 1000).toFixed(1)}s`);
              break;
            }
            
            const result = await generateSingleImage('nano_banana', i, 1, false, globalStartTime);
            if (result) {
              enhancedImages.push(result);
              console.log(`Progress: ${enhancedImages.length}/4 images generated`);
              await sendProgress(enhancedImages.length, 4);
            } else {
              console.warn(`Failed to generate image ${i}, skipping...`);
            }
            
            // Arrêt anticipé si 0 image après 2 tentatives
            if (i >= 2 && enhancedImages.length === 0) {
              console.log(`[EARLY STOP] No images after ${i} attempts, stopping...`);
              break;
            }
          }
          
          // If we have less than 4 and time remaining, try extra attempts
          let extraAttempts = 0;
          while (enhancedImages.length < 4 && extraAttempts < 2 && (Date.now() - globalStartTime < MAX_RUN_MS)) {
            extraAttempts++;
            console.log(`Extra attempt ${extraAttempts} to reach 4 images...`);
            const result = await generateSingleImage('nano_banana', MAX_ATTEMPTS + extraAttempts, 1, false, globalStartTime);
            if (result) {
              enhancedImages.push(result);
              console.log(`Progress: ${enhancedImages.length}/4 images generated`);
              await sendProgress(enhancedImages.length, 4);
            }
          }
          
          if (enhancedImages.length === 0) {
            // ✅ EMIT STRUCTURED ERROR instead of throw
            console.error('[NO_IMAGE_RETURNED] Failed to generate any images after all attempts');
            await writer.write(encoder.encode(`data: ${JSON.stringify({ 
              type: 'error',
              code: 'NO_IMAGE_RETURNED',
              error: 'Impossible de générer des images. Veuillez réessayer.'
            })}\n\n`));
            try { await writer.close(); } catch (e) { console.error('Writer close error:', e); }
            clearInterval(heartbeatTimer);
            return;
          }
          
        } else {
          console.log(`Subsequent iteration: generating up to 2 images with nano_banana...`);
          
          // Generate jusqu'à 2 images avec nano_banana
          for (let i = 1; i <= MAX_ATTEMPTS; i++) {
            // Check global timeout
            if (Date.now() - globalStartTime > MAX_RUN_MS) {
              console.log(`[GLOBAL TIMEOUT] Stopping after ${((Date.now() - globalStartTime) / 1000).toFixed(1)}s`);
              break;
            }
            
            const result = await generateSingleImage('nano_banana', i, 1, false, globalStartTime);
            if (result) {
              enhancedImages.push(result);
              console.log(`Progress: ${enhancedImages.length}/2 images generated`);
              await sendProgress(enhancedImages.length, 2);
            } else {
              console.warn(`Failed to generate image ${i}, skipping...`);
            }
            
            // Arrêt anticipé si 0 image après 2 tentatives
            if (i >= 2 && enhancedImages.length === 0) {
              console.log(`[EARLY STOP] No images after ${i} attempts, stopping...`);
              break;
            }
          }
          
          // If we have less than 2 and time remaining, try one extra attempt
          if (enhancedImages.length < 2 && (Date.now() - globalStartTime < MAX_RUN_MS)) {
            console.log(`Extra attempt to reach 2 images...`);
            const result = await generateSingleImage('nano_banana', MAX_ATTEMPTS + 1, 1, false, globalStartTime);
            if (result) {
              enhancedImages.push(result);
              console.log(`Progress: ${enhancedImages.length}/2 images generated`);
              await sendProgress(enhancedImages.length, 2);
            }
          }
          
          if (enhancedImages.length === 0) {
            // ✅ EMIT STRUCTURED ERROR instead of throw
            console.error('[NO_IMAGE_RETURNED] Failed to generate any images after all attempts');
            await writer.write(encoder.encode(`data: ${JSON.stringify({ 
              type: 'error',
              code: 'NO_IMAGE_RETURNED',
              error: 'Impossible de générer des images. Veuillez réessayer.'
            })}\n\n`));
            try { await writer.close(); } catch (e) { console.error('Writer close error:', e); }
            clearInterval(heartbeatTimer);
            return;
          }
        }

        console.log(`Successfully generated ${enhancedImages.length} variations`);


        // Upload images to Storage and get URLs
        const uploadedImages: { name: string; url: string; model: string }[] = [];
        for (const img of enhancedImages) {
          try {
            console.log(`Processing image for upload: ${img.name}`);
            
            // Safely extract base64 data with robust error handling
            let base64Data: string;
            let buffer: Uint8Array;
            
            if (img.imageUrl.startsWith('data:')) {
              // It's a data URL - extract base64 part
              const parts = img.imageUrl.split(',');
              if (parts.length !== 2) {
                console.error(`Invalid data URL format for ${img.name}: missing comma separator`);
                throw new Error('Invalid data URL format');
              }
              base64Data = parts[1];
            } else if (img.imageUrl.startsWith('http')) {
              // It's already an HTTP URL - skip upload
              console.log(`Image ${img.name} is already a URL, skipping upload`);
              uploadedImages.push({
                name: img.name,
                url: img.imageUrl,
                model: img.model
              });
              continue;
            } else {
              // Assume it's raw base64
              base64Data = img.imageUrl;
            }
            
            // Use Deno's native base64 decoder instead of atob()
            try {
              // Remove any whitespace that might cause issues
              base64Data = base64Data.replace(/\s/g, '');
              
              // Decode using Deno's built-in decoder
              const binaryString = atob(base64Data);
              buffer = new Uint8Array(binaryString.length);
              for (let i = 0; i < binaryString.length; i++) {
                buffer[i] = binaryString.charCodeAt(i);
              }
              
              console.log(`Decoded base64 data, buffer size: ${buffer.length} bytes`);
            } catch (decodeError: any) {
              console.error(`Failed to decode base64 for ${img.name}:`, decodeError);
              throw new Error(`Base64 decode failed: ${decodeError?.message || 'unknown error'}`);
            }
            
            // Generate unique filename
            const timestamp = Date.now();
            const randomStr = Math.random().toString(36).substring(7);
            const filename = `${user.id}/${timestamp}-${randomStr}.png`;
            
            console.log(`Uploading to Storage: ${filename}`);
            
            // Upload to Storage with retry logic
            let uploadAttempts = 0;
            const maxAttempts = 2;
            let uploadError: any = null;
            
            while (uploadAttempts < maxAttempts) {
              const { data: uploadData, error: attemptError } = await supabase.storage
                .from('generated-images')
                .upload(filename, buffer, {
                  contentType: 'image/png',
                  cacheControl: '3600',
                  upsert: false
                });
              
              if (!attemptError) {
                uploadError = null;
                break;
              }
              
              uploadError = attemptError;
              uploadAttempts++;
              console.error(`Storage upload attempt ${uploadAttempts} failed for ${img.name}:`, attemptError);
              
              if (uploadAttempts < maxAttempts) {
                // Wait a bit before retrying
                await new Promise(resolve => setTimeout(resolve, 1000));
              }
            }
            
            if (uploadError) {
              console.error(`All upload attempts failed for ${img.name}:`, uploadError);
              throw uploadError;
            }
            
            // Get public URL
            const { data: { publicUrl } } = supabase.storage
              .from('generated-images')
              .getPublicUrl(filename);
            
            uploadedImages.push({
              name: img.name,
              url: publicUrl,
              model: img.model
            });
            
            console.log(`Successfully uploaded ${img.name} to Storage: ${publicUrl}`);
          } catch (uploadErr) {
            console.error(`Critical error processing image ${img.name}:`, uploadErr);
            // Fallback to base64 if upload fails
            uploadedImages.push({
              name: img.name,
              url: img.imageUrl,
              model: img.model
            });
            console.log(`Using base64 fallback for ${img.name}`);
          }
        }

        // Analyser toutes les variantes AVANT de les envoyer (calcul instantané des scores)
        console.log('[enhance-image] Analyzing all variants for instant scoring...');
        const variantsWithScores = await Promise.all(
          uploadedImages.map(async (img, idx) => {
            try {
              console.log(`[enhance-image] Analyzing variant ${idx + 1}/${uploadedImages.length}...`);
              
              // Convertir l'URL en base64 pour analyze-image
              let variantImageBase64: string;
              if (img.url.startsWith('data:')) {
                variantImageBase64 = img.url.split(',')[1];
              } else {
                const imageResponse = await fetch(img.url);
                const imageBlob = await imageResponse.blob();
                const imageBuffer = await imageBlob.arrayBuffer();
                variantImageBase64 = btoa(
                  new Uint8Array(imageBuffer).reduce((data, byte) => data + String.fromCharCode(byte), '')
                );
              }

              // 🔍 Détecter le Recovery Mode dans le prompt dynamique
              const hasRecoveryMode = dynamicPrompt?.includes('MODE RECOVERY ACTIVÉ') || 
                                      dynamicPrompt?.includes('RECOVERY MODE ACTIVATED') ||
                                      false;
              
              console.log(`[enhance-image] Analyzing variant ${idx + 1} - Recovery Mode: ${hasRecoveryMode}`);
              
              // Appeler analyze-image avec propagation du JWT utilisateur + Recovery Mode flag
              const { data: analysisData, error: analysisError } = await supabase.functions.invoke('analyze-image', {
                body: {
                  imageBase64: variantImageBase64,
                  originalImageBase64, // Pour la préservation d'identité
                  category,
                  subCategory,
                  derivatives: [],
                  language: language || 'fr',
                  isRecoveryMode: hasRecoveryMode // 🚀 FLAG RECOVERY MODE
                },
                headers: {
                  Authorization: userJWT // 🚀 PROPAGATION DU JWT
                }
              });

              if (analysisError) {
                console.error(`[enhance-image] Error analyzing variant ${idx + 1}:`, {
                  error: analysisError,
                  message: analysisError.message,
                  status: analysisError.context?.status,
                  statusText: analysisError.context?.statusText
                });
                return { ...img, scores: null };
              }

              console.log(`[enhance-image] Variant ${idx + 1} analyzed successfully:`, analysisData?.final_score);
              return { ...img, scores: analysisData };
              
            } catch (error) {
              console.error(`[enhance-image] Error analyzing variant ${idx + 1}:`, error);
              return { ...img, scores: null };
            }
          })
        );

        console.log('[enhance-image] All variants analyzed, scores ready');

        // Deduct credits only after successful generation and upload
        if (!isAdmin && uploadedImages.length > 0) {
          console.log(`[enhance-image] Deducting ${creditsNeeded} credits from user ${user.id}`);
          const { error: creditError } = await supabase
            .from('profiles')
            .update({ credits: profile.credits - creditsNeeded })
            .eq('id', user.id);
          
          if (creditError) {
            console.error('[enhance-image] Failed to deduct credits:', creditError);
            // Don't throw - generation succeeded, just log the issue
          } else {
            console.log(`[enhance-image] Credits deducted successfully. New balance: ${profile.credits - creditsNeeded}`);
          }
        }

        clearInterval(heartbeatTimer);
        
        // Send final result avec les scores pré-calculés
        await writer.write(encoder.encode(`data: ${JSON.stringify({ 
          type: 'complete',
          enhancedImages: variantsWithScores 
        })}\n\n`));
        
        try {
          await writer.close();
        } catch (closeErr) {
          console.error("[Stream] Error closing writer:", closeErr);
        }
        
      } catch (error: any) {
        console.error('Error in generation:', error);
        clearInterval(heartbeatTimer);
        
        // ✅ EMIT STRUCTURED ERROR EVENT
        const errorCode = error.message?.includes('IMAGE_SAFETY') ? 'IMAGE_SAFETY_BLOCKED' 
          : error.message?.includes('429') ? 'RATE_LIMIT'
          : error.message?.includes('402') ? 'PAYMENT_REQUIRED'
          : 'GENERATION_ERROR';
        
        await writer.write(encoder.encode(`data: ${JSON.stringify({ 
          type: 'error',
          code: errorCode,
          error: error.message || 'Generation failed'
        })}\n\n`));
        
        try {
          await writer.close();
        } catch (closeErr) {
          console.error("[Stream] Error closing writer after error:", closeErr);
        }
      }
    })();

    // Return SSE stream
    return new Response(stream.readable, {
      headers: {
        ...corsHeaders,
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });


  } catch (error) {
    console.error('Error in enhance-image:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
