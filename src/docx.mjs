// Writes a real Word file without any library: a .docx is a zip of a few XML files.
import { deflateRawSync, crc32 } from 'node:zlib';

const x = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
const FONT = '<w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri" w:eastAsia="Calibri"/>';
const PAGE = { w: 12240, h: 15840, side: 792, top: 600 };
const RIGHT = PAGE.w - PAGE.side * 2;

/** size in half points, before and after in twentieths of a point */
const style = (id, name, { size, bold, color, before = 0, after = 0, line = 240, extra = '' }) => `<w:style w:type="paragraph" w:styleId="${id}"${id === 'Normal' ? ' w:default="1"' : ''}><w:name w:val="${name}"/>${id === 'Normal' ? '' : '<w:basedOn w:val="Normal"/>'}<w:qFormat/><w:pPr>${extra}<w:spacing w:before="${before}" w:after="${after}" w:line="${line}" w:lineRule="auto"/>${id === 'Heading1' ? '<w:outlineLvl w:val="0"/>' : ''}</w:pPr><w:rPr>${id === 'Normal' ? FONT : ''}${bold ? '<w:b/>' : ''}${color ? `<w:color w:val="${color}"/>` : ''}${size ? `<w:sz w:val="${size}"/><w:szCs w:val="${size}"/>` : ''}</w:rPr></w:style>`;
const TAB = `<w:tabs><w:tab w:val="right" w:pos="${RIGHT}"/></w:tabs>`;
/** n: the text size in half points */
const styles = (n) => `${HEAD}<w:styles ${W}><w:docDefaults><w:rPrDefault><w:rPr>${FONT}<w:sz w:val="${n}"/><w:szCs w:val="${n}"/><w:lang w:val="en-US"/></w:rPr></w:rPrDefault></w:docDefaults>${[
  style('Normal', 'Normal', { size: n }),
  style('Name', 'Title', { size: n * 2, bold: true }),
  style('Headline', 'Subtitle', { size: n + 4, bold: true, color: '1B3FAE' }),
  style('Sub', 'Focus', { color: '333333' }),
  style('Contact', 'Contact', { before: 20 }),
  style('Heading1', 'heading 1', { size: n + 2, bold: true, color: '1B3FAE', before: 90, after: 30, extra: '<w:keepNext/><w:pBdr><w:bottom w:val="single" w:sz="6" w:space="0" w:color="9DB0DC"/></w:pBdr>' }),
  style('Job', 'Job', { before: 50, extra: `<w:keepNext/>${TAB}` }),
  style('At', 'Employer', { color: '333333', extra: '<w:keepNext/>' }),
  style('Line', 'Dated line', { extra: TAB }),
  style('Point', 'List Bullet', { extra: '<w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr>', before: 8 }),
  style('Other', 'Other', { before: 50 }),
].join('')}</w:styles>`;
const NUMBERING = `${HEAD}<w:numbering ${W}><w:abstractNum w:abstractNumId="0"><w:multiLevelType w:val="singleLevel"/><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="\u2022"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="240" w:hanging="200"/></w:pPr><w:rPr>${FONT}</w:rPr></w:lvl></w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num></w:numbering>`;
const SETTINGS = `${HEAD}<w:settings ${W}><w:defaultTabStop w:val="720"/><w:compat><w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word" w:val="15"/></w:compat></w:settings>`;

function zip(files) {
  const parts = [], central = [];
  let at = 0;
  for (const [name, content] of files) {
    const raw = Buffer.from(content, 'utf8'), data = deflateRawSync(raw, { level: 9 }), n = Buffer.from(name);
    const common = Buffer.alloc(26);
    common.writeUInt16LE(20, 0); common.writeUInt16LE(0x800, 2); common.writeUInt16LE(8, 4);
    common.writeUInt16LE(0, 6); common.writeUInt16LE(0x5a21, 8); // fixed date, so the same content gives the same file
    common.writeUInt32LE(crc32(raw), 10); common.writeUInt32LE(data.length, 14); common.writeUInt32LE(raw.length, 18); common.writeUInt16LE(n.length, 22);
    parts.push(Buffer.from([0x50, 0x4b, 3, 4]), common, n, data);
    const tail = Buffer.alloc(14);
    tail.writeUInt32LE(at, 10);
    central.push(Buffer.from([0x50, 0x4b, 1, 2, 20, 0]), common, tail, n);
    at += 30 + n.length + data.length;
  }
  const dir = Buffer.concat(central), end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(files.length, 8); end.writeUInt16LE(files.length, 10); end.writeUInt32LE(dir.length, 12); end.writeUInt32LE(at, 16);
  return Buffer.concat([...parts, dir, end]);
}

/**
 * paragraphs: [{ style, runs: ["text", { t, bold, href }, { tab: true }] }]
 */
export function makeDocx(paragraphs, { title, author, subject, size = 10 }) {
  const links = [];
  const text = (t) => `<w:t xml:space="preserve">${x(t)}</w:t>`;
  const run = (r) => {
    if (typeof r === 'string') return `<w:r>${text(r)}</w:r>`;
    if (r.tab) return '<w:r><w:tab/></w:r>';
    const inner = `<w:r>${r.bold ? '<w:rPr><w:b/></w:rPr>' : ''}${text(r.t)}</w:r>`;
    if (!r.href) return inner;
    links.push(r.href);
    return `<w:hyperlink r:id="L${links.length}">${inner}</w:hyperlink>`;
  };
  const body = paragraphs.map((p) => `<w:p>${p.style ? `<w:pPr><w:pStyle w:val="${p.style}"/></w:pPr>` : ''}${p.runs.map(run).join('')}</w:p>`).join('');
  const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  return zip([
    ['[Content_Types].xml', `${HEAD}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/><Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>`],
    ['_rels/.rels', `${HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="R1" Type="${REL}/officeDocument" Target="word/document.xml"/><Relationship Id="R2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`],
    ['docProps/core.xml', `${HEAD}<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>${x(title)}</dc:title><dc:subject>${x(subject)}</dc:subject><dc:creator>${x(author)}</dc:creator></cp:coreProperties>`],
    ['word/document.xml', `${HEAD}<w:document ${W}><w:body>${body}<w:sectPr><w:pgSz w:w="${PAGE.w}" w:h="${PAGE.h}"/><w:pgMar w:top="${PAGE.top}" w:right="${PAGE.side}" w:bottom="${PAGE.top}" w:left="${PAGE.side}" w:header="300" w:footer="300" w:gutter="0"/></w:sectPr></w:body></w:document>`],
    ['word/styles.xml', styles(Math.round(size * 2))],
    ['word/numbering.xml', NUMBERING],
    ['word/settings.xml', SETTINGS],
    ['word/_rels/document.xml.rels', `${HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="S1" Type="${REL}/styles" Target="styles.xml"/><Relationship Id="S2" Type="${REL}/numbering" Target="numbering.xml"/><Relationship Id="S3" Type="${REL}/settings" Target="settings.xml"/>${links.map((h, i) => `<Relationship Id="L${i + 1}" Type="${REL}/hyperlink" Target="${x(h)}" TargetMode="External"/>`).join('')}</Relationships>`],
  ]);
}
