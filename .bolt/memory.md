# Project memory

## Product intent & audience

- **Sidq.** (anciennement "Barakah Finance" / "Barakah Workspace") — web app de finances personnelles islamiques, interface en français.
- Fonctions clés : dashboard (solde total, Zakat estimée à 2,5 %, nombre de transactions), formulaire d'ajout de revenus/dépenses (persisté en localStorage), liste de transactions (cartes ou tableau), bouton de réinitialisation globale avec confirmation.
- Sans backend : persistance navigateur (localStorage) et utilisabilité immédiate attendues.
- Zakat fixée à 2,5 % du solde ; revenus en vert, dépenses en rouge dans la liste.

## Brand personality & voice

- Ton premium, sobre, digne de confiance — finance "halal". Copy d'interface en français (ex. "Solde Total", "Réinitialiser").
- Branding : nom affiché **"Sidq."** (avec point), appliqué partout — balise `<title>`/head, sidebar desktop, barre et menu coulissant mobile, nom du fichier d'export de données.

## Visual design & UX direction

- Thème sombre premium : fond zinc-950, accents emerald-500.
- Layouts épurés ; cartes de stats (solde, Zakat, nombre de transactions) ; transactions codées par icône/couleur (vert revenu, rouge dépense).
- Entièrement responsive ; actions destructives (réinitialisation) passent par une étape de confirmation.

## Decisions, constraints & rationale

- Stack : Vite + React + Tailwind CSS + lucide-react ; alias `@/` pour les imports (cf. `.bolt/prompt` ; pas de libs UI/icônes supplémentaires).
- État persisté en localStorage ; le reset vide le stockage après confirmation utilisateur.
- Renommage complet de "Barakah Workspace" en "Sidq." effectué dans toute l'interface (title, sidebar, mobile, export) ; build vérifié sans erreur.

## Open questions & assumptions

- Zakat supposée calculée à plat sur le solde total à 2,5 % (nisab, types d'actifs, année hijri non traités).
- Devise non spécifiée (formatage générique/français supposé) ; pas de sélecteur de devise.
- Catégories, filtres, édition/suppression de transactions individuelles non implémentés — périmètre futur possible.
- Pas d'authentification ni de synchronisation multi-appareils (localStorage uniquement).