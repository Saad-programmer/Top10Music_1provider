<div align="center">

# 🎵 Top 10 Music

### Découvrez les 10 titres les plus populaires selon leur genre musical.

Une petite application web construite avec **Node.js** qui récupère un classement musical depuis une API externe et l'affiche dans une interface HTML simple.

<br/>

![Node.js](https://img.shields.io/badge/Node.js-20.x-339933?logo=node.js&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-ready-2496ED?logo=docker&logoColor=white)
![License](https://img.shields.io/badge/Dependencies-0-lightgrey)
![Interface](https://img.shields.io/badge/Interface-HTML%20%2B%20CSS-orange)

</div>

---

## 📌 Présentation

**Top 10 Music** permet de consulter les dix morceaux les plus populaires d'un classement musical, avec la possibilité de choisir un genre.

L'application interroge un fournisseur musical, récupère les informations des morceaux, puis génère une page HTML affichant leur titre, leur artiste, leur pochette et un lien vers le morceau.

Le projet utilise principalement **Deezer** pour illustrer le fonctionnement. iTunes est également disponible comme fournisseur alternatif, mais les deux suivent le même principe général : récupérer un classement, extraire les informations utiles et les afficher.

### ✨ Fonctionnalités

| Fonctionnalité | Description |
|---|---|
| 🎧 Top 10 | Affiche jusqu'à dix morceaux du classement sélectionné. |
| 🎼 Genres musicaux | Permet de filtrer le classement par genre. |
| 🖼️ Pochettes | Affiche la pochette de l'album lorsqu'elle est disponible. |
| 🔗 Liens musicaux | Chaque titre renvoie vers sa page sur le fournisseur. |
| 🔄 Actualisation | Le formulaire recharge la page avec les paramètres sélectionnés. |
| 🐳 Docker | L'application peut être exécutée dans un conteneur. |

---

## 🧰 Technologies utilisées

| Technologie | Rôle dans le projet |
|---|---|
| **Node.js 20** | Exécute le serveur JavaScript. |
| **Module `http`** | Crée le serveur HTTP sans Express. |
| **Fetch API** | Effectue les requêtes vers le fournisseur musical. |
| **JSON** | Format des données récupérées depuis Deezer. |
| **HTML / CSS** | Construit et met en forme la page affichée au navigateur. |
| **Docker** | Emballe l'application dans un conteneur léger. |
| **Alpine Linux** | Fournit une image de base légère pour le conteneur. |

> Le projet n'utilise pas Express ni de framework frontend. Le serveur HTTP, la récupération des données et la génération HTML sont réalisés directement avec les fonctionnalités natives de Node.js.

---

## 🏗️ Architecture générale

L'application suit un fonctionnement simple : le navigateur envoie une requête au serveur, le serveur récupère les données depuis Deezer, puis renvoie une page HTML.

```mermaid
flowchart TD
    A["👤 Utilisateur"] -->|"Choisit un genre"| B["🌐 Navigateur"]
    B -->|"GET /?genre=132"| C["🖥️ Serveur Node.js"]
    C --> D["🎵 Fournisseur Deezer"]
    D -->|"Réponse JSON"| C
    C -->|"Extraction des titres et artistes"| E["🧩 Génération HTML"]
    E -->|"Page HTML"| B
    B --> F["📋 Affichage du Top 10"]
```

### Les composants

| Composant | Responsabilité |
|---|---|
| Navigateur | Envoie les paramètres et affiche le résultat. |
| Serveur Node.js | Reçoit la requête HTTP et orchestre le traitement. |
| Deezer API | Fournit les données du classement musical. |
| Fonction de parsing | Transforme la réponse du fournisseur en données utilisables par l'application. |
| Générateur HTML | Construit la page et la liste des morceaux. |

---

## 🎧 Fonctionnement principal : Deezer

Deezer est le fournisseur utilisé pour expliquer le parcours principal des données.

### 1. Sélection du genre

L'application propose une liste de genres. Chaque genre est associé à un identifiant Deezer.

| Identifiant | Genre |
|---:|---|
| `0` | Tous |
| `132` | Pop |
| `116` | Rap / Hip-Hop |
| `152` | Rock |
| `113` | Dance |
| `165` | R&B |
| `129` | Jazz |
| `144` | Reggae |
| `464` | Metal |
| `85` | Alternative |

Lorsque l'utilisateur choisit un genre, le formulaire envoie une requête GET au serveur. Par exemple :

```text
http://localhost:3000/?genre=132
```

### 2. Construction de l'URL Deezer

Le serveur construit l'adresse de l'API à partir de l'identifiant du genre et de la limite de résultats :

```text
https://api.deezer.com/chart/132/tracks?limit=10
```

Dans le code, cette construction est définie dans la configuration du fournisseur :

```js
url: (genre, limit) =>
  `https://api.deezer.com/chart/${genre}/tracks?limit=${limit}`
```

- `genre` : identifiant du genre choisi.
- `limit` : nombre maximum de morceaux demandés, fixé à `10` par l'application.

### 3. Récupération et traitement des données

La fonction `fetchTop10()` effectue la requête HTTP, attend la réponse, vérifie son statut puis analyse le JSON reçu.

```mermaid
sequenceDiagram
    participant S as Serveur Node.js
    participant D as API Deezer
    S->>D: GET /chart/132/tracks?limit=10
    D-->>S: Réponse JSON
    S->>S: Vérification du statut HTTP
    S->>S: Lecture et parsing JSON
    S->>S: Extraction des 10 morceaux
```

Chaque morceau est transformé en un objet simplifié contenant uniquement les informations nécessaires à l'interface :

| Donnée | Source dans la réponse Deezer | Utilisation |
|---|---|---|
| `title` | `track.title` | Nom du morceau |
| `artist` | `track.artist.name` | Nom de l'artiste |
| `image` | `track.album.cover_medium` | Pochette de l'album |
| `link` | `track.link` | Lien vers Deezer |

Le résultat est donc une liste d'objets faciles à utiliser dans la page :

```js
{
  title: track.title,
  artist: track.artist.name,
  image: track.album.cover_medium,
  link: track.link
}
```

### 4. Affichage dans le navigateur

Une fois les données récupérées, la fonction `page()` génère le document HTML.

Pour chaque morceau, l'interface affiche :

1. Son numéro dans le classement.
2. Sa pochette, si elle est disponible.
3. Son titre sous forme de lien.
4. Le nom de son artiste.

Le titre ouvre la page correspondante dans un nouvel onglet.

```mermaid
flowchart LR
    A["Données des morceaux"] --> B["Fonction page()"]
    B --> C["Génération HTML"]
    C --> D["Liste Top 10"]
    D --> E["Affichage navigateur"]
```

---

## 🔁 Cycle complet d'une requête

Voici le parcours principal, depuis l'ouverture de l'application jusqu'à l'affichage du classement :

```mermaid
flowchart TD
    A["Requête du navigateur"] --> B["Lecture des paramètres GET"]
    B --> C["Validation du fournisseur et du genre"]
    C --> D["Appel de fetchTop10()"]
    D --> E{"Réponse valide ?"}
    E -->|"Oui"| F["Parsing des données"]
    F --> G["Construction de la page HTML"]
    E -->|"Non"| H["Préparation du message d'erreur"]
    H --> G
    G --> I["Envoi de la réponse HTTP"]
    I --> J["Affichage dans le navigateur"]
```

Le serveur utilise `async/await` afin d'attendre la réponse du fournisseur avant de construire la page. En cas d'erreur lors de la récupération des données, un message est affiché dans l'interface.

---

## 📁 Structure du projet

```text
top10-music/
│
├── server.js                    # Serveur HTTP et logique de l'application
├── Dockerfile                   # Instructions de création de l'image Docker
├── doc.md                       # Quelques commandes Docker
│
├── architecture_un_conteneur.png
├── architecture_deux_conteneurs.png
├── diagramme_classes.png
├── diagramme_composants.png
│
└── ClassDiagram.liveclass       # Configuration du diagramme de classes VS Code
```

### Fichier principal : `server.js`

| Élément | Rôle |
|---|---|
| `PROVIDERS` | Contient la configuration des fournisseurs disponibles. |
| `decode()` | Décode quelques entités HTML utilisées dans les données XML. |
| `esc()` | Échappe les caractères spéciaux avant leur insertion dans le HTML. |
| `fetchTop10()` | Récupère et transforme les morceaux du fournisseur choisi. |
| `page()` | Génère le document HTML et son interface. |
| `http.createServer()` | Crée le serveur, traite les requêtes et renvoie la page. |

---

## 🚀 Installation et lancement

### Prérequis

- [Node.js 20 ou supérieur](https://nodejs.org/)
- [Docker](https://www.docker.com/) (facultatif, pour le lancement en conteneur)
- Une connexion Internet pour accéder au fournisseur musical.

### Option 1 — Lancement avec Node.js

**1. Récupérer le projet**

```bash
git clone <URL_DU_DEPOT>
cd top10-music
```

**2. Démarrer le serveur**

```bash
node server.js
```

Le serveur utilise le port `3000` par défaut.

**3. Ouvrir l'application**

Rendez-vous à l'adresse suivante :

```text
http://localhost:3000
```

Pour utiliser un autre port :

```bash
PORT=4000 node server.js
```

L'application sera alors accessible sur `http://localhost:4000`.

### Option 2 — Lancement avec Docker

**1. Construire l'image**

À la racine du projet :

```bash
docker build -t top10-music .
```

**2. Démarrer le conteneur**

```bash
docker run -d \
  --name top10-music \
  -p 3000:3000 \
  --restart unless-stopped \
  top10-music
```

**3. Accéder à l'application**

```text
http://localhost:3000
```

**4. Vérifier l'exécution**

```bash
docker ps
docker logs top10-music
```

### Commandes Docker utiles

| Action | Commande |
|---|---|
| Arrêter | `docker stop top10-music` |
| Redémarrer | `docker start top10-music` |
| Consulter les logs | `docker logs top10-music` |
| Voir les conteneurs actifs | `docker ps` |
| Supprimer le conteneur | `docker rm -f top10-music` |
| Reconstruire l'image | `docker build -t top10-music .` |

Pour appliquer une nouvelle version du code, reconstruisez l'image puis recréez le conteneur :

```bash
docker rm -f top10-music
docker build -t top10-music .
docker run -d --name top10-music -p 3000:3000 --restart unless-stopped top10-music
```

---

## 🐳 Architecture Docker

Le `Dockerfile` utilise une image Node.js basée sur Alpine Linux. Le code du serveur est copié dans le répertoire `/app`, le port `3000` est exposé et le processus est exécuté avec l'utilisateur non privilégié `node`.

```mermaid
flowchart TD
    A["Code source : server.js"] --> B["Dockerfile"]
    B --> C["Image top10-music"]
    C --> D["Conteneur top10-music"]
    D --> E["Node.js : port 3000"]
    E --> F["Navigateur : localhost:3000"]
```

### Explication du Dockerfile

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY server.js .
ENV PORT=3000
EXPOSE 3000
USER node
CMD ["node", "server.js"]
```

| Instruction | Explication |
|---|---|
| `FROM` | Utilise l'image officielle Node.js 20 Alpine. |
| `WORKDIR` | Définit `/app` comme répertoire de travail. |
| `COPY` | Copie `server.js` dans le conteneur. |
| `ENV` | Définit le port utilisé par le serveur. |
| `EXPOSE` | Documente le port d'écoute du conteneur. |
| `USER` | Exécute le processus avec l'utilisateur `node`, plutôt qu'en root. |
| `CMD` | Lance le serveur Node.js. |

---

## 🔀 À propos du deuxième fournisseur

Le projet contient également **iTunes** comme fournisseur alternatif.

Il utilise le même principe général que Deezer :

- Construire une URL à partir du genre et du nombre de résultats.
- Récupérer la réponse du fournisseur.
- Extraire les informations utiles.
- Retourner les morceaux dans le format utilisé par l'interface.

La différence principale concerne le format des données : Deezer renvoie du **JSON**, tandis que l'API iTunes utilisée ici renvoie du **XML**.

| Point | Deezer — fournisseur principal | iTunes — alternative |
|---|---|---|
| Format de réponse | JSON | XML |
| Traitement | `JSON.parse()` | Extraction des éléments XML |
| Données finales | Titre, artiste, image, lien | Titre, artiste, image, lien |
| Affichage | Même interface | Même interface |

Le choix du fournisseur ne change donc pas le fonctionnement général de l'application ni son interface. Pour comprendre le projet, il suffit de suivre le parcours Deezer détaillé plus haut.

---

## ⚠️ Gestion des erreurs et limites

- Si le fournisseur ne répond pas correctement, le serveur récupère l'erreur et l'affiche sur la page.
- Le classement dépend des données et de la disponibilité du fournisseur externe.
- Les pochettes peuvent être absentes selon les données reçues.
- L'application affiche jusqu'à dix résultats ; le nombre réel dépend de la réponse du fournisseur.
- Le parsing XML d'iTunes est réalisé avec des expressions régulières dans l'implémentation actuelle. Il est donc volontairement simple et n'a pas la robustesse d'un véritable parseur XML.
- Aucune base de données n'est utilisée : les données sont récupérées à la demande.

---

## 🎯 Objectif pédagogique

Ce projet permet de mettre en pratique plusieurs notions essentielles du développement backend :

- Créer un serveur HTTP avec Node.js.
- Lire et valider des paramètres dans une URL.
- Consommer une API externe avec `fetch()`.
- Comprendre le fonctionnement de `async/await`.
- Lire et transformer des données JSON.
- Générer dynamiquement une page HTML.
- Gérer les erreurs d'une requête réseau.
- Conteneuriser une application avec Docker.

---

<div align="center">

### 🎵 Top 10 Music

*Une application simple pour découvrir les classements musicaux, construite avec Node.js et Docker.*

</div>
