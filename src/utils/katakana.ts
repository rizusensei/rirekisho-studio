/**
 * Offline Indonesian Romaji -> Katakana (ふりがな) transliterator.
 * Produces clean Katakana words separated by nakaguro (・), editable by user.
 */

const DIGRAPH_MAP: Record<string, string> = {
  // 3-char clusters
  sya: 'シャ', syi: 'シ', syu: 'シュ', sye: 'シェ', syo: 'ショ',
  sha: 'シャ', shi: 'シ', shu: 'シュ', she: 'シェ', sho: 'ショ',
  cha: 'チャ', chi: 'チ', chu: 'チュ', che: 'チェ', cho: 'チョ',
  cya: 'チャ', cyu: 'チュ', cyo: 'チョ',
  nya: 'ニャ', nyi: 'ニ', nyu: 'ニュ', nye: 'ニェ', nyo: 'ニョ',
  kya: 'キャ', kyu: 'キュ', kyo: 'キョ',
  gya: 'ギャ', gyu: 'ギュ', gyo: 'ギョ',
  hya: 'ヒャ', hyu: 'ヒュ', hyo: 'ヒョ',
  bya: 'ビャ', byu: 'ビュ', byo: 'ビョ',
  pya: 'ピャ', pyu: 'ピュ', pyo: 'ピョ',
  mya: 'ミャ', myu: 'ミュ', myo: 'ミョ',
  rya: 'リャ', ryu: 'リュ', ryo: 'リョ',
  lya: 'リャ', lyu: 'リュ', lyo: 'リョ',
  dya: 'ディヤ', dyu: 'デュ', dyo: 'ディヨ',
  tya: 'ティア', tyu: 'ティユ', tyo: 'ティヨ',
  tsa: 'ツァ', tsi: 'ツィ', tsu: 'ツ', tse: 'ツェ', tso: 'ツォ',
  kha: 'ハ', khi: 'ヒ', khu: 'フ', khe: 'ヘ', kho: 'ホ',
  dha: 'ダ', dhi: 'ディ', dhu: 'ドゥ', dhe: 'デ', dho: 'ド',
  tha: 'タ', thi: 'ティ', thu: 'トゥ', the: 'テ', tho: 'ト',
  nga: 'ンガ', ngi: 'ンギ', ngu: 'ング', nge: 'ンゲ', ngo: 'ンゴ',
  dwi: 'ドウィ', dwy: 'ドウィ',
  tri: 'トリ', pra: 'プラ', pri: 'プリ', pro: 'プロ',
  tra: 'トラ', tro: 'トロ', dra: 'ドラ', dri: 'ドリ',
  bra: 'ブラ', bri: 'ブリ', sri: 'スリ', kri: 'クリ',
};

const TWO_CHAR_MAP: Record<string, string> = {
  ka: 'カ', ki: 'キ', ku: 'ク', ke: 'ケ', ko: 'コ',
  ga: 'ガ', gi: 'ギ', gu: 'グ', ge: 'ゲ', go: 'ゴ',
  sa: 'サ', si: 'シ', su: 'ス', se: 'セ', so: 'ソ',
  za: 'ザ', zi: 'ジ', zu: 'ズ', ze: 'ゼ', zo: 'ゾ',
  ta: 'タ', ti: 'ティ', tu: 'トゥ', te: 'テ', to: 'ト',
  da: 'ダ', di: 'ディ', du: 'ドゥ', de: 'デ', do: 'ド',
  na: 'ナ', ni: 'ニ', nu: 'ヌ', ne: 'ネ', no: 'ノ',
  ha: 'ハ', hi: 'ヒ', hu: 'フ', he: 'ヘ', ho: 'ホ',
  ba: 'バ', bi: 'ビ', bu: 'ブ', be: 'ベ', bo: 'ボ',
  pa: 'パ', pi: 'ピ', pu: 'プ', pe: 'ペ', po: 'ポ',
  ma: 'マ', mi: 'ミ', mu: 'ム', me: 'メ', mo: 'モ',
  ya: 'ヤ', yi: 'イ', yu: 'ユ', ye: 'イェ', yo: 'ヨ',
  ra: 'ラ', ri: 'リ', ru: 'ル', re: 'レ', ro: 'ロ',
  la: 'ラ', li: 'リ', lu: 'ル', le: 'レ', lo: 'ロ',
  wa: 'ワ', wi: 'ウィ', wu: 'ウ', we: 'ウェ', wo: 'ウォ',
  fa: 'ファ', fi: 'フィ', fu: 'フ', fe: 'フェ', fo: 'フォ',
  va: 'ヴァ', vi: 'ヴィ', vu: 'ヴ', ve: 'ヴェ', vo: 'ヴォ',
  ja: 'ジャ', ji: 'ジ', ju: 'ジュ', je: 'ジェ', jo: 'ジョ',
  ca: 'チャ', ci: 'チ', cu: 'チュ', ce: 'チェ', co: 'チョ',
  qa: 'カ', qi: 'キ', qu: 'ク', qe: 'ケ', qo: 'コ',
  xa: 'ザ', xi: 'シ', xu: 'クス', xe: 'ゼ', xo: 'ゾ',
  ng: 'ング',
  kh: 'フ',
  sy: 'シュ',
  sh: 'シュ',
  ch: 'チ',
};

const SINGLE_VOWEL: Record<string, string> = {
  a: 'ア', i: 'イ', u: 'ウ', e: 'エ', o: 'オ',
};

const CODA_CONSONANT: Record<string, string> = {
  b: 'ブ', c: 'ク', d: 'ド', f: 'フ', g: 'グ', h: '',
  j: 'ジ', k: 'ク', l: 'ル', m: 'ム', n: 'ン', p: 'プ',
  q: 'ク', r: 'ル', s: 'ス', t: 'ト', v: 'ヴ', w: 'ウ',
  x: 'クス', y: 'イ', z: 'ズ',
};

function convertWord(word: string): string {
  const clean = word.toLowerCase().replace(/[^a-z]/g, '');
  if (!clean) return '';

  let result = '';
  let i = 0;

  while (i < clean.length) {
    // Handle double consonant (gemination -> ッ except n/m/h)
    if (
      i + 1 < clean.length &&
      clean[i] === clean[i + 1] &&
      !SINGLE_VOWEL[clean[i]] &&
      clean[i] !== 'n' &&
      clean[i] !== 'm' &&
      clean[i] !== 'h'
    ) {
      result += 'ッ';
      i += 1;
      continue;
    }

    // Try 3-char digraphs
    if (i + 3 <= clean.length) {
      const sub3 = clean.slice(i, i + 3);
      if (DIGRAPH_MAP[sub3]) {
        result += DIGRAPH_MAP[sub3];
        i += 3;
        continue;
      }
    }

    // Try 2-char syllables
    if (i + 2 <= clean.length) {
      const sub2 = clean.slice(i, i + 2);
      if (TWO_CHAR_MAP[sub2]) {
        result += TWO_CHAR_MAP[sub2];
        i += 2;
        continue;
      }
    }

    const ch = clean[i];
    if (SINGLE_VOWEL[ch]) {
      result += SINGLE_VOWEL[ch];
      i += 1;
      continue;
    }

    // Standalone 'n' or 'm' before b/p/m -> ン
    if (ch === 'n') {
      result += 'ン';
      i += 1;
      continue;
    }
    if (ch === 'm' && i + 1 < clean.length && 'bpm'.includes(clean[i + 1])) {
      result += 'ン';
      i += 1;
      continue;
    }

    result += CODA_CONSONANT[ch] ?? '';
    i += 1;
  }

  return result;
}

export function romajiNameToKatakana(fullName: string): string {
  const words = fullName
    .trim()
    .split(/[\s.,'-]+/)
    .filter(Boolean);
  return words.map(convertWord).filter(Boolean).join('・');
}

export function isKatakanaFurigana(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed) return false;
  // Allow Katakana, prolonged sound mark ー, middle dot ・, spaces
  return /^[\u30A0-\u30FFー・\s　]+$/.test(trimmed);
}
