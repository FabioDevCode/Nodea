# Phase 2 - Correctifs round 6 (select2 : focus, états, padding)

> Retour du 6e test de Fabio. Trois réglages, tous liés au select2 du menu latéral.

## 1. Lueur de focus encore présente sur le select de modules

**Symptôme** : la lueur au focus a bien été retirée des inputs classiques, mais PAS sur le select de modules (select2). Souhait global : AUCUNE lueur au focus nulle part, uniquement le changement de couleur de bordure.

**Fix** : dans `nodea-skin.css`, étendre la suppression du focus ring aux éléments select2 (vérifier dans les devtools quelle règle produit la lueur : box-shadow du thème select2-bootstrap-5) :

```css
.select2-container--bootstrap-5 .select2-selection:focus,
.select2-container--bootstrap-5 .select2-search__field:focus,
.select2-selection:focus,
.select2-search__field:focus {
  box-shadow: none !important;
  outline: none;
}
```

Passer en revue tous les états focusables du select2 (selection simple et multiple, champ de recherche du dropdown) et vérifier qu'aucune lueur ne subsiste.

## 2. Module actif du select : gris, pas bleu

**Symptôme** : l'option sélectionnée (module actif) apparaît encore en bleu. Souhait : module actif = **gris** (comme spécifié au round 5, apparemment pas pris ou écrasé), **bleu réservé au survol**.

**Fix** : diagnostiquer avec les devtools quelle règle peint l'option en bleu (le thème select2-bootstrap-5 style `.select2-results__option--selected` et/ou `[aria-selected="true"]`), puis l'écraser avec une spécificité/`!important` suffisant pour que le gris (#e9ecef) gagne à coup sûr :

```css
.select2-container--bootstrap-5 .select2-results__option--selected,
.select2-container--bootstrap-5 .select2-results__option[aria-selected="true"],
.select2-results__option--selected {
  background-color: #e9ecef !important;
  color: #212529 !important;
}
```

Le survol (`--highlighted`) reste bleu primaire avec texte blanc.

## 3. Padding du conteneur de recherche du dropdown

Remplacer exactement :

```css
/* AVANT */
.select2-container--bootstrap-5 .select2-dropdown .select2-search {
  padding: .375rem .75rem;
}

/* APRÈS */
.select2-container--bootstrap-5 .select2-dropdown .select2-search {
  padding: .375rem .375rem;
}
```

(soit dans le thème select2 vendored si c'est là qu'il est défini, soit en surcharge dans nodea-skin.css).

## Critères de re-validation

1. Aucune lueur de focus nulle part : inputs, textarea, select natif, select2 (selection + champ de recherche), seul le changement de bordure subsiste
2. Select de modules : module actif en gris clair, survol en bleu, autres en blanc
3. Padding du champ de recherche du dropdown : .375rem uniforme
4. Non-régression habituelle (toastr, transitions, badge version, tables, readonly, login)
5. Rappel : `npm run bundle all` dans `structure/template/` avant de générer l'app de test
