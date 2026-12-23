# Phase 2 - Correctifs round 2 (après 2e test local)

> Retour du 2e test de Fabio. Le socle (vrai CSS AdminLTE 3) est bon : design des cards/boutons revenu. Restent 4 problèmes identifiés, chacun avec sa cause racine.

## Problème 1 : les sous-menus du menu latéral ne s'ouvrent pas au clic

**Cause** : le menu latéral est un arbre AdminLTE (`<li class="nav-item">` > `<a class="nav-link">` + `<ul class="nav nav-treeview">`), cf. `structure/pieces/administration/views/layout_m_administration.dust`. C'était le **widget Treeview d'adminlte.min.js** qui gérait l'ouverture (classes `.menu-is-opening`/`.menu-open` sur le `li`). Il n'est pas réimplémenté dans `nodea-layout.js`.

**Fix** : ajouter le widget Treeview dans `nodea-layout.js` :
- Écouteur délégué sur document : clic sur un `a.nav-link` dont le `li.nav-item` parent contient un `ul.nav-treeview`
- Ouverture : ajouter `.menu-is-opening` puis `.menu-open` sur le `li` ; fermeture : retirer les deux (le CSS AdminLTE vendored gère l'affichage/animation de `.nav-treeview`)
- Accordéon (comportement AdminLTE par défaut) : fermer les `li.menu-open` frères au même niveau
- `event.preventDefault()` sur ces liens (href="#")

## Problème 2 : input-groups avec icône moches

**Cause** : le markup généré par le générateur (phase 5 non faite) utilise la structure BS4 `<div class="input-group-prepend"><span class="input-group-text">...</span></div>`, supprimée en BS5 (où `.input-group-text` se place directement dans `.input-group`).

**Fix** : étendre le shim de compat (`nodea-layout.js`) au niveau des **classes et de la structure DOM**, pas seulement les attributs data-* :
- Déballer (unwrap) `.input-group-prepend` et `.input-group-append` : déplacer leurs enfants à leur place dans le `.input-group` parent, puis supprimer le wrapper
- Renommages de classes BS4 -> BS5 : `float-right`/`float-sm-right` -> `float-end`/`float-sm-end`, `float-left` -> `float-start`, `ml-*` -> `ms-*`, `mr-*` -> `me-*`, `pl-*` -> `ps-*`, `pr-*` -> `pe-*`, `text-right` -> `text-end`, `text-left` -> `text-start`, `form-group` -> `mb-3`, `badge badge-X` -> `badge text-bg-X`
- Toujours appliqué au chargement ET au contenu injecté (MutationObserver existant)

## Problème 3 : fil d'ariane mal positionné (content-header)

**Cause** : `<ol class="breadcrumb float-sm-right">` : `float-sm-right` est un utilitaire BS4 supprimé en BS5. Couvert par le fix 2 (renommage `float-sm-right` -> `float-sm-end`). Vérifier le rendu : titre à gauche, breadcrumb à droite.

## Problème 4 : la sidebar se re-plie à chaque changement de page

**Cause probable (à vérifier)** : double branchement du handler du hamburger. Si le listener est attaché deux fois (init direct + re-init via le MutationObserver du shim, ou attachement par élément répété), chaque clic toggle deux fois : la classe finit correcte visuellement mais `localStorage` reçoit la mauvaise valeur ('close' au lieu d'open'), et la page suivante lit 'close' -> sidebar pliée.

**Fix** :
- Diagnostiquer : après avoir OUVERT la sidebar, `localStorage.getItem('nodea_sidebar_preference')` doit valoir 'open'. S'il vaut 'close', double-binding confirmé
- Refactorer : un seul écouteur **délégué** sur document pour le toggle sidebar (pas d'attachement par élément), idempotent
- Le MutationObserver ne doit pas re-déclencher l'init des listeners (filtrer les mutations sur addedNodes uniquement, ne pas observer les changements d'attributs de body)

## Problème 5 (bonus, interim) : design select2 du module-select

Le select de modules utilise select2 + theme bootstrap4. En attendant la phase 3 (remplacement par Tom Select), vendorer le thème select2 bootstrap 5 (`select2-bootstrap-5-theme` sur npm) et remplacer `select2-bootstrap4-theme/select2-bootstrap4.min.css` dans `bundle.json` et `api_documentation.dust`. Marqué interim : la phase 3 supprimera select2.

## Critères de re-validation

1. Menus latéraux (workflows, utilisateurs, etc.) : s'ouvrent au clic, se referment, accordéon entre frères
2. Input-group avec icône : rendu AdminLTE (icône dans un cadre fusionné à gauche de l'input)
3. content-header : titre à gauche, fil d'ariane à droite
4. Sidebar : ouverte, navigation entre pages -> RESTE ouverte (vérifier localStorage = 'open')
5. Select de modules : rendu propre
6. Non-régression : hamburger, collapse cards, dropdowns navbar, page de login, tabs des fiches entité (data-toggle="pill" générés -> shim -> data-bs-toggle)
7. Rappel : `npm run bundle all` dans `structure/template/` avant de générer l'app de test
