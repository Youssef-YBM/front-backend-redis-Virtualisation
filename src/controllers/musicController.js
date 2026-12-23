// Contrôleur : s'occupe uniquement de HTTP.
// Il lit la requête, appelle le service, puis choisit le code et le format de la réponse.
// L'affichage n'est plus fait ici : le front (dossier public/) consomme ces réponses JSON.
const { UnknownProviderError } = require('../services/MusicService');

// Code HTTP selon l'erreur : 400 = demande invalide, 502 = source externe indisponible
const statusOf = (err) => (err instanceof UnknownProviderError ? 400 : 502);

class MusicController {
  constructor(musicService) {
    this.musicService = musicService;
  }

  // GET /api/songs?provider=... : renvoie le Top 10 en JSON
  // (fonction fléchée pour garder "this" quand Express l'appelle)
  getSongs = async (req, res) => {
    try {
      res.json(await this.musicService.getTopSongs(req.query.provider));
    } catch (err) {
      res.status(statusOf(err)).json({ error: err.message, disponibles: err.available });
    }
  };

  // GET /api/providers : sources disponibles et source par défaut (pour le menu du front)
  getProviders = (req, res) => {
    res.json({
      providers: this.musicService.providerNames(),
      default: this.musicService.resolveName(),
    });
  };
}

module.exports = MusicController;
