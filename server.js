const http = require('http');

const PORT = process.env.PORT || 3000;

const PROVIDERS = {
  deezer: {
    label: 'Deezer (JSON)',
    genres: { 0: 'Tous', 132: 'Pop', 116: 'Rap / Hip-Hop', 152: 'Rock', 113: 'Dance', 165: 'R&B', 129: 'Jazz', 144: 'Reggae', 464: 'Metal', 85: 'Alternative' },
    url: (g, n) => `https://api.deezer.com/chart/${g}/tracks?limit=${n}`,
    parse: (txt) => JSON.parse(txt).data.map((t) => ({
      title: t.title, artist: t.artist.name, image: t.album.cover_medium, link: t.link,
    })),
  },
  itunes: {
    label: 'iTunes (XML)',
    genres: { 0: 'Tous', 14: 'Pop', 18: 'Hip-Hop / Rap', 21: 'Rock', 17: 'Dance', 15: 'R&B / Soul', 2: 'Blues', 11: 'Jazz', 12: 'Latin', 20: 'Alternative' },
    url: (g, n) => `https://itunes.apple.com/us/rss/topsongs/limit=${n}${g != 0 ? `/genre=${g}` : ''}/xml`,
    parse: (txt) => txt.split('<entry>').slice(1).map((e) => {
      const m = (re) => (e.match(re) || [])[1] || '';
      const imgs = [...e.matchAll(/<im:image[^>]*>([^<]*)<\/im:image>/g)].map((x) => x[1]);
      return {
        title: decode(m(/<im:name>([^<]*)<\/im:name>/)),
        artist: decode(m(/<im:artist[^>]*>([^<]*)<\/im:artist>/)),
        image: imgs[imgs.length - 1] || '',
        link: decode(m(/<link[^>]*rel="alternate"[^>]*href="([^"]*)"/)),
      };
    }),
  },
};

const decode = (s) => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'");
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// async/await : await attend la fin de l'appel réseau avant de poursuivre.
async function fetchTop10(provider, genre) {
  const p = PROVIDERS[provider];
  const res = await fetch(p.url(genre, 10), { headers: { 'User-Agent': 'top10-music/1.0' } });
  if (!res.ok) throw new Error(`Le fournisseur a répondu ${res.status}`);
  // await attend aussi la lecture du contenu textuel de la réponse.
  return p.parse(await res.text()).slice(0, 10);
}

function page(provider, genre, tracks, error) {
  const opts = (obj, sel) => Object.entries(obj).map(([k, v]) => `<option value="${esc(k)}"${String(k) === String(sel) ? ' selected' : ''}>${esc(v)}</option>`).join('');
  const list = tracks
    ? `<ol>${tracks.map((t) => `<li>${t.image ? `<img src="${esc(t.image)}" alt="">` : ''}<div><a href="${esc(t.link)}" target="_blank" rel="noopener">${esc(t.title)}</a><br><small>${esc(t.artist)}</small></div></li>`).join('')}</ol>`
    : '';
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Top 10 Music</title>
<style>
body{font-family:system-ui,sans-serif;max-width:640px;margin:2rem auto;padding:0 1rem;background:#111;color:#eee}
form{display:flex;gap:.5rem;flex-wrap:wrap;margin-bottom:1.5rem}
select,button{padding:.5rem;border-radius:6px;border:1px solid #444;background:#222;color:#eee}
ol{padding:0;list-style:none;counter-reset:n}
li{counter-increment:n;display:flex;gap:1rem;align-items:center;padding:.5rem;border-bottom:1px solid #333}
li::before{content:counter(n);font-size:1.4rem;width:1.8rem;color:#f5a623}
img{width:56px;height:56px;border-radius:6px}a{color:#8cf;text-decoration:none}.err{color:#f66}
</style></head><body>
<h1>🎵 Top 10 Music</h1>
<form method="GET" action="/">
  <select name="provider" onchange="this.form.submit()">${opts(Object.fromEntries(Object.entries(PROVIDERS).map(([k, v]) => [k, v.label])), provider)}</select>
  <select name="genre" onchange="this.form.submit()">${opts(PROVIDERS[provider].genres, genre)}</select>
  <button>Afficher</button>
</form>
${error ? `<p class="err">Erreur : ${esc(error)}</p>` : ''}${list}
</body></html>`;
}

// Alternative à app.get() : on utilise http.createServer() car Express n'est pas utilisé.
http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname !== '/') { res.writeHead(404); return res.end('Not found'); }

  let provider = url.searchParams.get('provider');
  if (!PROVIDERS[provider]) provider = 'deezer';
  let genre = url.searchParams.get('genre') ?? '0';
  if (!(genre in PROVIDERS[provider].genres)) genre = '0';

  // async/await : on attend le résultat de fetchTop10 avant de construire la réponse.
  let tracks = null, error = null;
  try { tracks = await fetchTop10(provider, genre); } catch (e) { error = e.message; }

  // res.json() n'est pas utilisé : il appartient à Express et envoie du JSON au navigateur.
  // response.json() convertirait une réponse fetch JSON en objet JavaScript.
  // Ici, on envoie du HTML avec res.writeHead() et res.end().
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(page(provider, genre, tracks, error));
}).listen(PORT, () => console.log(`Top 10 Music sur http://localhost:${PORT}`));
