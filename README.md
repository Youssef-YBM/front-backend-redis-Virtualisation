# Front, back et Redis avec Docker Compose

**Auteur :** ERRAMI YOUSSEF
**Formation :** ILISI 2 – Virtualisation (2026)

## Description

Application web qui affiche les dix premières chansons d'un classement musical.
Elle reprend le TP1 (un seul conteneur) et ajoute :

- un **front** séparé (HTML, CSS, JavaScript) qui appelle l'API du back avec `fetch` ;
- un **cache Redis** dans son propre conteneur, utilisé par la classe `Provider` ;
- **Docker Compose** et un **réseau bridge** (`top10-net`) pour relier les conteneurs.

| Conteneur | Image | Rôle | Port publié |
|-----------|-------|------|-------------|
| `app` | `top10-app` (Dockerfile) | Front (`public/`) et back (API `/api`) | 3000 |
| `redis` | `redis:7-alpine` | Cache des classements (10 min) | aucun |

Le back joint Redis par son nom de service (`redis://redis:6379`), résolu par le
DNS du réseau bridge. Redis n'est pas accessible depuis la machine.

## Providers

Chaque provider hérite de la classe abstraite `Provider`, qui gère le cache Redis,
et redéfinit uniquement `fetchTopSongs()`.

| Provider | Source | État |
|----------|--------|------|
| `itunes` (par défaut) | Flux XML du classement iTunes | Fonctionnel |
| `spotify` | API Web de Spotify | En cours de développement |

Le provider Spotify nécessite des clés d'API (`SPOTIFY_CLIENT_ID`,
`SPOTIFY_CLIENT_SECRET`) et n'est pas encore validé.

## Structure

```
.
├── docker-compose.yml          Services app et redis, réseau bridge top10-net
├── Dockerfile                  Image du conteneur app (front + back)
├── package.json
├── docs/                       Diagrammes PlantUML (classes, séquence, composants)
├── public/                     Front : index.html, app.js, style.css
├── src/
│   ├── server.js               Point d'entrée : sert le front et déclare les routes
│   ├── controllers/            musicController.js (HTTP)
│   ├── services/               MusicService.js (logique métier)
│   ├── cache/                  RedisCache.js (accès à Redis)
│   └── providers/              Provider, ItunesProvider, SpotifyProvider,
│                               ProviderRegistry, Song
└── rapport.tex                 Rapport du TP
```

## Exécution

Prérequis : Docker Desktop démarré, Node.js et npm.

```bash
npm run dev     # docker compose up --build
npm run stop    # docker compose down
```

Page web : <http://localhost:3000> — API : <http://localhost:3000/api/songs>,
<http://localhost:3000/api/providers>

Le paramètre `?provider=` choisit la source. Pour utiliser un autre port sur la
machine : `$env:PORT=3100; npm run dev` (PowerShell) ou `PORT=3100 npm run dev` (bash).
