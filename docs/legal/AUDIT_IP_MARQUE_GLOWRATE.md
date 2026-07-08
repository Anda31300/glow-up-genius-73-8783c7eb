# Audit IP — Marque « GlowRate » (Portugal)

**Date : 26 avril 2026 | Version 1.1 — Juridiction Portugal**
**Étape 4 du Plan de mise en conformité légale**

---

## Contexte

L'application est commercialisée sous la marque **GlowRate** (le projet/repo s'appelle « Glow Up Genius » en interne — ce nom n'a pas vocation à être déposé). L'audit porte donc sur **GlowRate** uniquement, opéré par **Antoni D'Acampora** (personne physique établie au Portugal — structure juridique à constituer ; abertura de atividade non encore effectuée à la date de mise à jour).

---

## 1. Disponibilité du nom — Recherche préliminaire

### Recherche WebSearch effectuée
- Requête 1 : `"GlowRate" trademark INPI EUIPO 2026 photo AI app`
- Requête 2 : `"GlowRate" domain availability .com .io .app`
- Requête 3 : `"GlowRate" company brand 2025 2026`
- Requête 4 : `"Glow Rate" trademark beauty cosmetic skincare`

### Résultat
**Aucune occurrence directe de la marque « GlowRate » n'a été identifiée** ni dans les bases de données publiques accessibles via web search, ni parmi les marques actives 2025-2026 consultées (Crunchbase, Tracxn, PitchBook, Glossy).

> ⚠️ **Réserve méthodologique** : la recherche par moteur web ne se substitue **pas** à une recherche officielle dans les bases **INPI Portugal** (https://inpi.justica.gov.pt/) et **EUIPO** (https://euipo.europa.eu/eSearch/), qui doit être conduite avant tout dépôt. Cette étape est listée en P1 ci-dessous.

---

## 2. Marques voisines à surveiller (risque de confusion)

| Marque tierce | Secteur | Niveau de proximité | Observation |
|---------------|---------|---------------------|-------------|
| **Glow Recipe** | Cosmétique skincare premium (~300 M$ CA) | 🟠 Moyen | Phonétique proche ; secteur **différent** (cosmétique vs SaaS IA) — distinguabilité OK si dépôt ciblé classes 9 + 42 |
| **Glo Skin Beauty** | Cosmétique mineral makeup | 🟢 Faible | Phonétique différente |
| **Glow Brands** | Holding multi-marques health/beauty (Kentucky US) | 🟢 Faible | Pas de produit IA / SaaS |
| **Glow Hub Beauty** | Cosmétique vegan UK | 🟢 Faible | Secteur différent |
| **Glow (Israeli cyber)** | Cybersecurity stealth startup | 🟠 Moyen | Tech mais secteur radicalement différent |
| **GlowUp** | Plusieurs apps existantes (recherche image-by-image) | 🟠 Moyen | Famille « Glow Up » saturée — d'où le choix « GlowRate » qui se distancie via le suffixe |

**Conclusion** : pas de collision directe identifiée pour l'usage SaaS / application photo IA. La distinction « GlowRate » par rapport au champ saturé « Glow Up » est un choix de nommage défendable.

---

## 3. Disponibilité des domaines

### État vérifié (preuve dans le code)
| Domaine | État | Source de preuve |
|---------|------|------------------|
| **`glowrate.io`** | ✅ **Domaine canonique en production** | `supabase/functions/_shared/corsHeaders.ts:13-14` (`https://glowrate.io` + `www`), `supabase/config.toml` (site_url), `index.html` (canonical/OG), `src/App.tsx:81` (BASE_URL + JSON-LD) |
| `glowrate.app` | ⚠️ Ancien domaine (migré le 2026-06-18) | plus aucune référence en code actif ; conserver le renouvellement + redirection 301 vers `.io` recommandés |
| `glowrate.com` | ⚠️ À vérifier | non-confirmé par audit web |
| `glowrate.pt` | ⚠️ À vérifier | non-confirmé par audit web — **prioritaire** comme domaine national PT |

### Recommandation
- **`glowrate.io` est le domaine canonique unique** (production, SEO, emails, checkout)
- Maintenir `glowrate.app` uniquement comme redirection 301 vers `.io` (protection des anciens liens)
- **Sécuriser au minimum** `glowrate.com` (typosquatting protection) et `glowrate.pt` (juridiction portugaise) avant mise en marché commerciale

---

## 4. Stratégie de dépôt recommandée

### Classes de Nice à viser (système international)
| Classe | Couvre |
|--------|--------|
| **Classe 9** | Logiciels téléchargeables, applications mobiles, plateformes IA |
| **Classe 42** | Services SaaS, hébergement de logiciels, IA en tant que service |
| **Classe 41** *(optionnel)* | Services de divertissement, contenu généré (si extension future) |

### Périmètre géographique recommandé
1. **EUIPO** (marque UE — 27 pays incluant Portugal) — ~850 € pour 1 classe + 50 € par classe additionnelle. **Recommandé en priorité** car couvre directement le Portugal et les 26 autres États membres dans une seule procédure.
2. **INPI Portugal** (Instituto Nacional da Propriedade Industrial) — https://inpi.justica.gov.pt/ — ~150-200 € pour 1 classe. Optionnel si EUIPO déjà déposé (la marque UE protège déjà le Portugal). Utile uniquement pour priorité nationale ou pour bloquer un usage local si la marque UE est contestée.
3. *(Optionnel)* **USPTO US** — si déploiement marché US (~250-350 $ par classe)

### Coût total estimé (Phase 1 dépôt)
- **EUIPO 2 classes** : ~900 € → **couvre Portugal + 26 autres pays UE en une procédure**
- INPI Portugal 1 classe (optionnel doublon national) : ~200 €
- **Total minimal recommandé ≈ 900 € HT** (EUIPO seul) — protège tout le marché européen y compris Portugal
- **Total renforcé ≈ 1 100 € HT** (EUIPO + INPI Portugal) — utile uniquement si stratégie de défense locale spécifique

---

## 5. Aucun conflit majeur ⇒ pas de propositions alternatives

> Le plan utilisateur prévoyait que **« si un conflit est détecté, propose 3 alternatives de noms aussi percutants »**.
>
> Aucun conflit direct n'ayant été détecté à ce stade, **aucune proposition alternative n'est nécessaire**. Cette section reste en réserve dans l'éventualité où la recherche INPI Portugal/EUIPO officielle (P1) révèlerait un dépôt antérieur bloquant.

### Plan B — alternatives en cas de blocage post-recherche officielle
Si une marque antérieure « GlowRate » ou phonétiquement très proche apparaît à l'INPI Portugal/EUIPO en classe 9/42, voici 3 pistes pré-réfléchies :

| Alternative | Justification | Domaine cible |
|-------------|---------------|---------------|
| **GlowMeter** | « rate »→« meter » : conserve le concept de mesure, sonorité distinctive | glowmeter.app |
| **GlowGrade** | « grade » évoque la notation, plus institutionnel | glowgrade.app |
| **GlowQuant** | clin d'œil au système Quantum Scoring interne ; marque tech différenciante | glowquant.app |

**Recommandation forte** : valider l'audit officiel (P1.6 — vérification INPI Portugal/EUIPO directe) **avant** toute action de dépôt ou de rebranding.

---

## 6. Actions à mener

| Priorité | Action | Effort | Coût indicatif |
|----------|--------|--------|----------------|
| **P0** (immédiat) | Sécuriser `glowrate.com` + `glowrate.pt` (typosquatting) | 30 min | ~30-50 €/an |
| **P1** (court terme) | Recherche officielle INPI Portugal (https://inpi.justica.gov.pt/) | 1h | gratuit |
| **P1** (court terme) | Recherche officielle EUIPO (https://euipo.europa.eu/eSearch/) | 1h | gratuit |
| **P1** (court terme) | Recherche EUIPO AI early-screening tool (lancé 2025) | 30 min | gratuit |
| **P2** (avant mise en marché) | Dépôt EUIPO classes 9 + 42 (couvre Portugal + 26 pays UE) | 1-2 mois | ~900 € |
| **P2** (optionnel) | Dépôt INPI Portugal classe 9 (doublon national si stratégie défensive) | 1 mois | ~200 € |

---

## 7. Sources

- [EUIPO AI early-screening tool (lancement 2025)](https://www.euipo.europa.eu/en/news/euipo-launches-new-ai-powered-tool-to-screen-trade-marks-before-filing)
- [EUIPO eSearch plus](https://euipo.europa.eu/eSearch/) *(à utiliser pour la vérification officielle)*
- [INPI Portugal — Instituto Nacional da Propriedade Industrial](https://inpi.justica.gov.pt/) *(autorité nationale portugaise pour la propriété industrielle)*
- [Glow Recipe (marque voisine cosmétique, ~300M$ CA)](https://www.businessoffashion.com/articles/beauty/exclusive-glow-recipe-launches-skincare-based-makeup-with-its-dewy-flush-blush/)
- [Glow Brands (holding US health/beauty)](https://glowbrands.com/)
- Code de référence interne : `supabase/functions/_shared/corsHeaders.ts:13-14` confirmant `glowrate.io` (+ `www.glowrate.io`) comme domaine custom production
