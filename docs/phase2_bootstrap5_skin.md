# Phase 2 : socle Bootstrap 5 + skin Nodea (remplacement d'AdminLTE)

> Branche de travail : `feat/bootstrap5-skin` (base : `dev`).  
> Lire d'abord `docs/audit_adminlte_migration.md` (inventaire complet et décisions actées).  
> Scope : `structure/template/` UNIQUEMENT. Ne PAS toucher : la racine du repo (UI du générateur), `structure/*.js` et `structure/pieces/` (phase 5), `workspace/` (jamais commité).

## Objectif

Les applications générées tournent sur **Bootstrap 5.3 + jQuery 3.7**, sans `adminlte.min.css` ni `adminlte.min.js`, avec un design visuellement identique à l'actuel grâce à une feuille de skin Nodea. Les plugins tiers qui dépendent de jQuery (select2, datatables, toastr...) continuent de fonctionner pendant cette phase ; leur remplacement/montée de version est la phase 3.

## Livrables

### 1. Nouveaux vendors dans `structure/template/app/public/vendor/`

- `vendor/bootstrap/css/bootstrap.min.css` + `.css.map` (Bootstrap 5.3.x)
- `vendor/bootstrap/js/bootstrap.bundle.min.js` + `.map` (Popper inclus)
- `vendor/jquery/jquery-3.7.1.min.js` (+ map)
- `vendor/fontawesome-free/css/all.min.css` + webfonts (Font Awesome 6.x free, pour préparer la phase 3 ; garder le chemin `AdminLTE/plugins/fontawesome-free` fonctionnel tant que bundle.json ne référence que lui)

Télécharger les versions exactes depuis les CDN officiels (npm cdn jsdelivr) et commiter les fichiers.

### 2. `structure/template/_core/public/css/nodea-skin.css` (nouveau)

Reproduire le look AdminLTE 3 par-dessus Bootstrap 5, pour les classes suivantes (elles sont utilisées dans les dust, on ne change PAS le markup dans cette phase) :

- Layout global : `body.hold-transition`, `.wrapper`, `.content-wrapper`, `layout-fixed`
- Header : `.main-header` (navbar sombre style AdminLTE), `.navbar-badge`
- Sidebar : `.main-sidebar`, `sidebar-dark-primary` (fond sombre #343a40, liens clairs), `.brand-link`, `.sidebar`, `.nav-link`, `.nav-item`, états actifs, `.sidebar-collapse` (réduite en icônes), `.sidebar-mini`
- Composants : `.small-box`, `.info-box`, `.card-tools`, `.btn-tool`, `.badge-version`
- Palette : reprendre les couleurs AdminLTE par défaut (primary #007bff, sidebar #343a40, header #343a40 ou blanc selon le thème actuel `theme/nodea/css/style.css`)

S'inspirer du CSS AdminLTE 3 (sources publiques) mais écrire une version allégée ne couvrant que les classes réellement utilisées (liste dans l'audit). Le skin doit charger APRÈS bootstrap.min.css.

### 3. `structure/template/_core/public/js/nodea-layout.js` (nouveau, vanilla JS)

Réimplémenter les comportements AdminLTE utilisés :

- **Toggle sidebar** : clic sur `a[data-widget="push-menu"]` (actuellement `pushmenu`) -> bascule `sidebar-collapse` sur `body` + persistance dans `localStorage` clé `nodea_sidebar_preference` (valeurs "close"/"open", même logique que dans `main_layout.dust`)
- **Collapse cards** : `[data-card-widget="collapse"]` -> bascule `display`/`.was-collapsed` sur la `.card` parente (icône fa-minus/fa-plus)
- **Dropdowns** : laissés à Bootstrap 5 natif (`data-bs-toggle="dropdown"`), vérifier qu'aucun appel jQuery BS4 (`$('.x').dropdown()`) ne reste

### 4. Mise à jour de `structure/template/_core/public/bundle.json`

- `nodea_main_css` : remplacer `@app/public/AdminLTE/dist/css/adminlte.min.css` par `@app/public/vendor/bootstrap/css/bootstrap.min.css` puis `@core/public/css/nodea-skin.css` (le skin après bootstrap)
- `nodea_main_js` : remplacer `@app/public/AdminLTE/plugins/jquery/jquery.min.js` par `@app/public/vendor/jquery/jquery-3.7.1.min.js`, `@app/public/AdminLTE/plugins/bootstrap/js/bootstrap.bundle.min.js` par `@app/public/vendor/bootstrap/js/bootstrap.bundle.min.js`, `@app/public/AdminLTE/dist/js/adminlte.min.js` par `@core/public/js/nodea-layout.js`
- Les autres entrées (toastr, select2, summernote, inputmask, icheck, moment, datetimepicker, jsbarcode, qrcode, uuid, datatables, chart.js, jquery-ui, jszip) restent EN PLACE pour cette phase

### 5. Migration des layouts (`structure/template/app/views/`)

- `main_layout.dust` :
  - Remplacer tous les `data-toggle="dropdown"` par `data-bs-toggle="dropdown"` (et autres attributs BS4 -> BS5 : `data-display`, `data-boundary`)
  - `ml-auto` -> `ms-auto` ; badges `badge badge-warning` -> `badge text-bg-warning`
  - Vérifier la structure modal BS5 si présente (`.modal-dialog-centered`, `btn-close`)
  - Le script inline de préférence sidebar reste identique
- `login_layout.dust` :
  - Supprimer les liens vers `AdminLTE/dist/css/adminlte.min.css` et `icheck-bootstrap.min.css`
  - Charger `vendor/bootstrap/css/bootstrap.min.css` + `nodea-skin.css` + FA
  - Adapter le markup de la checkbox "se souvenir de moi" : `custom-control custom-checkbox` -> `form-check` (si présent)
- `modal.dust`, `status.dust`, `views/common/*` : renommages BS4 -> BS5 si nécessaires (`data-dismiss` -> `data-bs-dismiss`, `data-toggle="modal"` -> `data-bs-toggle="modal"`, `mr-` -> `me-`, `close` -> `btn-close`)

### 6. Renommages mécaniques dans les dust du template

Passer en revue `structure/template/_core/views/**` et `structure/template/app/views/**` et appliquer le mapping BS4 -> BS5 (voir tableau section 3 de l'audit). Ne PAS toucher `structure/pieces/` (phase 5).

## Contraintes techniques

- Node 22 (`npm run bundle` du template doit fonctionner : `node ./_core/tools/bundler_cmd`)
- jQuery 3.7 reste chargé AVANT les plugins qui en dépendent (ordre dans bundle.json)
- Aucune référence à `AdminLTE/dist` ne doit rester dans `bundle.json` ni dans les layouts
- Ne pas supprimer le dossier `AdminLTE/plugins/` (encore référencé pour les plugins tiers)
- Les datepickers (bootstrap-datetimepicker) seront probablement cassés à ce stade : c'est ATTENDU, leur remplacement par flatpickr est la phase 4

## Critères d'acceptation

1. Une app générée démarre sur Node 22 sans erreur console liée à adminlte/bootstrap
2. `npm run bundle` s'exécute sans erreur et produit les bundles
3. Page de login + page d'accueil + une page liste + une page show + une page create : visuellement proches de l'existant (sidebar sombre, header, cards, boutons)
4. Toggle sidebar fonctionne ET persiste après rechargement (localStorage)
5. Menus déroulants navbar (notifications, utilisateur) fonctionnent
6. Collapse des cards fonctionne
7. `git grep -i "adminlte/dist"` ne retourne plus rien dans `structure/template/`

## Restitution

- Commits atomiques et commentés sur `feat/bootstrap5-skin`
- Ne PAS merger vers `dev` : ouvrir une PR vers `dev` et lister ce qui a été fait/validé/laissé en known-issue
