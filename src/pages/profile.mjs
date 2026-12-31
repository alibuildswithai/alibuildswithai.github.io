// Experience, skills, certifications, recommendations and about.
import { html, fmtDate, fmtRange } from '../lib.mjs';
import { icon } from '../icons.mjs';
import { pageHead, section, skillChips, quote, video, contactBand, button, more } from '../components.mjs';

/** The path so far, drawn to scale from the dates in experience.json. The same facts follow as text, so it is hidden from screen readers. */
const timeline = (ctx) => {
  const { experience: e, updated } = ctx.data;
  const months = (s) => { const [y, m] = s.split('-').map(Number); return y * 12 + m - 1; };
  const now = months(updated) + 1;
  const rows = [...e.work, e.education[0]].map((x) => ({ name: x.company ?? x.school.split(',')[0], a: months(x.from), b: x.to === 'present' ? now : months(x.to) + 1, on: x.to === 'present' })).sort((x, y) => x.a - y.a);
  const start = rows[0].a, span = now - start, at = (m) => `${(((m - start) / span) * 100).toFixed(2)}%`;
  // A year that has only just started has no room for its label yet. On a long path, every second year gets one.
  const years = []; for (let y = Math.ceil(start / 12); (now - y * 12) / span > 0.13; y += span > 78 ? 2 : 1) years.push(y);
  return html`<div class="timeline" aria-hidden="true"><ul>${rows.map((r) => html`<li class="${r.on ? 'on' : ''}"><b>${r.name}</b><span><i style="left:${at(r.a)};width:${at(start + r.b - r.a)}"></i></span></li>`)}</ul><p><span>${years.map((y) => html`<small style="left:${at(y * 12)}">${y}</small>`)}</span></p></div>`;
};

export const experience = (ctx) => {
  const e = ctx.data.experience, t = ctx.data.page('experience');
  const job = (j) => html`<article class="job" id="${j.id}"><header><h3>${j.title}</h3><p class="at">${j.company}</p><p class="when">${fmtRange(j.from, j.to)}</p><p class="where">${j.place && html`${j.place}. `}${j.mode}</p></header><div>${j.summary && html`<p class="sum">${j.summary}</p>`}<ul class="dash">${j.points.map((p) => html`<li>${ctx.md(p)}</li>`)}</ul>${j.skills && skillChips(ctx, j.skills)}${j.proof && html`<p class="proof">${icon('check', 17)}${j.proof}</p>`}</div></article>`;
  const small = (j) => html`<article class="job small" id="${j.id}"><header><h3>${j.title}</h3><p class="at">${j.company}</p>${(j.from || j.mode) && html`<p class="when">${j.from ? fmtRange(j.from, j.to) : j.mode}</p>`}</header><div>${j.points.map((p) => html`<p>${p}</p>`)}</div></article>`;
  return {
    path: '/experience/', title: t.title, ogTitle: t.share, description: t.description,
    body: html`${pageHead(ctx, { trail: [['Experience']], title: t.heading, lead: t.lead, art: timeline(ctx), extra: html`<div class="btns">${button(ctx, '/resume/', 'One-page resume', 'white', 'file')}</div>` })}
${section('jobs', 'Work', html`<div class="jobs">${e.work.map(job)}</div>`)}
${section('teaching', 'Teaching', html`<div class="jobs">${e.teaching.map(small)}</div>`, { cls: 'tint' })}
${section('education', 'Education', html`<div class="jobs">${e.education.map((s) => html`<article class="job small" id="${s.id}"><header><h3>${s.degree}</h3><p class="at">${s.school}</p><p class="when">${fmtRange(s.from, s.to)}</p></header><div>${s.points.length > 0 && html`<ul class="dash">${s.points.map((p) => html`<li>${p}</li>`)}</ul>`}</div></article>`)}</div>`)}
${section('earlier', 'Internship and university years', html`<div class="jobs">${e.earlier.map(small)}</div>`)}
${section('awards', 'Awards and volunteering', html`<div class="two"><ul class="award-list">${e.awards.map((a) => html`<li><b>${a.href ? html`<a href="${ctx.to(a.href)}">${a.t}</a>` : a.t}</b><span>${a.d}</span>${a.date && html`<small>${a.date}</small>`}</li>`)}</ul><div><h3>Volunteering</h3><ul class="chips plain">${e.volunteering.map((v) => html`<li>${v.t}</li>`)}</ul></div></div>`, { cls: 'tint' })}
${contactBand(ctx)}`,
  };
};

export const skills = (ctx) => {
  const s = ctx.data.skills, t = ctx.data.page('skills');
  const level = Object.fromEntries(s.levels.map((l) => [l.id, l]));
  const order = (x) => s.levels.findIndex((l) => l.id === x.level);
  const row = (x) => html`<li id="${x.id}" data-level="${x.level}" data-words="${[x.name, ...x.aliases].join(' ').toLowerCase()}"><h3>${x.name}</h3><p class="lvl ${x.level}"><i></i>${level[x.level].name}</p><p class="refs">${x.proof.length > 0 && x.proof.slice(0, 3).map((r) => { const p = ctx.data.proof(r); return html`<a href="${ctx.to(p.href)}">${p.label}</a>`; })}${x.note && html`<span>${x.note}</span>`}</p></li>`;
  return {
    path: '/skills/', title: t.title, ogTitle: t.share, description: t.description,
    body: html`${pageHead(ctx, { trail: [['Skills']], title: t.heading, lead: t.lead, extra: html`<div class="finder" data-skill-finder hidden><label for="find">Find a skill</label><div class="field">${icon('search', 20)}<input id="find" type="search" autocomplete="off" placeholder="Zapier, cold calling, Python"></div><div class="filters on-sky" role="group" aria-label="Level"><button type="button" aria-pressed="true" data-value="">All levels</button>${s.levels.map((l) => html`<button type="button" aria-pressed="false" data-value="${l.id}">${l.name}</button>`)}</div></div>` })}
<section class="band" aria-label="Skills"><div class="wrap"><p class="sr" role="status" data-skill-status></p><dl class="levels">${s.levels.map((l) => html`<div><dt class="lvl ${l.id}"><i></i>${l.name}</dt><dd>${l.d}</dd></div>`)}</dl>${s.groups.map((g) => html`<section class="ref-group skill-group" aria-labelledby="g-${g.id}"><h2 id="g-${g.id}">${g.name}</h2><ul>${s.items.filter((x) => x.group === g.id).sort((a, b) => order(a) - order(b)).map(row)}</ul></section>`)}<p class="none" data-skill-none hidden>Nothing here by that name. If I don't list it, I haven't used it at work.</p></div></section>
${section('languages', 'Languages', html`<dl class="langs">${ctx.data.profile.languages.map((l) => html`<div><dt>${l.name}</dt><dd>${l.level}</dd></div>`)}</dl>`, { cls: 'tint' })}
${section('not-yet', "What I haven't done yet", html`<p class="intro">I'd rather say it here than in an interview. The nearest thing I have is next to each one.</p><dl class="notyet">${s.notYet.map((n) => html`<div><dt>${n.name}</dt><dd>${n.say ?? html`Nearest: ${n.near.map((i, k) => html`${k > 0 && ', '}<a href="#${i}">${ctx.data.skillBy.get(i).name}</a>`)}`}</dd></div>`)}</dl>`)}
${contactBand(ctx, { title: "Checking me for a role?", text: 'Paste the job post into the match tool, or just ask me.' })}`,
  };
};

export const certifications = (ctx) => {
  const { earned, next, certifications: c } = ctx.data, t = ctx.data.page('certifications');
  // The issuer's own page comes first. Without one, a picture of the certificate opens in place.
  const see = (x) => {
    const name = html`<span class="sr">: ${x.name}</span>`;
    if (x.verify) return ctx.link(x.verify, html`Verify${name}${icon('out', 16)}`, 'more');
    if (x.image) return html`<a class="more" href="${ctx.asset(`img/${x.image}`)}" data-zoom data-alt="${x.name}, ${x.issuer}, ${fmtDate(x.date)}">View${name}${icon('zoom', 16)}</a>`;
    return html`<span class="quiet">On request</span>`;
  };
  const row = (x) => html`<li id="${x.id}"><div><h3>${x.name}</h3><p>${x.issuer}. ${x.kind === 'certification' ? 'Certification' : 'Course'}${x.credentialId && html`. <span class="nb">ID ${x.credentialId}</span>`}</p></div><p class="when">${fmtDate(x.date)}</p><p class="see">${see(x)}</p></li>`;
  const areas = c.areas.filter((a) => earned.some((x) => x.area === a.id));
  return {
    path: '/certifications/', title: t.title, ogTitle: t.share, description: t.description,
    body: html`${pageHead(ctx, { trail: [['Certifications']], title: t.heading, lead: t.lead, extra: html`<nav class="jump" aria-label="On this page"><ul>${areas.map((a) => html`<li><a href="#a-${a.id}">${a.name}</a></li>`)}${next.length > 0 && html`<li><a href="#next">Working on next</a></li>`}</ul></nav>` })}
<section class="band" aria-label="Earned"><div class="wrap">${areas.map((a) => html`<section class="ref-group" aria-labelledby="a-${a.id}"><h2 id="a-${a.id}">${a.name}</h2><ul class="cert-rows">${earned.filter((x) => x.area === a.id).map(row)}</ul></section>`)}</div></section>
${next.length > 0 && section('next', 'Working on next', html`<ul class="next-list">${next.map((x) => html`<li><b>${x.name}</b><span>${x.issuer}</span><small>${x.status === 'in-progress' ? `In progress${x.target ? `, planned for ${fmtDate(x.target, true)}` : ''}` : 'Planned'}</small></li>`)}</ul>`, { cls: 'tint', intro: 'Not earned yet. They move up to the list above when they are.' })}
${contactBand(ctx)}`,
  };
};

export const recommendations = (ctx) => {
  const r = ctx.data.recommendations;
  const p = ctx.data.profile, t0 = ctx.data.page('recommendations');
  const linked = ctx.data.linkedinRecs;
  const topics = Object.entries(r.topicNames).filter(([t]) => linked.some((x) => x.topics.includes(t)));
  const v = r.video;
  const card = (x) => html`<div class="rec" id="${x.id}" data-topics="${x.topics.join(' ')}">${quote(ctx, x.id, { full: true, linkName: false })}<p class="rel">${x.relation}${x.excerpt && '. Shortened'}</p></div>`;
  const others = r.items.filter((x) => x.source !== 'linkedin');
  return {
    path: '/recommendations/', title: t0.title, ogTitle: t0.share, description: t0.description,
    body: html`${pageHead(ctx, { trail: [['Reviews']], title: t0.heading, lead: t0.lead, extra: html`<div class="btns">${button(ctx, p.links.linkedinRecommendations, 'Read them on LinkedIn', 'white', 'linkedin')}</div>` })}
<section class="band peach" aria-labelledby="film"><div class="wrap say"><div>${video(ctx, v.id)}</div><div class="film-text"><h2 id="film">${v.title}</h2><p class="big-quote">${`"${v.pull}"`}</p><p>${ctx.md(v.about)} ${v.note}</p></div></div></section>
<section class="band" aria-labelledby="linkedin"><div class="wrap"><div class="sec-top"><h2 id="linkedin">On LinkedIn</h2></div><div class="filters" data-filter="topics" hidden><button type="button" aria-pressed="true" data-value="">All <small>${linked.length}</small></button>${topics.map(([t, n]) => html`<button type="button" aria-pressed="false" data-value="${t}">${n} <small>${linked.filter((x) => x.topics.includes(t)).length}</small></button>`)}</div><p class="sr" role="status" data-filter-status></p><div class="recs" data-filter-list>${linked.map(card)}</div></div></section>
${section('others', 'From a team chat and a reference letter', html`<div class="recs three">${others.map(card)}</div>`, { cls: 'tint' })}
${contactBand(ctx)}`,
  };
};

export const about = (ctx) => {
  const { profile: p, faq, earned, next } = ctx.data, t = ctx.data.page('about');
  const [w, h] = ctx.data.imageSize('ali-960.webp');
  return {
    path: '/about/', title: t.title, ogTitle: t.share, description: t.description,
    body: html`${pageHead(ctx, { trail: [['About']], title: t.heading, lead: p.about[0] })}
<section class="band" aria-label="My story"><div class="wrap story"><img class="portrait" src="${ctx.asset('img/ali-560.webp')}" srcset="${ctx.asset('img/ali-560.webp')} 560w, ${ctx.asset('img/ali-960.webp')} 960w" sizes="(max-width: 800px) 90vw, 420px" alt="Ali Hassan" width="${w}" height="${h}" decoding="async"><div>${p.about.slice(1, -1).map((x) => html`<p>${ctx.md(x)}</p>`)}<p>${p.salesStory}</p><p>${ctx.md(p.about.at(-1))}</p><div class="btns">${button(ctx, '/work/', 'See my work', 'main')}${button(ctx, '/resume/', 'Resume', 'line', 'file')}</div></div></div></section>
${section('principles', 'How I work', html`<dl class="principles">${p.principles.map((x) => html`<div><dt>${x.t}</dt><dd>${x.d}</dd></div>`)}</dl>`, { cls: 'peach' })}
${section('answers', 'Straight answers', html`<div class="faq">${faq.map((f) => html`<details id="q-${f.id}"><summary>${f.q}</summary><div><p>${ctx.md(f.a)}</p></div></details>`)}</div>`, { intro: 'What recruiters usually ask, without the interview voice.' })}
${section('learning', 'Always learning something', html`<div class="two"><div><h3>Most recent certificates</h3><ul class="next-list one">${earned.slice(0, 4).map((x) => html`<li><b><a href="${ctx.to(`/certifications/#${x.id}`)}">${x.name}</a></b><span>${x.issuer}, ${fmtDate(x.date)}</span></li>`)}</ul></div>${next.length > 0 && html`<div><h3>Next on the list</h3><ul class="next-list one">${next.slice(0, 4).map((x) => html`<li><b>${x.name}</b><span>${x.status === 'in-progress' ? `Studying now${x.target ? `, planned for ${fmtDate(x.target, true)}` : ''}` : 'Planned'}</span></li>`)}</ul></div>`}</div>${more(ctx, '/certifications/', `All ${earned.length} certificates`)}`)}
${section('industries', "Industries I've worked with", html`<ul class="chips plain big">${p.industries.map((i) => html`<li>${i}</li>`)}</ul>`, { cls: 'tint' })}
${section('details', 'The practical part', html`<dl class="facts wide"><div><dt>Based in</dt><dd>${p.location.city}, ${p.location.country} (${p.location.utc})</dd></div><div><dt>Start</dt><dd>${p.availability.start}</dd></div><div><dt>Hours</dt><dd>${p.availability.hours}</dd></div><div><dt>Time zones</dt><dd>${p.availability.zones}</dd></div><div><dt>Setup</dt><dd>${p.availability.setup}</dd></div><div><dt>Languages</dt><dd>${p.languages.map((l) => `${l.name} (${l.level.toLowerCase()})`).join(', ')}</dd></div></dl>${more(ctx, '/work/ev-app-security/', 'My peer-reviewed research')}`)}
${contactBand(ctx)}`,
  };
};
