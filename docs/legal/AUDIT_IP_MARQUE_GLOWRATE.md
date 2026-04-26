# Audit IP — Marque « GlowRate »

**Date : 26 avril 2026 | Version 1.0**
**Étape 4 du Plan de mise en conformité légale**

---

## Contexte

L'application est commercialisée sous la marque **GlowRate** (le projet/repo s'appelle « Glow Up Genius » en interne — ce nom n'a pas vocation à être déposé). L'audit porte donc sur **GlowRate** uniquement.

---

## 1. Disponibilité du nom — Recherche préliminaire

### Recherche WebSearch effectuée
- Requête 1 : `"GlowRate" trademark INPI EUIPO 2026 photo AI app`
- Requête 2 : `"GlowRate" domain availability .com .io .app`
- Requête 3 : `"GlowRate" company brand 2025 2026`
- Requête 4 : `"Glow Rate" trademark beauty cosmetic skincare`

### Résultat
**Aucune occurrence directe de la marque « GlowRate » n'a été identifiée** ni dans les bases de données publiques accessibles via web search, ni parmi les marques actives 2025-2026 consultées (Crunchbase, Tracxn, PitchBook, Glossy).

> ⚠️ **Réserve méthodologique** : la recherche par moteur web ne se substitue **pas** à une recherche officielle dans les bases INPI (https://data.inpi.fr/) et EUIPO (https://euipo.europa.eu/eSearch/), qui doit être conduite avant tout dépôt. Cette étape est listée en P1 ci-dessous.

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
| **`glowrate.app`** | ✅ **Déjà détenu et en production** | `supabase/functions/_shared/corsHeaders.ts:13` — listé dans `PRODUCTION_ORIGINS` comme `'https://glowrate.app'` (custom domain) |
| `glowrate.com` | ⚠️ À vérifier | non-confirmé par audit web |
| `glowrate.io` | ⚠️ À vérifier | non-confirmé par audit web |
| `glowrate.fr` | ⚠️ À vérifier | non-confirmé par audit web |

### Recommandation
- Conserver `glowrate.app` comme domaine principal (déjà actif, signal SaaS moderne)
- **Sécuriser au minimum** `glowrate.com` (typosquatting protection) et `glowrate.fr` (juridiction française) avant mise en marché commerciale

---

## 4. Stratégie de dépôt recommandée

### Classes de Nice à viser (système international)
| Classe | Couvre |
|--------|--------|
| **Classe 9** | Logiciels téléchargeables, applications mobiles, plateformes IA |
| **Classe 42** | Services SaaS, hébergement de logiciels, IA en tant que service |
| **Classe 41** *(optionnel)* | Services de divertissement, contenu généré (si extension future) |

### Périmètre géographique recommandé
1. **EUIPO** (marque UE — 27 pays) — ~850 € pour 1 classe + 50 € par classe additionnelle
2. **INPI France** (priorité nationale Paris-CCI) — ~190 € pour 1 classe
3. *(Optionnel)* **USPTO US** — si déploiement marché US (~250-350 $ par classe)

### Coût total estimé (Phase 1 dépôt)
- EUIPO 2 classes : ~900 €
- INPI 1 classe (FR) : ~190 €
- **Total ≈ 1 100 € HT** pour couvrir UE + France

---

## 5. Aucun conflit majeur ⇒ pas de propositions alternatives

> Le plan utilisateur prévoyait que **« si un conflit est détecté, propose 3 alternatives de noms aussi percutants »**.
>
> Aucun conflit direct n'ayant été détecté à ce stade, **aucune proposition alternative n'est nécessaire**. Cette section reste en réserve dans l'éventualité où la recherche INPI/EUIPO officielle (P1) révèlerait un dépôt antérieur bloquant.

### Plan B — alternatives en cas de blocage post-recherche officielle
Si une marque antérieure « GlowRate » ou phonétiquement très proche apparaît à l'INPI/EUIPO en classe 9/42, voici 3 pistes pré-réfléchies :

| Alternative | Justification | Domaine cible |
|-------------|---------------|---------------|
| **GlowMeter** | « rate »→« meter » : conserve le concept de mesure, sonorité distinctive | glowmeter.app |
| **GlowGrade** | « grade » évoque la notation, plus institutionnel | glowgrade.app |
| **GlowQuant** | clin d'œil au système Quantum Scoring interne ; marque tech différenciante | glowquant.app |

**Recommandation forte** : valider l'audit officiel (P1.6 — vérification INPI/EUIPO directe) **avant** toute action de dépôt ou de rebranding.

---

## 6. Actions à mener

| Priorité | Action | Effort | Coût indicatif |
|----------|--------|--------|----------------|
| **P0** (immédiat) | Sécuriser `glowrate.com` + `glowrate.fr` (typosquatting) | 30 min | ~30 €/an |
| **P1** (court terme) | Recherche officielle INPI (https://data.inpi.fr/) | 1h | gratuit |
| **P1** (court terme) | Recherche officielle EUIPO (https://euipo.europa.eu/eSearch/) | 1h | gratuit |
| **P1** (court terme) | Recherche EUIPO AI early-screening tool (lancé 2025) | 30 min | gratuit |
| **P2** (avant mise en marché) | Dépôt EUIPO classes 9 + 42 | 1-2 mois | ~900 € |
| **P2** (avant mise en marché) | Dépôt INPI France classe 9 | 1 mois | ~190 € |

---

## 7. Sources

- [EUIPO AI early-screening tool (lancement 2025)](https://www.euipo.europa.eu/en/news/euipo-launches-new-ai-powered-tool-to-screen-trade-marks-before-filing)
- [EUIPO eSearch plus](https://euipo.europa.eu/eSearch/) *(à utiliser pour la vérification officielle)*
- [INPI France Data](https://data.inpi.fr/) *(à utiliser pour la vérification officielle)*
- [Glow Recipe (marque voisine cosmétique, ~300M$ CA)](https://www.businessoffashion.com/articles/beauty/exclusive-glow-recipe-launches-skincare-based-makeup-with-its-dewy-flush-blush/)
- [Glow Brands (holding US health/beauty)](https://glowbrands.com/)
- Code de référence interne : `supabase/functions/_shared/corsHeaders.ts:13` confirmant `glowrate.app` comme domaine custom production
