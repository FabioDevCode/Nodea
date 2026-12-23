# Phase 2 - Correctifs round 5 (micro-réglages CSS)

> Retour du 5e test de Fabio. Quatre réglages visuels fins, tous dans nodea-skin.css (ou surcharges du thème select2 vendored).

## 1. Focus des inputs : supprimer la lueur, garder le changement de bordure

**Symptôme** : au focus d'un input, un gros contour bleu clair (focus ring) apparaît. Souhaité : pas de lueur, uniquement le changement de couleur de la bordure (comportement AdminLTE 3).

**Fix** : dans `nodea-skin.css` :

```css
/* Focus inputs : pas de lueur Bootstrap 5, juste la bordure (look AdminLTE 3) */
.form-control:focus,
.form-select:focus,
select:focus,
textarea:focus {
  box-shadow: none;
}
```

(Laisser Bootstrap gérer le changement de `border-color` au focus, qui est déjà en place.)

## 2. Select de modules (select2) : états de la liste déroulante

**Souhaité** :
- option survolée : fond **bleu** (couleur primaire), texte blanc
- options non survolées : fond **blanc**
- option sélectionnée (module actif) : fond **gris clair** (subtil, ex. #e9ecef), pas le bleu plein actuel du thème select2-bs5

**Fix** : surcharges dans `nodea-skin.css`, adaptées aux classes du thème select2 vendored (ex. `.select2-container--bootstrap-5`) :

```css
/* Option sélectionnée : gris clair discret au lieu du bleu plein */
.select2-container--bootstrap-5 .select2-results__option--selected,
.select2-results__option--selected {
  background-color: #e9ecef !important;
  color: #212529 !important;
}

/* Option survolée : bleu primaire */
.select2-container--bootstrap-5 .select2-results__option--highlighted,
.select2-results__option--highlighted {
  background-color: var(--nodea-primary, #007bff) !important;
  color: #fff !important;
}
```

(Ajuster les sélecteurs exacts selon le DOM réel rendu par le thème select2 vendored.)

## 3. Navbar (main-header) : padding horizontal manquant

**Symptôme** : la nav du haut a 8px de padding en haut/bas mais aucun à gauche/droite.

**Fix** : dans `nodea-skin.css` :

```css
.main-header.navbar,
nav.main-header {
  padding-left: 8px;
  padding-right: 8px;
}
```

(8px pour correspondre au padding vertical existant ; vérifier que le bouton hamburger reste bien positionné.)

## 4. Champ de recherche du select de modules : padding latéral

**Symptôme** : l'input de recherche dans le dropdown du select de modules a un padding de 6px haut/bas et 12px gauche/droite. Souhaité : 6px partout.

**Fix** : dans `nodea-skin.css`, cibler le champ de recherche du dropdown select2 (ex. `.select2-search--dropdown .select2-search__field`, adapter au thème vendored) :

```css
.select2-container--bootstrap-5 .select2-search--dropdown .select2-search__field,
.select2-search--dropdown .select2-search__field {
  padding: 6px !important;
}
```

## Critères de re-validation

1. Focus sur un input : bordure qui change de couleur, AUCUNE lueur/contour bleu clair
2. Select de modules : ouverture -> module actif en gris clair, survol d'une option -> elle passe en bleu et les autres restent blanches
3. Navbar : padding 8px visible à gauche et à droite
4. Champ de recherche du select : padding 6px uniforme
5. Non-régression : toastr colorés, transitions sidebar/treeviews, badge version, tables, readonly, pills select2, login
6. Rappel : `npm run bundle all` dans `structure/template/` avant de générer l'app de test
