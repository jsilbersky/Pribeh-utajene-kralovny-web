// Stáhne z veřejného Spotify embedu název a obálku nejnovějšího dílu podcastu
// a uloží je přímo do webu (data/podcast.json + images/podcast-cesta-k-muzikalu.jpg).
// Spotify veřejně vydává jen nejnovější díl, proto si seznam dílů skládáme sami:
// každý nový díl se přidá na začátek pole "episodes" (nejnovější nahoře).
// Stránka tak za běhu nic nenačítá ze Spotify, dokud návštěvník neklikne.
// Spouští to GitHub Action (.github/workflows/podcast.yml) – jednou denně a ručně.
import { readFile, writeFile } from 'node:fs/promises';

const SHOW = '0opu3OZzWwJFv9d1XZK7G6';
const html = await (await fetch(`https://open.spotify.com/embed/show/${SHOW}`)).text();
const m = html.match(/<script id="__NEXT_DATA__"[^>]*>(.*?)<\/script>/s);
if (!m) throw new Error('Spotify embed se nepodařilo přečíst');
const e = JSON.parse(m[1]).props.pageProps.state.data.entity;
if (e.type !== 'episode') throw new Error('Nenalezen žádný díl');

const oembed = await (await fetch(
  `https://open.spotify.com/oembed?url=https://open.spotify.com/episode/${e.id}`)).json();
// 300px → 640px varianta stejného obrázku
const cover = oembed.thumbnail_url.replace('ab67656300005f1f', 'ab6765630000ba8a');
const img = await fetch(cover);
if (!img.ok) throw new Error('Obálku se nepodařilo stáhnout');
await writeFile('images/podcast-cesta-k-muzikalu.jpg', Buffer.from(await img.arrayBuffer()));

let episodes = [];
try {
  const old = JSON.parse(await readFile('data/podcast.json', 'utf8'));
  episodes = Array.isArray(old.episodes) ? old.episodes
    : old.episode ? [{ title: old.title, date: old.date, episode: old.episode }] : [];
} catch {}

const latest = { title: e.name, date: e.releaseDate?.isoString?.slice(0, 10) ?? '', episode: e.id };
episodes = [latest, ...episodes.filter((x) => x.episode !== e.id)]
  .sort((a, b) => (b.date || '').localeCompare(a.date || ''));

await writeFile('data/podcast.json', JSON.stringify({ episodes }, null, 2) + '\n');
console.log('OK:', e.name, `(${episodes.length} dílů)`);
