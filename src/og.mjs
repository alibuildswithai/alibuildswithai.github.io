// The pictures shown when a link to the site is shared on LinkedIn, WhatsApp or Slack. 1200 by 630.
import { curlQuotes, esc, withA } from './lib.mjs';
import { cover, skyDetail, street } from './art.mjs';
import { mark } from './icons.mjs';

const CSS = `*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;overflow:hidden;background:#0e1d52;color:#fff;font:500 30px/1.35 "Funnel Sans"}
.sky{position:absolute;inset:0;background:linear-gradient(#0b1742,#16297a 48%,#2f4bb5 66%,#8c86c4 80%,#ffb899 92%)}
svg.sky-detail{position:absolute;inset:0 0 auto;width:1600px;height:500px}
.moon{position:absolute;top:56px;right:70px;width:76px}
svg.street{position:absolute;left:-150px;bottom:-34px;width:1500px;height:412px}
.in{position:absolute;inset:0;padding:58px 64px}
.who{display:flex;align-items:center;gap:20px;font:650 34px/1.2 "Funnel Display"}
.who img{width:84px;height:84px;border-radius:50%;border:3px solid #fff;background:#2a55d6}
.who small{display:block;margin-top:3px;font:500 25px/1.2 "Funnel Sans";color:#dbe5ff}
h1{font:700 68px/1.03 "Funnel Display";letter-spacing:-.028em;text-wrap:balance}
.work{display:grid;grid-template-columns:1fr 540px;gap:52px;align-items:center;height:100%;padding-bottom:70px}
.work h1{font-size:56px}
.art{border-radius:34px 34px 34px 10px;overflow:hidden;box-shadow:0 30px 60px -10px rgb(3 7 30/.7)}
.art svg{display:block;width:540px;height:338px}
.foot{position:absolute;left:64px;bottom:48px;display:flex;align-items:center;gap:16px;font:650 29px/1 "Funnel Display"}
.foot span{color:#c9d6ff;font:500 25px/1 "Funnel Sans"}`;

const page = (body, fonts) => `<!doctype html><meta charset="utf-8"><style>${fonts}${CSS}</style><body>${body}`;
const scene = `<div class="sky">${skyDetail(true)}</div>${street(true)}`;
// Curly quotes, and no line break inside words such as "peer-reviewed"
const curl = (s) => curlQuotes(esc(s)).replace(/\S+-\S+/g, '<span style="white-space:nowrap">$&</span>');
// A long title gets a smaller size, so it always fits
const size = (s, big) => Math.round(big - Math.max(0, s.length - 34) * 0.42);

export function ogPages(data, { fonts, face }) {
  const { profile: p } = data;
  const who = `<div class="who"><img src="${face}" alt=""><div>${esc(p.shortName)}<small>${esc(p.headline)}</small></div></div>`;
  return [
    ['home', page(`${scene}<div class="in">${who}<h1 style="margin-top:34px;max-width:930px">${curl(p.hero.title)}</h1></div>`, fonts)],
    ...data.roles.map((r) => { const t = `Hiring ${withA(r.title)}?`; return [`hire-${r.slug}`, page(`${scene}<div class="in">${who}<h1 style="margin-top:34px;max-width:960px;font-size:${size(t, 70)}px">${curl(t)}</h1></div>`, fonts)]; }),
    ...data.work.map((w) => [`work-${w.slug}`, page(`<div class="sky" style="background:linear-gradient(#0e1d52,#1a3593 60%,#2a55d6)"></div><div class="in"><div class="work"><h1 style="font-size:${size(w.title, 58)}px">${curl(w.title)}</h1><div class="art">${cover(w.art, 'og')}</div></div><div class="foot">${mark(30, 'og')}<div>${esc(p.shortName)}</div><span>Case study</span></div></div>`, fonts)]),
  ];
}
