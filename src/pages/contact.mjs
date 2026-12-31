import { html, raw } from '../lib.mjs';
import { icon } from '../icons.mjs';
import { street, skyDetail } from '../art.mjs';
import { pageHead, section, button, whatsapp } from '../components.mjs';

const CITIES = [['New York', 'America/New_York'], ['Chicago', 'America/Chicago'], ['Los Angeles', 'America/Los_Angeles'], ['London', 'Europe/London'], ['Berlin', 'Europe/Berlin'], ['Dubai', 'Asia/Dubai'], ['Sydney', 'Australia/Sydney']];

/** Hours a zone is ahead of UTC on a given day. */
const offset = (zone, date) => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(date).map((x) => [x.type, +x.value]));
  return Math.round(((Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - Math.floor(date / 6e4) * 6e4) / 36e5) * 4) / 4;
};
const say = (h) => { const t = ((h % 24) + 24) % 24; const m = Math.round((t % 1) * 60); return `${Math.floor(t) % 12 || 12}${m ? `:${String(m).padStart(2, '0')}` : ''} ${t < 12 ? 'AM' : 'PM'}`; };

export default (ctx) => {
  const { profile: p, config } = ctx.data, t0 = ctx.data.page('contact');
  const built = new Date(`${ctx.data.updated}T09:00:00Z`);
  const way = (href, ic, t, d, copy) => html`<li><a href="${href}"${/^https/.test(href) && html` target="_blank" rel="noopener"`}>${icon(ic, 26)}<span><b>${t}</b><span>${d}</span></span></a>${copy && html`<button type="button" class="copy" data-copy="${copy}" hidden>${icon('copy', 17)}<span>Copy</span></button>`}</li>`;
  return {
    path: '/contact/', title: t0.title, ogTitle: t0.share, description: t0.description,
    body: html`${pageHead(ctx, { trail: [['Contact']], title: t0.heading, lead: `${config.openToWork ? `${p.availability.start}, ${p.availability.offer}. ` : ''}${t0.lead}`, extra: html`<p class="now" data-now hidden></p>` })}
<section class="band" aria-label="Ways to reach me"><div class="wrap contact-grid"><ul class="ways">${way(`mailto:${p.email}`, 'mail', 'Email', p.email, p.email)}${config.bookingUrl && way(config.bookingUrl, 'calendar', 'Book a call', 'Pick a time that suits you')}${way(whatsapp(ctx), 'whatsapp', 'WhatsApp', p.phone, p.phone)}${way(`tel:+${p.phoneDigits}`, 'phone', 'Phone', p.phone)}${way(p.links.linkedin, 'linkedin', 'LinkedIn', p.links.linkedin.replace(/^https:\/\/(www\.)?/, ''))}${way(p.links.himalayas, 'person', 'Himalayas', p.links.himalayas.replace(/^https:\/\//, ''))}${way(ctx.to('/ali-hassan.vcf'), 'download', 'Contact card', 'Save me to your phone or address book')}</ul>
<form class="compose" data-compose="${p.email}" data-chat="${whatsapp(ctx)}" hidden><h2>Write a message</h2><p class="quiet">This opens your own email or WhatsApp with the text ready. Nothing is sent from this page.</p><label for="c-name">Your name and company</label><input id="c-name" type="text" autocomplete="name"><label for="c-about">What is it about?</label><select id="c-about"><option>A full-time role</option><option>A contract or project</option><option>A question about my work</option></select><label for="c-text">Message</label><textarea id="c-text" rows="6"></textarea><div class="btns"><button class="btn main" type="submit">${icon('mail', 19)}<span>Open in email</span></button><button class="btn line" type="button" data-wa>${icon('whatsapp', 19)}<span>Open in WhatsApp</span></button></div></form></div></section>
${section('hours', 'Working hours that overlap', html`<ul class="hours" data-hours>${CITIES.map(([name, zone]) => { const a = 9 - offset(zone, built) + offset(p.location.timeZone, built); return html`<li data-zone="${zone}"><b>${name}</b><span class="day" aria-hidden="true"><i style="--a:${(((a - 8) % 24) + 24) % 24}"></i></span><span class="is">${say(a)} to ${say(a + 8)}</span></li>`; })}<li class="scale" aria-hidden="true"><b></b><span class="day"><span>8 AM</span><span>4 PM</span><span>12 AM</span><span>8 AM</span><span>4 PM</span></span><span></span></li></ul><p class="quiet">The darker part is night in ${p.location.city} (${p.location.utc}). I'm used to working while it's daytime for my clients.</p>`, { cls: 'tint', intro: `What 9 AM to 5 PM in your city is on my clock in ${p.location.city}.` })}
<section class="band contact-band" aria-labelledby="first"><div class="wrap"><h2 id="first">Before you write</h2><p class="lead">You might find the answer faster here.</p><div class="btns">${button(ctx, '/match/', 'Check a job post', 'white', 'search')}${button(ctx, '/about/#answers', 'Straight answers', 'glass')}${button(ctx, '/resume/', 'Resume', 'glass', 'file')}</div></div></section>`,
  };
};

export const notFound = (ctx) => ({
  path: '/404/', cls: 'home lost', noindex: true, title: 'Page not found | Ali Hassan', description: 'This page does not exist. Here is where to go instead.',
  body: html`<section class="hero small"><div class="sky-night" aria-hidden="true">${raw(skyDetail(true))}</div><div class="ground" aria-hidden="true">${raw(street(true))}</div><div class="wrap"><div class="hero-text"><h1>Nobody's in at this address.</h1><p class="lead">The page may have moved. These doors are open:</p><div class="btns">${button(ctx, '/', 'Home', 'white')}${button(ctx, '/work/', 'Case studies', 'glass')}${button(ctx, '/resume/', 'Resume', 'glass')}${button(ctx, '/contact/', 'Contact', 'glass')}</div></div></div></section>`,
});
