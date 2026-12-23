# Phase 2 - Correctifs round 3 (finitions design)

> Retour du 3e test de Fabio : "ça commence à être pas mal du tout". Reste 4 points de finition, tous identifiés.

## 1. Badge de version sans couleur (navbar)

**Symptôme** : le span version a pour classes `badge navbar-badge text-bg-version` et n'a plus sa couleur.
**Cause** : le shim traduit `badge badge-X` -> `badge text-bg-X` pour TOUTES les classes, y compris les classes custom. `badge-version` (classe Nodea stylée dans `_core/public/css/nodea.css` et `theme/nodea/css/style.css` avec `background-color: var(--theme-color-secondary)`) a donc été renommée en `text-bg-version` (classe inexistante).
**Fix** : dans le shim de `nodea-layout.js`, restreindre la traduction `badge-X` -> `text-bg-X` aux seuls modificateurs de couleur BS4 connus : primary, secondary, success, danger, warning, info, light, dark. Ne JAMAIS renommer les autres classes. `badge-version` doit rester intacte et retrouver son style.

## 2. Tables : bordure extérieure perdue

**Fix** : dans `nodea-skin.css`, restaurer la bordure extérieure des tables, gris très clair comme les inputs :

```css
.table {
  border: 1px solid var(--bs-border-color, #dee2e6);
}
```

Vérifier le rendu avec DataTables (les tables de listes sont rendues par DataTables, wrapper inclus) et sur les tables simples des pages show.

## 3. Inputs readonly des pages "show" : design grisé

**Symptôme** : les inputs readonly des pages show ont le même design que les inputs éditables.
**Fix** : dans `nodea-skin.css`, appliquer le look BS4 (fond gris clair) aux champs non éditables, avec une spécificité qui gagne sur le CSS AdminLTE vendored :

```css
.form-control[readonly],
.form-control:disabled,
select[readonly],
select:disabled,
textarea[readonly],
textarea:disabled {
  background-color: #e9ecef;
  opacity: 1;
}
```

## 4. Select2 multiple readonly (pages show) : tout gris, illisible

**Symptôme** : sur les pages show, un sélecteur multiple (select2 disabled/readonly) a le fond gris ET les éléments sélectionnés (`.select2-selection__choice`) également gris.
**Fix** : dans `nodea-skin.css`, cohérent avec le point 3 : conteneur gris clair (comme un input readonly), mais éléments sélectionnés lisibles (fond blanc + bordure gris clair). Adapter les sélecteurs au thème select2 vendored (ex. `.select2-container--bootstrap-5 .select2-selection--multiple`), en ciblant l'état disabled/readonly du select d'origine (sur les pages show le select est `disabled`).

## Critères de re-validation

1. Badge de version dans la navbar : couleur de thème restaurée
2. Tables de liste (DataTables) et tables simples : bordure extérieure gris très clair
3. Pages show : inputs readonly gris clair, distincts des inputs éditables
4. Page show avec select multiple : fond gris clair, "pills" des valeurs sélectionnées lisibles (fond blanc)
5. Non-régression : treeviews, input-groups, fil d'ariane, persistance sidebar, login, badges colorés standard (notifications)
6. Rappel : `npm run bundle all` dans `structure/template/` avant de générer l'app de test
