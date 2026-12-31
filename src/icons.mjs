// Small line icons and the logo mark. All drawn for this site.
import { raw } from './lib.mjs';

const I = {
  arrow: '<path d="M4 12h15M13 6l6 6-6 6"/>',
  back: '<path d="M20 12H5M11 6l-6 6 6 6"/>',
  out: '<path d="M8 5h11v11M19 5 6 18"/>',
  download: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',
  mail: '<path d="M3 6h18v13H3zM3 7l9 7 9-7"/>',
  copy: '<path d="M9 9h11v11H9zM5 15H4V4h11v1"/>',
  check: '<path d="M4 12.5l5 5L20 6.5"/>',
  cross: '<path d="M6 6l12 12M18 6 6 18"/>',
  sun: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5.3 5.3 7 7M17 17l1.7 1.7M18.7 5.3 17 7M7 17l-1.7 1.7"/>',
  moon: '<path d="M20 14.2A8.5 8.5 0 0 1 9.8 4a8.5 8.5 0 1 0 10.2 10.2Z"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5.3l3.4 2"/>',
  pin: '<path d="M12 21c4.6-4.6 7-8.2 7-11a7 7 0 0 0-14 0c0 2.800 2.400 6.400 7 11Z"/><circle cx="12" cy="10" r="2.400"/>',
  file: '<path d="M6 3h8l5 5v13H6zM14 3v5h5M9 13h7M9 17h5"/>',
  zoom: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  print: '<path d="M7 9V3h10v6M7 17H4V9h16v8h-3M7 14h10v7H7z"/>',
  phone: '<path d="M6.500 3.500 9.300 4l1.300 4-2 1.700a12.500 12.500 0 0 0 5.700 5.700l1.700-2 4 1.300.5 2.800a2 2 0 0 1-2 2.500C10.300 20.500 3.500 13.700 4 5.500a2 2 0 0 1 2.500-2Z"/>',
  person: '<circle cx="12" cy="8" r="4"/><path d="M4 20.500c.9-4 4-6 8-6s7.100 2 8 6"/>',
  wave: '<path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4"/>',
  chat: '<path d="M4 5h16v11.500h-9.500L5.500 20v-3.500H4z"/>',
  route: '<path d="M4 8h14M14 4l4 4-4 4M20 16H6M10 12l-4 4 4 4"/>',
  calendar: '<path d="M4 6h16v14H4zM4 10.500h16M8.500 3.500V8M15.500 3.500V8"/>',
  code: '<path d="m8 7-5 5 5 5M16 7l5 5-5 5M13.500 5l-3 14"/>',
  bell: '<path d="M6 17V11a6 6 0 0 1 12 0v6l1.500 1.500h-15zM10 21h4"/>',
};
const SOLID = {
  play: '<path d="M7 4.500v15l12.500-7.500z"/>',
  pause: '<path d="M6.500 5h4v14h-4zM13.500 5h4v14h-4z"/>',
  next: '<path d="M5 5v14l9-7zM15.500 5h3.500v14h-3.500z"/>',
  linkedin: '<path d="M4 3h16a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Zm2.200 7v8h2.700v-8Zm1.350-4a1.500 1.500 0 1 0 0 3.050 1.500 1.500 0 0 0 0-3.050ZM10.700 10v8h2.700v-4.300c0-1.200.6-1.900 1.500-1.900s1.400.6 1.400 1.900V18H19v-4.700c0-2.300-1.200-3.500-2.900-3.500-1.200 0-2.100.6-2.700 1.500V10Z"/>',
  whatsapp: '<path fill-rule="evenodd" d="M12 2.500a9.400 9.400 0 0 0-8.100 14.200L2.700 21.300l4.700-1.200A9.400 9.400 0 1 0 12 2.500Zm0 1.800a7.600 7.600 0 1 1-3.900 14.100l-.4-.2-2.500.7.700-2.400-.3-.4A7.600 7.600 0 0 1 12 4.300ZM8.900 7.600c-.2 0-.5.1-.8.400-.3.300-1 1-1 2.300s1 2.700 1.200 2.900c.1.200 1.900 3 4.700 4.100 2.300.9 2.800.7 3.300.7.500-.1 1.600-.7 1.800-1.300.2-.6.2-1.200.2-1.300l-.6-.4-1.900-.9c-.2-.1-.4-.1-.6.1l-.9 1.100c-.1.200-.3.200-.5.100-.3-.1-1.200-.4-2.200-1.400-.8-.7-1.400-1.600-1.500-1.900-.2-.3 0-.4.1-.5l.7-.9c.1-.2 0-.3 0-.5l-.9-2c-.2-.5-.4-.5-.6-.5Z"/>',
};

export const icon = (name, size = 20) => raw(name in SOLID
  ? `<svg class="i" viewBox="0 0 24 24" width="${size}" height="${size}" fill="currentColor" aria-hidden="true" focusable="false">${SOLID[name]}</svg>`
  : `<svg class="i" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${I[name]}</svg>`);

const MARK = '<path d="M524 327H614L698 493C670 500 640 511 614 523L565 428L437 641L378 745H283Z"/><path d="M654 602C680 590 710 583 740 584L823 745H730Z"/>';
const SWOOSH = 'M378 745L437 641C470 610 500 590 540 568C600 535 670 500 727 502C765 503 783 530 778 560C773 590 767 610 768 637L740 584C700 582 660 598 620 617C575 638 525 665 490 697C455 730 420 745 378 745Z';
const CHEVRON = 'M774 425C774 407 792 399 806 410L967 530C988 546 988 578 967 594L852 682C843 689 832 688 825 679L810 661C803 652 804 642 812 635L893 563L786 480C778 474 774 466 774 458Z';

/** Ali's logo mark, traced from the original artwork. */
export const mark = (size = 34, id = 'm') => raw(`<svg class="mark" viewBox="262 306 744 460" width="${Math.round(size * 1.617)}" height="${size}" aria-hidden="true" focusable="false"><defs><linearGradient id="g-${id}" x1="0" x2="1"><stop stop-color="#12b5ff"/><stop offset=".5" stop-color="#5b7dff"/><stop offset="1" stop-color="#a06bff"/></linearGradient></defs><g fill="currentColor">${MARK}</g><path fill="url(#g-${id})" d="${SWOOSH}"/><path fill="url(#g-${id})" d="${CHEVRON}"/></svg>`);

export const faviconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000"><defs><linearGradient id="g" x1="0" x2="1"><stop stop-color="#12b5ff"/><stop offset=".5" stop-color="#4b74ff"/><stop offset="1" stop-color="#9a5cff"/></linearGradient></defs><rect width="1000" height="1000" rx="220" fill="#0e1d52"/><g transform="translate(-134 -36)"><g fill="#fff">${MARK}</g><path fill="url(#g)" d="${SWOOSH}"/><path fill="url(#g)" d="${CHEVRON}"/></g></svg>`;
