/* Met à jour activite.js avec tes vrais commits et langages GitHub.
   À lancer quand tu veux, depuis le dossier du site : node outils/activite.mjs */
import { writeFile } from "node:fs/promises";

const USER = "ademhadj32";
const get = async (path) => {
  const r = await fetch(`https://api.github.com/${path}`, { headers: { Accept: "application/vnd.github+json", "User-Agent": "portfolio" } });
  if (r.status === 409) return []; // dépôt vide
  if (!r.ok) throw new Error(`GitHub a répondu ${r.status} pour ${path}`);
  return r.json();
};
const repos = (await get(`users/${USER}/repos?per_page=100`)).filter((r) => !r.fork);
const data = {};
await Promise.all(repos.map(async ({ name, size }) => {
  const [commits, languages] = await Promise.all([size ? get(`repos/${USER}/${name}/commits?per_page=100`) : [], get(`repos/${USER}/${name}/languages`)]);
  const days = {};
  const others = {};
  commits.forEach((c) => {
    /* Dans un projet en binôme, seuls tes commits comptent */
    if (c.author && c.author.login !== USER) { others[c.author.login] = (others[c.author.login] ?? 0) + 1; return; }
    const day = c.commit.author.date.slice(0, 10);
    days[day] = (days[day] ?? 0) + 1;
  });
  data[name] = { days, languages };
  console.log(name, "commits", JSON.stringify(days), "langages", JSON.stringify(languages), "autres", Object.values(others).join() || 0, "non reliés", commits.filter((c) => !c.author).map((c) => c.commit.author.name).join());
}));
const sorted = Object.fromEntries(Object.entries(data).sort(([a], [b]) => a.localeCompare(b)));
await writeFile("activite.js", `/* Généré par outils/activite.mjs : ne pas modifier à la main */\nwindow.ACTIVITY = ${JSON.stringify({ updated: new Date().toISOString().slice(0, 10), repos: sorted }, null, 1)};\n`);
