ATELIER VALIHA — GUIDE SIMPLE POUR MODIFIER ET METTRE LE SITE EN LIGNE
=======================================================================

Ce site est une page vitrine statique : pas de base de données, pas de
programme à installer, pas de compte à créer pour qu'il fonctionne.
Il suffit d'envoyer les fichiers sur un hébergement (GitHub Pages est
expliqué plus bas, c'est gratuit).


1. CE QUE CONTIENT LE DOSSIER
-----------------------------

index.html            La page : structure, textes de secours, référencement.
styles.css            L'apparence : couleurs, polices, tailles, mise en page.
script.js             Le fonctionnement : chargement de data.json, menu
                      mobile, formulaire de devis.
data.json             TOUT LE CONTENU MODIFIABLE (textes, prix, projets,
                      coordonnées, questions du formulaire).
README.txt            Ce guide.
.nojekyll             Fichier vide utile à GitHub Pages. Ne pas supprimer.
assets/favicon.svg    Petite icône affichée dans l'onglet du navigateur.
assets/images/        Les 6 photos du site, au format .webp.


2. MODIFIER LE CONTENU (LE PLUS IMPORTANT)
------------------------------------------

Ouvrez le fichier « data.json » avec le Bloc-notes de Windows
(clic droit > Ouvrir avec > Bloc-notes). N'utilisez pas Word.
Enregistrez toujours en UTF-8 pour conserver les accents.

Règles à respecter, sans exception :
- Tous les textes sont entourés de guillemets DROITS : "comme ceci".
  N'utilisez pas les guillemets courbes “ ”.
- Chaque ligne se termine par une virgule, SAUF la dernière d'un bloc.
- Ne supprimez pas les accolades { }, les crochets [ ] ni les deux-points.
- Ne modifiez pas les noms situés à gauche des deux-points
  (par exemple "title", "price", "email") : ce sont les étiquettes
  que le site utilise pour retrouver l'information.
- Pour ajouter un projet, copiez un bloc { ... } entier, collez-le à la
  suite du précédent, séparez-les par une virgule et donnez-lui un
  nouvel "id" unique (par exemple "projet-5").
- Après enregistrement, rechargez la page avec Ctrl + F5.

Où trouver quoi dans data.json :

meta
  title, description ....... titre et description pour Google
  email .................... adresse qui reçoit les demandes de devis
  phone, phoneHref ......... numéro affiché (0383433529) et lien
                             d'appel (tel:+261383433529)
  hours .................... horaires affichés
  zone, city ............... zone d'intervention et ville

hero
  title + titleAccent ...... le grand slogan d'accueil
  subtitle, primaryCta ..... texte d'accueil et bouton principal
  image, detailImage ....... les deux photos d'accueil

services.items
  Les 3 pôles de savoir-faire (cuisine, dressing, mobilier pro).
  Chaque bloc contient : title, description, points (liste de 3),
  priceLabel, price, priceNote et cta (texte du bouton).
  Le site est prévu pour TROIS services : ne pas en ajouter un 4e.

projects.items
  Les 4 réalisations. Chaque bloc contient : category, location, title,
  wood (essence), finish (finition), description, budget, image,
  imageAlt (description de la photo pour les malvoyants), imageWidth
  et imageHeight (dimensions réelles de la photo en pixels), layout
  ("wide" pour une grande image, "narrow" pour une image verticale).

projects.testimonials
  Les deux avis clients : quote (texte entre guillemets), name, place.

process.steps
  Les 3 étapes de la méthode : Prise de mesure, Plan & Devis,
  Fabrication & Pose. Chaque étape a un titre et un texte.

contact
  zoneTitle, zoneText, areas (villes/quartiers desservis), puis
  form (textes des champs, liste projectTypes des types de projet).

footer
  tagline (phrase de présentation), legal (mention de droits),
  credit (crédit photo).

IMPORTANT : les 4 réalisations, les deux avis et les prix sont des
exemples de démonstration. Remplacez-les par vos vraies informations
(et vos vraies photos) avant de communiquer publiquement sur le site.

Numéro et e-mail : ils sont lus dans data.json pour l'affichage normal.
Ils sont aussi recopiés dans index.html (contenu de secours et données
pour Google). Si vous changez de numéro ou d'adresse e-mail, faites
aussi « Rechercher / Remplacer » dans index.html, ou demandez à une
personne qui sait modifier un fichier HTML.


3. REMPLACER LES PHOTOS
-----------------------

Les 6 photos actuelles sont des photos d'illustration téléchargées sur
Pexels et Unsplash. Elles ne montrent PAS de vrais chantiers Atelier
Valiha : elles servent uniquement à présenter la mise en page.

Format attendu : .webp (léger, moins de 200 Ko si possible).
Le plus simple : remplacez chaque fichier par le vôtre en gardant
EXACTEMENT le même nom et les mêmes proportions.

  Nom du fichier                        Taille conseillée    Usage
  hero-cuisine.webp                     1000 x 1250          Grande photo d'accueil
  hero-atelier.webp                     640 x 800            Photo artisan (détail)
  realisation-cuisine.webp              1280 x 960           Réalisation 1 (paysage)
  realisation-dressing.webp             1000 x 1250          Réalisation 2 (portrait)
  realisation-bibliotheque.webp         900 x 1125           Réalisation 3 (portrait)
  realisation-bureaux.webp              1400 x 1050          Réalisation 4 (paysage)

Dans le dossier assets/images, écrasez l'ancien fichier par le nouveau
(ou supprimez l'ancien puis déposez le nouveau avec le même nom).
Si vous changez de nom ou de dimensions, mettez à jour dans data.json :
- le chemin "image" (ex. : "assets/images/mon-projet.webp") ;
- "imageWidth" et "imageHeight" avec les dimensions réelles en pixels ;
- "imageAlt" avec une description honnête de la photo.
Pour la photo d'accueil, le chemin se trouve dans hero.image et
hero.detailImage. Pensez aussi à mettre à jour index.html (texte de
secours) si vous changez de nom de fichier.

Les fichiers doivent rester en minuscules, sans espaces ni accents.
Exemple correct : assets/images/realisation-cuisine.webp


4. LE FORMULAIRE DE DEVIS : COMMENT ÇA MARCHE
---------------------------------------------

Ce site n'a pas de serveur : le formulaire ne stocke rien et n'envoie
rien tout seul. Quand le visiteur clique sur « Préparer mon e-mail » :
- le site vérifie les champs obligatoires (nom, type de projet,
  quartier, message) ;
- il prépare un e-mail lisible pour contact@atelier-valiha.mg ;
- la messagerie du visiteur s'ouvre avec le message déjà écrit ;
- le visiteur n'a plus qu'à cliquer sur « Envoyer » dans sa messagerie.

Le téléphone est facultatif. La mention « Réponse sous 24h » est
affichée sous le bouton.

Si la messagerie du visiteur ne s'ouvre pas (aucune application e-mail
configurée sur son téléphone ou son ordinateur), un lien « Rouvrir mon
e-mail » apparaît, ainsi que le numéro 0383433529 et l'adresse e-mail.
Le visiteur peut alors vous contacter directement.

Pour changer l'adresse qui reçoit les demandes : modifiez "email"
dans la partie meta de data.json (et dans index.html si vous voulez
que le contenu de secours reste identique).

Si vous souhaitez plus tard un formulaire qui envoie les messages sans
ouvrir de messagerie, il faudra passer par un service externe
(par exemple Formspree ou Netlify Forms). Ce n'est pas indispensable
pour démarrer.


5. VOIR LE SITE SUR VOTRE ORDINATEUR
------------------------------------

En double-cliquant sur index.html, le site s'affiche mais un bandeau
« Contenu allégé » apparaît presque toujours. Ce n'est PAS un bug :
par sécurité, les navigateurs interdisent à une page ouverte depuis le
disque dur (adresse commençant par file://) de lire data.json. Le site
montre alors son contenu de secours et reste utilisable.

Pour voir la version complète avant la mise en ligne, deux solutions :
- Le plus simple : mettre le site en ligne sur GitHub Pages (partie 6)
  puis ouvrir l'adresse obtenue.
- Si Python est installé sur l'ordinateur : ouvrez une invite de
  commande dans le dossier du site, tapez
      python -m http.server 8000
  puis ouvrez http://localhost:8000 dans le navigateur.
  (Vous pouvez aussi utiliser l'extension « Live Server » de Visual
  Studio Code si vous l'avez déjà.)


6. METTRE LE SITE EN LIGNE AVEC GITHUB PAGES (GRATUIT)
-------------------------------------------------------

Vous n'avez pas besoin de connaître Git ni la programmation : tout se
fait par glisser-déposer dans le navigateur.

Étape 1 — Créer un compte sur https://github.com (gratuit).

Étape 2 — Cliquer sur « + » en haut à droite, puis « New repository ».
  - Repository name : atelier-valiha
  - Visibilité : Public
  - Cliquer sur « Create repository ».

Étape 3 — Dans la page du dépôt, cliquer sur « uploading an existing
file » (ou « Add file » > « Upload files »).
  - Glisser TOUT le contenu du dossier atelier-valiha :
    index.html, styles.css, script.js, data.json, README.txt,
    .nojekyll et le dossier assets (avec ses images).
  - Important : index.html doit se trouver à la racine du dépôt,
    pas dans un sous-dossier.
  - En bas de page, cliquer sur « Commit changes ».

Étape 4 — Cliquer sur l'onglet « Settings » (Paramètres) du dépôt,
puis sur « Pages » dans le menu de gauche.
  - Sous « Build and deployment » : Source = « Deploy from a branch ».
  - Branch : « main », dossier : « / (root) ».
  - Cliquer sur « Save ».

Étape 5 — Attendre 2 à 5 minutes, puis ouvrir :
      https://VOTRE-NOM-GITHUB.github.io/atelier-valiha/
  (remplacez VOTRE-NOM-GITHUB par votre identifiant GitHub).
  Le bandeau « Contenu allégé » doit avoir disparu : le site lit
  maintenant data.json normalement.

Étape 6 — Pour modifier le site plus tard : modifiez vos fichiers sur
votre ordinateur, puis renvoyez-les sur GitHub avec « Add file » >
« Upload files » (les fichiers de même nom sont remplacés). Attendez
1 à 2 minutes, puis rechargez la page avec Ctrl + F5.

Règles d'or pour que tout continue de fonctionner :
- respectez les majuscules/minuscules des noms de fichiers ;
- ne renommez pas index.html, styles.css, script.js ni data.json ;
- ne déplacez pas le dossier assets ;
- si Windows masque le fichier .nojekyll, ce n'est pas grave : le site
  fonctionne quand même sans lui. Pour le recréer sur GitHub :
  « Add file » > « Create new file », nom « .nojekyll », ne rien
  écrire, puis « Commit changes ».

Plus tard, si vous achetez un nom de domaine (par exemple
atelier-valiha.mg), GitHub Pages permet de le brancher : Settings >
Pages > Custom domain. Ce n'est pas nécessaire pour commencer.


7. EN CAS DE PROBLÈME
---------------------

Le bandeau « Contenu allégé » s'affiche en ligne :
  data.json est introuvable ou contient une erreur d'écriture.
  Vérifiez les virgules, les guillemets droits et les accolades.
  Pour trouver l'erreur : copiez le contenu de data.json sur
  https://jsonlint.com et cliquez sur « Validate JSON ».
  La ligne indiquée vous montre l'endroit à corriger. Enregistrez en
  UTF-8, renvoyez data.json sur GitHub, puis rechargez avec Ctrl + F5.

Une photo ne s'affiche pas :
  Vérifiez le nom exact (minuscules, tirets, extension .webp) et le
  chemin dans data.json : "assets/images/nom-du-fichier.webp".

Le menu ne s'ouvre pas sur téléphone :
  Rechargez la page (parfois l'ancien script est encore en mémoire).
  Sur ordinateur, le menu est remplacé par les liens affichés dans
  l'en-tête : c'est normal.

Le bouton du formulaire n'ouvre rien :
  C'est souvent qu'aucune messagerie n'est configurée sur l'appareil.
  Cliquez sur « Rouvrir mon e-mail » ou utilisez le numéro et l'adresse
  affichés juste à côté.

Pour voir le détail technique d'une erreur : appuyez sur F12 dans le
navigateur, puis ouvrez l'onglet « Console ». Une ligne rouge
commençant par [Atelier Valiha] explique le problème de data.json.


8. CRÉDITS ET DROITS DES PHOTOS (PHOTOS D'ILLUSTRATION)
-------------------------------------------------------

Les photos actuelles proviennent de Pexels et Unsplash, sous leurs
licences respectives (utilisation gratuite, y compris commerciale,
sans attribution obligatoire ; ne pas revendre la photo telle quelle).
Elles sont fournies ici comme placeholders (photos de remplacement) :

  hero-cuisine.webp             Pexels — photo n° 36777558
  hero-atelier.webp             Pexels — photo n° 30907888
  realisation-cuisine.webp      Unsplash — photo-1622372738946-62e02505feb3
  realisation-dressing.webp     Pexels — photo n° 7045314
  realisation-bibliotheque.webp Unsplash — photo-1597072689227-8882273e8f6a
  realisation-bureaux.webp      Pexels — photo n° 24245782

Remplacez-les par vos propres photos de chantiers dès que possible :
c'est plus crédible et cela évite toute confusion.


9. PETITE CHECKLIST AVANT DE COMMUNIQUER SUR LE SITE
-----------------------------------------------------

[ ] Numéro 0383433529, e-mail et horaires vérifiés.
[ ] Prix indicatifs et notes de prix relus et validés.
[ ] 4 réalisations remplacées par de vrais projets et de vraies photos.
[ ] Avis clients réels et autorisation d'utiliser les noms/prénoms.
[ ] Photos compressées en .webp, pas trop lourdes (idéal < 200 Ko).
[ ] Test du clic sur le numéro depuis un téléphone.
[ ] Test du formulaire : le message arrive bien sur contact@atelier-valiha.mg.
[ ] Site ouvert sur téléphone et sur ordinateur via l'adresse GitHub Pages.
[ ] Bandeau « Contenu allégé » absent en ligne.


Bon courage et bonne mise en ligne !
