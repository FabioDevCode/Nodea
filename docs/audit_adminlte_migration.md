# Audit : migration "sortie d'AdminLTE" des applications générées

> Branche : `feat/audit-baseline` (base : `dev`).  
> Objectif : supprimer AdminLTE, moment et iCheck du client des apps générées, monter sur Bootstrap 5 et jQuery 3.7, **en conservant le design actuel**. Scope : `structure/template/` + les fichiers de génération. L'UI du générateur (racine) est **hors scope** pour l'instant.

## 1. Décisions actées

| Sujet | Décision |
|---|---|
| Socle CSS | Bootstrap 5.3 + feuille de skin Nodea reproduisant le look AdminLTE actuel |
| Socle JS | jQuery 3.7 (conservé) + mini `nodea-layout.js` vanilla pour les comportements AdminLTE |
| Dates | moment -> **dayjs** (déjà présent côté serveur et en plugin client) |
| Date/time picker | bootstrap-datetimepicker -> **flatpickr** (léger, sans jQuery) |
| Selects enrichis | select2 -> **Tom Select** (sans jQuery, API programmatique complète) |
| Checkboxes | iCheck -> **form-check natif BS5** + CSS custom "flat blue" |
| UI du générateur (racine du repo) | Hors scope, chantier ultérieur |

## 2. Inventaire actuel

### 2.1 Assets clients (manifest : `structure/template/_core/public/bundle.json`)

Bundles : `nodea_main_css`, `nodea_main_js`, `nodea_module_js`, `nodea_datatable_css`, `nodea_datatable_js`.

| Composant | Version | Source | Destination |
|---|---|---|---|
| AdminLTE | 3.x (BS4 inclus, adminlte.min.css = 1,4 Mo) | `app/public/AdminLTE/dist` | Supprimé, remplacé par skin Nodea |
| jQuery | vendored AdminLTE | `AdminLTE/plugins/jquery` | jQuery 3.7 |
| Bootstrap 4 | bundle AdminLTE | `AdminLTE/plugins/bootstrap` | Bootstrap 5.3 |
| moment | 2.x | `app/public/js/plugins/moment` | Supprimé -> dayjs |
| dayjs | déjà présent | `app/public/js/plugins/dayjs` | Conservé |
| bootstrap-datetimepicker | BS4 + moment | `js/plugins/datetimepicker` | Supprimé -> flatpickr |
| iCheck | flat/blue | `js/plugins/icheck` | Supprimé -> form-check natif |
| select2 + theme bs4 | | `AdminLTE/plugins/select2*` | Supprimé -> Tom Select |
| DataTables 1.x + ext. bs4 | | `AdminLTE/plugins/datatables*` + doublon dans `js/plugins/datatables` | DataTables 2.x + ext. bootstrap5 |
| Summernote | variante bs4 | `AdminLTE/plugins/summernote` | Version récente BS5 |
| Font Awesome | 5 | `AdminLTE/plugins/fontawesome-free` | FA 6 |
| toastr, inputmask, jszip, jquery-ui, chart.js | | `AdminLTE/plugins/*` | À re-vendorer hors AdminLTE |

### 2.2 Layouts des apps générées (`structure/template/app/views/`)

- `main_layout.dust` : `body class="hold-transition sidebar-mini layout-fixed"`, `wrapper`, `main-header`, `data-widget="pushmenu"`, `sidebar-collapse` piloté par localStorage (`nodea_sidebar_preference`), dropdowns `data-toggle`, badges navbar.
- `login_layout.dust` : charge `icheck-bootstrap.min.css` + `adminlte.min.css` directement.
- `template.dust` (PDF puppeteer) : autonome (simplegrid), **pas d'impact**.

### 2.3 JS métier (`structure/template/_core/public/js/`)

| Fichier | moment | iCheck | datetimepicker | select2 | Notes |
|---|---|---|---|---|---|
| `nodeaForms.js` (40 Ko) | 3 | 6 | 7 | 7 | Initialisations select2, resets, `ifToggled` -> à réécrire |
| `nodeaTable.js` (33 Ko) | 1 | 5 | 0 | 0 | DataTables |
| `nodea.js` (13 Ko) | 0 | 1 | 0 | 0 | |
| `widgets.js` (13 Ko) | 0 | 0 | 0 | 0 | Chart.js |
| `coding_buttons.js`, autres | 0 | 0 | 0 | 0 | Pas d'impact |

### 2.4 Fichiers de génération (racine `structure/`)

Ces fichiers produisent les .dust des apps générées : `structure_entity.js` (18 .dust), `structure_field.js` (25), `structure_component.js` (53), `structure_ui.js` (24), `structure_module.js` (7), `structure_application.js` (4). Ils contiennent du markup BS4 : `data-toggle` (7), `form-group` (6), `ml-/mr-` (4), `badge` (3), `data-widget` (4).

Fragments de pages dans `structure/pieces/views/` : `entity/` (list, create, show, update + *_fields), `ref_entity/` (idem), `widget/` (info, lastrecords, piechart, stats), `modules/custom_module.dust`. Classes AdminLTE utilisées : `card`, `card-header`, `card-title`, `card-tools`, `btn-tool`, `data-card-widget="collapse"`, `small-box`, `info-box`, `breadcrumb`.

## 3. Breaking changes Bootstrap 4 -> 5 à traiter

| BS4 (présent dans le code) | BS5 |
|---|---|
| `data-toggle="..."` | `data-bs-toggle="..."` |
| `ml-*` / `mr-*` | `ms-*` / `me-*` |
| `form-group` | `mb-3` |
| `badge badge-warning` | `badge text-bg-warning` |
| `input-group-prepend` | supprimé (input-group direct) |
| `custom-control*` | `form-check` |
| jQuery plugins Bootstrap ($('.x').tooltip()) | API native `bootstrap.Tooltip` |
| `close` | `btn-close` |
| `no-gutters` | `g-0` |

Classes AdminLTE à re-styler dans le skin Nodea : `wrapper`, `content-wrapper`, `main-header`, `main-sidebar`, `sidebar-mini`, `layout-fixed`, `sidebar-dark-*`, `brand-link`, `nav-link`, `sidebar-collapse`, `small-box`, `info-box`, `card-tools`, `btn-tool`.

Comportements AdminLTE à réimplémenter dans `nodea-layout.js` : toggle sidebar (`pushmenu`, avec persistance localStorage existante), collapse cards (`data-card-widget`), dropdowns navbar.

## 4. Plan de migration (une branche feat/ par phase)

1. **feat/audit-baseline** (cette branche) : audit + générer une app de référence + captures d'écran de chaque type de page (login, home, list, show, create, update, widgets) comme baseline visuelle.
2. **feat/bootstrap5-skin** : BS5 + jQuery 3.7 + `nodea-skin.css` + `nodea-layout.js` ; migration de `main_layout.dust` et `login_layout.dust` ; mise à jour de `bundle.json`.
3. **feat/plugins-bs5** : DataTables 2 + bootstrap5, Tom Select (remplace select2 dans `nodeaForms.js`), Summernote BS5, FA 6, tooltips natifs.
4. **feat/drop-moment-icheck** : dayjs partout, flatpickr, checkboxes natives, suppression des dossiers `moment/`, `icheck/`, `datetimepicker/`, mise à jour de `bundle.json`.
5. **feat/generator-pieces** : reporter toutes les modifications dans `structure/*.js` et `structure/pieces/**` pour que les nouvelles apps générées sortent directement en BS5.
6. (ultérieur, hors scope) UI du générateur elle-même (racine).

## 5. Validation

- Comparaison visuelle page par page contre la baseline de la phase 1.
- Cypress (déjà configuré dans le template) : étendre les specs aux interactions (sidebar, dropdowns, modals, selects, pickers, checkboxes).
- Générer une app test après chaque phase via le générateur, puis la démarrer (Node 22) et vérifier.
