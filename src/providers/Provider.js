// Classe abstraite : définit le contrat commun et gère le cache (stocké dans Redis).
// Une sous-classe n'a qu'à implémenter fetchTopSongs().
class Provider {
  // cache : objet avec get(key) et set(key, value, ttl) (ici RedisCache)
  constructor(name, { cache, ttlSeconds = 600 } = {}) {
    if (new.target === Provider) {
      throw new TypeError('Provider est une classe abstraite');
    }
    this.name = name;
    this.cache = cache;
    this.ttlSeconds = ttlSeconds; // 10 minutes
    this.key = `top10:${name}`; // clé Redis, ex. "top10:itunes"
  }

  // Méthode publique : renvoie le cache s'il est récent, sinon interroge la source
  async getTopSongs() {
    // 1. cache valide ? Redis supprime la clé tout seul après ttlSeconds
    const cached = await this.cache.get(this.key);
    if (cached) return cached;

    try {
      // 2. sinon, appel à la source externe
      const songs = await this.fetchTopSongs();
      // affiche dans la console uniquement les titres (pas toute la réponse)
      console.log(`[${this.name}] Top 10 : ${songs.map((s) => s.title).join(' | ')}`);
      await this.cache.set(this.key, songs, this.ttlSeconds); // valable 10 min
      await this.cache.set(`${this.key}:secours`, songs); // copie sans expiration
      return songs;
    } catch (err) {
      // 3. source en panne : ancienne liste en secours, si elle existe
      console.error(`[${this.name}] ${err.message}`);
      const backup = await this.cache.get(`${this.key}:secours`);
      if (backup) return backup;
      throw err;
    }
  }

  // À redéfinir dans chaque provider
  async fetchTopSongs() {
    throw new Error('fetchTopSongs() doit être implémentée');
  }
}

module.exports = Provider;
