// Front : s'exécute dans le navigateur et appelle l'API du back avec fetch.
// Les chemins sont relatifs (/api/...) : front et back sont servis par le même conteneur.

// Crée un élément HTML ; textContent protège contre l'injection de HTML
function el(tag, text) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  return node;
}

// Menu des sources : la source choisie en gras, les autres sont des liens ?provider=
function afficherMenu(providers, current) {
  const menu = document.getElementById('menu');
  menu.replaceChildren();
  // callback de forEach : appelé pour chaque nom de source
  providers.forEach((name, i) => {
    if (i > 0) menu.append(' | ');
    if (name === current) {
      menu.append(el('b', name));
    } else {
      const lien = el('a', name);
      lien.href = `?provider=${encodeURIComponent(name)}`;
      menu.append(lien);
    }
  });
}

// Une ligne de tableau par chanson
function afficherChansons(songs) {
  const lignes = document.getElementById('lignes');
  // callback de map : transforme chaque chanson en ligne <tr>
  lignes.replaceChildren(
    ...songs.map((s) => {
      const tr = el('tr');
      const image = el('td');
      if (s.image) {
        const img = el('img');
        Object.assign(img, { src: s.image, alt: '', width: 50, height: 50 });
        image.append(img);
      }
      const titre = el('td');
      const lien = el('a', s.title);
      Object.assign(lien, { href: s.url ?? '#', target: '_blank', rel: 'noopener' });
      titre.append(lien);
      tr.append(el('td', s.rank), image, titre, el('td', s.artist));
      return tr;
    })
  );
  document.getElementById('table').hidden = false;
}

function afficherErreur(message) {
  const erreur = document.getElementById('erreur');
  erreur.textContent = `Chansons indisponibles : ${message}`;
  erreur.hidden = false;
}

// 1. liste des sources  2. Top 10 de la source choisie
async function main() {
  try {
    const { providers, default: defaut } = await (await fetch('/api/providers')).json();
    const current = new URLSearchParams(location.search).get('provider') || defaut;
    afficherMenu(providers, current);

    const response = await fetch(`/api/songs?provider=${encodeURIComponent(current)}`);
    const data = await response.json();
    if (!response.ok) throw new Error(data.error); // 400 ou 502 renvoyé par le back
    afficherChansons(data);
  } catch (err) {
    afficherErreur(err.message);
  }
}

main();
