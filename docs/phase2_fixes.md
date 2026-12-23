# Phase 2 - Correctifs après test local

> Suite du test local de Fabio : après `npm run bundle all`, le design est cassé.  
> Cause racine : le `nodea-skin.css` écrit à la main (524 lignes) est une approximation trop légère du CSS AdminLTE (1,4 Mo), et le markup encore BS4 généré par le générateur (phases 5 non faites) utilise des attributs `data-toggle` que Bootstrap 5 ignore.

## Symptômes constatés

1. `nav.main-header` passe DERRIÈRE `aside.main-sidebar` (z-index/chevauchement mal gérés par le skin)
2. Les menus déroulants du menu latéral (cards "workflows" etc.) s'affichent tout dépliés (collapse BS4 `data-toggle` ignoré par BS5)
3. Design des inputs cassé (utilitaires BS4 supprimés en BS5 : `.form-inline`, `.btn-default`...)

## Correctif 1 (principal) : remplacer le skin par le VRAI CSS de composants AdminLTE 3

Abandonner l'approche "skin réécrit à la main". Produire `_core/public/css/nodea-adminlte.css` : le CSS AdminLTE 3.2 complet (composants uniquement, SANS Bootstrap), compilé une fois puis commité comme vendor (même logique que bootstrap.min.css, pas de build ajouté au repo).

Méthode (dans un environnement de dev temporaire, pas commité dans le repo) :

```bash
npm pack admin-lte@3.2.0        # source SCSS AdminLTE
npm pack bootstrap@4.6.2        # variables/mixins BS4 (aucune CSS générée par variables seules)
npx sass build/adminlte-components.scss _core/public/css/nodea-adminlte.css --no-source-map
```

où `adminlte-components.scss` importe : `bootstrap/scss/functions`, `bootstrap/scss/variables`, `bootstrap/scss/mixins` (variables uniquement, PAS `bootstrap.scss` complet), puis les partiels AdminLTE (`variables`, `mixins`, `main-header`, `main-sidebar`, `sidebar-mini`, `brand`, `nav-sidebar`, `control-sidebar`, `dropdown`, `cards`, `small-box`, `info-box`, `buttons`, `forms`, `progress-bars`, `login-page`, `miscellaneous`, `print`... tout sauf bootstrap lui-même).

- Vérifier que le fichier produit contient bien les règles `.main-header`, `.main-sidebar`, `.sidebar-light-primary`, `.brand-link`, `.nav-sidebar`, `.small-box`, `.info-box`, `.btn-default`, `.form-inline` (AdminLTE définit ces deux derniers lui-même)
- Conserver l'en-tête de licence MIT AdminLTE en commentaire en tête de fichier
- `nodea-skin.css` est conservé mais réduit aux surcharges Nodea spécifiques (palette, `.badge-version`, ajustements du thème nodea) ; il charge APRÈS `nodea-adminlte.css`
- `bundle.json` (`nodea_main_css`) : ordre = `vendor/bootstrap/css/bootstrap.min.css` -> `@core/public/css/nodea-adminlte.css` -> `@core/public/css/nodea-skin.css` -> suite inchangée

## Correctif 2 : shim de compat markup BS4 -> BS5 (pont jusqu'à la phase 5)

Le générateur produit encore du markup BS4 (`structure/pieces/`, phases 5). Ajouter dans `nodea-layout.js` un shim qui traduit à la volée, au chargement ET pour le contenu injecté dynamiquement :

- `data-toggle="collapse|dropdown|modal|tab"` -> `data-bs-toggle=...`
- `data-target` -> `data-bs-target`
- `data-dismiss="modal"` -> `data-bs-dismiss="modal"`
- `data-ride` -> `data-bs-ride`

Implémentation : une passe sur `document` au DOMContentLoaded + un `MutationObserver` (ou une fonction exposée `window.nodeaCompat()` appelée après chaque injection AJAX de dust) qui réécrit les attributs sur les nouveaux noeuds. Objectif : les collapses du menu latéral et les dropdowns des pages générées refonctionnent sans toucher au générateur.

## Correctif 3 : nettoyages mineurs

- Supprimer les commentaires HTML obsolètes (`<!-- Bootstrap 4 -->`, `<!-- AdminLTE App -->`) dans `api_documentation.dust`
- Vérifier le select de modules dans la sidebar (`.form-inline .input-group`) : rendu correct sous BS5

## Note importante pour les tests (à documenter)

Les dossiers `bundle/` sont gitignorés : le générateur copie dans chaque nouvelle app les bundles présents LOCALEMENT dans `structure/template/_core/public/bundle/`. Après tout changement de bundle.json ou de CSS/JS sourcé, TOUJOURS relancer `npm run bundle all` dans `structure/template/` AVANT de générer une app de test, sinon l'app testée embarque des bundles périmés.

## Critères de re-validation

1. `npm run bundle all` dans `structure/template/` PUIS générer une app de test fraîche
2. `nav.main-header` visible au-dessus de la sidebar, bouton collapse (hamburger) visible et cliquable
3. Menus déroulants du menu latéral (administration/workflows) repliés par défaut, dépliables
4. Inputs, boutons (`btn-default`), select de modules : rendu AdminLTE
5. Toggle sidebar + persistance, dropdowns navbar, collapse cards : toujours OK
6. Page de login : look conservé
7. Console sans erreur bloquante (datepickers cassés restent attendus jusqu'à la phase 4)
