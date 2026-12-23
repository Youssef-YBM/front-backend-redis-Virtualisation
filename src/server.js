const path = require('path');
const express = require('express');
const RedisCache = require('./cache/RedisCache');
const ProviderRegistry = require('./providers/ProviderRegistry');
const ItunesProvider = require('./providers/ItunesProvider');
const SpotifyProvider = require('./providers/SpotifyProvider');
const { MusicService } = require('./services/MusicService');
const MusicController = require('./controllers/musicController');

// Assemblage de l'application : chaque couche reçoit celle dont elle dépend
const cache = new RedisCache(); // cache partagé dans le conteneur redis
cache.connect();

// Sources de chansons disponibles (pour en ajouter une : l'ajouter ici)
const registry = new ProviderRegistry([new ItunesProvider({ cache }), new SpotifyProvider({ cache })]);
const musicService = new MusicService(registry); // logique métier
const musicController = new MusicController(musicService); // HTTP

const app = express();

// Front : fichiers statiques (index.html, app.js, style.css) servis par le même conteneur
app.use(express.static(path.join(__dirname, '..', 'public')));

// Back : API JSON. Express appelle la méthode du contrôleur (callback) à chaque requête GET
app.get('/api/songs', musicController.getSongs); // Top 10
app.get('/api/providers', musicController.getProviders); // liste des sources

// Port du conteneur (relié au port de la machine dans docker-compose.yml)
app.listen(3000, () => console.log('App disponible sur le port 3000'));

// Arrêt rapide avec "docker compose down" : Docker envoie le signal SIGTERM
process.on('SIGTERM', () => process.exit(0));
