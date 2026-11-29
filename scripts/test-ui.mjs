// The text-size setting and the key picker's names (src/textSize.js).
// `npm test` runs this after the sync and registry checks.
import { TEXT_SIZES, normTextSize, zoomFor, readTextSize, setTextSize, applyTextSize, prettyKey, TEXT_SIZE_KEY } from '../src/textSize.js';

let failures = 0, n = 0;
const check = (name, fn) => { try { fn(); console.log(`  ✓ ${name}`); } catch (e) { failures++; console.log(`  ✗ ${name}\n      ${e.message}`); } };
const eq = (a, b, what) => { n++; if (a !== b) throw new Error(`${what}: ${JSON.stringify(a)}, expected ${JSON.stringify(b)}`); };

const mem = new Map();
globalThis.localStorage = { getItem: k => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: k => mem.delete(k) };
const props = new Map();
globalThis.document = { documentElement: { dataset: {}, style: { setProperty: (k, v) => props.set(k, v), removeProperty: k => props.delete(k) } } };

console.log('\nText size');
check('two sizes: Standard (1) and Large (1.15)', () => {
  eq(TEXT_SIZES.map(s => s.id).join(), 'standard,large', 'ids');
  eq(zoomFor('standard'), 1, 'standard'); eq(zoomFor('large'), 1.15, 'large');
});
check('anything unknown reads as Standard', () => {
  for (const v of [undefined, null, '', 'huge', 3, {}]) eq(normTextSize(v), 'standard', String(v));
  mem.set(TEXT_SIZE_KEY, 'not json'); eq(readTextSize(), 'standard', 'bad JSON');
  mem.set(TEXT_SIZE_KEY, '"huge"'); eq(readTextSize(), 'standard', 'unknown value');
  mem.delete(TEXT_SIZE_KEY); eq(readTextSize(), 'standard', 'nothing stored');
});
check('Large is stored as JSON, applied to the page, and Standard removes both', () => {
  setTextSize('large');
  eq(mem.get(TEXT_SIZE_KEY), '"large"', 'stored'); eq(readTextSize(), 'large', 'read back');
  eq(document.documentElement.dataset.fwText, 'large', 'data attribute'); eq(props.get('--fw-zoom'), '1.15', '--fw-zoom');
  setTextSize('standard');
  eq(mem.has(TEXT_SIZE_KEY), false, 'standard is the absence of the key'); eq(props.has('--fw-zoom'), false, 'zoom removed');
  applyTextSize('huge'); eq(document.documentElement.dataset.fwText, 'standard', 'apply normalises');
});

console.log('\nKey names');
check('C# → C♯ and Eb → E♭; pretty names and naturals pass through', () => {
  const plain = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
  eq(plain.map(prettyKey).join(' '), 'C C♯ D E♭ E F F♯ G A♭ A B♭ B', 'sharps and flats');
  eq(['D♭', 'F♯', 'B', 'b'].map(prettyKey).join(' '), 'D♭ F♯ B b', 'unchanged');
});

console.log(failures ? `\n${failures} check(s) failed.` : `\nAll UI checks passed. ${n} assertions.`);
process.exit(failures ? 1 : 0);
