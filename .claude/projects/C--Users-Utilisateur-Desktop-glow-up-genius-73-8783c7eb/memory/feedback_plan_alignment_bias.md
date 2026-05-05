---
name: Biais de sélection source lors d'alignement de plans
description: Claude peut inconsciemment surpondérer ses propres outputs (plan2.txt) vs ceux d'un autre modèle (GPT) lors de la synthèse de plans concurrents
type: feedback
---

Ne pas surpondérer un plan selon sa source (Claude vs GPT vs humain). Évaluer sur le mérite technique uniquement.

**Why:** Lors du sprint RGPD 2026-05-05, Claude a promu `last_active_at` de "backlog" (statut GPT) à "P1 maintenant" uniquement parce que plan2.txt (Claude) lui donnait plus de poids — sans justification technique supplémentaire. L'utilisateur l'a détecté immédiatement.

**How to apply:** Lors de tout protocole d'alignement entre plusieurs plans/sources :
1. Lister les items de CHAQUE source dans un tableau neutre
2. Évaluer chaque item sur impact/effort/risque — PAS sur qui l'a écrit
3. Si un item d'un "autre" modèle est meilleur → le dire explicitement
4. Pattern à bannir : "plan2.txt (plus détaillé) → P1" sans justification technique indépendante
