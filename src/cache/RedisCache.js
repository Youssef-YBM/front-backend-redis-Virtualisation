const { createClient } = require('redis');

// Cache partagé, stocké dans le conteneur Redis.
// Sur le réseau bridge de Compose, "redis" est le nom du service : Docker le résout en adresse IP.
class RedisCache {
  constructor(url = process.env.REDIS_URL || 'redis://localhost:6379') {
    this.client = createClient({
      url,
      disableOfflineQueue: true, // Redis absent : la commande échoue tout de suite au lieu d'attendre
    });
    // callback appelé à chaque erreur de connexion (le client se reconnecte seul)
    this.client.on('error', (err) => console.error(`[redis] ${err.message}`));
  }

  // Connexion au démarrage, sans bloquer le serveur si Redis n'est pas encore prêt
  connect() {
    this.client
      .connect()
      .then(() => console.log('[redis] connecté'))
      .catch((err) => console.error(`[redis] ${err.message}`));
  }

  // Lit une valeur (texte JSON → objet). null si absente ou si Redis est indisponible
  async get(key) {
    try {
      const value = await this.client.get(key);
      return value ? JSON.parse(value) : null;
    } catch (err) {
      console.error(`[redis] lecture impossible : ${err.message}`);
      return null;
    }
  }

  // Écrit une valeur (objet → texte JSON) ; ttlSeconds : durée de vie, sinon pas d'expiration
  async set(key, value, ttlSeconds) {
    try {
      await this.client.set(key, JSON.stringify(value), ttlSeconds ? { EX: ttlSeconds } : {});
    } catch (err) {
      console.error(`[redis] écriture impossible : ${err.message}`);
    }
  }
}

module.exports = RedisCache;
