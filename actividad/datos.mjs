// Descarga las contribuciones del último año. Uso: GITHUB_TOKEN=... node datos.mjs usuario datos.json
// Si las contribuciones privadas no están activadas no escribe nada, para no sustituir la imagen por otra incompleta.
import fs from 'node:fs';
const [, , usuario, salida] = process.argv;
const query = 'query($u:String!){user(login:$u){contributionsCollection{hasAnyRestrictedContributions contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}}}';
const r = await fetch('https://api.github.com/graphql', { method: 'POST', headers: { authorization: `bearer ${process.env.GITHUB_TOKEN}`, 'user-agent': 'actividad' }, body: JSON.stringify({ query, variables: { u: usuario } }) });
const j = await r.json(); if (!r.ok || j.errors) throw new Error(`GitHub respondió ${r.status}: ${JSON.stringify(j.errors ?? j)}`);
const c = j.data.user.contributionsCollection, dias = c.contributionCalendar.weeks.flatMap((w) => w.contributionDays);
if (!c.hasAnyRestrictedContributions) console.log(`::notice::Contribuciones privadas desactivadas (${c.contributionCalendar.totalContributions} públicas). Se conserva la imagen anterior.`);
else { fs.writeFileSync(salida, JSON.stringify({ total: c.contributionCalendar.totalContributions, days: dias.map((d) => ({ date: d.date, count: d.contributionCount })) })); console.log(c.contributionCalendar.totalContributions, 'contribuciones'); }
