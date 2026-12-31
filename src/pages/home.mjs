import { html, raw, fmtDate, fmtRange } from '../lib.mjs';
import { icon, mark } from '../icons.mjs';
import { street, skyDetail, skyline, CITY } from '../art.mjs';
import { button, more, section, workCard, quote, video, contactButtons, offer } from '../components.mjs';

const who = { lead: 'Dana', agent: 'Ava, the AI assistant', office: 'Note to the owner', step: 'The system' };

/** The phone on the first screen. All messages are in the page; the script only plays them. */
function simulation(ctx) {
  const d = ctx.data.demo;
  const thread = (s) => {
    let day = '';
    return html`<ol class="thread" data-thread="${s.id}" tabindex="0" aria-label="Messages">${s.events.map((e, i) => {
      const today = e.at.split(',')[0];
      const stamp = today !== day;
      day = today;
      return html`<li class="${e.from === 'lead' ? 'them' : e.from}${e.good ? ' good' : ''}" data-at="${e.at}" data-sky="${e.sky}">${stamp && html`<span class="stamp">${e.at}</span>`}<span class="sr">${stamp ? '' : `${e.at.split(', ')[1]}. `}${who[e.from]}: </span>${e.from === 'office' && html`<span class="bell">${icon('bell', 16)}</span>`}<p>${e.text}</p>${e.ran && html`<small>${icon('check', 14)}${e.ran}</small>`}</li>`;
    })}<li class="end"><p>${s.end}</p></li></ol>`;
  };
  return html`<section class="sim" aria-label="Example: one lead from form to appointment" data-sim>
<fieldset class="pick"><legend>What does Dana do?</legend>${d.scenarios.map((s, i) => html`<label><input type="radio" name="scenario" value="${s.id}"${i === 0 && html` checked`}><span>${s.name}</span></label>`)}</fieldset>
<div class="phone"><div class="phone-top"><b data-clock>${d.scenarios[0].events[0].at}</b></div><div class="phone-who">${mark(17, 'p')}<div><b>${d.business}</b><span data-shop>Office closed. AI assistant on.</span></div></div>${d.scenarios.map(thread)}<div class="phone-bar" hidden data-controls><button type="button" class="round" data-play><span class="is-paused">${icon('play', 18)}</span><span class="is-playing">${icon('pause', 18)}</span><span class="sr" data-play-label>Play</span></button><button type="button" class="round" data-next>${icon('next', 18)}<span class="sr">Next message</span></button><progress max="1" value="0" aria-label="Progress"></progress><button type="button" class="text" data-all>Show all</button></div></div>
<p class="sim-note">${d.label}</p></section>`;
}

const hero = (ctx) => {
  const { profile: p, config } = ctx.data;
  return html`<section class="hero" data-hero>
<div class="sky-day" aria-hidden="true">${raw(skyDetail(false))}</div><div class="sky-night" aria-hidden="true">${raw(skyDetail(true))}</div>
<div class="ground" aria-hidden="true"><img class="street-day" src="${ctx.asset('generated/street-day.svg')}" alt="" width="1600" height="440" loading="lazy" decoding="async">${raw(street(true))}</div>
<div class="wrap"><div class="hero-text"><div class="me"><img src="${ctx.asset('img/ali-face-192.webp')}" alt="Ali Hassan" width="64" height="64" fetchpriority="high"><p><b>${p.shortName}</b><span>${p.headline}</span></p></div>
<h1>${p.hero.title}</h1><p class="lead">${ctx.md(p.hero.text)}</p>
<div class="btns">${button(ctx, '/work/', 'See my work', 'white')}${button(ctx, '/resume/', 'Resume', 'glass', 'file')}${button(ctx, '/match/', 'Check a job post', 'glass', 'search')}</div>
${config.openToWork && html`<p class="open"><i></i>${p.availability.label}: ${p.availability.start.toLowerCase()}, remote, ${p.availability.zones}</p>`}</div>
${simulation(ctx)}</div></section>`;
};

const flagship = (ctx) => {
  const f = ctx.data.profile.flagship, n = ctx.data.numberBy.get(f.number), lit = Number(n.n.replace(/\D/g, ''));
  const text = (s) => s.split('{light}').map((part, i) => html`${i > 0 && html`<i class="lit-key"></i>`}${part}`);
  return html`<section class="city-band" aria-labelledby="flagship"><div class="wrap"><div class="city-text"><h2 id="flagship"><b>${n.n}</b> ${f.title}</h2>${f.text.map((s) => html`<p>${text(s)}</p>`)}${button(ctx, f.href, f.cta, 'white')}</div></div>${raw(skyline({ ...CITY.wide, lit, cls: 'city wide' }))}${raw(skyline({ ...CITY.tall, lit, cls: 'city tall' }))}</section>`;
};

const ledger = (ctx) => section('numbers', 'The other numbers, and where they come from', html`<ul class="ledger">${ctx.data.numbers.filter((n) => n.id !== ctx.data.profile.flagship.number).map((n) => html`<li><a href="${ctx.to(n.href)}"><b>${n.n}</b><span class="what">${n.text}</span><span class="src">${icon('check', 16)}${n.source}</span></a></li>`)}</ul>`);

const services = (ctx) => section('services', 'Does this sound familiar?', html`<ul class="areas">${ctx.data.profile.services.map((s) => html`<li><p class="in">${s.say}</p><h3>${s.t}</h3><p>${s.d}</p>${more(ctx, s.href, s.cta)}</li>`)}</ul>`, { cls: 'tint' });

const work = (ctx) => section('work', "Problems I've worked on", html`<div class="cards six">${ctx.data.work.filter((w) => w.featured > 1).slice(0, 6).map((w) => workCard(ctx, w))}</div>`, { link: more(ctx, '/work/', `All ${ctx.data.work.length} case studies`) });

const reviews = (ctx) => {
  const v = ctx.data.recommendations.video;
  const top = ctx.data.recommendations.items.filter((r) => r.featured && r.id !== v.person).sort((a, b) => a.featured - b.featured);
  return html`<section class="band peach" id="reviews" aria-labelledby="reviews-t"><div class="wrap"><div class="sec-top"><h2 id="reviews-t">What people I work with say</h2>${more(ctx, '/recommendations/', `All ${ctx.data.recommendations.items.length} reviews`)}</div><div class="say"><div>${video(ctx, v.id, { id: 'review-video' })}<p class="say-who">${ctx.md(v.about)}</p></div><div class="say-quotes">${top.map((r) => quote(ctx, r.id))}</div></div></div></section>`;
};

const roles = (ctx) => section('roles', 'Hiring for one of these?', html`<ul class="roles">${ctx.data.roles.map((r) => html`<li><a href="${ctx.to(`/hire/${r.slug}/`)}"><b>${r.title}</b><span>${r.evidence[0].have}</span>${icon('arrow', 24)}</a></li>`)}</ul>`, { intro: 'Each page sets out what the job usually needs, next to my evidence for it.' });

const match = (ctx) => html`<section class="band blue" id="match" aria-labelledby="match-t"><div class="wrap ask"><div><h2 id="match-t">Or check me against your own job post</h2><p class="lead">Paste it here. You'll see what I can do, with links to the proof, and what I can't do yet. It all happens in your browser. Nothing is sent or saved.</p></div><form class="match-mini" data-match-mini="${ctx.to('/match/')}"><label for="post">Job post</label><textarea id="post" rows="6" placeholder="Paste the job description"></textarea><button class="btn white" type="submit">${icon('search', 19)}<span>Check the fit</span></button><noscript><p>This tool needs JavaScript. The <a href="${ctx.to('/hire/')}">role pages</a> show the same evidence.</p></noscript></form></div></section>`;

const about = (ctx) => {
  const { profile: p, experience: e, next } = ctx.data, [school] = e.education;
  const soon = next.find((x) => x.status === 'in-progress') ?? next[0];
  const [w, h] = ctx.data.imageSize('ali-560.webp');
  return section('about', 'Who you would be hiring', html`<div class="me-grid"><img class="portrait" src="${ctx.asset('img/ali-560.webp')}" srcset="${ctx.asset('img/ali-560.webp')} 560w, ${ctx.asset('img/ali-960.webp')} 960w" sizes="(max-width: 700px) 90vw, 380px" alt="Ali Hassan" width="${w}" height="${h}" loading="lazy" decoding="async"><div><p>${ctx.md(p.about[0])}</p><p>${p.salesStory}</p><p>${ctx.md(p.about.at(-1))}</p>${more(ctx, '/about/', 'More about me')}</div><div class="path"><h3>Where I've worked</h3><ol>${e.work.map((j) => html`<li><a href="${ctx.to(`/experience/#${j.id}`)}">${j.company}</a><span>${j.title}</span><small>${fmtRange(j.from, j.to)}</small></li>`)}<li><a href="${ctx.to(`/experience/#${school.id}`)}">${school.school.split(',')[0]}</a><span>${school.short ?? school.degree}</span><small>${fmtRange(school.from, school.to)}</small></li></ol>${soon && html`<h3>${soon.status === 'in-progress' ? 'Studying for now' : 'Next on my list'}</h3><p>${soon.name}${soon.target && `, planned for ${fmtDate(soon.target, true)}`}.</p>`}<p>${more(ctx, '/certifications/', `${ctx.data.earned.length} certificates so far`)}</p></div></div>`);
};

const contact = (ctx) => {
  return html`<section class="band contact-band" id="contact" aria-labelledby="talk"><div class="wrap"><h2 id="talk">Let's talk about the role</h2><p class="lead">${offer(ctx)}</p>${contactButtons(ctx)}<p class="now" data-now hidden></p></div></section>`;
};

export default (ctx) => ({
  path: '/', cls: 'home', og: 'home', type: 'profile',
  title: ctx.data.page('home').title,
  ogTitle: `${ctx.data.profile.shortName}, ${ctx.data.profile.headline}`,
  description: ctx.data.page('home').description,
  body: html`${hero(ctx)}${flagship(ctx)}${ledger(ctx)}${services(ctx)}${work(ctx)}${reviews(ctx)}${roles(ctx)}${match(ctx)}${about(ctx)}${contact(ctx)}`,
});
