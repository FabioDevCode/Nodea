# Phase 2 - Correctifs round 4 (toastr + transitions)

> Retour du 4e test de Fabio. Deux finitions avant validation de la phase 2.

## 1. Toastr : couleurs perdues (tout blanc/translucide)

**Symptôme** : les notifications toastr (success, info, warning, error) s'affichent toutes en blanc translucide, et au survol tout devient blanc (texte inclus).

**Cause** : dans `nodea_main_css` (bundle.json), `toastr.min.css` est chargé AVANT `bootstrap.min.css` et `nodea-adminlte.css`. Bootstrap 5 définit son propre composant `.toast` (`background-color: var(--bs-toast-bg)` = blanc translucide) qui écrase les classes de couleur de toastr (`.toast-success` etc.) dans la cascade. toastr utilise les mêmes noms de classes que le composant toast de Bootstrap.

**Fix (double sécurité)** :
1. Dans `bundle.json` (`nodea_main_css`) : déplacer `@app/public/AdminLTE/plugins/toastr/toastr.min.css` APRÈS `bootstrap.min.css` et `nodea-adminlte.css` (juste avant `nodea-skin.css`)
2. Dans `nodea-skin.css`, ajouter des surcharges explicites avec la palette toastr d'origine :

```css
/* Toastr : restaurer les couleurs d'origine (conflit avec le composant .toast Bootstrap 5) */
.toast-success { background-color: #51a351 !important; }
.toast-info    { background-color: #2f96b4 !important; }
.toast-warning { background-color: #f89406 !important; }
.toast-error   { background-color: #bd362f !important; }
#toast-container > .toast { color: #fff !important; }
```

3. Vérifier l'état hover : le texte reste lisible (blanc sur fond coloré)

## 2. Transitions CSS sur les changements d'état

**Symptôme** : le collapse/expand de la sidebar et l'ouverture des treeviews du menu latéral sont instantanés/brusques. AdminLTE 3 animait ces états.

**Fix** : dans `nodea-skin.css`, ajouter (ou compléter si le CSS AdminLTE vendored les fournit déjà, vérifier avant d'ajouter) :

```css
/* Sidebar : transition fluide largeur/marge (comme AdminLTE 3) */
.main-sidebar,
.main-sidebar .brand-link {
  transition: width 0.3s ease-in-out;
}
.layout-fixed .content-wrapper {
  transition: margin-left 0.3s ease-in-out;
}

/* Treeviews du menu latéral : petite animation à l'ouverture */
@keyframes nodea-fade-in {
  from { opacity: 0; transform: translateY(-8%); }
  to   { opacity: 1; transform: none; }
}
.sidebar li.menu-open > .nav-treeview {
  animation: nodea-fade-in 0.25s ease;
}
```

- Durées courtes (250-300ms), easing doux, pas d'effet spectaculaire
- Vérifier que la fermeture du treeview reste fonctionnelle (l'animation ne joue qu'à l'ouverture, la fermeture instantanée est acceptable)
- Optionnel si simple : même esprit pour le collapse des cards (mais sans casser le `display: none` du `.was-collapsed` : ne pas tenter de transitionner `display`, éventuellement une animation au ré-affichage du `.card-body`)

## Critères de re-validation

1. Un toastr success/info/warning/error de chaque type : couleur d'origine, texte blanc lisible, y compris au survol
2. Collapse/expand de la sidebar : animé (~300ms), pas de saut
3. Ouverture des sous-menus latéraux : petite animation fluide
4. Non-régression : badge version, bordures tables, inputs readonly, pills select2, treeviews, fil d'ariane, persistance sidebar, login
5. Rappel : `npm run bundle all` dans `structure/template/` avant de générer l'app de test
