import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '../App';
import {
  convertToZhuyinIvs,
  countChineseChars,
  HIGH_FREQUENCY_POLYPHONES,
  POLYPHONE_READINGS,
} from '../components/zhuyin/polyphoneDict';
import {
  DAILY_ACTIVITY_POOL,
  UNIT09_MISCONCEPTION_GUIDES,
} from '../units/math-1a-unit09-clock/data/clockData';
import {
  U9_LIFE_SCHEDULE_SKINS,
  U9_STAGE5_ORDER_SETS,
  U9_STAGE5_SILLY_TEMPLATES,
} from '../units/math-1a-unit09-clock/engine/clockEngine';
import { UNIT06_MISCONCEPTION_GUIDES } from '../units/math-1a-unit06-addition/data/additionData';
import {
  U6_STAGE5_ORDER_SETS,
  U6_STAGE5_SILLY_TEMPLATES,
  U6_STORY_SKINS,
} from '../units/math-1a-unit06-addition/engine/additionEngine';
import { UNIT07_MISCONCEPTION_GUIDES } from '../units/math-1a-unit07-shapes/data/shapesData';
import {
  EVERYDAY_SHAPE_OBJECTS,
  U7_STAGE5_ORDER_SETS,
  U7_STAGE5_SILLY_TEMPLATES,
} from '../units/math-1a-unit07-shapes/engine/shapesEngine';
import { UNIT08_MISCONCEPTION_GUIDES } from '../units/math-1a-unit08-subtraction/data/subtractionData';
import {
  U8_STAGE5_ORDER_SETS,
  U8_STAGE5_SILLY_TEMPLATES,
} from '../units/math-1a-unit08-subtraction/engine/subtractionEngine';
import { MANDARIN_L01_MISCONCEPTION_GUIDES } from '../units/mandarin-1a-lesson01-walk/data/mandarinL01Data';
import {
  STAGE1_CHAR_BANK,
  STAGE2_RADICAL_BANK,
  STAGE3_DIRECTION_BANK,
  STAGE4_PUNCT_POOL,
  STAGE4_SENTENCE_POOL,
  STAGE5_ORDER_SETS,
  STAGE5_SILLY_POOL,
} from '../units/mandarin-1a-lesson01-walk/engine/mandarinL01Engine';
import { MANDARIN_L02_MISCONCEPTION_GUIDES } from '../units/mandarin-1a-lesson02-wind/data/mandarinL02Data';
import {
  L02_STAGE1_CHAR_BANK,
  L02_STAGE2_RADICAL_BANK,
  L02_STAGE3_SCENE_BANK,
  L02_STAGE4_FILL_POOL,
  L02_STAGE4_SENTENCE_POOL,
  L02_STAGE5_ORDER_SETS,
  L02_STAGE5_SILLY_POOL,
} from '../units/mandarin-1a-lesson02-wind/engine/mandarinL02Engine';
import { MANDARIN_L03_MISCONCEPTION_GUIDES } from '../units/mandarin-1a-lesson03-train/data/mandarinL03Data';
import {
  L03_STAGE1_CHAR_BANK,
  L03_STAGE2_PICTOGRAPH_BANK,
  L03_STAGE3_COUPLING_BANK,
  L03_STAGE4_RHYTHM_POOL,
  L03_STAGE4_SENTENCE_POOL,
  L03_STAGE5_ORDER_SETS,
  L03_STAGE5_SILLY_POOL,
} from '../units/mandarin-1a-lesson03-train/engine/mandarinL03Engine';
import { MANDARIN_L04_MISCONCEPTION_GUIDES } from '../units/mandarin-1a-lesson04-ask/data/mandarinL04Data';
import {
  L04_STAGE1_CHAR_BANK,
  L04_STAGE2_LOOKALIKE_BANK,
  L04_STAGE3_SCENE_BANK,
  L04_STAGE4_PUNCT_FILL_POOL,
  L04_STAGE4_SENTENCE_POOL,
  L04_STAGE5_ORDER_SETS,
  L04_STAGE5_SILLY_POOL,
} from '../units/mandarin-1a-lesson04-ask/engine/mandarinL04Engine';
import { MANDARIN_L05_MISCONCEPTION_GUIDES } from '../units/mandarin-1a-lesson05-slide/data/mandarinL05Data';
import {
  L05_STAGE1_CHAR_BANK,
  L05_STAGE2_PALETTE_BANK,
  L05_STAGE3_SCENE_BANK,
  L05_STAGE4_PATTERN_FILL_POOL,
  L05_STAGE4_SENTENCE_POOL,
  L05_STAGE5_ORDER_SETS,
  L05_STAGE5_SILLY_POOL,
} from '../units/mandarin-1a-lesson05-slide/engine/mandarinL05Engine';
import { MANDARIN_L06_MISCONCEPTION_GUIDES } from '../units/mandarin-1a-lesson06-swing/data/mandarinL06Data';
import {
  L06_STAGE1_CHAR_BANK,
  L06_STAGE2_PUZZLE_BANK,
  L06_STAGE3_SCENE_BANK,
  L06_STAGE4_PATTERN_FILL_POOL,
  L06_STAGE4_SENTENCE_POOL,
  L06_STAGE5_ORDER_SETS,
  L06_STAGE5_SILLY_POOL,
} from '../units/mandarin-1a-lesson06-swing/engine/mandarinL06Engine';
import { MANDARIN_L07_MISCONCEPTION_GUIDES } from '../units/mandarin-1a-lesson07-echo/data/mandarinL07Data';
import {
  L07_STAGE1_CHAR_BANK,
  L07_STAGE2_VAULT_BANK,
  L07_STAGE3_SCENE_BANK,
  L07_STAGE4_PATTERN_FILL_POOL,
  L07_STAGE4_SENTENCE_POOL,
  L07_STAGE5_ORDER_SETS,
  L07_STAGE5_SILLY_POOL,
} from '../units/mandarin-1a-lesson07-echo/engine/mandarinL07Engine';
import { VISUAL_ATLAS_CATALOG } from '../components/atlas/visualAtlasEngine';
import { MANDARIN_VISUAL_ATLAS_CATALOG } from '../components/mandarinAtlas/mandarinVisualAtlasEngine';
import { FEYNMAN_MISSIONS } from '../components/feynman/feynmanEngine';
import { MANDARIN_FEYNMAN_MISSIONS } from '../components/mandarinFeynman/mandarinFeynmanEngine';
import { MATH_MOCK_BANK } from '../components/mockExam/mathMockBank';
import { MANDARIN_MOCK_BANK } from '../components/mockExam/mandarinMockBank';
import { SEMESTER_PACKS } from '../semesters/registry';
import { G1S1_MATH_STORY_SKINS } from '../utils/g1s1MathStorySkins';
import {
  DT_STAGE1_INTRO_SKINS,
  DT_STAGE4_INTRO_SKINS,
  DT_STAGE5_COURT_SCRIPTS,
  G1S1_DEEP_THINKING_SKINS,
} from '../utils/g1s1DeepThinkingSkins';
import { DEEP_THINKING_MISCONCEPTION_GUIDES } from '../units/math-1a-deep-thinking/data/mathDeepThinkingData';
import {
  DT_STAGE1_DETECTIVE_SETS,
  DT_STAGE2_REVERSE_BANK,
  DT_STAGE3_TIME_BANK,
  DT_STAGE4_ORDER_SETS,
  DT_STAGE5_COURT_BANK,
  DT_STAGE5_COURT_PROMPT,
} from '../units/math-1a-deep-thinking/engine/mathDeepThinkingEngine';

const SRC_ROOT = path.resolve(__dirname, '..');
const REPO_ROOT = path.resolve(SRC_ROOT, '..');
const FONT_WOFF2_PATH = path.join(REPO_ROOT, 'public/fonts/BpmfGenSenRounded-M-Subset.woff2');

const WOFF2_KNOWN_TAGS = [
  'cmap', 'head', 'hhea', 'hmtx', 'maxp', 'name', 'OS/2', 'post', 'cvt ', 'fpgm', 'glyf',
  'loca', 'prep', 'CFF ', 'VORG', 'EBDT', 'EBLC', 'gasp', 'hdmx', 'kern', 'LTSH', 'PCLT',
  'VDMX', 'vhea', 'vmtx', 'BASE', 'GDEF', 'GPOS', 'GSUB', 'EBSC', 'JSTF', 'MATH', 'CBDT',
  'CBLC', 'COLR', 'CPAL', 'SVG ', 'sbix', 'acnt', 'avar', 'bdat', 'bloc', 'bsln', 'cvar',
  'fdsc', 'feat', 'fmtx', 'fvar', 'gvar', 'hsty', 'just', 'lcar', 'mort', 'morx', 'opbd',
  'prop', 'trak', 'Zapf', 'Silf', 'Glat', 'Gloc', 'Feat', 'Sill',
];

function parseWoff2Cmap(woff2Buffer: Buffer): {
  cmapMap: Map<number, number>;
  uvsMap: Map<string, number>;
} {
  const numTables = woff2Buffer.readUInt16BE(12);
  const totalCompressedSize = woff2Buffer.readUInt32BE(20);
  let off = 48;

  const readBase128 = (): number => {
    let acc = 0;
    for (let i = 0; i < 5; i += 1) {
      const b = woff2Buffer[off];
      off += 1;
      acc = (acc << 7) | (b & 0x7f);
      if ((b & 0x80) === 0) return acc;
    }
    throw new Error('Invalid WOFF2 UIntBase128');
  };

  const tables: Array<{ tag: string; transformLen: number }> = [];
  for (let i = 0; i < numTables; i += 1) {
    const flags = woff2Buffer[off];
    off += 1;
    const tagIdx = flags & 0x3f;
    let tag: string;
    if (tagIdx === 63) {
      tag = woff2Buffer.toString('ascii', off, off + 4);
      off += 4;
    } else {
      tag = WOFF2_KNOWN_TAGS[tagIdx];
    }
    const origLen = readBase128();
    const transformVersion = (flags >> 6) & 0x03;
    let transformLen = origLen;
    if (tag === 'glyf' || tag === 'loca' ? transformVersion === 0 : transformVersion !== 0) {
      transformLen = readBase128();
    }
    tables.push({ tag, transformLen });
  }

  const decompressed = zlib.brotliDecompressSync(
    woff2Buffer.subarray(off, off + totalCompressedSize),
  );
  let dOff = 0;
  let cmapBuf: Buffer | null = null;
  for (const t of tables) {
    if (t.tag === 'cmap') {
      cmapBuf = decompressed.subarray(dOff, dOff + t.transformLen);
      break;
    }
    dOff += t.transformLen;
  }
  if (!cmapBuf) {
    throw new Error('Missing cmap table in BpmfGenSenRounded-M-Subset.woff2');
  }

  const cmapMap = new Map<number, number>();
  const uvsMap = new Map<string, number>();
  const numSub = cmapBuf.readUInt16BE(2);

  for (let i = 0; i < numSub; i += 1) {
    const subOff = cmapBuf.readUInt32BE(8 + i * 8);
    const fmt = cmapBuf.readUInt16BE(subOff);
    if (fmt === 12) {
      const numGroups = cmapBuf.readUInt32BE(subOff + 12);
      for (let g = 0; g < numGroups; g += 1) {
        const start = cmapBuf.readUInt32BE(subOff + 16 + g * 12);
        const end = cmapBuf.readUInt32BE(subOff + 20 + g * 12);
        const startGid = cmapBuf.readUInt32BE(subOff + 24 + g * 12);
        for (let cp = start; cp <= end; cp += 1) {
          cmapMap.set(cp, startGid + (cp - start));
        }
      }
    } else if (fmt === 14) {
      const numVar = cmapBuf.readUInt32BE(subOff + 6);
      for (let v = 0; v < numVar; v += 1) {
        const vs =
          (cmapBuf[subOff + 10 + v * 11] << 16) |
          (cmapBuf[subOff + 11 + v * 11] << 8) |
          cmapBuf[subOff + 12 + v * 11];
        const nonDefOff = cmapBuf.readUInt32BE(subOff + 17 + v * 11);
        if (nonDefOff !== 0) {
          const numMappings = cmapBuf.readUInt32BE(subOff + nonDefOff);
          for (let m = 0; m < numMappings; m += 1) {
            const base =
              (cmapBuf[subOff + nonDefOff + 4 + m * 5] << 16) |
              (cmapBuf[subOff + nonDefOff + 5 + m * 5] << 8) |
              cmapBuf[subOff + nonDefOff + 6 + m * 5];
            const gid = cmapBuf.readUInt16BE(subOff + nonDefOff + 7 + m * 5);
            uvsMap.set(`${base.toString(16)}_${vs.toString(16)}`, gid);
          }
        }
      }
    }
  }

  return { cmapMap, uvsMap };
}

function walkSourceFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkSourceFiles(full));
    } else if (/\.(ts|tsx|css)$/.test(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

const PRODUCTION_FILES = walkSourceFiles(SRC_ROOT).filter(
  (file) => !file.includes('__tests__') && !file.endsWith('.test.ts') && !file.endsWith('.test.tsx'),
);

function stripComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
}

describe('Global Compliance Gate (design_principles.md)', () => {
  it('enforces ZERO speechSynthesis / SpeechSynthesisUtterance across entire codebase', () => {
    for (const file of PRODUCTION_FILES) {
      const content = fs.readFileSync(file, 'utf-8');
      expect(content, `Forbidden speechSynthesis found in ${file}`).not.toMatch(
        /speechSynthesis|SpeechSynthesisUtterance/i,
      );
    }
  });

  it('enforces ZERO HTML <ruby> or <rt> replacement tags across entire codebase', () => {
    for (const file of PRODUCTION_FILES) {
      const code = stripComments(fs.readFileSync(file, 'utf-8'));
      expect(code, `Forbidden <ruby> tag found in ${file}`).not.toMatch(/<\s*ruby\b/i);
      expect(code, `Forbidden <rt> tag found in ${file}`).not.toMatch(/<\s*rt\b/i);
    }
  });

  it('enforces ZERO SVG <title> tooltips across all components', () => {
    for (const file of PRODUCTION_FILES) {
      const code = stripComments(fs.readFileSync(file, 'utf-8'));
      expect(code, `Forbidden <title> tooltip found in ${file}`).not.toMatch(/<\s*title\b/i);
    }
  });

  it('enforces ZERO cold red cross emoji (❌) in child-facing UI or data', () => {
    for (const file of PRODUCTION_FILES) {
      const content = fs.readFileSync(file, 'utf-8');
      expect(content, `Forbidden ❌ found in ${file}`).not.toContain('❌');
    }
  });

  it('enforces ZERO rare radical codepoints (𠂇 / 亻) and ZERO out-of-scope Mandarin terms across Mandarin L01–L07 production files', () => {
    const rareRadicals = ['\u{20087}', '\u4EBB'];
    for (const file of PRODUCTION_FILES) {
      const content = fs.readFileSync(file, 'utf-8');
      for (const rare of rareRadicals) {
        expect(content, `Forbidden rare radical found in ${file}`).not.toContain(rare);
      }
    }

    const forbiddenMandarinTerms = [
      '動詞',
      '副詞',
      '名詞',
      '形容詞',
      '譬喻',
      '擬人',
      '類疊',
      '排比',
      '倒敘',
      '複句',
      '多音字',
    ];
    const mandarinFiles = PRODUCTION_FILES.filter(
      (f) =>
        f.includes('mandarin-1a-lesson01-walk') ||
        f.includes('mandarin-1a-lesson02-wind') ||
        f.includes('mandarin-1a-lesson03-train') ||
        f.includes('mandarin-1a-lesson04-ask') ||
        f.includes('mandarin-1a-lesson05-slide') ||
        f.includes('mandarin-1a-lesson06-swing') ||
        f.includes('mandarin-1a-lesson07-echo'),
    );
    expect(mandarinFiles.length).toBeGreaterThanOrEqual(73);
    for (const file of mandarinFiles) {
      const code = stripComments(fs.readFileSync(file, 'utf-8'));
      for (const term of forbiddenMandarinTerms) {
        expect(code, `Out-of-scope Mandarin term "${term}" found in ${file}`).not.toContain(term);
      }
      if (
        file.includes('mandarin-1a-lesson03-train') ||
        file.includes('mandarin-1a-lesson04-ask') ||
        file.includes('mandarin-1a-lesson05-slide') ||
        file.includes('mandarin-1a-lesson06-swing') ||
        file.includes('mandarin-1a-lesson07-echo')
      ) {
        expect(code, `Out-of-scope Mandarin term "量詞" found in ${file}`).not.toContain('量詞');
      }
      if (
        file.includes('mandarin-1a-lesson04-ask') ||
        file.includes('mandarin-1a-lesson05-slide') ||
        file.includes('mandarin-1a-lesson06-swing') ||
        file.includes('mandarin-1a-lesson07-echo')
      ) {
        expect(code, `Out-of-scope Mandarin term "疑問詞" found in ${file}`).not.toContain('疑問詞');
        expect(code, `Out-of-scope Mandarin term "設問" found in ${file}`).not.toContain('設問');
      }
      if (
        file.includes('mandarin-1a-lesson05-slide') ||
        file.includes('mandarin-1a-lesson06-swing') ||
        file.includes('mandarin-1a-lesson07-echo')
      ) {
        expect(code, `Out-of-scope Mandarin term "修辭" found in ${file}`).not.toContain('修辭');
      }
      if (
        file.includes('mandarin-1a-lesson06-swing') ||
        file.includes('mandarin-1a-lesson07-echo')
      ) {
        expect(code, `Out-of-scope Mandarin term "代詞" found in ${file}`).not.toContain('代詞');
        expect(code, `Out-of-scope Mandarin term "對偶" found in ${file}`).not.toContain('對偶');
      }
      if (file.includes('mandarin-1a-lesson07-echo')) {
        expect(code, `Out-of-scope Mandarin term "語氣助詞" found in ${file}`).not.toContain('語氣助詞');
        expect(code, `Out-of-scope Mandarin term "狀聲詞" found in ${file}`).not.toContain('狀聲詞');
        expect(code, `Out-of-scope Mandarin term "回文" found in ${file}`).not.toContain('回文');
      }
      if (
        file.includes('mandarin-1a-lesson01-walk') ||
        file.includes('mandarin-1a-lesson02-wind') ||
        file.includes('mandarin-1a-lesson03-train') ||
        file.includes('mandarin-1a-lesson04-ask') ||
        file.includes('mandarin-1a-lesson05-slide') ||
        file.includes('mandarin-1a-lesson06-swing') ||
        file.includes('mandarin-1a-lesson07-echo')
      ) {
        expect(code, `Forbidden PR #9 copy "亮著的" found in ${file}`).not.toContain('亮著的');
      }
    }

    const forbiddenMandarinAtlasTerms = [
      ...forbiddenMandarinTerms,
      '助詞',
      '連詞',
      '回文',
      '疊字',
      '聲母',
      '韻母',
      '前鼻',
      '後鼻',
      '量詞',
      '疑問詞',
      '設問',
      '修辭',
      '代詞',
      '對偶',
      '語氣助詞',
      '狀聲詞',
      '亮著的',
    ];
    const mandarinAtlasFiles = PRODUCTION_FILES.filter((f) =>
      f.includes(`${path.sep}mandarinAtlas${path.sep}`),
    );
    expect(mandarinAtlasFiles.length).toBeGreaterThanOrEqual(8);
    for (const file of mandarinAtlasFiles) {
      const code = stripComments(fs.readFileSync(file, 'utf-8'));
      for (const term of forbiddenMandarinAtlasTerms) {
        expect(
          code,
          `Out-of-scope Mandarin Atlas term "${term}" found in ${file}`,
        ).not.toContain(term);
      }
    }

    const mandarinFeynmanFiles = PRODUCTION_FILES.filter((f) =>
      f.includes(`${path.sep}mandarinFeynman${path.sep}`),
    );
    expect(mandarinFeynmanFiles.length).toBeGreaterThanOrEqual(5);
    for (const file of mandarinFeynmanFiles) {
      const code = stripComments(fs.readFileSync(file, 'utf-8'));
      for (const term of forbiddenMandarinAtlasTerms) {
        expect(
          code,
          `Out-of-scope Mandarin Feynman term "${term}" found in ${file}`,
        ).not.toContain(term);
      }
    }

    const mockExamFiles = PRODUCTION_FILES.filter((f) =>
      f.includes(`${path.sep}mockExam${path.sep}`),
    );
    expect(mockExamFiles.length).toBeGreaterThanOrEqual(7);
    for (const file of mockExamFiles) {
      const code = stripComments(fs.readFileSync(file, 'utf-8'));
      for (const term of forbiddenMandarinAtlasTerms) {
        expect(
          code,
          `Out-of-scope Mandarin term "${term}" found in Mock Exam file ${file}`,
        ).not.toContain(term);
      }
      expect(
        code,
        `Forbidden anxiety countdown / red timer style found in Mock Exam file ${file}`,
      ).not.toMatch(/countdown|timeLeft|text-red-|bg-red-|border-red-/i);
    }
  });

  it('enforces ZERO missing Hanzi across entire src/ against BpmfGenSenRounded-M-Subset.woff2 and verifies 和(ㄏㄢˋ), 個(˙ㄍㄜ), 了/少, 沒/好/看/露, 子(˙ㄗ)/空/說/撇 & 彈(ㄊㄢˊ)/哈/傳/谷/藏 IVS glyphs', () => {
    const buf = fs.readFileSync(FONT_WOFF2_PATH);
    const { cmapMap, uvsMap } = parseWoff2Cmap(buf);
    expect(cmapMap.size).toBeGreaterThan(4000);
    expect(uvsMap.size).toBeGreaterThan(1000);

    // Collect every unique Hanzi across all production files in src/
    const uniqueHanzi = new Set<number>();
    for (const file of PRODUCTION_FILES) {
      const content = fs.readFileSync(file, 'utf-8');
      for (const ch of Array.from(content)) {
        const cp = ch.codePointAt(0)!;
        if (cp >= 0x4e00 && cp <= 0x9fff) {
          uniqueHanzi.add(cp);
        }
      }
    }
    const missing: string[] = [];
    for (const cp of uniqueHanzi) {
      if (!cmapMap.has(cp)) {
        missing.push(`${String.fromCodePoint(cp)}(U+${cp.toString(16).toUpperCase()})`);
      }
    }
    expect(missing, `Missing Hanzi in BpmfGenSenRounded-M-Subset.woff2: ${missing.join(', ')}`).toEqual([]);

    // Verify 和 + U+E01E1 (ㄏㄢˋ) resolves to a distinct non-base glyph ID
    const cpHe = '和'.codePointAt(0)!;
    const baseHeGid = cmapMap.get(cpHe);
    const hanHeGid = uvsMap.get(`${cpHe.toString(16)}_e01e1`);
    expect(baseHeGid).toBeDefined();
    expect(hanHeGid).toBeDefined();
    expect(hanHeGid).not.toBe(baseHeGid);

    // Verify 個 + U+E01E1 (˙ㄍㄜ) resolves to a distinct non-base glyph ID
    const cpGe = '個'.codePointAt(0)!;
    const baseGeGid = cmapMap.get(cpGe);
    const neutralGeGid = uvsMap.get(`${cpGe.toString(16)}_e01e1`);
    expect(baseGeGid).toBeDefined();
    expect(neutralGeGid).toBeDefined();
    expect(neutralGeGid).not.toBe(baseGeGid);

    // Verify 了 (base=˙ㄌㄜ vs U+E01E1=ㄌㄧㄠˇ) & 少 (base=ㄕㄠˇ vs U+E01E1=ㄕㄠˋ) distinct UVS glyphs
    const cpLe = '了'.codePointAt(0)!;
    const baseLeGid = cmapMap.get(cpLe);
    const liaoLeGid = uvsMap.get(`${cpLe.toString(16)}_e01e1`);
    expect(baseLeGid).toBeDefined();
    expect(liaoLeGid).toBeDefined();
    expect(liaoLeGid).not.toBe(baseLeGid);

    const cpShao = '少'.codePointAt(0)!;
    const baseShaoGid = cmapMap.get(cpShao);
    const shao4Gid = uvsMap.get(`${cpShao.toString(16)}_e01e1`);
    expect(baseShaoGid).toBeDefined();
    expect(shao4Gid).toBeDefined();
    expect(shao4Gid).not.toBe(baseShaoGid);

    // Verify L5-L7 polyphones: 沒, 好, 看, 露, 子, 空, 說, 撇, 聽, 彈(ㄉㄢˋ/ㄊㄢˊ), 嗎, 哈, 傳, 谷, 藏 distinct UVS glyphs
    for (const polyChar of [
      '沒',
      '好',
      '看',
      '露',
      '子',
      '空',
      '說',
      '撇',
      '聽',
      '彈',
      '嗎',
      '哈',
      '傳',
      '谷',
      '藏',
    ] as const) {
      const cp = polyChar.codePointAt(0)!;
      const baseGid = cmapMap.get(cp);
      const altGid = uvsMap.get(`${cp.toString(16)}_e01e1`);
      expect(baseGid, `Missing base glyph for ${polyChar}`).toBeDefined();
      expect(altGid, `Missing U+E01E1 glyph for ${polyChar}`).toBeDefined();
      expect(altGid, `Base & U+E01E1 collided for ${polyChar}`).not.toBe(baseGid);
    }
  });

  it('enforces ZERO upper-grade out-of-scope geometry terms across Unit 7, Visual Atlas & Feynman Lab production files', () => {
    const forbiddenTerms = [
      '圓柱',
      '角柱',
      '角錐',
      '圓錐',
      '直角',
      '銳角',
      '鈍角',
      '周長',
      '平行',
      '對稱軸',
      '梯形',
      '菱形',
      '直徑',
      '半徑',
      '圓心',
    ];
    const targetFiles = PRODUCTION_FILES.filter(
      (f) =>
        f.includes('math-1a-unit07-shapes') ||
        f.includes('math-1a-deep-thinking') ||
        f.includes(`${path.sep}atlas${path.sep}`) ||
        f.includes(`${path.sep}feynman${path.sep}`) ||
        f.includes(`${path.sep}mockExam${path.sep}`),
    );
    expect(targetFiles.length).toBeGreaterThanOrEqual(27);
    for (const file of targetFiles) {
      const code = stripComments(fs.readFileSync(file, 'utf-8'));
      for (const term of forbiddenTerms) {
        expect(code, `Out-of-scope term "${term}" found in ${file}`).not.toContain(term);
      }
      if (
        file.includes('math-1a-deep-thinking') ||
        file.includes(`${path.sep}atlas${path.sep}`) ||
        file.includes(`${path.sep}feynman${path.sep}`) ||
        file.includes(`${path.sep}mockExam${path.sep}`)
      ) {
        expect(code, `Grade-2 clock term "幾時幾分" found in ${file}`).not.toContain('幾時幾分');
        expect(code, `Upper-grade geometry term "面積" found in ${file}`).not.toContain('面積');
      }
    }

    const mathUnitFiles = PRODUCTION_FILES.filter(
      (f) =>
        f.includes('math-1a-unit06-addition') ||
        f.includes('math-1a-unit07-shapes') ||
        f.includes('math-1a-unit08-subtraction') ||
        f.includes('math-1a-unit09-clock') ||
        f.includes('math-1a-deep-thinking'),
    );
    for (const file of mathUnitFiles) {
      const code = stripComments(fs.readFileSync(file, 'utf-8'));
      expect(code, `Forbidden PR #9 copy "亮著的" found in ${file}`).not.toContain('亮著的');
      if (file.includes('math-1a-unit09-clock') || file.includes('math-1a-deep-thinking')) {
        expect(code, `Grade-2 clock term "幾時幾分" found in ${file}`).not.toContain('幾時幾分');
      }
    }
  });

  it('keeps all unit engines (Math U6-U9 + Deep Thinking + Mandarin L01-L07), visualAtlasEngine, feynmanEngine, mockExamEngine, and recentQuestionPool 100% pure TypeScript with ZERO React imports', () => {
    const enginePaths = [
      path.join(SRC_ROOT, 'utils/recentQuestionPool.ts'),
      path.join(SRC_ROOT, 'utils/g1s1MathStorySkins.ts'),
      path.join(SRC_ROOT, 'utils/progressSync.ts'),
      path.join(SRC_ROOT, 'utils/pwa.ts'),
      path.join(SRC_ROOT, 'units/math-1a-unit06-addition/engine/additionEngine.ts'),
      path.join(SRC_ROOT, 'units/math-1a-unit07-shapes/engine/shapesEngine.ts'),
      path.join(SRC_ROOT, 'units/math-1a-unit08-subtraction/engine/subtractionEngine.ts'),
      path.join(SRC_ROOT, 'units/math-1a-unit09-clock/engine/clockEngine.ts'),
      path.join(SRC_ROOT, 'units/math-1a-deep-thinking/engine/mathDeepThinkingEngine.ts'),
      path.join(SRC_ROOT, 'units/mandarin-1a-lesson01-walk/engine/mandarinL01Engine.ts'),
      path.join(SRC_ROOT, 'units/mandarin-1a-lesson02-wind/engine/mandarinL02Engine.ts'),
      path.join(SRC_ROOT, 'units/mandarin-1a-lesson03-train/engine/mandarinL03Engine.ts'),
      path.join(SRC_ROOT, 'units/mandarin-1a-lesson04-ask/engine/mandarinL04Engine.ts'),
      path.join(SRC_ROOT, 'units/mandarin-1a-lesson05-slide/engine/mandarinL05Engine.ts'),
      path.join(SRC_ROOT, 'units/mandarin-1a-lesson06-swing/engine/mandarinL06Engine.ts'),
      path.join(SRC_ROOT, 'units/mandarin-1a-lesson07-echo/engine/mandarinL07Engine.ts'),
      path.join(SRC_ROOT, 'components/atlas/visualAtlasEngine.ts'),
      path.join(SRC_ROOT, 'components/mandarinAtlas/mandarinVisualAtlasEngine.ts'),
      path.join(SRC_ROOT, 'components/feynman/feynmanEngine.ts'),
      path.join(SRC_ROOT, 'components/mandarinFeynman/mandarinFeynmanEngine.ts'),
      path.join(SRC_ROOT, 'components/mockExam/mathMockBank.ts'),
      path.join(SRC_ROOT, 'components/mockExam/mandarinMockBank.ts'),
      path.join(SRC_ROOT, 'components/mockExam/mockExamEngine.ts'),
      path.join(SRC_ROOT, 'components/mockExam/mockExamStorage.ts'),
      path.join(SRC_ROOT, 'semesters/types.ts'),
      path.join(SRC_ROOT, 'semesters/semesterStorage.ts'),
      path.join(SRC_ROOT, 'semesters/registry.ts'),
      path.join(SRC_ROOT, 'semesters/packs/g1s1Pack.ts'),
      path.join(SRC_ROOT, 'semesters/packs/g1s2Pack.ts'),
      path.join(SRC_ROOT, 'semesters/packs/g2g3RoadmapPacks.ts'),
    ];
    for (const enginePath of enginePaths) {
      const content = fs.readFileSync(enginePath, 'utf-8');
      expect(content, `React import found in pure engine ${enginePath}`).not.toMatch(
        /from\s+['"]react['"]/,
      );
    }
  });

  it('ensures every SVG component defining <defs> isolates IDs via React useId()', () => {
    for (const file of PRODUCTION_FILES) {
      const content = fs.readFileSync(file, 'utf-8');
      if (content.includes('<defs>')) {
        expect(content, `SVG <defs> without useId() in ${file}`).toContain('useId');
      }
    }
  });

  it('enforces <= 30 Chinese characters on all Unit 6-9, Deep Thinking & Mandarin L01-L07 prompts/hints, Visual Atlas mnemonics, and Feynman Lab missions', () => {
    for (const guide of [
      ...UNIT06_MISCONCEPTION_GUIDES,
      ...UNIT07_MISCONCEPTION_GUIDES,
      ...UNIT08_MISCONCEPTION_GUIDES,
      ...UNIT09_MISCONCEPTION_GUIDES,
      ...DEEP_THINKING_MISCONCEPTION_GUIDES,
      ...MANDARIN_L01_MISCONCEPTION_GUIDES,
      ...MANDARIN_L02_MISCONCEPTION_GUIDES,
      ...MANDARIN_L03_MISCONCEPTION_GUIDES,
      ...MANDARIN_L04_MISCONCEPTION_GUIDES,
      ...MANDARIN_L05_MISCONCEPTION_GUIDES,
      ...MANDARIN_L06_MISCONCEPTION_GUIDES,
      ...MANDARIN_L07_MISCONCEPTION_GUIDES,
    ]) {
      expect(
        countChineseChars(guide.childHint),
        `Hint too long: ${guide.childHint}`,
      ).toBeLessThanOrEqual(30);
    }
    for (const item of DAILY_ACTIVITY_POOL) {
      expect(
        countChineseChars(item.promptText),
        `Prompt too long: ${item.promptText}`,
      ).toBeLessThanOrEqual(30);
      expect(
        countChineseChars(item.shortOrderLabel),
        `Order label too long: ${item.shortOrderLabel}`,
      ).toBeLessThanOrEqual(30);
    }

    const fixedRng = () => 0.25;
    for (const text of [
      ...U6_STORY_SKINS.flatMap((s) => [
        s.formatCombine(4, 5),
        s.formatAddTo(4, 5),
        s.formatPlusZero(7),
        s.formatZeroPlus(7),
        s.formatEquationCombine(4, 5),
        s.formatEquationAddTo(4, 5),
        s.formatEquationPlusZero(7),
        s.formatEquationZeroPlus(7),
        s.formatCommutative(3, 6),
        s.formatMakeTen(6),
      ]),
      ...U6_STAGE5_SILLY_TEMPLATES.flatMap((t) => {
        const b = t.build(fixedRng);
        return [b.evidenceCaption, b.trueStatement, b.sillyStatement, b.wrongHint];
      }),
      ...U6_STAGE5_ORDER_SETS.flatMap((s) => [s.promptText, ...s.steps.map((st) => st.label)]),
      ...Object.values(EVERYDAY_SHAPE_OBJECTS).flatMap((list) => list.map((o) => o.name)),
      ...U7_STAGE5_SILLY_TEMPLATES.flatMap((t) => [
        t.evidenceCaption,
        t.trueStatement,
        t.sillyStatement,
        t.wrongHint,
      ]),
      ...U7_STAGE5_ORDER_SETS.flatMap((s) => [s.promptText, ...s.labels]),
      ...U8_STAGE5_SILLY_TEMPLATES.flatMap((t) => {
        const b = t.build(fixedRng);
        return [b.evidenceCaption, b.trueStatement, b.sillyStatement, b.wrongHint];
      }),
      ...U8_STAGE5_ORDER_SETS.flatMap((s) => [s.promptText, ...s.steps.map((st) => st.label)]),
      ...U9_LIFE_SCHEDULE_SKINS.flatMap((s) => [
        s.stage1Prompt,
        s.formatStage2('恐龍號', '12 點半'),
        s.stage3Prompt,
      ]),
      ...U9_STAGE5_SILLY_TEMPLATES.flatMap((t) => {
        const b = t.build(fixedRng);
        return [b.trueStatement, b.sillyStatement, b.wrongHint];
      }),
      ...U9_STAGE5_ORDER_SETS.map((s) => s.promptText),
    ]) {
      expect(countChineseChars(text), `Math U6-U9 variety text > 30 Hanzi: ${text}`).toBeLessThanOrEqual(30);
    }
    for (const text of [
      ...STAGE1_CHAR_BANK.flatMap((c) => [c.promptText, c.wrongHint]),
      ...STAGE2_RADICAL_BANK.flatMap((q) => [q.promptText, q.wrongHint]),
      ...STAGE3_DIRECTION_BANK.flatMap((q) => [q.promptText, q.wrongHint]),
      ...STAGE4_SENTENCE_POOL.flatMap((q) => [q.fullSentence, q.wrongHint]),
      ...STAGE4_PUNCT_POOL.flatMap((q) => [q.beforeBlank + q.afterBlank, q.wrongHint]),
      ...STAGE5_SILLY_POOL.flatMap((q) => [
        q.sillyStatement,
        q.truthfulStatement,
        q.wrongHintOnTruthful,
      ]),
      ...STAGE5_ORDER_SETS.flatMap((q) => [q.promptText, q.wrongHint]),
    ]) {
      expect(countChineseChars(text), `Mandarin L01 text > 30 Hanzi: ${text}`).toBeLessThanOrEqual(
        30,
      );
    }
    for (const text of [
      ...L02_STAGE1_CHAR_BANK.flatMap((c) => [c.promptText, c.wrongHint, c.successNote]),
      ...L02_STAGE2_RADICAL_BANK.flatMap((q) => [q.promptText, q.wrongHint, q.successNote]),
      ...L02_STAGE3_SCENE_BANK.flatMap((q) => [q.promptText, q.wrongHint, q.successNote]),
      ...L02_STAGE4_SENTENCE_POOL.flatMap((q) => [q.fullSentence, q.wrongHint]),
      ...L02_STAGE4_FILL_POOL.flatMap((q) => [
        q.promptText,
        q.beforeBlank + q.afterBlank,
        q.wrongHint,
        q.successNote,
      ]),
      ...L02_STAGE5_SILLY_POOL.flatMap((q) => [
        q.sillyStatement,
        q.truthfulStatement,
        q.wrongHintOnTruthful,
      ]),
      ...L02_STAGE5_ORDER_SETS.flatMap((q) => [q.promptText, q.wrongHint]),
    ]) {
      expect(countChineseChars(text), `Mandarin L02 text > 30 Hanzi: ${text}`).toBeLessThanOrEqual(
        30,
      );
    }
    for (const text of [
      ...L03_STAGE1_CHAR_BANK.flatMap((c) => [c.promptText, c.wrongHint, c.successNote]),
      ...L03_STAGE2_PICTOGRAPH_BANK.flatMap((q) => [q.promptText, q.wrongHint, q.successNote]),
      ...L03_STAGE3_COUPLING_BANK.flatMap((q) => [
        q.promptText,
        q.fullPhrase,
        q.wrongOrderHint,
        q.wrongDistractorHint,
        q.successNote,
      ]),
      ...L03_STAGE4_RHYTHM_POOL.flatMap((q) => [q.promptText, q.wrongHint, q.successNote]),
      ...L03_STAGE4_SENTENCE_POOL.flatMap((q) => [q.fullSentence, q.wrongHint]),
      ...L03_STAGE5_SILLY_POOL.flatMap((q) => [
        q.sillyStatement,
        q.truthfulStatement,
        q.wrongHintOnTruthful,
      ]),
      ...L03_STAGE5_ORDER_SETS.flatMap((q) => [q.promptText, q.wrongHint]),
    ]) {
      expect(countChineseChars(text), `Mandarin L03 text > 30 Hanzi: ${text}`).toBeLessThanOrEqual(
        30,
      );
    }
    for (const text of [
      ...L04_STAGE1_CHAR_BANK.flatMap((c) => [c.promptText, c.wrongHint, c.successNote]),
      ...L04_STAGE2_LOOKALIKE_BANK.flatMap((q) => [
        q.promptText,
        q.wrongHint,
        q.revealSuccessText,
      ]),
      ...L04_STAGE3_SCENE_BANK.flatMap((q) => [q.promptText, q.wrongHint, q.successNote]),
      ...L04_STAGE4_PUNCT_FILL_POOL.flatMap((q) => [
        q.promptText,
        q.sentenceDisplay,
        q.wrongHint,
        q.successNote,
      ]),
      ...L04_STAGE4_SENTENCE_POOL.flatMap((q) => [
        q.promptText,
        q.orderedChunks.join(''),
        q.wrongHint,
        q.successNote,
      ]),
      ...L04_STAGE5_SILLY_POOL.flatMap((q) => [
        q.sillyStatement,
        q.correctStatement,
        q.wrongHintWhenPickingCorrect,
      ]),
      ...L04_STAGE5_ORDER_SETS.flatMap((q) => [
        q.promptText,
        q.wrongHint,
        ...q.steps.map((s) => s.label),
      ]),
    ]) {
      expect(countChineseChars(text), `Mandarin L04 text > 30 Hanzi: ${text}`).toBeLessThanOrEqual(
        30,
      );
    }
    for (const text of [
      ...L05_STAGE1_CHAR_BANK.flatMap((c) => [c.promptText, c.wrongHint, c.successNote]),
      ...L05_STAGE2_PALETTE_BANK.flatMap((q) => [
        q.promptText,
        q.wrongHint,
        q.revealSuccessText,
      ]),
      ...L05_STAGE3_SCENE_BANK.flatMap((q) => [q.promptText, q.wrongHint, q.successNote]),
      ...L05_STAGE4_PATTERN_FILL_POOL.flatMap((q) => [
        q.promptText,
        q.sentenceDisplay,
        q.wrongHint,
        q.successNote,
      ]),
      ...L05_STAGE4_SENTENCE_POOL.flatMap((q) => [
        q.promptText,
        q.orderedChunks.join(''),
        q.wrongHint,
        q.successNote,
      ]),
      ...L05_STAGE5_SILLY_POOL.flatMap((q) => [
        q.sillyStatement,
        q.correctStatement,
        q.wrongHintWhenPickingCorrect,
      ]),
      ...L05_STAGE5_ORDER_SETS.flatMap((q) => [
        q.promptText,
        q.wrongHint,
        ...q.steps.map((s) => s.label),
      ]),
    ]) {
      expect(countChineseChars(text), `Mandarin L05 text > 30 Hanzi: ${text}`).toBeLessThanOrEqual(
        30,
      );
    }
    for (const text of [
      ...L06_STAGE1_CHAR_BANK.flatMap((c) => [c.promptText, c.wrongHint, c.successNote]),
      ...L06_STAGE2_PUZZLE_BANK.flatMap((q) => [
        q.promptText,
        q.wrongHint,
        q.revealSuccessText,
      ]),
      ...L06_STAGE3_SCENE_BANK.flatMap((q) => [q.promptText, q.wrongHint, q.successNote]),
      ...L06_STAGE4_PATTERN_FILL_POOL.flatMap((q) => [
        q.promptText,
        q.sentenceDisplay,
        q.wrongHint,
        q.successNote,
      ]),
      ...L06_STAGE4_SENTENCE_POOL.flatMap((q) => [
        q.promptText,
        q.orderedChunks.join(''),
        q.wrongHint,
        q.successNote,
      ]),
      ...L06_STAGE5_SILLY_POOL.flatMap((q) => [
        q.sillyStatement,
        q.correctStatement,
        q.wrongHintWhenPickingCorrect,
      ]),
      ...L06_STAGE5_ORDER_SETS.flatMap((q) => [
        q.promptText,
        q.wrongHint,
        ...q.steps.map((s) => s.label),
      ]),
    ]) {
      expect(countChineseChars(text), `Mandarin L06 text > 30 Hanzi: ${text}`).toBeLessThanOrEqual(
        30,
      );
    }
    for (const text of [
      ...L07_STAGE1_CHAR_BANK.flatMap((c) => [c.promptText, c.wrongHint, c.successNote]),
      ...L07_STAGE2_VAULT_BANK.flatMap((q) => [
        q.promptText,
        q.wrongHint,
        q.revealSuccessText,
      ]),
      ...L07_STAGE3_SCENE_BANK.flatMap((q) => [q.promptText, q.wrongHint, q.successNote]),
      ...L07_STAGE4_PATTERN_FILL_POOL.flatMap((q) => [
        q.promptText,
        q.sentenceDisplay,
        q.wrongHint,
        q.successNote,
      ]),
      ...L07_STAGE4_SENTENCE_POOL.flatMap((q) => [
        q.promptText,
        q.orderedChunks.join(''),
        q.wrongHint,
        q.successNote,
      ]),
      ...L07_STAGE5_SILLY_POOL.flatMap((q) => [
        q.sillyStatement,
        q.correctStatement,
        q.wrongHintWhenPickingCorrect,
      ]),
      ...L07_STAGE5_ORDER_SETS.flatMap((q) => [
        q.promptText,
        q.wrongHint,
        ...q.steps.map((s) => s.label),
      ]),
    ]) {
      expect(countChineseChars(text), `Mandarin L07 text > 30 Hanzi: ${text}`).toBeLessThanOrEqual(
        30,
      );
    }
    for (const atlas of VISUAL_ATLAS_CATALOG) {
      for (const slot of atlas.slots) {
        expect(slot.stickerLabel.length, `Sticker > 7 chars: ${slot.stickerLabel}`).toBeLessThanOrEqual(7);
        expect(slot.mnemonic.length, `Mnemonic > 24 chars: ${slot.mnemonic}`).toBeLessThanOrEqual(24);
        expect(countChineseChars(slot.spatialHint), `Spatial hint > 30 chars: ${slot.spatialHint}`).toBeLessThanOrEqual(30);
      }
    }
    for (const atlas of MANDARIN_VISUAL_ATLAS_CATALOG) {
      for (const slot of atlas.slots) {
        expect(
          slot.stickerLabel.length,
          `Mandarin Atlas sticker > 7 chars: ${slot.stickerLabel}`,
        ).toBeLessThanOrEqual(7);
        expect(
          slot.mnemonic.length,
          `Mandarin Atlas mnemonic > 24 chars: ${slot.mnemonic}`,
        ).toBeLessThanOrEqual(24);
        expect(
          countChineseChars(slot.spatialHint),
          `Mandarin Atlas spatial hint > 30 chars: ${slot.spatialHint}`,
        ).toBeLessThanOrEqual(30);
      }
    }
    for (const mission of FEYNMAN_MISSIONS) {
      expect(
        countChineseChars(mission.starFoxSillyQuote),
        `Feynman silly quote > 24 Hanzi: ${mission.starFoxSillyQuote}`,
      ).toBeLessThanOrEqual(24);
      expect(
        countChineseChars(mission.step2FoxQuote),
        `Feynman step2 quote > 24 Hanzi: ${mission.step2FoxQuote}`,
      ).toBeLessThanOrEqual(24);
      expect(
        countChineseChars(mission.step3SpeakTask),
        `Feynman step3 speak task > 30 Hanzi: ${mission.step3SpeakTask}`,
      ).toBeLessThanOrEqual(30);
      for (const opt of [...mission.step1Options, ...mission.step2Options]) {
        expect(countChineseChars(opt.label), `Feynman option > 30 Hanzi: ${opt.label}`).toBeLessThanOrEqual(30);
        if (opt.amberHint) {
          expect(countChineseChars(opt.amberHint), `Feynman hint > 30 Hanzi: ${opt.amberHint}`).toBeLessThanOrEqual(30);
        }
      }
    }
    for (const mission of MANDARIN_FEYNMAN_MISSIONS) {
      expect(
        countChineseChars(mission.starFoxSillyQuote),
        `Mandarin Feynman silly quote > 26 Hanzi: ${mission.starFoxSillyQuote}`,
      ).toBeLessThanOrEqual(26);
      expect(
        countChineseChars(mission.step2FoxQuote),
        `Mandarin Feynman step2 quote > 24 Hanzi: ${mission.step2FoxQuote}`,
      ).toBeLessThanOrEqual(24);
      expect(
        countChineseChars(mission.step3SpeakTask),
        `Mandarin Feynman step3 speak task > 30 Hanzi: ${mission.step3SpeakTask}`,
      ).toBeLessThanOrEqual(30);
      for (const opt of [...mission.step1Options, ...mission.step2Options]) {
        expect(
          countChineseChars(opt.label),
          `Mandarin Feynman option > 30 Hanzi: ${opt.label}`,
        ).toBeLessThanOrEqual(30);
        if (opt.amberHint) {
          expect(
            countChineseChars(opt.amberHint),
            `Mandarin Feynman hint > 30 Hanzi: ${opt.amberHint}`,
          ).toBeLessThanOrEqual(30);
        }
      }
    }
    for (const q of [...MATH_MOCK_BANK, ...MANDARIN_MOCK_BANK]) {
      expect(
        countChineseChars(q.prompt),
        `Mock Exam prompt > 30 Hanzi (${q.id}): ${q.prompt}`,
      ).toBeLessThanOrEqual(30);
      expect(
        countChineseChars(q.gentleReminder),
        `Mock Exam reminder > 30 Hanzi (${q.id}): ${q.gentleReminder}`,
      ).toBeLessThanOrEqual(30);
      for (const opt of q.options) {
        expect(
          countChineseChars(opt.label),
          `Mock Exam option > 30 Hanzi (${q.id}): ${opt.label}`,
        ).toBeLessThanOrEqual(30);
      }
    }
    for (const pack of SEMESTER_PACKS) {
      expect(
        countChineseChars(pack.cardTagline),
        `SemesterPack tagline > 30 Hanzi (${pack.id}): ${pack.cardTagline}`,
      ).toBeLessThanOrEqual(30);
      expect(
        countChineseChars(pack.previewMessage),
        `SemesterPack preview > 30 Hanzi (${pack.id}): ${pack.previewMessage}`,
      ).toBeLessThanOrEqual(30);
    }
    for (const skin of G1S1_MATH_STORY_SKINS) {
      expect(
        countChineseChars(skin.themeName),
        `StorySkin themeName > 30 Hanzi (${skin.id}): ${skin.themeName}`,
      ).toBeLessThanOrEqual(30);
      expect(
        countChineseChars(skin.maxPromptPreview),
        `StorySkin prompt > 30 Hanzi (${skin.id}): ${skin.maxPromptPreview}`,
      ).toBeLessThanOrEqual(30);
    }
    for (const skin of G1S1_DEEP_THINKING_SKINS) {
      expect(
        countChineseChars(skin.maxPromptPreview),
        `DeepThinkingSkin prompt > 24 Hanzi (${skin.id}): ${skin.maxPromptPreview}`,
      ).toBeLessThanOrEqual(24);
    }
    for (const intro of [...DT_STAGE1_INTRO_SKINS, ...DT_STAGE4_INTRO_SKINS]) {
      expect(
        countChineseChars(intro.promptText),
        `DeepThinkingIntro > 24 Hanzi (${intro.id}): ${intro.promptText}`,
      ).toBeLessThanOrEqual(24);
    }
  });

  it('covers all 20 high-frequency Grade-1 polyphones plus U6/U7/U8/U9, Visual Atlas, Feynman Lab, and Mandarin L01 和(ㄏㄢˋ) phrases without blank U+E01E0', () => {
    for (const ch of HIGH_FREQUENCY_POLYPHONES) {
      expect(POLYPHONE_READINGS[ch], `Missing polyphone ${ch}`).toBeDefined();
      expect(POLYPHONE_READINGS[ch].length).toBeGreaterThanOrEqual(1);
    }

    // Unit 9 verified IVS checks
    expect(convertToZhuyinIvs('小站長')).toBe(`小站長${String.fromCodePoint(0xe01e1)}`);
    expect(convertToZhuyinIvs('長針')).toBe('長針');
    expect(convertToZhuyinIvs('特級火車調度員')).toBe(
      `特級火車調${String.fromCodePoint(0xe01e1)}度員`,
    );
    expect(convertToZhuyinIvs('數一數')).toBe(
      `數${String.fromCodePoint(0xe01e1)}一數${String.fromCodePoint(0xe01e1)}`,
    );
    expect(convertToZhuyinIvs('睡覺')).toBe(`睡覺${String.fromCodePoint(0xe01e1)}`);
    expect(convertToZhuyinIvs('重排')).toBe(`重${String.fromCodePoint(0xe01e1)}排`);

    // Unit 8 verified IVS checks
    expect(convertToZhuyinIvs('減一減與加減應用')).toBe(
      `減一減與加減應${String.fromCodePoint(0xe01e1)}用`,
    );
    expect(convertToZhuyinIvs('相差')).toBe(`相${String.fromCodePoint(0xe01e1)}差`);
    expect(convertToZhuyinIvs('數數看')).toBe(
      `數${String.fromCodePoint(0xe01e1)}數${String.fromCodePoint(0xe01e1)}看`,
    );
    expect(convertToZhuyinIvs('再數一次')).toBe(`再數${String.fromCodePoint(0xe01e1)}一次`);
    expect(convertToZhuyinIvs('還剩幾台')).toBe('還剩幾台');
    expect(convertToZhuyinIvs('紅隊多幾分')).toBe('紅隊多幾分');
    expect(convertToZhuyinIvs('少幾顆')).toBe('少幾顆');
    expect(convertToZhuyinIvs('雙冠王')).toBe('雙冠王');

    // Unit 6 verified IVS checks
    expect(convertToZhuyinIvs('空格')).toBe(`空${String.fromCodePoint(0xe01e1)}格`);
    expect(convertToZhuyinIvs('空著的格子')).toBe(`空${String.fromCodePoint(0xe01e1)}著的格子`);
    expect(convertToZhuyinIvs('空巢')).toBe('空巢');
    expect(convertToZhuyinIvs('清空新蛋')).toBe('清空新蛋');
    expect(convertToZhuyinIvs('重放')).toBe(`重${String.fromCodePoint(0xe01e1)}放`);
    expect(convertToZhuyinIvs('重數')).toBe(
      `重${String.fromCodePoint(0xe01e1)}數${String.fromCodePoint(0xe01e1)}`,
    );
    expect(convertToZhuyinIvs('往後數')).toBe(`往後數${String.fromCodePoint(0xe01e1)}`);
    expect(convertToZhuyinIvs('數完')).toBe(`數${String.fromCodePoint(0xe01e1)}完`);
    expect(convertToZhuyinIvs('數得好準')).toBe(
      `數${String.fromCodePoint(0xe01e1)}得${String.fromCodePoint(0xe01e1)}好準`,
    );
    expect(convertToZhuyinIvs('說得對')).toBe(`說得${String.fromCodePoint(0xe01e1)}對`);
    expect(convertToZhuyinIvs('還差幾顆')).toBe('還差幾顆');
    expect(convertToZhuyinIvs('總數')).toBe('總數');

    // Unit 7 verified IVS checks
    expect(convertToZhuyinIvs('長方形')).toBe('長方形');
    expect(convertToZhuyinIvs('長得一樣')).toBe(
      `長${String.fromCodePoint(0xe01e1)}得${String.fromCodePoint(0xe01e1)}一樣`,
    );
    expect(convertToZhuyinIvs('疊得穩')).toBe(`疊得${String.fromCodePoint(0xe01e1)}穩`);
    expect(convertToZhuyinIvs('旋轉')).toBe('旋轉');
    expect(convertToZhuyinIvs('旋風三角精靈徽章')).toBe(
      `旋${String.fromCodePoint(0xe01e1)}風三角精靈徽章`,
    );
    expect(convertToZhuyinIvs('轉身')).toBe('轉身');
    expect(convertToZhuyinIvs('轉個方向')).toBe('轉個方向');
    expect(convertToZhuyinIvs('倒立')).toBe('倒立');
    expect(convertToZhuyinIvs('騙倒')).toBe(`騙倒${String.fromCodePoint(0xe01e1)}`);
    expect(convertToZhuyinIvs('重疊')).toBe(`重${String.fromCodePoint(0xe01e1)}疊`);
    expect(convertToZhuyinIvs('重複數')).toBe(
      `重${String.fromCodePoint(0xe01e1)}複數${String.fromCodePoint(0xe01e1)}`,
    );
    expect(convertToZhuyinIvs('慢慢數一次')).toBe(`慢慢數${String.fromCodePoint(0xe01e1)}一次`);
    expect(convertToZhuyinIvs('自己數')).toBe(`自己數${String.fromCodePoint(0xe01e1)}`);
    expect(convertToZhuyinIvs('挑出')).toBe(`挑${String.fromCodePoint(0xe01e1)}出`);
    expect(convertToZhuyinIvs('挑積木')).toBe(`挑${String.fromCodePoint(0xe01e1)}積木`);
    expect(convertToZhuyinIvs('三角形')).toBe('三角形');

    // Visual Atlas verified IVS checks
    expect(convertToZhuyinIvs('不用從1重數喔！')).toBe(
      `不用從1重${String.fromCodePoint(0xe01e1)}數${String.fromCodePoint(0xe01e1)}喔！`,
    );
    expect(convertToZhuyinIvs('裝得滿滿的')).toBe(`裝得${String.fromCodePoint(0xe01e1)}滿滿的`);
    expect(convertToZhuyinIvs('平平的面蓋印')).toBe('平平的面蓋印');
    expect(convertToZhuyinIvs('正方形轉斜、三角形倒立，名字都一樣！')).toBe(
      '正方形轉斜、三角形倒立，名字都一樣！',
    );
    expect(convertToZhuyinIvs('找找看哪一格的賽車通通留著沒開走！')).toBe(
      '找找看哪一格的賽車通通留著沒開走！',
    );
    expect(convertToZhuyinIvs('短針在3和4中間，剛過3就是3點半！')).toBe(
      '短針在3和4中間，剛過3就是3點半！',
    );

    // StarFox Feynman Lab verified IVS checks (verb 教 = ㄐㄧㄠ U+E01E1, 挑一題 = ㄊㄧㄠ U+E01E1)
    expect(convertToZhuyinIvs('我教會星狐和爸媽了！')).toBe(
      `我教${String.fromCodePoint(0xe01e1)}會星狐和爸媽了！`,
    );
    expect(convertToZhuyinIvs('換下一題教星狐')).toBe(
      `換下一題教${String.fromCodePoint(0xe01e1)}星狐`,
    );
    expect(convertToZhuyinIvs('2 教小撇步')).toBe(
      `2 教${String.fromCodePoint(0xe01e1)}小撇步`,
    );
    expect(convertToZhuyinIvs('挑一題當小老師')).toBe(
      `挑${String.fromCodePoint(0xe01e1)}一題當小老師`,
    );
    expect(convertToZhuyinIvs('★ 已教')).toBe(`★ 已教${String.fromCodePoint(0xe01e1)}`);
    expect(convertToZhuyinIvs('去教')).toBe(`去教${String.fromCodePoint(0xe01e1)}`);
    expect(convertToZhuyinIvs('數看看')).toBe(`數${String.fromCodePoint(0xe01e1)}看看`);
    expect(convertToZhuyinIvs('短針靠近哪個數字就唸哪個')).toBe('短針靠近哪個數字就唸哪個');
    expect(convertToZhuyinIvs('正方形轉斜尖尖朝上')).toBe('正方形轉斜尖尖朝上');
    expect(convertToZhuyinIvs('有0的算式答案都是0')).toBe('有0的算式答案都是0');
    expect(convertToZhuyinIvs('為什麼短針在3和4中間是3點半？')).toBe(
      `為${String.fromCodePoint(0xe01e1)}什麼短針在3和4中間是3點半？`,
    );

    // Mandarin L01 verified IVS checks (conjunction 和 = ㄏㄢˋ U+E01E1)
    expect(convertToZhuyinIvs('你和我')).toBe(`你和${String.fromCodePoint(0xe01e1)}我`);
    expect(convertToZhuyinIvs('我和你')).toBe(`我和${String.fromCodePoint(0xe01e1)}你`);
    expect(convertToZhuyinIvs('和我')).toBe(`和${String.fromCodePoint(0xe01e1)}我`);
    expect(convertToZhuyinIvs('左邊和右邊')).toBe(`左邊和${String.fromCodePoint(0xe01e1)}右邊`);
    expect(convertToZhuyinIvs('和左')).toBe(`和${String.fromCodePoint(0xe01e1)}左`);
    expect(convertToZhuyinIvs('和右')).toBe(`和${String.fromCodePoint(0xe01e1)}右`);
    expect(convertToZhuyinIvs('和前')).toBe(`和${String.fromCodePoint(0xe01e1)}前`);
    expect(convertToZhuyinIvs('你和我，一起向前走。')).toBe(
      `你和${String.fromCodePoint(0xe01e1)}我，一起向前走。`,
    );
    expect(convertToZhuyinIvs('先看左邊和右邊。')).toBe(
      `先看左邊和${String.fromCodePoint(0xe01e1)}右邊。`,
    );
    expect(convertToZhuyinIvs('探險小隊長金盃徽章')).toBe(
      `探險小隊長${String.fromCodePoint(0xe01e1)}金盃徽章`,
    );

    // Mandarin L02 verified IVS checks (旋風 = 旋[ㄒㄩㄢˋ U+E01E1]風, conjunction 和=ㄏㄢˋ, 得=˙ㄉㄜ, 調=ㄉㄧㄠˋ)
    expect(convertToZhuyinIvs('旋風起跑徽章')).toBe(
      `旋${String.fromCodePoint(0xe01e1)}風起跑徽章`,
    );
    expect(convertToZhuyinIvs('看看操場上的氣流線和飛舞的葉子，是誰來了？')).toBe(
      `看看操場上的氣流線和${String.fromCodePoint(0xe01e1)}飛舞的葉子，是誰來了？`,
    );
    expect(convertToZhuyinIvs('把自己和好朋友一起算進去')).toBe(
      `把自己和${String.fromCodePoint(0xe01e1)}好朋友一起算進去`,
    );
    expect(convertToZhuyinIvs('動作和句號喔！')).toBe(
      `動作和${String.fromCodePoint(0xe01e1)}句號喔！`,
    );
    expect(convertToZhuyinIvs('你看得又快又準！')).toBe(
      `你看得${String.fromCodePoint(0xe01e1)}又快又準！`,
    );
    expect(convertToZhuyinIvs('念本調 ㄅㄨˋ')).toBe(
      `念本調${String.fromCodePoint(0xe01e1)} ㄅㄨˋ`,
    );
    expect(convertToZhuyinIvs('念錯聲調')).toBe(`念錯聲調${String.fromCodePoint(0xe01e1)}`);
    expect(convertToZhuyinIvs('不停的吹')).toBe('不停的吹');
    expect(convertToZhuyinIvs('不停的跑')).toBe('不停的跑');
    expect(convertToZhuyinIvs('大家開心的在草地上跑。')).toBe('大家開心的在草地上跑。');
    expect(convertToZhuyinIvs('落葉在空中不停的飛舞。')).toBe('落葉在空中不停的飛舞。');
    expect(convertToZhuyinIvs('乘著大風去操場玩')).toBe('乘著大風去操場玩');
    expect(convertToZhuyinIvs('下課了，大家一起來玩大風吹。')).toBe('下課了，大家一起來玩大風吹。');

    // Mandarin L03 verified IVS checks (neutral 個=˙ㄍㄜ U+E01E1, conjunction 和=ㄏㄢˋ, 站長=ㄓㄤˇ, 重疊=ㄔㄨㄥˊ)
    expect(convertToZhuyinIvs('一個')).toBe(`一個${String.fromCodePoint(0xe01e1)}`);
    expect(convertToZhuyinIvs('你一個')).toBe(`你一個${String.fromCodePoint(0xe01e1)}`);
    expect(convertToZhuyinIvs('我一個')).toBe(`我一個${String.fromCodePoint(0xe01e1)}`);
    expect(convertToZhuyinIvs('又一個')).toBe(`又一個${String.fromCodePoint(0xe01e1)}`);
    expect(convertToZhuyinIvs('一個又一個')).toBe(
      `一個${String.fromCodePoint(0xe01e1)}又一個${String.fromCodePoint(0xe01e1)}`,
    );
    expect(convertToZhuyinIvs('車廂和輪子')).toBe(`車廂和${String.fromCodePoint(0xe01e1)}輪子`);
    expect(convertToZhuyinIvs('火車和山洞')).toBe(`火車和${String.fromCodePoint(0xe01e1)}山洞`);
    expect(convertToZhuyinIvs('隧道站長金盃徽章')).toBe(
      `隧道站長${String.fromCodePoint(0xe01e1)}金盃徽章`,
    );
    expect(convertToZhuyinIvs('把「大小」變成重疊的說法！')).toBe(
      `把「大小」變成重${String.fromCodePoint(0xe01e1)}疊的說法！`,
    );

    // Mandarin L04 verified IVS checks (neutral 了=˙ㄌㄜ base, 少=ㄕㄠˇ base, 放個/幾個=˙ㄍㄜ, conjunction 和=ㄏㄢˋ, 觀察得/排得好棒=˙ㄉㄜ)
    expect(convertToZhuyinIvs('太陽出來了')).toBe('太陽出來了');
    expect(convertToZhuyinIvs('星星有多少？')).toBe('星星有多少？');
    expect(convertToZhuyinIvs('夜空裡數不清的星星發亮')).toBe(
      `夜空裡數${String.fromCodePoint(0xe01e1)}不清的星星發亮`,
    );
    expect(convertToZhuyinIvs('數一數有幾個')).toBe(
      `數${String.fromCodePoint(0xe01e1)}一數${String.fromCodePoint(0xe01e1)}有幾個${String.fromCodePoint(0xe01e1)}`,
    );
    expect(convertToZhuyinIvs('「門」裡面放個「口」')).toBe(
      `「門」裡面放個${String.fromCodePoint(0xe01e1)}「口」`,
    );
    expect(convertToZhuyinIvs('問號和句號')).toBe(`問號和${String.fromCodePoint(0xe01e1)}句號`);
    expect(convertToZhuyinIvs('你觀察得又快又準！')).toBe(
      `你觀察得${String.fromCodePoint(0xe01e1)}又快又準！`,
    );
    expect(convertToZhuyinIvs('排得好棒')).toBe(`排得${String.fromCodePoint(0xe01e1)}好棒`);
    expect(convertToZhuyinIvs('先禮貌請問小草，再問天和山，最後問星星喔！')).toBe(
      `先禮貌請問小草，再問天和${String.fromCodePoint(0xe01e1)}山，最後問星星喔！`,
    );

    // Mandarin L05 verified IVS checks (露臉=露[ㄌㄡˋ U+E01E1]臉, 沒有=ㄇㄟˊ base, 好想=ㄏㄠˇ base, 看一看=ㄎㄢˋ base, 開得=˙ㄉㄜ, conjunction 和=ㄏㄢˋ)
    expect(convertToZhuyinIvs('大雨停了，太陽公公露臉。')).toBe(
      `大雨停了，太陽公公露${String.fromCodePoint(0xe01e1)}臉。`,
    );
    expect(convertToZhuyinIvs('沒有')).toBe('沒有');
    expect(convertToZhuyinIvs('有沒有')).toBe('有沒有');
    expect(convertToZhuyinIvs('好想')).toBe('好想');
    expect(convertToZhuyinIvs('看一看')).toBe('看一看');
    expect(convertToZhuyinIvs('排好隊')).toBe('排好隊');
    expect(convertToZhuyinIvs('開得真美麗喔！')).toBe(`開得${String.fromCodePoint(0xe01e1)}真美麗喔！`);
    expect(convertToZhuyinIvs('比一比上和下的方向')).toBe(
      `比一比上和${String.fromCodePoint(0xe01e1)}下的方向`,
    );
    expect(convertToZhuyinIvs('看小精靈在彩虹滑梯上的位置和動作，選出對的語詞！')).toBe(
      `看小精靈在彩虹滑梯上的位置和${String.fromCodePoint(0xe01e1)}動作，選出對的語詞！`,
    );

    // Mandarin L06 verified IVS checks (neutral 子=˙ㄗ U+E01E1 in 一下子/繩子, 天空=ㄎㄨㄥ base, 一撇=ㄆㄧㄝˇ base, conjunction 和=ㄏㄢˋ)
    expect(convertToZhuyinIvs('一下子')).toBe(`一下子${String.fromCodePoint(0xe01e1)}`);
    expect(convertToZhuyinIvs('繩子')).toBe(`繩子${String.fromCodePoint(0xe01e1)}`);
    expect(convertToZhuyinIvs('天空')).toBe('天空');
    expect(convertToZhuyinIvs('問好')).toBe('問好');
    expect(convertToZhuyinIvs('一撇')).toBe('一撇');
    expect(convertToZhuyinIvs('打聽')).toBe('打聽');
    expect(convertToZhuyinIvs('秋千一下子高，和天空說早。')).toBe(
      `秋千一下子${String.fromCodePoint(0xe01e1)}高，和${String.fromCodePoint(0xe01e1)}天空說早。`,
    );
    expect(convertToZhuyinIvs('說和誰')).toBe(`說和${String.fromCodePoint(0xe01e1)}誰`);
    expect(convertToZhuyinIvs('停下來微笑，和好朋友換人玩。')).toBe(
      `停下來微笑，和${String.fromCodePoint(0xe01e1)}好朋友換人玩。`,
    );
    expect(convertToZhuyinIvs('坐上秋千，雙手抓緊繩子。')).toBe(
      `坐上秋千，雙手抓緊繩子${String.fromCodePoint(0xe01e1)}。`,
    );

    // Mandarin L07 verified IVS checks (彈回來=彈[ㄊㄢˊ U+E01E1]回來, 嗎=˙ㄇㄚ base, 哈=ㄏㄚ base, 躲著=˙ㄓㄜ base, conjunction 和=ㄏㄢˋ)
    expect(convertToZhuyinIvs('聲音撞山壁彈回來')).toBe(
      `聲音撞山壁彈${String.fromCodePoint(0xe01e1)}回來`,
    );
    expect(convertToZhuyinIvs('聲音飛到山壁，又彈回來。')).toBe(
      `聲音飛到山壁，又彈${String.fromCodePoint(0xe01e1)}回來。`,
    );
    expect(convertToZhuyinIvs('反彈')).toBe(`反彈${String.fromCodePoint(0xe01e1)}`);
    expect(convertToZhuyinIvs('你開心嗎')).toBe('你開心嗎');
    expect(convertToZhuyinIvs('哈哈大笑')).toBe('哈哈大笑');
    expect(convertToZhuyinIvs('傳聲筒')).toBe('傳聲筒');
    expect(convertToZhuyinIvs('山谷')).toBe('山谷');
    expect(convertToZhuyinIvs('對面有人躲著學我')).toBe('對面有人躲著學我');
    expect(convertToZhuyinIvs('叫和哈')).toBe(`叫和${String.fromCodePoint(0xe01e1)}哈`);
    expect(convertToZhuyinIvs('「叫」和「哈」')).toBe(
      `「叫」和${String.fromCodePoint(0xe01e1)}「哈」`,
    );
    expect(convertToZhuyinIvs('我和好朋友一起爬上高山。')).toBe(
      `我和${String.fromCodePoint(0xe01e1)}好朋友一起爬上高山。`,
    );
    expect(convertToZhuyinIvs('驚嘆號和問號')).toBe(`驚嘆號和${String.fromCodePoint(0xe01e1)}問號`);

    // Math U6–U9 Variety Expansion Pack (Part 1) verified IVS checks
    expect(convertToZhuyinIvs('館長再擺上 3 顆橘蛋')).toBe(
      `館長${String.fromCodePoint(0xe01e1)}再擺上 3 顆橘蛋`,
    );
    expect(convertToZhuyinIvs('合起來多數一顆')).toBe(
      `合起來多數${String.fromCodePoint(0xe01e1)}一顆`,
    );
    expect(convertToZhuyinIvs('全部合起來數')).toBe(
      `全部合起來數${String.fromCodePoint(0xe01e1)}`,
    );
    expect(convertToZhuyinIvs('多數了一張')).toBe(
      `多數${String.fromCodePoint(0xe01e1)}了一張`,
    );
    expect(convertToZhuyinIvs('這張牌說得沒錯喔！')).toBe(
      `這張牌說得${String.fromCodePoint(0xe01e1)}沒錯喔！`,
    );
    expect(convertToZhuyinIvs('像骰子一樣方方正正')).toBe(
      `像骰子${String.fromCodePoint(0xe01e1)}一樣方方正正`,
    );
    expect(convertToZhuyinIvs('圓扣子')).toBe(`圓扣子${String.fromCodePoint(0xe01e1)}`);
    expect(convertToZhuyinIvs('挑魔術方塊')).toBe(
      `挑${String.fromCodePoint(0xe01e1)}魔術方塊`,
    );
    expect(convertToZhuyinIvs('挑飲料罐')).toBe(`挑${String.fromCodePoint(0xe01e1)}飲料罐`);
    expect(convertToZhuyinIvs('火山營地撿到 4 顆綠蛋和 5 顆橘蛋')).toBe(
      `火山營地撿到 4 顆綠蛋和${String.fromCodePoint(0xe01e1)} 5 顆橘蛋`,
    );
    expect(convertToZhuyinIvs('像小車輪和亮硬幣一樣的圓形')).toBe(
      `像小車輪和${String.fromCodePoint(0xe01e1)}亮硬幣一樣的圓形`,
    );
    expect(convertToZhuyinIvs('像披薩片和三角飯糰的三角形')).toBe(
      `像披薩片和${String.fromCodePoint(0xe01e1)}三角飯糰的三角形`,
    );
    expect(convertToZhuyinIvs('三角形有 3 條直直的邊和 3 個尖角')).toBe(
      `三角形有 3 條直直的邊和${String.fromCodePoint(0xe01e1)} 3 個${String.fromCodePoint(0xe01e1)}尖角`,
    );
    expect(convertToZhuyinIvs('像方塊餅乾和魔術方塊面的正方形')).toBe(
      `像方塊餅乾和${String.fromCodePoint(0xe01e1)}魔術方塊面的正方形`,
    );
    expect(convertToZhuyinIvs('像故事繪本和門板的長方形')).toBe(
      `像故事繪本和${String.fromCodePoint(0xe01e1)}門板的長方形`,
    );
    expect(convertToZhuyinIvs('短針在 12 和 1 中間，所以是 1 點半。')).toBe(
      `短針在 12 和${String.fromCodePoint(0xe01e1)} 1 中間，所以是 1 點半。`,
    );
    expect(convertToZhuyinIvs('0 加一個數還是那個數。')).toBe(
      `0 加一個${String.fromCodePoint(0xe01e1)}數還是那個${String.fromCodePoint(0xe01e1)}數。`,
    );

    // Mandarin L1–L7 Variety Expansion Pack (Part 2) verified IVS checks
    expect(convertToZhuyinIvs('我和同學一起走')).toBe(
      `我和${String.fromCodePoint(0xe01e1)}同學一起走`,
    );
    expect(convertToZhuyinIvs('樹葉和彩帶飛上天')).toBe(
      `樹葉和${String.fromCodePoint(0xe01e1)}彩帶飛上天`,
    );
    expect(convertToZhuyinIvs('和白雲太陽打招呼')).toBe(
      `和${String.fromCodePoint(0xe01e1)}白雲太陽打招呼`,
    );
    expect(convertToZhuyinIvs('和回音打招呼')).toBe(
      `和${String.fromCodePoint(0xe01e1)}回音打招呼`,
    );
    expect(convertToZhuyinIvs('我和朋友爬高山')).toBe(
      `我和${String.fromCodePoint(0xe01e1)}朋友爬高山`,
    );
    expect(convertToZhuyinIvs('我和家人爬上山')).toBe(
      `我和${String.fromCodePoint(0xe01e1)}家人爬上山`,
    );
    expect(convertToZhuyinIvs('氣流和飄動')).toBe(`氣流和${String.fromCodePoint(0xe01e1)}飄動`);
    expect(convertToZhuyinIvs('笑眼和跳動')).toBe(`笑眼和${String.fromCodePoint(0xe01e1)}跳動`);
    expect(convertToZhuyinIvs('大叫和發問')).toBe(`大叫和${String.fromCodePoint(0xe01e1)}發問`);
    expect(convertToZhuyinIvs('轉個彎')).toBe(`轉個${String.fromCodePoint(0xe01e1)}彎`);
    expect(convertToZhuyinIvs('兩個方向相反')).toBe(
      `兩個${String.fromCodePoint(0xe01e1)}方向相${String.fromCodePoint(0xe01e1)}反`,
    );
    expect(convertToZhuyinIvs('兩個字讀音不同')).toBe(
      `兩個${String.fromCodePoint(0xe01e1)}字讀音不同`,
    );
    expect(convertToZhuyinIvs('哪個語詞最合適？')).toBe(
      `哪個${String.fromCodePoint(0xe01e1)}語詞最合適？`,
    );
    expect(convertToZhuyinIvs('哪個標點最合適？')).toBe(
      `哪個${String.fromCodePoint(0xe01e1)}標點最合適？`,
    );
    expect(convertToZhuyinIvs('鞋子、池子、句子')).toBe(
      `鞋子${String.fromCodePoint(0xe01e1)}、池子${String.fromCodePoint(0xe01e1)}、句子${String.fromCodePoint(0xe01e1)}`,
    );
    expect(convertToZhuyinIvs('沿著梯子往上爬')).toBe(
      `沿著梯子${String.fromCodePoint(0xe01e1)}往上爬`,
    );
    expect(convertToZhuyinIvs('順著梯子往下滑')).toBe(
      `順著梯子${String.fromCodePoint(0xe01e1)}往下滑`,
    );
    expect(convertToZhuyinIvs('把彩帶吹得飄起來')).toBe(
      `把彩帶吹得${String.fromCodePoint(0xe01e1)}飄起來`,
    );
    expect(convertToZhuyinIvs('大家玩得好開心')).toBe(
      `大家玩得${String.fromCodePoint(0xe01e1)}好開心`,
    );
    expect(convertToZhuyinIvs('秋千盪得好高')).toBe(
      `秋千盪得${String.fromCodePoint(0xe01e1)}好高`,
    );
    expect(convertToZhuyinIvs('開心得哈哈笑')).toBe(
      `開心得${String.fromCodePoint(0xe01e1)}哈哈笑`,
    );
    expect(convertToZhuyinIvs('有禮貌地請教')).toBe(
      `有禮貌地${String.fromCodePoint(0xe01e1)}請教`,
    );
    expect(convertToZhuyinIvs('聲音彈回山谷')).toBe(
      `聲音彈${String.fromCodePoint(0xe01e1)}回山谷`,
    );
    expect(convertToZhuyinIvs('夜空數星星數不完')).toBe(
      `夜空數${String.fromCodePoint(0xe01e1)}星星數${String.fromCodePoint(0xe01e1)}不完`,
    );
    expect(convertToZhuyinIvs('大家互相問好')).toBe(
      `大家互相${String.fromCodePoint(0xe01e1)}問好`,
    );

    // Mandarin Pre-Exam 3-Min Visual Memory Atlas verified IVS checks
    expect(convertToZhuyinIvs('挑一張國語記憶圖')).toBe(
      `挑${String.fromCodePoint(0xe01e1)}一張國語記憶圖`,
    );
    expect(convertToZhuyinIvs('左裡面藏著工字')).toBe('左裡面藏著工字');
    expect(convertToZhuyinIvs('三點水和水有關')).toBe(
      `三點水和${String.fromCodePoint(0xe01e1)}水有關`,
    );
    expect(convertToZhuyinIvs('草和花')).toBe(`草和${String.fromCodePoint(0xe01e1)}花`);
    expect(convertToZhuyinIvs('一個和子念輕聲')).toBe(
      `一個${String.fromCodePoint(0xe01e1)}和${String.fromCodePoint(0xe01e1)}子${String.fromCodePoint(0xe01e1)}念輕聲`,
    );
    expect(convertToZhuyinIvs('看一看和問一問')).toBe(
      `看一看和${String.fromCodePoint(0xe01e1)}問一問`,
    );
    expect(convertToZhuyinIvs('中間加個一')).toBe(
      `中間加個${String.fromCodePoint(0xe01e1)}一`,
    );
    expect(convertToZhuyinIvs('兩個好朋友')).toBe(
      `兩個${String.fromCodePoint(0xe01e1)}好朋友`,
    );
    expect(convertToZhuyinIvs('兩個相同動作中間夾著一喔')).toBe(
      `兩個${String.fromCodePoint(0xe01e1)}相${String.fromCodePoint(0xe01e1)}同動作中間夾著一喔`,
    );
    expect(convertToZhuyinIvs('不要拉太長')).toBe('不要拉太長');

    // Mandarin StarFox Feynman Lab (L1-L7) verified IVS checks (20 tail-only locks)
    expect(convertToZhuyinIvs('長得好像')).toBe(
      `長${String.fromCodePoint(0xe01e1)}得${String.fromCodePoint(0xe01e1)}好像`,
    );
    expect(convertToZhuyinIvs('長很像')).toBe(`長${String.fromCodePoint(0xe01e1)}很像`);
    expect(convertToZhuyinIvs('寫得大一點')).toBe(`寫得${String.fromCodePoint(0xe01e1)}大一點`);
    expect(convertToZhuyinIvs('念得輕輕短短的')).toBe(
      `念得${String.fromCodePoint(0xe01e1)}輕輕短短的`,
    );
    expect(convertToZhuyinIvs('教你把句尾的字')).toBe(
      `教${String.fromCodePoint(0xe01e1)}你把句尾的字`,
    );
    expect(convertToZhuyinIvs('左和右')).toBe(`左和${String.fromCodePoint(0xe01e1)}右`);
    expect(convertToZhuyinIvs('點和橫')).toBe(`點和${String.fromCodePoint(0xe01e1)}橫`);
    expect(convertToZhuyinIvs('三點水和單人旁')).toBe(
      `三點水和${String.fromCodePoint(0xe01e1)}單人旁`,
    );
    expect(convertToZhuyinIvs('口部和言部')).toBe(`口部和${String.fromCodePoint(0xe01e1)}言部`);
    expect(convertToZhuyinIvs('言字旁和口字旁')).toBe(
      `言字旁和${String.fromCodePoint(0xe01e1)}口字旁`,
    );
    expect(convertToZhuyinIvs('只要和說話有關')).toBe(
      `只要和${String.fromCodePoint(0xe01e1)}說話有關`,
    );
    expect(convertToZhuyinIvs('問號和驚嘆號')).toBe(
      `問號和${String.fromCodePoint(0xe01e1)}驚嘆號`,
    );
    expect(convertToZhuyinIvs('聽起來像哪個音？')).toBe(
      `聽起來像哪個${String.fromCodePoint(0xe01e1)}音？`,
    );
    expect(convertToZhuyinIvs('要寫哪個字')).toBe(`要寫哪個${String.fromCodePoint(0xe01e1)}字`);
    expect(convertToZhuyinIvs('把兩個人或事物連起來')).toBe(
      `把兩個${String.fromCodePoint(0xe01e1)}人或事物連起來`,
    );
    expect(convertToZhuyinIvs('那一個')).toBe(`那一個${String.fromCodePoint(0xe01e1)}`);
    expect(convertToZhuyinIvs('大聲拉長')).toBe('大聲拉長');
    expect(convertToZhuyinIvs('山谷裡住著小精靈')).toBe('山谷裡住著小精靈');

    // Final Mock Exam & Diagnosis tail-only verified IVS checks
    const ivs1 = String.fromCodePoint(0xe01e1);
    expect(convertToZhuyinIvs('接著往下數6、7、8！')).toBe(`接著往下數${ivs1}6、7、8！`);
    expect(convertToZhuyinIvs('從5開始接著往上數4下')).toBe(`從5開始接著往上數${ivs1}4下`);
    expect(convertToZhuyinIvs('兩堆換位子')).toBe(`兩堆換位子${ivs1}`);
    expect(convertToZhuyinIvs('換個順序算6加3')).toBe(`換個${ivs1}順序算6加3`);
    expect(convertToZhuyinIvs('看看十格陣還空幾格：7和3合起來是10！')).toBe(
      `看看十格陣還空${ivs1}幾格：7和${ivs1}3合起來是10！`,
    );
    expect(convertToZhuyinIvs('正方盒子')).toBe(`正方盒子${ivs1}`);
    expect(convertToZhuyinIvs('都有3條直直的邊和3個角！')).toBe(
      `都有3條直直的邊和${ivs1}3個${ivs1}角！`,
    );
    expect(convertToZhuyinIvs('有9個手套和4顆球，球比手套少幾個？')).toBe(
      `有9個手套和${ivs1}4顆球，球比手套少幾個${ivs1}？`,
    );
    expect(convertToZhuyinIvs('也可以想4和6湊10！')).toBe(`也可以想4和${ivs1}6湊10！`);
    expect(convertToZhuyinIvs('短針在3和4中間、長針指著6')).toBe(
      `短針在3和${ivs1}4中間、長針指著6`,
    );
    expect(convertToZhuyinIvs('短針在12和1中間、長針指著6')).toBe(
      `短針在12和${ivs1}1中間、長針指著6`,
    );
    expect(convertToZhuyinIvs('為什麼山谷會回應一模一樣的「你好！」？')).toBe(
      `為${ivs1}什麼山谷會回應${ivs1}一模一樣的「你好！」？`,
    );
    expect(convertToZhuyinIvs('照著「看一看」的樣子')).toBe(`照著「看一看」的樣子${ivs1}`);
    expect(convertToZhuyinIvs('兩個一樣的動作中間加個「一」')).toBe(
      `兩個${ivs1}一樣的動作中間加個${ivs1}「一」`,
    );
    expect(convertToZhuyinIvs('和問好聊天有關？')).toBe(`和${ivs1}問好聊天有關？`);
    expect(convertToZhuyinIvs('和張嘴發聲有關？')).toBe(`和${ivs1}張嘴發聲有關？`);
    expect(convertToZhuyinIvs('連接你和我的時候，這裡的「和」要念ㄏㄢˋ！')).toBe(
      `連接你和${ivs1}我的時候，這裡的「和${ivs1}」要念ㄏㄢˋ！`,
    );
    expect(convertToZhuyinIvs('「一下子」的「子」要念輕聲˙ㄗ喔！')).toBe(
      `「一下子${ivs1}」的「子${ivs1}」要念輕聲˙ㄗ喔！`,
    );
    expect(convertToZhuyinIvs('幾點鐘')).toBe('幾點鐘');
    expect(convertToZhuyinIvs('把三角形倒過來尖尖朝下')).toBe('把三角形倒過來尖尖朝下');
    expect(convertToZhuyinIvs('星星睡著了嗎')).toBe(`星星睡著${String.fromCodePoint(0xe01e3)}了嗎`);
    expect(convertToZhuyinIvs('兩邊長、兩邊短')).toBe('兩邊長、兩邊短');
    expect(convertToZhuyinIvs('長斜撇')).toBe('長斜撇');
    expect(convertToZhuyinIvs('沾印泥')).toBe('沾印泥');

    // SemesterPack (g1s1–g3s2) tail-only verified IVS checks
    expect(convertToZhuyinIvs('切換學期')).toBe('切換學期');
    expect(convertToZhuyinIvs('即將推出')).toBe('即將推出');
    expect(convertToZhuyinIvs('使用中')).toBe('使用中');
    expect(convertToZhuyinIvs('下學期籌備中')).toBe('下學期籌備中');
    expect(convertToZhuyinIvs('預計涵蓋：數學、國語、自然、社會、英語')).toBe(
      '預計涵蓋：數學、國語、自然、社會、英語',
    );
    expect(convertToZhuyinIvs('成長藍圖')).toBe(`成長${ivs1}藍圖`);
    expect(convertToZhuyinIvs('查看成長藍圖')).toBe(`查看成長${ivs1}藍圖`);

    // g1s1 Math U6–U9 16-theme soft story skins tail-only verified IVS checks
    expect(convertToZhuyinIvs('環島小火車調度站')).toBe(`環島小火車調${ivs1}度站`);
    expect(convertToZhuyinIvs('方塊工坊有 10 塊木頭，又挖到 10 塊，共有幾塊？')).toBe(
      `方塊工坊有 10 塊木頭${ivs1}，又挖到 10 塊，共有幾塊？`,
    );
    expect(convertToZhuyinIvs('化石營印出這個圖案框，它叫什麼形狀？')).toBe(
      `化石營印出這個${ivs1}圖案框，它叫什麼形狀？`,
    );
    expect(convertToZhuyinIvs('海研號搬運箱平平的面，可以蓋出哪個圖形？')).toBe(
      `海研號搬運箱平平的面，可以蓋出哪個${ivs1}圖形？`,
    );
    expect(convertToZhuyinIvs('小隊長有 10 滴能量，用掉 10 滴出牌，還剩幾滴？')).toBe(
      `小隊長${ivs1}有 10 滴能量，用掉 10 滴出牌，還剩幾滴？`,
    );
    expect(convertToZhuyinIvs('機甲整備塢的零件轉斜了，它還是什麼形狀？')).toBe(
      '機甲整備塢的零件轉斜了，它還是什麼形狀？',
    );
    expect(convertToZhuyinIvs('棒球隊 12 點半開始練揮棒，時鐘是哪一個？')).toBe(
      `棒球隊 12 點半開始練揮棒，時鐘是哪一個${ivs1}？`,
    );

    // g1s1 Math Deep Thinking Hall 20-skin pool & 4-script theater tail-only verified IVS checks
    expect(convertToZhuyinIvs('化石營數恐龍蛋！按湊十順序排一排！')).toBe(
      `化石營數${ivs1}恐龍蛋！按湊十順序排一排！`,
    );
    expect(convertToZhuyinIvs('排球社有10顆球，借出幾顆後剩10顆？')).toBe(
      '排球社有10顆球，借出幾顆後剩10顆？',
    );
    expect(convertToZhuyinIvs('方塊工坊倒推解密！按步驟排一排！')).toBe(
      '方塊工坊倒推解密！按步驟排一排！',
    );

    // NEVER emit U+E01E0 (which strips Zhuyin blank in BpmfGenSenRounded-M!)
    const fixedRng = () => 0.25;
    const sampleAll = [
      '能量精靈形狀道館',
      '摸摸看有沒有平平的面喔！平平的面才疊得穩喔。',
      '把頭歪一下看看！形狀轉個方向，名字還是一樣喔。',
      '點一下數過的形狀做記號，再慢慢數一次會更準喔！',
      '比比看同一堆裡面的精靈，大家哪裡長得一樣呢？',
      '旋風三角精靈徽章與印泥方方精靈徽章',
      '恐龍蛋孵化十格陣',
      '準點火車小站長',
      '棒球 × F1 極速對決場',
      '考前 3 分鐘：圖像記憶圖鑑',
      '星狐小老師：費曼特訓室',
      '挑一題當小老師，幫星狐抓錯！',
      '我教會星狐和爸媽了！',
      '換下一題教星狐',
      '回特訓室大廳',
      '豎耳認真聽講',
      '你和我，一起向前走。',
      '先看左邊和右邊。',
      '恐龍探險左右走',
      '精靈操場大風吹',
      '旋風起跑徽章',
      '大風吹，我們來玩大風吹。',
      '我們不停的跑，大風不停的吹。',
      '操場上吹起一陣涼涼的大風。',
      '落葉在空中不停的飛舞。',
      '大家開心的在草地上跑。',
      '火車過山洞',
      '象形變身小火車',
      '你一個，我一個，一個又一個，做出小火車。',
      '一個又一個，堆出大山洞。',
      'ㄨㄨㄨ—— 火車過山洞，開開心心一起玩。',
      '隧道站長金盃徽章',
      '小草，小草，請問你，天有多大？山有多高？星星有多少？',
      '太陽出來了，小水珠跑哪去？',
      '星空偵探放大鏡',
      '進入星空偵探站出發！',
      '七彩的滑梯，高高在天上。',
      '好想爬上去，看一看有沒有棉花糖？',
      '好想滑下去，看一看有沒有泡泡池？',
      '大雨停了，太陽公公露臉。',
      '彩虹滑梯大冒險',
      '進入挑戰出發！',
      '秋千一下子高，和天空說早。',
      '秋千一下子低，向小草問好。',
      '秋千去花田問一問，去天上找一找。',
      '是誰陪他上上下下？',
      '坐上秋千，雙手抓緊繩子。',
      '停下來微笑，和好朋友換人玩。',
      '雲朵秋千高低配',
      '爬上高山，來到山谷。',
      '我大叫：「你好！」有人回：「你好！」',
      '我問：「你開心嗎？」他也問：「你開心嗎？」',
      '我笑，他也笑，我們一起哈哈大笑。',
      '聲音飛到山壁，又彈回來。',
      '山谷回音傳聲筒',
      '開始挑戰！',
      ...U6_STAGE5_SILLY_TEMPLATES.flatMap((t) => {
        const b = t.build(fixedRng);
        return [b.evidenceCaption, b.trueStatement, b.sillyStatement, b.wrongHint];
      }),
      ...U6_STAGE5_ORDER_SETS.flatMap((s) => [s.promptText, ...s.steps.map((st) => st.label)]),
      ...U7_STAGE5_SILLY_TEMPLATES.flatMap((t) => [
        t.evidenceCaption,
        t.trueStatement,
        t.sillyStatement,
        t.wrongHint,
      ]),
      ...U7_STAGE5_ORDER_SETS.flatMap((s) => [s.promptText, ...s.labels]),
      ...U8_STAGE5_SILLY_TEMPLATES.flatMap((t) => {
        const b = t.build(fixedRng);
        return [b.evidenceCaption, b.trueStatement, b.sillyStatement, b.wrongHint];
      }),
      ...U8_STAGE5_ORDER_SETS.flatMap((s) => [s.promptText, ...s.steps.map((st) => st.label)]),
      ...U9_STAGE5_SILLY_TEMPLATES.flatMap((t) => {
        const b = t.build(fixedRng);
        return [b.trueStatement, b.sillyStatement, b.wrongHint];
      }),
      ...DAILY_ACTIVITY_POOL.flatMap((a) => [a.activityName, a.promptText, a.shortOrderLabel]),
      ...MANDARIN_L01_MISCONCEPTION_GUIDES.map((g) => g.childHint),
      ...MANDARIN_L02_MISCONCEPTION_GUIDES.map((g) => g.childHint),
      ...MANDARIN_L03_MISCONCEPTION_GUIDES.map((g) => g.childHint),
      ...MANDARIN_L04_MISCONCEPTION_GUIDES.map((g) => g.childHint),
      ...MANDARIN_L05_MISCONCEPTION_GUIDES.map((g) => g.childHint),
      ...MANDARIN_L06_MISCONCEPTION_GUIDES.map((g) => g.childHint),
      ...MANDARIN_L07_MISCONCEPTION_GUIDES.map((g) => g.childHint),
      ...STAGE3_DIRECTION_BANK.flatMap((q) => [q.promptText, q.wrongHint]),
      ...STAGE4_SENTENCE_POOL.flatMap((q) => [q.fullSentence, q.wrongHint]),
      ...STAGE4_PUNCT_POOL.flatMap((q) => [q.beforeBlank + q.afterBlank, q.wrongHint]),
      ...STAGE5_SILLY_POOL.flatMap((q) => [
        q.evidenceCaption,
        q.sillyStatement,
        q.truthfulStatement,
        q.wrongHintOnTruthful,
      ]),
      ...STAGE5_ORDER_SETS.flatMap((q) => [
        q.promptText,
        q.wrongHint,
        ...q.steps.map((s) => s.label),
      ]),
      ...L02_STAGE3_SCENE_BANK.flatMap((q) => [q.promptText, q.wrongHint, q.successNote]),
      ...L02_STAGE4_SENTENCE_POOL.flatMap((q) => [q.fullSentence, q.wrongHint]),
      ...L02_STAGE4_FILL_POOL.flatMap((q) => [
        q.promptText,
        q.beforeBlank + q.afterBlank,
        q.wrongHint,
        q.successNote,
      ]),
      ...L02_STAGE5_SILLY_POOL.flatMap((q) => [
        q.evidenceCaption,
        q.sillyStatement,
        q.truthfulStatement,
        q.wrongHintOnTruthful,
      ]),
      ...L02_STAGE5_ORDER_SETS.flatMap((q) => [
        q.promptText,
        q.wrongHint,
        ...q.steps.map((s) => s.label),
      ]),
      ...L03_STAGE3_COUPLING_BANK.flatMap((q) => [
        q.promptText,
        q.fullPhrase,
        q.wrongOrderHint,
        q.wrongDistractorHint,
        q.successNote,
      ]),
      ...L03_STAGE4_RHYTHM_POOL.flatMap((q) => [q.promptText, q.wrongHint, q.successNote]),
      ...L03_STAGE4_SENTENCE_POOL.flatMap((q) => [q.fullSentence, q.wrongHint]),
      ...L03_STAGE5_SILLY_POOL.flatMap((q) => [
        q.evidenceCaption,
        q.sillyStatement,
        q.truthfulStatement,
        q.wrongHintOnTruthful,
      ]),
      ...L03_STAGE5_ORDER_SETS.flatMap((q) => [
        q.promptText,
        q.wrongHint,
        ...q.steps.map((s) => s.label),
      ]),
      ...L04_STAGE3_SCENE_BANK.flatMap((q) => [q.promptText, q.wrongHint, q.successNote]),
      ...L04_STAGE4_PUNCT_FILL_POOL.flatMap((q) => [
        q.promptText,
        q.sentenceDisplay,
        q.wrongHint,
        q.successNote,
      ]),
      ...L04_STAGE4_SENTENCE_POOL.flatMap((q) => [
        q.promptText,
        q.orderedChunks.join(''),
        q.wrongHint,
        q.successNote,
      ]),
      ...L04_STAGE5_SILLY_POOL.flatMap((q) => [
        q.evidenceCaption,
        q.sillyStatement,
        q.correctStatement,
        q.wrongHintWhenPickingCorrect,
      ]),
      ...L04_STAGE5_ORDER_SETS.flatMap((q) => [
        q.promptText,
        q.wrongHint,
        ...q.steps.map((s) => s.label),
      ]),
      ...L05_STAGE3_SCENE_BANK.flatMap((q) => [q.promptText, q.wrongHint, q.successNote]),
      ...L05_STAGE4_PATTERN_FILL_POOL.flatMap((q) => [
        q.promptText,
        q.sentenceDisplay,
        q.wrongHint,
        q.successNote,
      ]),
      ...L05_STAGE4_SENTENCE_POOL.flatMap((q) => [
        q.promptText,
        q.orderedChunks.join(''),
        q.wrongHint,
        q.successNote,
      ]),
      ...L05_STAGE5_SILLY_POOL.flatMap((q) => [
        q.evidenceCaption,
        q.sillyStatement,
        q.correctStatement,
        q.wrongHintWhenPickingCorrect,
      ]),
      ...L05_STAGE5_ORDER_SETS.flatMap((q) => [
        q.promptText,
        q.wrongHint,
        ...q.steps.map((s) => s.label),
      ]),
      ...L06_STAGE3_SCENE_BANK.flatMap((q) => [q.promptText, q.wrongHint, q.successNote]),
      ...L06_STAGE4_PATTERN_FILL_POOL.flatMap((q) => [
        q.promptText,
        q.sentenceDisplay,
        q.wrongHint,
        q.successNote,
      ]),
      ...L06_STAGE4_SENTENCE_POOL.flatMap((q) => [
        q.promptText,
        q.orderedChunks.join(''),
        q.wrongHint,
        q.successNote,
      ]),
      ...L06_STAGE5_SILLY_POOL.flatMap((q) => [
        q.evidenceCaption,
        q.sillyStatement,
        q.correctStatement,
        q.wrongHintWhenPickingCorrect,
      ]),
      ...L06_STAGE5_ORDER_SETS.flatMap((q) => [
        q.promptText,
        q.wrongHint,
        ...q.steps.map((s) => s.label),
      ]),
      ...L07_STAGE3_SCENE_BANK.flatMap((q) => [q.promptText, q.wrongHint, q.successNote]),
      ...L07_STAGE4_PATTERN_FILL_POOL.flatMap((q) => [
        q.promptText,
        q.sentenceDisplay,
        q.wrongHint,
        q.successNote,
      ]),
      ...L07_STAGE4_SENTENCE_POOL.flatMap((q) => [
        q.promptText,
        q.orderedChunks.join(''),
        q.wrongHint,
        q.successNote,
      ]),
      ...L07_STAGE5_SILLY_POOL.flatMap((q) => [
        q.evidenceCaption,
        q.sillyStatement,
        q.correctStatement,
        q.wrongHintWhenPickingCorrect,
      ]),
      ...L07_STAGE5_ORDER_SETS.flatMap((q) => [
        q.promptText,
        q.wrongHint,
        ...q.steps.map((s) => s.label),
      ]),
      ...VISUAL_ATLAS_CATALOG.flatMap((a) => [
        a.title,
        ...a.slots.flatMap((s) => [s.stickerLabel, s.mnemonic, s.spatialHint]),
      ]),
      '國語圖像記憶圖鑑',
      '星狐國語費曼特訓室',
      '即將開放',
      '挑一張國語記憶圖，三分鐘記住核心考點！',
      ...MANDARIN_VISUAL_ATLAS_CATALOG.flatMap((a) => [
        a.title,
        ...a.slots.flatMap((s) => [s.stickerLabel, s.mnemonic, s.spatialHint]),
      ]),
      ...FEYNMAN_MISSIONS.flatMap((m) => [
        m.cardTitle,
        m.starFoxSillyQuote,
        m.step2FoxQuote,
        m.step3SpeakTask,
        ...m.step1Options.flatMap((o) => [o.label, o.amberHint ?? '']),
        ...m.step2Options.flatMap((o) => [o.label, o.amberHint ?? '']),
      ]),
      ...MANDARIN_FEYNMAN_MISSIONS.flatMap((m) => [
        m.cardTitle,
        m.starFoxSillyQuote,
        m.step2FoxQuote,
        m.step3SpeakTask,
        ...m.step1Options.flatMap((o) => [o.label, o.amberHint ?? '']),
        ...m.step2Options.flatMap((o) => [o.label, o.amberHint ?? '']),
      ]),
      '期末模擬考',
      '國語模擬考',
      '數學期末模擬考',
      '國語期末模擬考',
      '數學模擬考診斷卡',
      '國語模擬考診斷卡',
      '交卷看診斷！',
      '考完囉！看看各考點掌握度與推薦特訓！',
      '太棒了！期末模擬考滿分過關！',
      '滿分金盃！全部答對！',
      '去星狐費曼特訓',
      '看圖像記憶圖鑑',
      '回主線單元再練',
      '看看待加強題目（',
      '再考一份新試卷',
      '再挑戰一份新試卷',
      '逛逛圖像記憶圖鑑',
      '回到診斷卡',
      ...MATH_MOCK_BANK.flatMap((q) => [
        q.prompt,
        q.gentleReminder,
        ...q.options.map((o) => o.label),
      ]),
      ...MANDARIN_MOCK_BANK.flatMap((q) => [
        q.prompt,
        q.gentleReminder,
        ...q.options.map((o) => o.label),
      ]),
      '小一～小三注音學習館',
      '使用中',
      '即將推出',
      '未來開放',
      '全程附注音',
      '未來支援注音開關',
      '切換學期',
      '關閉',
      ...SEMESTER_PACKS.flatMap((pack) => [
        pack.shortLabel,
        pack.fullLabel,
        pack.cardTagline,
        pack.previewMessage,
        ...pack.summaryBadges,
        ...pack.subjects.map((s) => s.label),
      ]),
      ...G1S1_MATH_STORY_SKINS.flatMap((skin) => [
        skin.themeName,
        skin.shortPlace,
        skin.maxPromptPreview,
      ]),
      '數學深度思考館',
      '跨單元思維大冒險',
      '因果排序金冠徽章',
      DT_STAGE5_COURT_PROMPT,
      ...DT_STAGE1_DETECTIVE_SETS.flatMap((s) => [
        s.promptText,
        s.q1Text,
        s.q2Text,
        ...s.candidates.map((c) => c.label),
      ]),
      ...DT_STAGE2_REVERSE_BANK.flatMap((q) => [q.promptText, q.wrongHint]),
      ...DT_STAGE3_TIME_BANK.flatMap((q) => [q.promptText, q.answerLabel, q.wrongHint]),
      ...DT_STAGE4_ORDER_SETS.flatMap((s) => [
        s.promptText,
        s.wrongHint,
        ...s.steps.map((st) => st.label),
      ]),
      ...DT_STAGE5_COURT_BANK.flatMap((c) => [
        c.sillyQuote,
        c.truthfulStatement,
        c.sillyReasoning,
        c.wrongHint,
      ]),
      '確認答案',
      '選好了！按右邊「確認答案」送出喔！',
      ...G1S1_DEEP_THINKING_SKINS.flatMap((s) => [s.themeName, s.maxPromptPreview]),
      ...DT_STAGE1_INTRO_SKINS.map((s) => s.promptText),
      ...DT_STAGE4_INTRO_SKINS.map((s) => s.promptText),
      ...DT_STAGE5_COURT_SCRIPTS.flatMap((s) => [
        s.sillyRoleLabel,
        s.openingIntro,
        s.judgeRebuttalTag,
        s.judgeCardTagA,
        s.judgeCardTagB,
        s.courtPromptText,
      ]),
    ];
    for (const s of sampleAll) {
      expect(convertToZhuyinIvs(s)).not.toContain(String.fromCodePoint(0xe01e0));
    }
  });

  it('enforces ZERO nested <button> across Home Math/Mandarin, U6-U9 + Deep Thinking & Mandarin L1-L7 Lobbies/Stages, Visual Atlas, Feynman Lab, and Dual-Subject Parent Notes DOM', async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);

    const assertDomClean = (label: string) => {
      expect(container.querySelectorAll('button button').length, `Nested <button> in ${label}`).toBe(
        0,
      );
      expect(container.querySelectorAll('svg title').length, `SVG <title> in ${label}`).toBe(0);
      expect(container.querySelectorAll('ruby, rt').length, `<ruby>/<rt> in ${label}`).toBe(0);
    };

    assertDomClean('HomePage 3x2 Math');

    // Open 2x3 SemesterPickerModal & gently preview g1s2
    await user.click(screen.getByTestId('semester-picker-trigger'));
    assertDomClean('SemesterPickerModal g1s1');
    await user.click(screen.getByTestId('semester-card-g1s2'));
    assertDomClean('SemesterPickerModal g1s2 preview');
    await user.click(screen.getByTestId('close-semester-picker-button'));

    // Open Parent Notes & switch all 5 Math tabs + Mandarin L1-L7 tabs
    await user.click(screen.getByTestId('open-parent-notes-button'));
    assertDomClean('ParentNotesDrawer U6');
    await user.click(screen.getByTestId('parent-tab-math-1a-unit07-shapes'));
    assertDomClean('ParentNotesDrawer U7');
    await user.click(screen.getByTestId('parent-tab-math-1a-unit08-subtraction'));
    assertDomClean('ParentNotesDrawer U8');
    await user.click(screen.getByTestId('parent-tab-math-1a-unit09-clock'));
    assertDomClean('ParentNotesDrawer U9');
    await user.click(screen.getByTestId('parent-tab-math-1a-deep-thinking'));
    assertDomClean('ParentNotesDrawer Deep Thinking');
    await user.click(screen.getByTestId('parent-subject-mandarin'));
    assertDomClean('ParentNotesDrawer Mandarin L1');
    await user.click(screen.getByTestId('parent-tab-mandarin-1a-lesson02-wind'));
    assertDomClean('ParentNotesDrawer Mandarin L2');
    await user.click(screen.getByTestId('parent-tab-mandarin-1a-lesson03-train'));
    assertDomClean('ParentNotesDrawer Mandarin L3');
    await user.click(screen.getByTestId('parent-tab-mandarin-1a-lesson04-ask'));
    assertDomClean('ParentNotesDrawer Mandarin L4');
    await user.click(screen.getByTestId('parent-tab-mandarin-1a-lesson05-slide'));
    assertDomClean('ParentNotesDrawer Mandarin L5');
    await user.click(screen.getByTestId('parent-tab-mandarin-1a-lesson06-swing'));
    assertDomClean('ParentNotesDrawer Mandarin L6');
    await user.click(screen.getByTestId('parent-tab-mandarin-1a-lesson07-echo'));
    assertDomClean('ParentNotesDrawer Mandarin L7');
    await user.click(screen.getByTestId('parent-subject-sync'));
    assertDomClean('ParentNotesDrawer Sync & Offline');
    await user.click(screen.getByTestId('close-parent-notes-button'));

    // Visit Visual Atlas Hub + all 4 Atlases (Study & Puzzle modes)
    await user.click(screen.getByTestId('enter-visual-atlas-button'));
    assertDomClean('VisualAtlasHub 2x2');
    for (const atlas of VISUAL_ATLAS_CATALOG) {
      await user.click(screen.getByTestId(`atlas-card-${atlas.id}`));
      assertDomClean(`VisualAtlas ${atlas.id} Study`);
      await user.click(screen.getByTestId('atlas-mode-puzzle'));
      assertDomClean(`VisualAtlas ${atlas.id} Puzzle`);
      await user.click(screen.getByTestId('back-button'));
    }
    await user.click(screen.getByTestId('back-button'));

    // Visit StarFox Feynman Lab Hub (all 5 filters) + Step 1 -> Step 2 -> Step 3
    await user.click(screen.getByTestId('enter-feynman-lab-button'));
    assertDomClean('FeynmanHub All 4x2');
    await user.click(screen.getByTestId('feynman-filter-U9'));
    assertDomClean('FeynmanHub Filter U9');
    await user.click(screen.getByTestId('feynman-card-math-u9-half-next-hour'));
    assertDomClean('FeynmanStage Step 1');
    const step1Correct = container.querySelector<HTMLButtonElement>(
      '[data-testid="feynman-options-grid"] button[data-correct="true"]',
    );
    expect(step1Correct).not.toBeNull();
    await user.click(step1Correct!);
    await user.click(screen.getByTestId('confirm-answer-button'));
    assertDomClean('FeynmanStage Step 2');
    const step2Correct = container.querySelector<HTMLButtonElement>(
      '[data-testid="feynman-options-grid"] button[data-correct="true"]',
    );
    expect(step2Correct).not.toBeNull();
    await user.click(step2Correct!);
    await user.click(screen.getByTestId('confirm-answer-button'));
    assertDomClean('FeynmanStage Step 3');
    await user.click(screen.getByTestId('feynman-complete-button'));
    assertDomClean('FeynmanStage Step 3 Star Earned');
    await user.click(screen.getByTestId('feynman-back-hub-button'));
    await user.click(screen.getByTestId('back-button'));

    // Visit all 5 Math Unit Lobbies + all 25 Stages
    for (const unitBtn of [
      { testId: 'enter-unit06-button', name: 'Unit 6' },
      { testId: 'enter-unit07-button', name: 'Unit 7' },
      { testId: 'enter-unit08-button', name: 'Unit 8' },
      { testId: 'enter-unit09-button', name: 'Unit 9' },
      { testId: 'enter-deep-thinking-button', name: 'Deep Thinking' },
    ]) {
      await user.click(screen.getByTestId(unitBtn.testId));
      assertDomClean(`${unitBtn.name} Lobby`);
      for (let s = 1; s <= 5; s += 1) {
        await user.click(screen.getByTestId(`lobby-stage-${s}`));
        assertDomClean(`${unitBtn.name} Stage ${s}`);
        await user.click(screen.getByTestId('back-button'));
      }
      await user.click(screen.getByTestId('back-button'));
    }

    // Switch to Mandarin Tab -> visit Mandarin Visual Atlas Hub + all 4 Atlases (Study & Puzzle)
    await user.click(screen.getByTestId('subject-tab-mandarin'));
    assertDomClean('HomePage Mandarin Tab');
    await user.click(screen.getByTestId('enter-mandarin-atlas-button'));
    assertDomClean('MandarinVisualAtlasHub 2x2');
    for (const atlas of MANDARIN_VISUAL_ATLAS_CATALOG) {
      await user.click(screen.getByTestId(`mandarin-atlas-card-${atlas.id}`));
      assertDomClean(`MandarinVisualAtlas ${atlas.id} Study`);
      await user.click(screen.getByTestId('mandarin-atlas-mode-puzzle'));
      assertDomClean(`MandarinVisualAtlas ${atlas.id} Puzzle`);
      await user.click(screen.getByTestId('back-button'));
    }
    await user.click(screen.getByTestId('back-button'));
    assertDomClean('HomePage Mandarin Tab Return');

    // Visit Mandarin StarFox Feynman Lab Hub + filter + Mission #5 Step 1->2->3 + anti-spoiler check
    await user.click(screen.getByTestId('enter-mandarin-feynman-button'));
    assertDomClean('MandarinFeynmanHub All 4x2');
    await user.click(screen.getByTestId('mandarin-feynman-filter-tones'));
    assertDomClean('MandarinFeynmanHub Filter Tones');
    await user.click(screen.getByTestId('mandarin-feynman-card-mandarin-feynman-he-sound'));
    assertDomClean('MandarinFeynmanStage Step 1');
    const mandarinStep1Plain = container.querySelectorAll(
      '[data-testid="mandarin-feynman-stage"] .font-parent-plain[data-anti-spoiler="plain-hanzi"]',
    );
    expect(mandarinStep1Plain.length).toBeGreaterThanOrEqual(3);
    const mandarinStep1Correct = container.querySelector<HTMLButtonElement>(
      '[data-testid="mandarin-feynman-options-grid"] button[data-correct="true"]',
    );
    expect(mandarinStep1Correct).not.toBeNull();
    await user.click(mandarinStep1Correct!);
    await user.click(screen.getByTestId('confirm-answer-button'));
    assertDomClean('MandarinFeynmanStage Step 2');
    const mandarinStep2Correct = container.querySelector<HTMLButtonElement>(
      '[data-testid="mandarin-feynman-options-grid"] button[data-correct="true"]',
    );
    expect(mandarinStep2Correct).not.toBeNull();
    await user.click(mandarinStep2Correct!);
    await user.click(screen.getByTestId('confirm-answer-button'));
    assertDomClean('MandarinFeynmanStage Step 3');
    await user.click(screen.getByTestId('mandarin-feynman-complete-button'));
    assertDomClean('MandarinFeynmanStage Step 3 Star Earned');
    await user.click(screen.getByTestId('mandarin-feynman-back-hub-button'));
    await user.click(screen.getByTestId('back-button'));
    assertDomClean('HomePage Mandarin Tab Return After Feynman');

    // Visit Mandarin L1–L7 Lobbies & all 35 Stages + verify anti-spoiler class
    for (const lesson of [
      { testId: 'enter-mandarin-l01-button', name: 'Mandarin L1', stage2Id: 'm1l1-stage-2-view' },
      { testId: 'enter-mandarin-l02-button', name: 'Mandarin L2', stage2Id: 'm1l2-stage-2-view' },
      { testId: 'enter-mandarin-l03-button', name: 'Mandarin L3', stage2Id: 'm1l3-stage-2-view' },
      { testId: 'enter-mandarin-l04-button', name: 'Mandarin L4', stage2Id: 'm1l4-stage-2-view' },
      { testId: 'enter-mandarin-l05-button', name: 'Mandarin L5', stage2Id: 'm1l5-stage-2-view' },
      { testId: 'enter-mandarin-l06-button', name: 'Mandarin L6', stage2Id: 'm1l6-stage-2-view' },
      { testId: 'enter-mandarin-l07-button', name: 'Mandarin L7', stage2Id: 'm1l7-stage-2-view' },
    ]) {
      await user.click(screen.getByTestId(lesson.testId));
      assertDomClean(`${lesson.name} Lobby`);
      for (let s = 1; s <= 5; s += 1) {
        await user.click(screen.getByTestId(`lobby-stage-${s}`));
        assertDomClean(`${lesson.name} Stage ${s}`);
        if (s === 1) {
          const plainCard = screen.getByTestId('stage1-target-hanzi');
          expect(plainCard).toHaveClass('font-parent-plain');
          expect(plainCard).toHaveAttribute('data-anti-spoiler', 'plain-hanzi');
        }
        if (s === 2) {
          const plainOpts = container.querySelectorAll(
            `[data-testid="${lesson.stage2Id}"] button .font-parent-plain[data-anti-spoiler="plain-hanzi"]`,
          );
          expect(plainOpts).toHaveLength(3);
        }
        await user.click(screen.getByTestId('back-button'));
      }
      await user.click(screen.getByTestId('back-button'));
    }

    // Visit Mandarin Mock Exam Stage + Diagnosis Card + Wrong Review
    await user.click(screen.getByTestId('enter-mandarin-mock-exam-button'));
    assertDomClean('MandarinMockExamStage Q1');
    for (let i = 0; i < 8; i += 1) {
      const sel =
        i === 0
          ? '[data-testid="mock-exam-options-grid"] button[data-correct="false"]'
          : '[data-testid="mock-exam-options-grid"] button[data-correct="true"]';
      await user.click(container.querySelector<HTMLButtonElement>(sel)!);
      await user.click(screen.getByTestId('mock-exam-next-button'));
    }
    assertDomClean('MandarinMockExamDiagnosisCard');
    await user.click(screen.getByTestId('diagnosis-open-review-button'));
    assertDomClean('MandarinMockExamWrongReview');
    await user.click(screen.getByTestId('diagnosis-close-review-button'));
    await user.click(screen.getByTestId('diagnosis-back-home-button'));

    // Switch back to Math Tab -> visit Math Mock Exam Stage + Diagnosis Card + Wrong Review
    await user.click(screen.getByTestId('subject-tab-math'));
    await user.click(screen.getByTestId('enter-math-mock-exam-button'));
    assertDomClean('MathMockExamStage Q1');
    for (let i = 0; i < 8; i += 1) {
      const sel =
        i === 0
          ? '[data-testid="mock-exam-options-grid"] button[data-correct="false"]'
          : '[data-testid="mock-exam-options-grid"] button[data-correct="true"]';
      await user.click(container.querySelector<HTMLButtonElement>(sel)!);
      await user.click(screen.getByTestId('mock-exam-next-button'));
    }
    assertDomClean('MathMockExamDiagnosisCard');
    await user.click(screen.getByTestId('diagnosis-open-review-button'));
    assertDomClean('MathMockExamWrongReview');
    await user.click(screen.getByTestId('diagnosis-close-review-button'));
    await user.click(screen.getByTestId('diagnosis-back-home-button'));
  }, 90_000);
});
