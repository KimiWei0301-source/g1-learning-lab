#!/usr/bin/env node
/**
 * Dual-resolution (1024x768 & 1440x900) Playwright full-site verification & screenshot capture
 * against the production `dist/` bundle served via `vite preview` at `/g1-learning-lab/`.
 *
 * Automated Gates (design_principles.md):
 * - Single-screen zero scroll (scrollHeight <= clientHeight, scrollWidth <= clientWidth)
 * - BpmfGenSenRounded-M font loaded and active on all child Zhuyin text; isolated off ParentNotesDrawer
 * - Core prompt fontSize >= 30px at 1024x768 and >= 34px at 1440x900
 * - All visible child-zone Zhuyin/Hanzi text fontSize >= 22px (zero 14-20px remnants)
 * - Zero ellipsis / horizontal text clipping truncation
 * - All interactive touch targets >= 56x56px, zero clipping, zero overlap
 * - Zero nested <button>, zero <ruby>/<rt>, zero SVG <title>, zero console/HTTP errors
 *
 * Full-Site Coverage: 204 unique views x 2 resolutions = 408 screenshots
 * (392 baseline views across Home Math 3x2 + Deep Thinking Hall + 3-col 56px extensions,
 *  Home Mandarin L1-L7 + 3-col 56px extensions, Dual-Subject ParentNotes Math U6-U9/DT +
 *  Mandarin L1-L7 + Cross-Device Sync & Offline tab, Math U6-U9 + Deep Thinking Lobbies/25 Stages/
 *  Visual Atlas/Feynman Lab, Mandarin L1-L7 Lobbies/35 Stages/Mandarin Visual Atlas/Mandarin
 *  StarFox Feynman Lab, and Grade-1 Math & Mandarin Final Mock Exam + Diagnosis + Wrong Review,
 *  PLUS 7 dedicated Select-Then-Confirm idle/pre-select/solved views verifying zero premature grading).
 */

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const PORT = 4173;
const BASE_URL = `http://127.0.0.1:${PORT}/g1-learning-lab/`;
const EXPECTED_FONT = 'BpmfGenSenRounded-M';
const SCREENSHOT_DIR = path.resolve(
  process.env.SCREENSHOT_DIR || 'test-results/screenshots',
);

const VIEWPORTS = [
  { name: 'ipad-1024x768', width: 1024, height: 768, minPromptPx: 30 },
  { name: 'desktop-1440x900', width: 1440, height: 900, minPromptPx: 34 },
];

function startPreviewServer() {
  const viteBin = path.resolve('node_modules/vite/bin/vite.js');
  return spawn(
    process.execPath,
    [viteBin, 'preview', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'],
    { stdio: 'ignore' },
  );
}

async function waitForServer(url, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Preview server did not become ready at ${url}`);
}

async function auditView(
  page,
  viewport,
  viewName,
  { expectParentPlain = false, expectAntiSpoilerMin = 0, scopeSelector = null } = {},
) {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(160);

  const report = await page.evaluate(
    ({ vpW, vpH, parentPlain, expectedFont, minPromptPx, scopeSel }) => {
      const docEl = document.documentElement;
      const scrollHeight = docEl.scrollHeight;
      const clientHeight = docEl.clientHeight;
      const scrollWidth = docEl.scrollWidth;
      const clientWidth = docEl.clientWidth;

      const scopeRoot = scopeSel ? document.querySelector(scopeSel) : document;
      const scopeMissing = Boolean(scopeSel && !scopeRoot);
      const queryRoot = scopeRoot || document;

      const loadedFonts = [];
      for (const f of document.fonts) {
        if (f.status === 'loaded') loadedFonts.push(f.family.replace(/['"]/g, ''));
      }

      const zhuyinEl = queryRoot.querySelector('.font-zhuyin');
      const zhuyinFont = zhuyinEl ? getComputedStyle(zhuyinEl).fontFamily : '';

      const parentHeading = document.querySelector('[data-testid="parent-notes-drawer"] h2');
      const parentFont = parentHeading ? getComputedStyle(parentHeading).fontFamily : '';

      const nestedButtons = document.querySelectorAll('button button').length;
      const rubyCount = document.querySelectorAll('ruby, rt').length;
      const svgTitles = document.querySelectorAll('svg title').length;

      const isVisible = (el) => {
        if (!el || !(el instanceof Element)) return false;
        const style = getComputedStyle(el);
        if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') {
          return false;
        }
        const rect = el.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0;
      };

      // Typography & ellipsis gates for child-facing views
      const promptMetrics = [];
      const smallZhuyinTexts = [];
      const nonZhuyinHanzi = [];
      const leakedAntiSpoiler = [];
      let antiSpoilerCount = 0;
      const truncatedTexts = [];
      let minChildZhuyinPx = Infinity;

      if (!parentPlain) {
        const promptNodes = Array.from(queryRoot.querySelectorAll('[data-role="core-prompt"]'));
        for (const el of promptNodes) {
          if (!isVisible(el) || el.closest('[data-testid="parent-notes-drawer"]')) continue;
          const fsPx = parseFloat(getComputedStyle(el).fontSize);
          promptMetrics.push({
            text: (el.textContent || '').trim().slice(0, 28),
            fontSize: Math.round(fsPx * 10) / 10,
            ok: fsPx >= minPromptPx - 0.5,
          });
        }

        // Check visible anti-spoiler plain Hanzi targets MUST NOT leak BpmfGenSenRounded-M
        const antiSpoilerNodes = Array.from(
          queryRoot.querySelectorAll('[data-anti-spoiler="plain-hanzi"]'),
        );
        for (const el of antiSpoilerNodes) {
          if (!isVisible(el) || el.closest('[data-testid="parent-notes-drawer"]')) continue;
          antiSpoilerCount += 1;
          const style = getComputedStyle(el);
          const fsPx = parseFloat(style.fontSize);
          if (style.fontFamily.includes(expectedFont)) {
            leakedAntiSpoiler.push({
              text: (el.textContent || '').trim().slice(0, 12),
              fontFamily: style.fontFamily,
            });
          }
          if (fsPx < 21.5) {
            smallZhuyinTexts.push({
              text: (el.textContent || '').trim().slice(0, 12),
              fontSize: Math.round(fsPx * 10) / 10,
            });
          }
        }

        // Check every visible .font-zhuyin element in child UI
        const zhuyinNodes = Array.from(queryRoot.querySelectorAll('.font-zhuyin'));
        for (const el of zhuyinNodes) {
          if (!isVisible(el)) continue;
          if (el.closest('[data-testid="parent-notes-drawer"]')) continue;
          if (el.closest('[aria-hidden="true"]')) continue;
          const text = (el.textContent || '').trim();
          if (!text) continue;
          const style = getComputedStyle(el);
          const fsPx = parseFloat(style.fontSize);
          if (fsPx < minChildZhuyinPx) minChildZhuyinPx = fsPx;
          if (fsPx < 21.5) {
            smallZhuyinTexts.push({
              text: text.slice(0, 28),
              fontSize: Math.round(fsPx * 10) / 10,
            });
          }
          if (!style.fontFamily.includes(expectedFont)) {
            nonZhuyinHanzi.push({
              text: text.slice(0, 24),
              fontFamily: style.fontFamily,
            });
          }
        }

        // Also scan all visible text nodes containing Hanzi outside ParentNotesDrawer
        const walkerRoot = scopeSel && scopeRoot ? scopeRoot : document.body;
        const walker = document.createTreeWalker(walkerRoot, NodeFilter.SHOW_TEXT);
        let node = walker.nextNode();
        while (node) {
          const val = (node.nodeValue || '').trim();
          if (val && /[\u4E00-\u9FFF]/.test(val)) {
            const parentEl = node.parentElement;
            if (
              parentEl &&
              isVisible(parentEl) &&
              !parentEl.closest('[data-testid="parent-notes-drawer"]') &&
              !parentEl.closest('[aria-hidden="true"]')
            ) {
              const style = getComputedStyle(parentEl);
              const fsPx = parseFloat(style.fontSize);
              if (fsPx < minChildZhuyinPx) minChildZhuyinPx = fsPx;
              if (fsPx < 21.5) {
                smallZhuyinTexts.push({
                  text: val.slice(0, 28),
                  fontSize: Math.round(fsPx * 10) / 10,
                });
              }
              const isAntiSpoiler = Boolean(parentEl.closest('[data-anti-spoiler="plain-hanzi"]'));
              if (isAntiSpoiler) {
                if (style.fontFamily.includes(expectedFont)) {
                  leakedAntiSpoiler.push({
                    text: val.slice(0, 12),
                    fontFamily: style.fontFamily,
                  });
                }
              } else if (!style.fontFamily.includes(expectedFont)) {
                nonZhuyinHanzi.push({
                  text: val.slice(0, 24),
                  fontFamily: style.fontFamily,
                });
              }
            }
          }
          node = walker.nextNode();
        }

        // Zero ellipsis / clipped text truncation check
        const textContainers = Array.from(
          queryRoot.querySelectorAll('h1, h2, h3, p, span, button, a'),
        );
        for (const el of textContainers) {
          if (!isVisible(el)) continue;
          if (el.closest('[data-testid="parent-notes-drawer"]')) continue;
          if (el.closest('[aria-hidden="true"]')) continue;
          const text = (el.textContent || '').trim();
          if (!text) continue;
          const style = getComputedStyle(el);
          if (style.textOverflow === 'ellipsis' && el.scrollWidth > el.clientWidth + 1) {
            truncatedTexts.push({
              reason: 'css-ellipsis',
              text: text.slice(0, 28),
              scrollW: Math.round(el.scrollWidth),
              clientW: Math.round(el.clientWidth),
            });
          } else if (
            (style.overflowX === 'hidden' || style.overflowX === 'clip') &&
            el.scrollWidth > el.clientWidth + 2
          ) {
            truncatedTexts.push({
              reason: 'overflow-clip',
              text: text.slice(0, 28),
              scrollW: Math.round(el.scrollWidth),
              clientW: Math.round(el.clientWidth),
            });
          }
        }
      }

      // Interactive touch targets >= 56x56, clipping, overlap
      const interactiveNodes = Array.from(queryRoot.querySelectorAll('button, a'));
      const visibleBoxes = [];
      const smallTargets = [];
      const clippedTargets = [];

      for (const el of interactiveNodes) {
        if (!isVisible(el)) continue;
        const rect = el.getBoundingClientRect();
        const label = (el.getAttribute('data-testid') || el.textContent || '').trim().slice(0, 32);
        if (parentPlain && !el.closest('[data-testid="parent-notes-drawer"]')) {
          continue;
        }

        if (rect.width < 55.5 || rect.height < 55.5) {
          smallTargets.push({
            label,
            width: Math.round(rect.width * 10) / 10,
            height: Math.round(rect.height * 10) / 10,
          });
        }
        if (
          rect.left < -1 ||
          rect.top < -1 ||
          rect.right > vpW + 1 ||
          rect.bottom > vpH + 1
        ) {
          clippedTargets.push({
            label,
            rect: {
              left: Math.round(rect.left),
              top: Math.round(rect.top),
              right: Math.round(rect.right),
              bottom: Math.round(rect.bottom),
            },
          });
        }
        visibleBoxes.push({ label, rect });
      }

      const overlaps = [];
      for (let i = 0; i < visibleBoxes.length; i += 1) {
        for (let j = i + 1; j < visibleBoxes.length; j += 1) {
          const a = visibleBoxes[i].rect;
          const b = visibleBoxes[j].rect;
          const overlapX = Math.min(a.right, b.right) - Math.max(a.left, b.left);
          const overlapY = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
          if (overlapX > 2 && overlapY > 2) {
            overlaps.push(`${visibleBoxes[i].label} <-> ${visibleBoxes[j].label}`);
          }
        }
      }

      return {
        scopeMissing,
        scrollHeight,
        clientHeight,
        scrollWidth,
        clientWidth,
        loadedFonts: Array.from(new Set(loadedFonts)),
        zhuyinFont,
        parentFont,
        nestedButtons,
        rubyCount,
        svgTitles,
        promptMetrics,
        minChildZhuyinPx:
          minChildZhuyinPx === Infinity ? null : Math.round(minChildZhuyinPx * 10) / 10,
        smallZhuyinTexts,
        nonZhuyinHanzi,
        leakedAntiSpoiler,
        antiSpoilerCount,
        truncatedTexts,
        smallTargets,
        clippedTargets,
        overlaps,
        checkedInteractiveCount: visibleBoxes.length,
      };
    },
    {
      vpW: viewport.width,
      vpH: viewport.height,
      parentPlain: expectParentPlain,
      expectedFont: EXPECTED_FONT,
      minPromptPx: viewport.minPromptPx,
      scopeSel: scopeSelector,
    },
  );

  const errors = [];
  if (report.scopeMissing) {
    errors.push(`Expected scopeSelector "${scopeSelector}" was not found in DOM`);
  }
  if (report.scrollHeight > report.clientHeight) {
    errors.push(
      `Vertical overflow: scrollHeight=${report.scrollHeight} > clientHeight=${report.clientHeight}`,
    );
  }
  if (report.scrollWidth > report.clientWidth) {
    errors.push(
      `Horizontal overflow: scrollWidth=${report.scrollWidth} > clientWidth=${report.clientWidth}`,
    );
  }
  if (!report.loadedFonts.includes(EXPECTED_FONT)) {
    errors.push(`${EXPECTED_FONT} font not loaded! Loaded: ${report.loadedFonts.join(', ')}`);
  }
  if (!expectParentPlain && !report.zhuyinFont.includes(EXPECTED_FONT)) {
    errors.push(`Child view not using ${EXPECTED_FONT}: ${report.zhuyinFont}`);
  }
  if (expectParentPlain && report.parentFont.includes(EXPECTED_FONT)) {
    errors.push(`ParentNotesDrawer leaked Zhuyin font: ${report.parentFont}`);
  }
  if (!expectParentPlain) {
    if (report.promptMetrics.length === 0) {
      errors.push('Missing [data-role="core-prompt"] heading on child view');
    }
    const badPrompts = report.promptMetrics.filter((p) => !p.ok);
    if (badPrompts.length > 0) {
      errors.push(
        `Core prompt below ${viewport.minPromptPx}px: ${JSON.stringify(badPrompts)}`,
      );
    }
    if (report.smallZhuyinTexts.length > 0) {
      errors.push(
        `Child Zhuyin text < 22px: ${JSON.stringify(report.smallZhuyinTexts.slice(0, 6))}`,
      );
    }
    if (report.nonZhuyinHanzi.length > 0) {
      errors.push(
        `Child Hanzi missing ${EXPECTED_FONT}: ${JSON.stringify(report.nonZhuyinHanzi.slice(0, 5))}`,
      );
    }
    if (report.leakedAntiSpoiler.length > 0) {
      errors.push(
        `Anti-spoiler plain Hanzi leaked ${EXPECTED_FONT}: ${JSON.stringify(report.leakedAntiSpoiler)}`,
      );
    }
    if (expectAntiSpoilerMin > 0 && report.antiSpoilerCount < expectAntiSpoilerMin) {
      errors.push(
        `Expected >= ${expectAntiSpoilerMin} [data-anti-spoiler="plain-hanzi"] targets, found ${report.antiSpoilerCount}`,
      );
    }
    if (report.truncatedTexts.length > 0) {
      errors.push(
        `Text truncation/ellipsis detected: ${JSON.stringify(report.truncatedTexts.slice(0, 5))}`,
      );
    }
  }
  if (report.nestedButtons > 0) errors.push(`Nested buttons: ${report.nestedButtons}`);
  if (report.rubyCount > 0) errors.push(`<ruby>/<rt> found: ${report.rubyCount}`);
  if (report.svgTitles > 0) errors.push(`SVG <title> found: ${report.svgTitles}`);
  if (report.smallTargets.length > 0) {
    errors.push(`Touch targets < 56x56: ${JSON.stringify(report.smallTargets)}`);
  }
  if (report.clippedTargets.length > 0) {
    errors.push(`Clipped targets: ${JSON.stringify(report.clippedTargets)}`);
  }
  if (report.overlaps.length > 0) {
    errors.push(`Overlapping targets: ${report.overlaps.join('; ')}`);
  }

  const filePath = path.join(SCREENSHOT_DIR, `${viewport.name}_${viewName}.png`);
  await page.screenshot({ path: filePath, fullPage: false });

  if (errors.length > 0) {
    return { ok: false, viewName, viewport: viewport.name, errors, report };
  }

  const promptSummary = expectParentPlain
    ? 'Plain(Isolated)'
    : `prompt=${report.promptMetrics[0]?.fontSize}px minZhuyin=${report.minChildZhuyinPx}px${
        report.antiSpoilerCount > 0 ? ` antiSpoiler=${report.antiSpoilerCount}` : ''
      }`;

  console.log(
    `[PASS] ${viewport.name} | ${viewName} | ${report.scrollWidth}x${report.scrollHeight} <= ${report.clientWidth}x${report.clientHeight} | targets=${report.checkedInteractiveCount} | ${promptSummary}`,
  );
  return { ok: true, viewName, viewport: viewport.name, errors: [], report };
}

async function selectAndConfirm(page, optionLocator) {
  await optionLocator.click();
  await page.getByTestId('confirm-answer-button').click();
}

async function assertNoHintBeforeConfirm(page, viewport, viewName, failures) {
  const hintCount = await page.getByTestId('gentle-amber-hint').count();
  const confirmDisabled = await page.getByTestId('confirm-answer-button').isDisabled();
  if (hintCount > 0 || confirmDisabled) {
    failures.push({
      viewport: viewport.name,
      viewName,
      errors: [
        `Expected pre-select state with 0 amber hints and enabled confirm button (hints=${hintCount}, confirmDisabled=${confirmDisabled})`,
      ],
    });
  }
}

async function auditThinkingStage5(page, viewport, prefix, failures, { captureClear = false } = {}) {
  let checkedCount = 0;
  const check = async (name) => {
    checkedCount += 1;
    const res = await auditView(page, viewport, name);
    if (!res.ok) failures.push(res);
  };

  // Game 1: TwoQuestionGuessGame — ask both clues, verify ZERO auto-elimination & 100% equal brightness
  await page.getByTestId('two-question-guess-game').waitFor({ state: 'visible' });
  await page.getByTestId('two-q-ask-0').click();
  await page.getByTestId('two-q-ask-1').click();
  await page.getByTestId('two-q-answer-0').waitFor({ state: 'visible' });
  await page.getByTestId('two-q-answer-1').waitFor({ state: 'visible' });

  const afterTwoCluesState = await page.evaluate(() => {
    const clueButtons = [0, 1].map((idx) => {
      const el = document.querySelector(`[data-testid="two-q-ask-${idx}"]`);
      const st = el ? getComputedStyle(el) : null;
      return {
        exists: Boolean(el),
        opacity: st ? st.opacity : null,
      };
    });
    const cards = Array.from(
      document.querySelectorAll('button[data-testid^="two-q-candidate-"]'),
    ).map((el) => {
      const st = getComputedStyle(el);
      return {
        testId: el.getAttribute('data-testid'),
        disabled: el.disabled,
        eliminatedAttr: el.getAttribute('data-eliminated'),
        opacity: st.opacity,
        filter: st.filter,
        backgroundColor: st.backgroundColor,
      };
    });
    return { clueButtons, cards };
  });

  const twoQErrors = [];
  if (afterTwoCluesState.clueButtons.some((b) => !b.exists || b.opacity !== '1')) {
    twoQErrors.push(
      `Asked clue cards must stay opacity 1: ${JSON.stringify(afterTwoCluesState.clueButtons)}`,
    );
  }
  if (afterTwoCluesState.cards.length !== 4) {
    twoQErrors.push(`Expected 4 candidate cards, found ${afterTwoCluesState.cards.length}`);
  }
  for (const c of afterTwoCluesState.cards) {
    if (c.disabled || c.eliminatedAttr !== null || c.opacity !== '1' || c.filter !== 'none') {
      twoQErrors.push(`Candidate auto-eliminated or dimmed: ${JSON.stringify(c)}`);
    }
  }
  const uniqueBg = new Set(afterTwoCluesState.cards.map((c) => c.backgroundColor));
  if (uniqueBg.size !== 1) {
    twoQErrors.push(
      `Candidate cards do not share identical visual background after 2 clues: ${JSON.stringify(afterTwoCluesState.cards)}`,
    );
  }
  if (twoQErrors.length > 0) {
    failures.push({
      viewport: viewport.name,
      viewName: `${prefix}-two-q`,
      errors: twoQErrors,
    });
  }
  await check(`${prefix}-two-q`);

  // Pre-select a wrong candidate -> verify zero hint before confirm -> confirm -> verify amber hint & all 4 cards remain enabled + full brightness
  await page.locator('button[data-testid^="two-q-candidate-"][data-correct="false"]').first().click();
  await assertNoHintBeforeConfirm(page, viewport, `${prefix}-two-q-hint`, failures);
  await page.getByTestId('confirm-answer-button').click();
  await page.getByTestId('gentle-amber-hint').waitFor({ state: 'visible' });
  const afterWrongCards = await page.evaluate(() =>
    Array.from(document.querySelectorAll('button[data-testid^="two-q-candidate-"]')).map((el) => {
      const st = getComputedStyle(el);
      return {
        testId: el.getAttribute('data-testid'),
        disabled: el.disabled,
        eliminatedAttr: el.getAttribute('data-eliminated'),
        opacity: st.opacity,
        filter: st.filter,
      };
    }),
  );
  const wrongErrors = afterWrongCards
    .filter((c) => c.disabled || c.eliminatedAttr !== null || c.opacity !== '1' || c.filter !== 'none')
    .map((c) => `Candidate dimmed/disabled after wrong choice: ${JSON.stringify(c)}`);
  if (wrongErrors.length > 0) {
    failures.push({
      viewport: viewport.name,
      viewName: `${prefix}-two-q-hint`,
      errors: wrongErrors,
    });
  }
  await check(`${prefix}-two-q-hint`);

  // Now select + confirm the correct candidate to solve and advance
  await selectAndConfirm(
    page,
    page.locator('button[data-testid^="two-q-candidate-"][data-correct="true"]').first(),
  );
  await page.getByTestId('next-question-button').click();

  // Game 2: SillyAssistantCourtGame (select + confirm wrong card first to show amber hint!)
  await page.getByTestId('silly-assistant-court-game').waitFor({ state: 'visible' });
  await selectAndConfirm(page, page.locator('button[data-is-silly="false"]').first());
  await check(`${prefix}-silly`);
  await selectAndConfirm(page, page.locator('button[data-is-silly="true"]').first());
  await page.getByTestId('next-question-button').click();

  // Game 3: ThreeStepOrderGame (place 1 card so both filled & empty slot styles render)
  await page.getByTestId('three-step-order-game').waitFor({ state: 'visible' });
  await page.getByTestId('order-card-0').click();
  await check(`${prefix}-order`);

  if (captureClear) {
    await page.getByTestId('order-card-1').click();
    await page.getByTestId('order-card-2').click();
    await page.getByTestId('order-submit-button').click();
    await page.getByTestId('next-question-button').click();
    await page.getByTestId('stage-clear-view').waitFor({ state: 'visible' });
    await check(`${prefix}-clear`);
  }

  return checkedCount;
}

async function main() {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  const server = startPreviewServer();
  const failures = [];
  let totalChecked = 0;

  try {
    await waitForServer(BASE_URL);

    const launchOptions = fs.existsSync('/usr/bin/google-chrome')
      ? { executablePath: '/usr/bin/google-chrome', headless: true }
      : { headless: true };

    const browser = await chromium.launch(launchOptions);
    const consoleErrors = [];
    const failedResponses = [];

    try {
      for (const viewport of VIEWPORTS) {
        const context = await browser.newContext({
          viewport: { width: viewport.width, height: viewport.height },
          deviceScaleFactor: 1,
        });
        const page = await context.newPage();

        const runCheck = async (name, opts) => {
          totalChecked += 1;
          const res = await auditView(page, viewport, name, opts);
          if (!res.ok) failures.push(res);
        };

        page.on('console', (msg) => {
          if (msg.type() === 'error') consoleErrors.push(`[${viewport.name}] ${msg.text()}`);
        });
        page.on('pageerror', (err) => {
          consoleErrors.push(`[${viewport.name}] PAGEERROR: ${err.message}`);
        });
        page.on('response', (res) => {
          if (res.status() >= 400) {
            failedResponses.push(`[${viewport.name}] ${res.status()} ${res.url()}`);
          }
        });

        // 01. Home page (2x2 quad + inline 一上 ▾ semester pill with 0px header delta + 3-col 56px extensions strip)
        await page.goto(BASE_URL, { waitUntil: 'networkidle' });
        await page.getByTestId('math-extensions-row').waitFor({ state: 'visible' });
        await page.getByTestId('enter-math-mock-exam-button').waitFor({ state: 'visible' });
        await page.getByTestId('semester-picker-trigger').waitFor({ state: 'visible' });
        const mathHeaderBox = await page.getByTestId('home-header').boundingBox();
        const maxHeaderHeight = viewport.width === 1024 ? 64.5 : 72.5;
        if (!mathHeaderBox || mathHeaderBox.height > maxHeaderHeight) {
          failures.push({
            viewport: viewport.name,
            viewName: '01-home-2x2-quad',
            errors: [
              `Expected Home header height <= ${maxHeaderHeight}px (0px vertical delta), got ${mathHeaderBox?.height}`,
            ],
          });
        }
        const mathSemesterTriggerText = await page
          .getByTestId('semester-picker-trigger')
          .textContent();
        if (
          !mathSemesterTriggerText ||
          !mathSemesterTriggerText.includes('一上') ||
          !mathSemesterTriggerText.includes('▾')
        ) {
          failures.push({
            viewport: viewport.name,
            viewName: '01-home-2x2-quad',
            errors: [
              `Expected semester trigger to display "一上 ▾", got "${mathSemesterTriggerText}"`,
            ],
          });
        }
        if (viewport.width === 1024) {
          const mathExtBox = await page.getByTestId('math-extensions-row').boundingBox();
          if (!mathExtBox || mathExtBox.height > 57) {
            failures.push({
              viewport: viewport.name,
              viewName: '01-home-3x2-math',
              errors: [
                `Expected 3-col Math extensions row height <= 57px (0px delta) at 1024x768, got ${mathExtBox?.height}`,
              ],
            });
          }
        }
        const dtCardBox = await page.getByTestId('home-card-deep-thinking').boundingBox();
        const u9CardBox = await page.getByTestId('home-card-unit09').boundingBox();
        const u6CardBox = await page.getByTestId('home-card-unit06').boundingBox();
        const badgeCounterText = await page.getByTestId('total-badge-count').textContent();
        if (!badgeCounterText || !badgeCounterText.includes('0 ∕ 25')) {
          failures.push({
            viewport: viewport.name,
            viewName: '01-home-3x2-math',
            errors: [`Expected Math total badge counter "0 ∕ 25", got "${badgeCounterText}"`],
          });
        }
        if (
          !dtCardBox ||
          !u9CardBox ||
          !u6CardBox ||
          dtCardBox.width < u9CardBox.width * 1.85 ||
          Math.abs(dtCardBox.y - u9CardBox.y) > 4 ||
          dtCardBox.y <= u6CardBox.y + 40
        ) {
          failures.push({
            viewport: viewport.name,
            viewName: '01-home-3x2-math',
            errors: [
              `Expected col-span-2 Deep Thinking card in Row 2 beside U9: dt=${JSON.stringify(dtCardBox)}, u9=${JSON.stringify(u9CardBox)}, u6=${JSON.stringify(u6CardBox)}`,
            ],
          });
        }
        await runCheck('01-home-3x2-math');

        // 01b-01d. 2x3 SemesterPickerModal (g1s1 active + g1s2 next-up gentle preview + g3s1 roadmap preview)
        await page.getByTestId('semester-picker-trigger').click();
        await page.getByTestId('semester-picker-modal').waitFor({ state: 'visible' });
        await runCheck('01b-semester-picker-modal-g1s1', {
          scopeSelector: '[data-testid="semester-picker-modal"]',
        });

        await page.getByTestId('semester-card-g1s2').click();
        const g1s2PreviewAttr = await page
          .getByTestId('semester-picker-modal')
          .getAttribute('data-preview-semester');
        const homeSemAfterG1s2 = await page
          .getByTestId('home-page')
          .getAttribute('data-active-semester');
        if (g1s2PreviewAttr !== 'g1s2' || homeSemAfterG1s2 !== 'g1s1') {
          failures.push({
            viewport: viewport.name,
            viewName: '01c-semester-picker-modal-g1s2-preview',
            errors: [
              `Expected g1s2 preview without mutating g1s1 active state (preview=${g1s2PreviewAttr}, active=${homeSemAfterG1s2})`,
            ],
          });
        }
        await runCheck('01c-semester-picker-modal-g1s2-preview', {
          scopeSelector: '[data-testid="semester-picker-modal"]',
        });

        await page.getByTestId('semester-card-g3s1').click();
        const g3s1PreviewMsg = await page.getByTestId('semester-preview-panel').textContent();
        if (!g3s1PreviewMsg || !g3s1PreviewMsg.includes('未來支援注音開關')) {
          failures.push({
            viewport: viewport.name,
            viewName: '01d-semester-picker-modal-g3s1-preview',
            errors: [
              `Expected g3s1 preview to show bopomofo toggleable hint, got "${g3s1PreviewMsg}"`,
            ],
          });
        }
        await runCheck('01d-semester-picker-modal-g3s1-preview', {
          scopeSelector: '[data-testid="semester-picker-modal"]',
        });

        await page.getByTestId('semester-card-g1s1').click();
        await page.getByTestId('semester-picker-modal').waitFor({ state: 'hidden' });

        // 02-05a. Parent Notes Drawer (5 Math tabs + Mandarin L1-L7 tabs, plain font isolation + semester banner)
        await page.getByTestId('open-parent-notes-button').click();
        await page.getByTestId('parent-notes-drawer').waitFor({ state: 'visible' });
        await page.getByTestId('parent-semester-banner').waitFor({ state: 'visible' });
        const parentSemBannerText = await page
          .getByTestId('parent-semester-banner')
          .textContent();
        if (
          !parentSemBannerText ||
          !parentSemBannerText.includes('一年級上學期（g1s1）') ||
          !parentSemBannerText.includes('小一～小三注音版多學期架構已就緒')
        ) {
          failures.push({
            viewport: viewport.name,
            viewName: '02-parent-notes-u6',
            errors: [
              `Expected ParentNotes semester banner text, got "${parentSemBannerText}"`,
            ],
          });
        }
        await runCheck('02-parent-notes-u6', { expectParentPlain: true });
        await page.getByTestId('parent-tab-math-1a-unit07-shapes').click();
        await runCheck('03-parent-notes-u7', { expectParentPlain: true });
        await page.getByTestId('parent-tab-math-1a-unit08-subtraction').click();
        await runCheck('04-parent-notes-u8', { expectParentPlain: true });
        await page.getByTestId('parent-tab-math-1a-unit09-clock').click();
        await runCheck('05-parent-notes-u9', { expectParentPlain: true });
        await page.getByTestId('parent-tab-math-1a-deep-thinking').click();
        await runCheck('05a-parent-notes-deep-thinking', { expectParentPlain: true });
        await page.getByTestId('parent-subject-mandarin').click();
        await page.getByTestId('parent-mandarin-atlas-summary').waitFor({ state: 'visible' });
        await page.getByTestId('parent-mandarin-feynman-summary').waitFor({ state: 'visible' });
        await page.getByTestId('parent-mandarin-cheatsheet').waitFor({ state: 'visible' });
        await runCheck('05b-parent-notes-m1l1', { expectParentPlain: true });
        await page.getByTestId('parent-tab-mandarin-1a-lesson02-wind').click();
        await page.getByTestId('parent-mandarin-cheatsheet').waitFor({ state: 'visible' });
        await runCheck('05c-parent-notes-m1l2', { expectParentPlain: true });
        await page.getByTestId('parent-tab-mandarin-1a-lesson03-train').click();
        await page.getByTestId('parent-mandarin-cheatsheet').waitFor({ state: 'visible' });
        await runCheck('05d-parent-notes-m1l3', { expectParentPlain: true });
        await page.getByTestId('parent-tab-mandarin-1a-lesson04-ask').click();
        await page.getByTestId('parent-mandarin-cheatsheet').waitFor({ state: 'visible' });
        await runCheck('05e-parent-notes-m1l4', { expectParentPlain: true });
        await page.getByTestId('parent-tab-mandarin-1a-lesson05-slide').click();
        await page.getByTestId('parent-mandarin-cheatsheet').waitFor({ state: 'visible' });
        await runCheck('05f-parent-notes-m1l5', { expectParentPlain: true });
        await page.getByTestId('parent-tab-mandarin-1a-lesson06-swing').click();
        await page.getByTestId('parent-mandarin-cheatsheet').waitFor({ state: 'visible' });
        await runCheck('05g-parent-notes-m1l6', { expectParentPlain: true });
        await page.getByTestId('parent-tab-mandarin-1a-lesson07-echo').click();
        await page.getByTestId('parent-mandarin-cheatsheet').waitFor({ state: 'visible' });
        await runCheck('05h-parent-notes-m1l7', { expectParentPlain: true });
        await page.getByTestId('parent-subject-sync').click();
        await page.getByTestId('parent-sync-panel').waitFor({ state: 'visible' });
        await runCheck('05i-parent-notes-sync', { expectParentPlain: true });
        await page.getByTestId('close-parent-notes-button').click();

        // ==================== UNIT 6 (12 views: 06..13 incl. 4-state confirm gate) ====================
        await page.getByTestId('enter-unit06-button').click();
        await page.getByTestId('unit-lobby-page').waitFor({ state: 'visible' });
        await runCheck('06-u6-lobby');

        await page.getByTestId('lobby-stage-1').click();
        await page.getByTestId('u6-stage-1-view').waitFor({ state: 'visible' });
        await page.getByTestId('ten-frame-slot-0').click();
        await runCheck('07a-u6-stage1-idle');
        await page.locator('button[data-correct="false"]').first().click();
        await assertNoHintBeforeConfirm(page, viewport, '07b-u6-stage1-preselect', failures);
        await runCheck('07b-u6-stage1-preselect');
        await page.getByTestId('confirm-answer-button').click();
        await page.getByTestId('gentle-amber-hint').waitFor({ state: 'visible' });
        await runCheck('07-u6-stage1-combine');
        await selectAndConfirm(page, page.locator('button[data-correct="true"]').first());
        await page.getByTestId('next-question-button').waitFor({ state: 'visible' });
        await runCheck('07c-u6-stage1-solved');
        await page.getByTestId('back-button').click();

        await page.getByTestId('lobby-stage-2').click();
        await page.getByTestId('u6-stage-2-view').waitFor({ state: 'visible' });
        await selectAndConfirm(page, page.locator('button[data-correct="false"]').first());
        await runCheck('08-u6-stage2-add-more');
        await page.getByTestId('back-button').click();

        await page.getByTestId('lobby-stage-3').click();
        await page.getByTestId('u6-stage-3-view').waitFor({ state: 'visible' });
        await selectAndConfirm(page, page.locator('button[data-correct="false"]').first());
        await runCheck('09-u6-stage3-zero-eq');
        await page.getByTestId('back-button').click();

        await page.getByTestId('lobby-stage-4').click();
        await page.getByTestId('u6-stage-4-view').waitFor({ state: 'visible' });
        let u6Comm = false;
        let u6Make10 = false;
        for (let step = 0; step < 4 && (!u6Comm || !u6Make10); step += 1) {
          const kind = await page.getByTestId('u6-stage-4-view').getAttribute('data-question-kind');
          if (kind === 'commutative' && !u6Comm) {
            await selectAndConfirm(page, page.locator('button[data-correct="false"]').first());
            await runCheck('10a-u6-stage4-commutative');
            u6Comm = true;
          } else if (kind === 'make-ten' && !u6Make10) {
            await selectAndConfirm(page, page.locator('button[data-correct="false"]').first());
            await runCheck('10b-u6-stage4-make-ten');
            u6Make10 = true;
          }
          if (!u6Comm || !u6Make10) {
            await selectAndConfirm(page, page.locator('button[data-correct="true"]').first());
            await page.getByTestId('next-question-button').click();
          }
        }
        await page.getByTestId('back-button').click();

        await page.getByTestId('lobby-stage-5').click();
        totalChecked += await auditThinkingStage5(page, viewport, '11-u6-stage5', failures);
        await page.getByTestId('back-button').click();
        await page.getByTestId('back-button').click();

        // ==================== UNIT 7 (9 views: 14..21) ====================
        await page.getByTestId('enter-unit07-button').click();
        await page.getByTestId('unit-lobby-page').waitFor({ state: 'visible' });
        await runCheck('14-u7-lobby');

        await page.getByTestId('lobby-stage-1').click();
        await page.getByTestId('u7-stage-1-view').waitFor({ state: 'visible' });
        await page.getByTestId('lab-solid-can').click();
        await page.getByTestId('lab-test-roll-button').click();
        await selectAndConfirm(page, page.locator('button[data-correct="false"]').first());
        await runCheck('15-u7-stage1-ramp-stack');
        await page.getByTestId('back-button').click();

        await page.getByTestId('lobby-stage-2').click();
        await page.getByTestId('u7-stage-2-view').waitFor({ state: 'visible' });
        await page.getByTestId('stamp-press-button').click();
        await selectAndConfirm(page, page.locator('button[data-correct="false"]').first());
        await runCheck('16-u7-stage2-stamp');
        await page.getByTestId('back-button').click();

        await page.getByTestId('lobby-stage-3').click();
        await page.getByTestId('u7-stage-3-view').waitFor({ state: 'visible' });
        await selectAndConfirm(page, page.locator('button[data-correct="false"]').first());
        await runCheck('17-u7-stage3-rotate-hint');
        await page.getByTestId('back-button').click();

        await page.getByTestId('lobby-stage-4').click();
        await page.getByTestId('u7-stage-4-view').waitFor({ state: 'visible' });
        let capturedCollage = false;
        let capturedClassify = false;
        for (let step = 0; step < 4 && (!capturedCollage || !capturedClassify); step += 1) {
          const qKind = await page.getByTestId('u7-stage-4-view').getAttribute('data-question-kind');
          if (qKind === 'collage' && !capturedCollage) {
            const firstPiece = page.locator('button[data-testid^="collage-piece-"]').first();
            if ((await firstPiece.count()) > 0) await firstPiece.click();
            await runCheck('18a-u7-stage4-collage');
            capturedCollage = true;
          } else if (qKind === 'classify' && !capturedClassify) {
            await runCheck('18b-u7-stage4-classify');
            capturedClassify = true;
          }
          if (!capturedCollage || !capturedClassify) {
            await selectAndConfirm(page, page.locator('button[data-correct="true"]').first());
            await page.getByTestId('next-question-button').click();
          }
        }
        await page.getByTestId('back-button').click();

        await page.getByTestId('lobby-stage-5').click();
        totalChecked += await auditThinkingStage5(page, viewport, '19-u7-stage5', failures);
        await page.getByTestId('back-button').click();
        await page.getByTestId('back-button').click();

        // ==================== UNIT 8 (8 views: 22..29) ====================
        await page.getByTestId('enter-unit08-button').click();
        await page.getByTestId('unit-lobby-page').waitFor({ state: 'visible' });
        await runCheck('22-u8-lobby');

        await page.getByTestId('lobby-stage-1').click();
        await page.getByTestId('u8-stage-1-view').waitFor({ state: 'visible' });
        await page.getByTestId('pit-slot-0').click();
        await selectAndConfirm(page, page.locator('button[data-correct="false"]').first());
        await runCheck('23-u8-stage1-f1-pit');
        await page.getByTestId('back-button').click();

        await page.getByTestId('lobby-stage-2').click();
        await page.getByTestId('u8-stage-2-view').waitFor({ state: 'visible' });
        await page.getByTestId('compare-align-all-button').click();
        await selectAndConfirm(page, page.locator('button[data-correct="false"]').first());
        await runCheck('24-u8-stage2-baseball-compare');
        await page.getByTestId('back-button').click();

        await page.getByTestId('lobby-stage-3').click();
        await page.getByTestId('u8-stage-3-view').waitFor({ state: 'visible' });
        await selectAndConfirm(page, page.locator('button[data-correct="false"]').first());
        await runCheck('25-u8-stage3-zero-eq');
        await page.getByTestId('back-button').click();

        await page.getByTestId('lobby-stage-4').click();
        await page.getByTestId('u8-stage-4-view').waitFor({ state: 'visible' });
        await selectAndConfirm(page, page.locator('button[data-correct="false"]').first());
        await runCheck('26-u8-stage4-referee');
        await page.getByTestId('back-button').click();

        await page.getByTestId('lobby-stage-5').click();
        totalChecked += await auditThinkingStage5(page, viewport, '27-u8-stage5', failures);
        await page.getByTestId('back-button').click();
        await page.getByTestId('back-button').click();

        // ==================== UNIT 9 (9 views: 30..38 incl. Clear) ====================
        await page.getByTestId('enter-unit09-button').click();
        await page.getByTestId('unit-lobby-page').waitFor({ state: 'visible' });
        await runCheck('30-u9-lobby');

        await page.getByTestId('lobby-stage-1').click();
        await page.getByTestId('stage-1-view').waitFor({ state: 'visible' });
        await selectAndConfirm(page, page.locator('button[data-correct="false"]').first());
        await runCheck('31-u9-stage1-clock-tech');
        await page.getByTestId('back-button').click();

        await page.getByTestId('lobby-stage-2').click();
        await page.getByTestId('stage-2-view').waitFor({ state: 'visible' });
        await page.getByTestId('depart-submit-button').click();
        await runCheck('32-u9-stage2-train-depart');
        await page.getByTestId('back-button').click();

        await page.getByTestId('lobby-stage-3').click();
        await page.getByTestId('stage-3-view').waitFor({ state: 'visible' });
        await selectAndConfirm(page, page.locator('button[data-correct="false"]').first());
        await runCheck('33-u9-stage3-half-hour');
        await page.getByTestId('back-button').click();

        await page.getByTestId('lobby-stage-4').click();
        await page.getByTestId('stage-4-view').waitFor({ state: 'visible' });
        await selectAndConfirm(page, page.locator('button[data-correct="false"]').first());
        await runCheck('34-u9-stage4-daily-schedule');
        await page.getByTestId('back-button').click();

        await page.getByTestId('lobby-stage-5').click();
        totalChecked += await auditThinkingStage5(page, viewport, '35-u9-stage5', failures, {
          captureClear: true,
        });

        // ==================== MATH DEEP THINKING HALL (9 views: 36..38b incl. pre-select) ====================
        await page.goto(BASE_URL, { waitUntil: 'networkidle' });
        await page.getByTestId('enter-deep-thinking-button').click();
        await page.getByTestId('unit-lobby-page').waitFor({ state: 'visible' });
        await runCheck('36-dt-lobby');

        // Stage 1: TwoQuestionGuessGame (strict PR #9 equal brightness + zero auto-elimination + Select-Then-Confirm)
        await page.getByTestId('lobby-stage-1').click();
        await page.getByTestId('dt-stage-1-view').waitFor({ state: 'visible' });
        await page.getByTestId('two-q-ask-0').click();
        await page.getByTestId('two-q-ask-1').click();
        await page.getByTestId('two-q-answer-0').waitFor({ state: 'visible' });
        await page.getByTestId('two-q-answer-1').waitFor({ state: 'visible' });
        const dtS1Cards = await page.evaluate(() =>
          Array.from(document.querySelectorAll('button[data-testid^="two-q-candidate-"]')).map(
            (el) => {
              const st = getComputedStyle(el);
              return {
                testId: el.getAttribute('data-testid'),
                disabled: el.disabled,
                eliminatedAttr: el.getAttribute('data-eliminated'),
                opacity: st.opacity,
                filter: st.filter,
                backgroundColor: st.backgroundColor,
              };
            },
          ),
        );
        const dtS1Errors = [];
        if (dtS1Cards.length !== 4) {
          dtS1Errors.push(`Expected 4 candidates on DT Stage 1, got ${dtS1Cards.length}`);
        }
        for (const c of dtS1Cards) {
          if (c.disabled || c.eliminatedAttr !== null || c.opacity !== '1' || c.filter !== 'none') {
            dtS1Errors.push(`DT Stage 1 PR #9 violation: ${JSON.stringify(c)}`);
          }
        }
        if (new Set(dtS1Cards.map((c) => c.backgroundColor)).size !== 1) {
          dtS1Errors.push(`DT Stage 1 candidates lack equal background: ${JSON.stringify(dtS1Cards)}`);
        }
        if (dtS1Errors.length > 0) {
          failures.push({ viewport: viewport.name, viewName: '37a-dt-stage1-two-q', errors: dtS1Errors });
        }
        await runCheck('37a-dt-stage1-two-q');
        await page.locator('button[data-testid^="two-q-candidate-"][data-correct="false"]').first().click();
        await assertNoHintBeforeConfirm(page, viewport, '37a2-dt-stage1-preselect', failures);
        await runCheck('37a2-dt-stage1-preselect');
        await page.getByTestId('confirm-answer-button').click();
        await page.getByTestId('gentle-amber-hint').waitFor({ state: 'visible' });
        await runCheck('37b-dt-stage1-two-q-hint');
        await page.getByTestId('back-button').click();

        // Stage 2: Reverse Thinking (first wrong -> confirm -> amber hint)
        await page.getByTestId('lobby-stage-2').click();
        await page.getByTestId('dt-stage-2-view').waitFor({ state: 'visible' });
        await selectAndConfirm(
          page,
          page.locator('[data-testid="dt-stage-2-view"] button[data-correct="false"]').first(),
        );
        await page.getByTestId('gentle-amber-hint').waitFor({ state: 'visible' });
        await runCheck('37c-dt-stage2-reverse');
        await page.getByTestId('back-button').click();

        // Stage 3: Time Arithmetic (first wrong -> confirm -> amber hint + clock shift arc)
        await page.getByTestId('lobby-stage-3').click();
        await page.getByTestId('dt-stage-3-view').waitFor({ state: 'visible' });
        await selectAndConfirm(
          page,
          page.locator('[data-testid="dt-stage-3-view"] button[data-correct="false"]').first(),
        );
        await page.getByTestId('gentle-amber-hint').waitFor({ state: 'visible' });
        await runCheck('37d-dt-stage3-time');
        await page.getByTestId('back-button').click();

        // Stage 4: ThreeStepOrderGame (place 1 card so both filled & empty slots render)
        await page.getByTestId('lobby-stage-4').click();
        await page.getByTestId('dt-stage-4-view').waitFor({ state: 'visible' });
        await page.getByTestId('order-card-0').click();
        await runCheck('37e-dt-stage4-order');
        await page.getByTestId('back-button').click();

        // Stage 5: SillyAssistantCourtGame (pick-truthful mode w/ 3-part courtroom evidence + Select-Then-Confirm + stage clear)
        await page.getByTestId('lobby-stage-5').click();
        await page.getByTestId('dt-stage-5-view').waitFor({ state: 'visible' });
        await page.getByTestId('dt-silly-quote').waitFor({ state: 'visible' });
        await selectAndConfirm(page, page.locator('button[data-is-silly="true"]').first());
        await page.getByTestId('gentle-amber-hint').waitFor({ state: 'visible' });
        await runCheck('38a-dt-stage5-court');
        for (let step = 0; step < 3; step += 1) {
          await selectAndConfirm(page, page.locator('button[data-is-silly="false"]').first());
          await page.getByTestId('next-question-button').click();
        }
        await page.getByTestId('stage-clear-view').waitFor({ state: 'visible' });
        await runCheck('38b-dt-stage5-clear');

        // ==================== VISUAL MEMORY ATLAS (10 views: 39..48) ====================
        await page.goto(BASE_URL, { waitUntil: 'networkidle' });
        await page.getByTestId('enter-visual-atlas-button').click();
        await page.getByTestId('visual-atlas-hub').waitFor({ state: 'visible' });
        await runCheck('39-atlas-hub-2x2');

        const ATLAS_AUDIT_LIST = [
          {
            id: 'math-u6-ten-frame-dino',
            tag: 'u6',
            numStudy: '40',
            numPuzzle: '41',
            slots: ['u6-top-five', 'u6-full-ten', 'u6-swap-same', 'u6-add-zero'],
          },
          {
            id: 'math-u7-shapes-gym',
            tag: 'u7',
            numStudy: '42',
            numPuzzle: '43',
            slots: ['u7-ball-roll', 'u7-can-roll-stack', 'u7-flat-stamp', 'u7-rotate-same'],
          },
          {
            id: 'math-u8-sub-compare',
            tag: 'u8',
            numStudy: '44',
            numPuzzle: '45',
            slots: ['u8-take-away', 'u8-compare-line', 'u8-sub-zero', 'u8-sub-all-zero'],
          },
          {
            id: 'math-u9-clock-station',
            tag: 'u9',
            numStudy: '46',
            numPuzzle: '47',
            slots: ['u9-short-hand', 'u9-oclock-12', 'u9-half-6', 'u9-past-3-before-4'],
          },
        ];

        for (const item of ATLAS_AUDIT_LIST) {
          await page.getByTestId(`atlas-card-${item.id}`).click();
          await page.getByTestId('visual-atlas-stage').waitFor({ state: 'visible' });
          // Tap 2nd quadrant hotspot in Study mode to show glowing focus + mnemonic
          await page.getByTestId(`atlas-slot-${item.slots[1]}`).click();
          await runCheck(`${item.numStudy}-atlas-${item.tag}-study`);

          // Switch to Puzzle mode -> verify strict anti-spoiler before any solve
          await page.getByTestId('atlas-mode-puzzle').click();
          await page.getByTestId('atlas-sticker-tray').waitFor({ state: 'visible' });
          const leakedReveals = await page.locator('[data-testid^="atlas-reveal-"]').count();
          if (leakedReveals > 0) {
            failures.push({
              viewport: viewport.name,
              viewName: `${item.numPuzzle}-atlas-${item.tag}-puzzle`,
              errors: [`Anti-spoiler leak: ${leakedReveals} reveal badges visible before solving`],
            });
          }

          // Solve slot[0], then trigger wrong placement (sticker[2] -> slot[1]) so amber spatial hint renders
          await page.getByTestId(`atlas-sticker-${item.slots[0]}`).click();
          await page.getByTestId(`atlas-slot-${item.slots[0]}`).click();
          await page.getByTestId(`atlas-sticker-${item.slots[2]}`).click();
          await page.getByTestId(`atlas-slot-${item.slots[1]}`).click();
          await page.getByTestId('gentle-amber-hint').waitFor({ state: 'visible' });
          await runCheck(`${item.numPuzzle}-atlas-${item.tag}-puzzle`);

          // Complete all 4 slots on U9 to capture 4/4 celebration & verify persistence
          if (item.id === 'math-u9-clock-station') {
            for (const slotId of item.slots.slice(1)) {
              await page.getByTestId(`atlas-sticker-${slotId}`).click();
              await page.getByTestId(`atlas-slot-${slotId}`).click();
            }
            await page.getByTestId('atlas-puzzle-complete').waitFor({ state: 'visible' });
            await runCheck('48-atlas-u9-puzzle-clear');
          }

          await page.getByTestId('back-button').click();
          await page.getByTestId('visual-atlas-hub').waitFor({ state: 'visible' });
        }

        // ==================== STARFOX FEYNMAN LAB (8 views: 49..55 incl. pre-select) ====================
        await page.goto(BASE_URL, { waitUntil: 'networkidle' });
        const homeFeynmanInitial = await page.getByTestId('home-feynman-progress').textContent();
        if (!homeFeynmanInitial || !homeFeynmanInitial.includes('0 ∕ 8')) {
          failures.push({
            viewport: viewport.name,
            viewName: '01-home-2x2-quad',
            errors: [`Expected initial Home Feynman progress "0 ∕ 8", got "${homeFeynmanInitial}"`],
          });
        }

        await page.getByTestId('enter-feynman-lab-button').click();
        await page.getByTestId('feynman-hub').waitFor({ state: 'visible' });
        await runCheck('49-feynman-hub-all-4x2');

        // Single-unit filter (U9 鐘錶 2 -> 2-column cards)
        await page.getByTestId('feynman-filter-U9').click();
        await runCheck('50-feynman-hub-filter-u9');

        // Enter representative U9 mission (3點半還是4點半)
        await page.getByTestId('feynman-card-math-u9-half-next-hour').click();
        await page.getByTestId('feynman-stage').waitFor({ state: 'visible' });

        // Step 1: pre-select wrong -> verify zero hint -> confirm -> non-spoiler amber hint & confused StarFox
        await page.locator('[data-testid="feynman-options-grid"] button[data-correct="false"]').click();
        await assertNoHintBeforeConfirm(page, viewport, '51a-feynman-step1-preselect', failures);
        await runCheck('51a-feynman-step1-preselect');
        await page.getByTestId('confirm-answer-button').click();
        await page.getByTestId('gentle-amber-hint').waitFor({ state: 'visible' });
        await runCheck('51-feynman-step1-amber-hint');

        // Step 1 correct -> confirm -> enters Step 2 (thinking StarFox); select + confirm wrong for amber hint
        await selectAndConfirm(
          page,
          page.locator('[data-testid="feynman-options-grid"] button[data-correct="true"]'),
        );
        await page.locator('[data-testid="feynman-stage"][data-step="2"]').waitFor({ state: 'visible' });
        await selectAndConfirm(
          page,
          page.locator('[data-testid="feynman-options-grid"] button[data-correct="false"]'),
        );
        await page.getByTestId('gentle-amber-hint').waitFor({ state: 'visible' });
        await runCheck('52-feynman-step2-amber-hint');

        // Step 2 correct -> confirm -> enters Step 3 (celebrate StarFox + 15-sec speaking task)
        await selectAndConfirm(
          page,
          page.locator('[data-testid="feynman-options-grid"] button[data-correct="true"]'),
        );
        await page.getByTestId('feynman-step3-card').waitFor({ state: 'visible' });
        await runCheck('53-feynman-step3-speak-task');

        // Claim golden teacher star -> shows celebration + next mission & back hub buttons
        await page.getByTestId('feynman-complete-button').click();
        await page.getByTestId('feynman-star-earned').waitFor({ state: 'visible' });
        await runCheck('54-feynman-step3-star-earned');

        // Return to FeynmanHub -> verify 1 ∕ 8 progress updated
        await page.getByTestId('feynman-back-hub-button').click();
        await page.getByTestId('feynman-hub').waitFor({ state: 'visible' });
        const hubUpdated = await page.getByTestId('feynman-hub-progress').textContent();
        if (!hubUpdated || !hubUpdated.includes('1 ∕ 8')) {
          failures.push({
            viewport: viewport.name,
            viewName: '55-feynman-hub-updated',
            errors: [`Expected updated FeynmanHub progress "1 ∕ 8", got "${hubUpdated}"`],
          });
        }
        await runCheck('55-feynman-hub-updated');

        // ==================== MANDARIN 1A LESSON 1 《一起走》 (12 views: 56..62) ====================
        await page.goto(BASE_URL, { waitUntil: 'networkidle' });
        await page.getByTestId('subject-tab-mandarin').click();
        await page.getByTestId('enter-mandarin-l01-button').waitFor({ state: 'visible' });
        await page.getByTestId('enter-mandarin-l02-button').waitFor({ state: 'visible' });
        await page.getByTestId('enter-mandarin-l03-button').waitFor({ state: 'visible' });
        await page.getByTestId('enter-mandarin-l04-button').waitFor({ state: 'visible' });
        await page.getByTestId('enter-mandarin-l05-button').waitFor({ state: 'visible' });
        await page.getByTestId('enter-mandarin-l06-button').waitFor({ state: 'visible' });
        await page.getByTestId('enter-mandarin-l07-button').waitFor({ state: 'visible' });
        const mandarinBadgeText = await page.getByTestId('total-badge-count').textContent();
        if (!mandarinBadgeText || !mandarinBadgeText.includes('0 ∕ 35')) {
          failures.push({
            viewport: viewport.name,
            viewName: '56-home-mandarin-tab',
            errors: [`Expected Mandarin badge count "0 ∕ 35", got "${mandarinBadgeText}"`],
          });
        }
        await page.getByTestId('mandarin-extensions-row').waitFor({ state: 'visible' });
        await page.getByTestId('extension-slot-mandarin-feynman-lab').waitFor({ state: 'visible' });
        await page.getByTestId('enter-mandarin-feynman-button').waitFor({ state: 'visible' });
        const mandarinAtlasHomeProg = await page
          .getByTestId('home-mandarin-atlas-progress')
          .textContent();
        if (!mandarinAtlasHomeProg || !mandarinAtlasHomeProg.includes('0 ∕ 4')) {
          failures.push({
            viewport: viewport.name,
            viewName: '56-home-mandarin-tab',
            errors: [
              `Expected Mandarin Atlas home progress "0 ∕ 4", got "${mandarinAtlasHomeProg}"`,
            ],
          });
        }
        const mandarinFeynmanHomeProg = await page
          .getByTestId('home-mandarin-feynman-progress')
          .textContent();
        if (!mandarinFeynmanHomeProg || !mandarinFeynmanHomeProg.includes('0 ∕ 8')) {
          failures.push({
            viewport: viewport.name,
            viewName: '56-home-mandarin-tab',
            errors: [
              `Expected Mandarin Feynman home progress "0 ∕ 8", got "${mandarinFeynmanHomeProg}"`,
            ],
          });
        }
        await page.getByTestId('semester-picker-trigger').waitFor({ state: 'visible' });
        const mandarinHeaderBox = await page.getByTestId('home-header').boundingBox();
        if (!mandarinHeaderBox || mandarinHeaderBox.height > maxHeaderHeight) {
          failures.push({
            viewport: viewport.name,
            viewName: '56-home-mandarin-tab',
            errors: [
              `Expected Mandarin Home header height <= ${maxHeaderHeight}px (0px vertical delta), got ${mandarinHeaderBox?.height}`,
            ],
          });
        }
        await runCheck('56-home-mandarin-tab');

        // L1 Lobby
        await page.getByTestId('enter-mandarin-l01-button').click();
        await page.getByTestId('unit-lobby-page').waitFor({ state: 'visible' });
        await runCheck('57-m1l1-lobby');

        // Stage 1: Reading Island (verify >=1 anti-spoiler plain Hanzi card + pre-select + amber hint)
        await page.getByTestId('lobby-stage-1').click();
        await page.getByTestId('m1l1-stage-1-view').waitFor({ state: 'visible' });
        await page.locator('button[data-correct="false"]').first().click();
        await assertNoHintBeforeConfirm(page, viewport, '58a-m1l1-stage1-preselect', failures);
        await runCheck('58a-m1l1-stage1-preselect', { expectAntiSpoilerMin: 1 });
        await page.getByTestId('confirm-answer-button').click();
        await page.getByTestId('gentle-amber-hint').waitFor({ state: 'visible' });
        await runCheck('58-m1l1-stage1-reading', { expectAntiSpoilerMin: 1 });
        await page.getByTestId('back-button').click();

        // Stage 2: Radical Magnifier (verify 3 anti-spoiler plain Hanzi buttons + amber hint)
        await page.getByTestId('lobby-stage-2').click();
        await page.getByTestId('m1l1-stage-2-view').waitFor({ state: 'visible' });
        await selectAndConfirm(page, page.locator('button[data-correct="false"]').first());
        await page.getByTestId('gentle-amber-hint').waitFor({ state: 'visible' });
        await runCheck('59-m1l1-stage2-radicals', { expectAntiSpoilerMin: 3 });
        await page.getByTestId('back-button').click();

        // Stage 3: Direction Trail (DinoDirectionTrail + amber hint)
        await page.getByTestId('lobby-stage-3').click();
        await page.getByTestId('m1l1-stage-3-view').waitFor({ state: 'visible' });
        await selectAndConfirm(page, page.locator('button[data-correct="false"]').first());
        await page.getByTestId('gentle-amber-hint').waitFor({ state: 'visible' });
        await runCheck('60-m1l1-stage3-directions');
        await page.getByTestId('back-button').click();

        // Stage 4: Dual sub-types (sentence-order + punctuation)
        await page.getByTestId('lobby-stage-4').click();
        await page.getByTestId('m1l1-stage-4-view').waitFor({ state: 'visible' });
        let capturedSentOrder = false;
        let capturedPunct = false;
        for (let step = 0; step < 4 && (!capturedSentOrder || !capturedPunct); step += 1) {
          const qKind = await page.getByTestId('m1l1-stage-4-view').getAttribute('data-question-kind');
          if (qKind === 'sentence-order' && !capturedSentOrder) {
            await page.getByTestId('sent-card-0').click();
            await runCheck('61a-m1l1-stage4-sentence');
            capturedSentOrder = true;
            if (!capturedPunct) {
              await page.getByTestId('sent-card-1').click();
              await page.getByTestId('sent-card-2').click();
              await page.getByTestId('sentence-submit-button').click();
              await page.getByTestId('next-question-button').click();
            }
          } else if (qKind === 'punctuation' && !capturedPunct) {
            await selectAndConfirm(page, page.locator('button[data-correct="false"]').first());
            await page.getByTestId('gentle-amber-hint').waitFor({ state: 'visible' });
            await runCheck('61b-m1l1-stage4-punct');
            capturedPunct = true;
            if (!capturedSentOrder) {
              await selectAndConfirm(page, page.locator('button[data-correct="true"]').first());
              await page.getByTestId('next-question-button').click();
            }
          }
        }
        await page.getByTestId('back-button').click();

        // Stage 5: Three Shared Thinking Games + Stage Clear view
        await page.getByTestId('lobby-stage-5').click();
        totalChecked += await auditThinkingStage5(page, viewport, '62-m1l1-stage5', failures, {
          captureClear: true,
        });

        // ==================== MANDARIN 1A LESSON 2 《大風吹》 (11 views: 63..68) ====================
        await page.goto(BASE_URL, { waitUntil: 'networkidle' });
        await page.getByTestId('subject-tab-mandarin').click();
        await page.getByTestId('enter-mandarin-l02-button').click();
        await page.getByTestId('unit-lobby-page').waitFor({ state: 'visible' });
        await runCheck('63-m1l2-lobby');

        // L2 Stage 1: Neutral Tone Wind Station (verify >=1 anti-spoiler plain Hanzi card + amber hint)
        await page.getByTestId('lobby-stage-1').click();
        await page.getByTestId('m1l2-stage-1-view').waitFor({ state: 'visible' });
        await selectAndConfirm(page, page.locator('button[data-correct="false"]').first());
        await page.getByTestId('gentle-amber-hint').waitFor({ state: 'visible' });
        await runCheck('64-m1l2-stage1-reading', { expectAntiSpoilerMin: 1 });
        await page.getByTestId('back-button').click();

        // L2 Stage 2: Action Radical Detective (verify 3 anti-spoiler plain Hanzi buttons + amber hint)
        await page.getByTestId('lobby-stage-2').click();
        await page.getByTestId('m1l2-stage-2-view').waitFor({ state: 'visible' });
        await selectAndConfirm(page, page.locator('button[data-correct="false"]').first());
        await page.getByTestId('gentle-amber-hint').waitFor({ state: 'visible' });
        await runCheck('65-m1l2-stage2-radicals', { expectAntiSpoilerMin: 3 });
        await page.getByTestId('back-button').click();

        // L2 Stage 3: Sprite Wind Field Vocabulary (SpriteWindField + amber hint)
        await page.getByTestId('lobby-stage-3').click();
        await page.getByTestId('m1l2-stage-3-view').waitFor({ state: 'visible' });
        await selectAndConfirm(page, page.locator('button[data-correct="false"]').first());
        await page.getByTestId('gentle-amber-hint').waitFor({ state: 'visible' });
        await runCheck('66-m1l2-stage3-field');
        await page.getByTestId('back-button').click();

        // L2 Stage 4: Dual sub-types (sentence-order + fill-punct)
        await page.getByTestId('lobby-stage-4').click();
        await page.getByTestId('m1l2-stage-4-view').waitFor({ state: 'visible' });
        let capturedL2Sent = false;
        let capturedL2Fill = false;
        for (let step = 0; step < 4 && (!capturedL2Sent || !capturedL2Fill); step += 1) {
          const qKind = await page.getByTestId('m1l2-stage-4-view').getAttribute('data-question-kind');
          if (qKind === 'sentence-order' && !capturedL2Sent) {
            await page.getByTestId('sent-card-0').click();
            await runCheck('67a-m1l2-stage4-sentence');
            capturedL2Sent = true;
            if (!capturedL2Fill) {
              await page.getByTestId('sent-card-1').click();
              await page.getByTestId('sent-card-2').click();
              await page.getByTestId('sentence-submit-button').click();
              await page.getByTestId('next-question-button').click();
            }
          } else if (qKind === 'fill-punct' && !capturedL2Fill) {
            await selectAndConfirm(page, page.locator('button[data-correct="false"]').first());
            await page.getByTestId('gentle-amber-hint').waitFor({ state: 'visible' });
            await runCheck('67b-m1l2-stage4-fill');
            capturedL2Fill = true;
            if (!capturedL2Sent) {
              await selectAndConfirm(page, page.locator('button[data-correct="true"]').first());
              await page.getByTestId('next-question-button').click();
            }
          }
        }
        await page.getByTestId('back-button').click();

        // L2 Stage 5: Three Shared Thinking Games (PR #9 equal brightness verified) + Stage Clear view
        await page.getByTestId('lobby-stage-5').click();
        totalChecked += await auditThinkingStage5(page, viewport, '68-m1l2-stage5', failures, {
          captureClear: true,
        });

        // ==================== MANDARIN 1A LESSON 3 《火車過山洞》 (12 views: 69..74) ====================
        await page.goto(BASE_URL, { waitUntil: 'networkidle' });
        await page.getByTestId('subject-tab-mandarin').click();
        await page.getByTestId('enter-mandarin-l03-button').click();
        await page.getByTestId('unit-lobby-page').waitFor({ state: 'visible' });
        await runCheck('69-m1l3-lobby');

        // L3 Stage 1: Whistle Reading Station (verify >=1 anti-spoiler plain Hanzi card + amber hint)
        await page.getByTestId('lobby-stage-1').click();
        await page.getByTestId('m1l3-stage-1-view').waitFor({ state: 'visible' });
        await selectAndConfirm(page, page.locator('button[data-correct="false"]').first());
        await page.getByTestId('gentle-amber-hint').waitFor({ state: 'visible' });
        await runCheck('70-m1l3-stage1-reading', { expectAntiSpoilerMin: 1 });
        await page.getByTestId('back-button').click();

        // L3 Stage 2: Pictograph Morph Magic (capture both unrevealed ? amber hint & golden Hanzi reveal)
        await page.getByTestId('lobby-stage-2').click();
        await page.getByTestId('m1l3-stage-2-view').waitFor({ state: 'visible' });
        await selectAndConfirm(page, page.locator('button[data-correct="false"]').first());
        await page.getByTestId('gentle-amber-hint').waitFor({ state: 'visible' });
        await runCheck('71a-m1l3-stage2-morph-hint', { expectAntiSpoilerMin: 3 });
        await selectAndConfirm(page, page.locator('button[data-correct="true"]').first());
        await page.getByTestId('pictograph-revealed-hanzi').waitFor({ state: 'visible' });
        await runCheck('71b-m1l3-stage2-morph-reveal', { expectAntiSpoilerMin: 3 });
        await page.getByTestId('back-button').click();

        // L3 Stage 3: Dual-Carriage Coupling (couple wrong order -> depart -> amber hint with 2 slots filled)
        await page.getByTestId('lobby-stage-3').click();
        await page.getByTestId('m1l3-stage-3-view').waitFor({ state: 'visible' });
        await page.getByTestId('train-car-second').click();
        await page.getByTestId('train-car-first').click();
        await page.getByTestId('train-depart-button').click();
        await page.getByTestId('gentle-amber-hint').waitFor({ state: 'visible' });
        await runCheck('72-m1l3-stage3-train-coupling');
        await page.getByTestId('back-button').click();

        // L3 Stage 4: Dual sub-types (rhythm + sentence-order)
        await page.getByTestId('lobby-stage-4').click();
        await page.getByTestId('m1l3-stage-4-view').waitFor({ state: 'visible' });
        let capturedL3Rhythm = false;
        let capturedL3Sent = false;
        for (let step = 0; step < 4 && (!capturedL3Rhythm || !capturedL3Sent); step += 1) {
          const qKind = await page.getByTestId('m1l3-stage-4-view').getAttribute('data-question-kind');
          if (qKind === 'rhythm' && !capturedL3Rhythm) {
            await selectAndConfirm(page, page.locator('button[data-correct="false"]').first());
            await page.getByTestId('gentle-amber-hint').waitFor({ state: 'visible' });
            await runCheck('73a-m1l3-stage4-rhythm');
            capturedL3Rhythm = true;
            if (!capturedL3Sent) {
              await selectAndConfirm(page, page.locator('button[data-correct="true"]').first());
              await page.getByTestId('next-question-button').click();
            }
          } else if (qKind === 'sentence-order' && !capturedL3Sent) {
            await page.getByTestId('sent-card-0').click();
            await runCheck('73b-m1l3-stage4-sentence');
            capturedL3Sent = true;
            if (!capturedL3Rhythm) {
              await page.getByTestId('sent-card-1').click();
              await page.getByTestId('sent-card-2').click();
              await page.getByTestId('sentence-submit-button').click();
              await page.getByTestId('next-question-button').click();
            }
          }
        }
        await page.getByTestId('back-button').click();

        // L3 Stage 5: Three Shared Thinking Games (PR #9 equal brightness verified) + Stage Clear view
        await page.getByTestId('lobby-stage-5').click();
        totalChecked += await auditThinkingStage5(page, viewport, '74-m1l3-stage5', failures, {
          captureClear: true,
        });

        // ==================== MANDARIN 1A LESSON 4 《請問》 (13 views: 75..80) ====================
        await page.goto(BASE_URL, { waitUntil: 'networkidle' });
        await page.getByTestId('subject-tab-mandarin').click();
        await page.getByTestId('enter-mandarin-l04-button').click();
        await page.getByTestId('unit-lobby-page').waitFor({ state: 'visible' });
        await runCheck('75-m1l4-lobby');

        // L4 Stage 1: Starry Reading Station (verify >=1 anti-spoiler plain Hanzi card + amber hint)
        await page.getByTestId('lobby-stage-1').click();
        await page.getByTestId('m1l4-stage-1-view').waitFor({ state: 'visible' });
        await selectAndConfirm(page, page.locator('button[data-correct="false"]').first());
        await page.getByTestId('gentle-amber-hint').waitFor({ state: 'visible' });
        await runCheck('76-m1l4-stage1-reading', { expectAntiSpoilerMin: 1 });
        await page.getByTestId('back-button').click();

        // L4 Stage 2: Cross-Lesson Look-Alike Magnifier (capture mystery ? amber hint & golden comparison reveal)
        await page.getByTestId('lobby-stage-2').click();
        await page.getByTestId('m1l4-stage-2-view').waitFor({ state: 'visible' });
        await page.getByTestId('magnifier-mystery-box').waitFor({ state: 'visible' });
        await selectAndConfirm(page, page.locator('button[data-correct="false"]').first());
        await page.getByTestId('gentle-amber-hint').waitFor({ state: 'visible' });
        await runCheck('77a-m1l4-stage2-magnifier-hint', { expectAntiSpoilerMin: 4 });
        await selectAndConfirm(page, page.locator('button[data-correct="true"]').first());
        await page.getByTestId('magnifier-revealed-hanzi').waitFor({ state: 'visible' });
        await runCheck('77b-m1l4-stage2-magnifier-reveal', { expectAntiSpoilerMin: 4 });
        await page.getByTestId('back-button').click();

        // L4 Stage 3: Starry Question Bubble Matching (capture mystery ? amber hint & filled bubble celebration)
        await page.getByTestId('lobby-stage-3').click();
        await page.getByTestId('m1l4-stage-3-view').waitFor({ state: 'visible' });
        await page.getByTestId('starry-bubble-mystery').waitFor({ state: 'visible' });
        await selectAndConfirm(page, page.locator('button[data-correct="false"]').first());
        await page.getByTestId('gentle-amber-hint').waitFor({ state: 'visible' });
        await runCheck('78a-m1l4-stage3-bubble-hint');
        await selectAndConfirm(page, page.locator('button[data-correct="true"]').first());
        await page.getByTestId('starry-bubble-filled').waitFor({ state: 'visible' });
        await runCheck('78b-m1l4-stage3-bubble-solved');
        await page.getByTestId('back-button').click();

        // L4 Stage 4: Dual sub-types (punct-fill + sentence-order)
        await page.getByTestId('lobby-stage-4').click();
        await page.getByTestId('m1l4-stage-4-view').waitFor({ state: 'visible' });
        let capturedL4Punct = false;
        let capturedL4Sent = false;
        for (let step = 0; step < 4 && (!capturedL4Punct || !capturedL4Sent); step += 1) {
          const qKind = await page.getByTestId('m1l4-stage-4-view').getAttribute('data-question-kind');
          if (qKind === 'punct-fill' && !capturedL4Punct) {
            await selectAndConfirm(page, page.locator('button[data-correct="false"]').first());
            await page.getByTestId('gentle-amber-hint').waitFor({ state: 'visible' });
            await runCheck('79a-m1l4-stage4-punct');
            capturedL4Punct = true;
            if (!capturedL4Sent) {
              await selectAndConfirm(page, page.locator('button[data-correct="true"]').first());
              await page.getByTestId('next-question-button').click();
            }
          } else if (qKind === 'sentence-order' && !capturedL4Sent) {
            await page.getByTestId('sent-card-0').click();
            await runCheck('79b-m1l4-stage4-sentence');
            capturedL4Sent = true;
            if (!capturedL4Punct) {
              await page.getByTestId('sent-card-1').click();
              await page.getByTestId('sent-card-2').click();
              await page.getByTestId('sentence-submit-button').click();
              await page.getByTestId('next-question-button').click();
            }
          }
        }
        await page.getByTestId('back-button').click();

        // L4 Stage 5: Three Shared Thinking Games (PR #9 equal brightness verified) + Stage Clear view
        await page.getByTestId('lobby-stage-5').click();
        totalChecked += await auditThinkingStage5(page, viewport, '80-m1l4-stage5', failures, {
          captureClear: true,
        });

        // ==================== MANDARIN 1A LESSON 5 《七彩的滑梯》 (13 views: 81..86) ====================
        await page.goto(BASE_URL, { waitUntil: 'networkidle' });
        await page.getByTestId('subject-tab-mandarin').click();
        await page.getByTestId('enter-mandarin-l05-button').click();
        await page.getByTestId('unit-lobby-page').waitFor({ state: 'visible' });
        await runCheck('81-m1l5-lobby');

        // L5 Stage 1: Rainbow Reading Station (verify >=1 anti-spoiler plain Hanzi card + amber hint)
        await page.getByTestId('lobby-stage-1').click();
        await page.getByTestId('m1l5-stage-1-view').waitFor({ state: 'visible' });
        await selectAndConfirm(page, page.locator('button[data-correct="false"]').first());
        await page.getByTestId('gentle-amber-hint').waitFor({ state: 'visible' });
        await runCheck('82-m1l5-stage1-reading', { expectAntiSpoilerMin: 1 });
        await page.getByTestId('back-button').click();

        // L5 Stage 2: Rainbow Radical Palette (capture mystery ? amber hint & rainbow glow reveal)
        await page.getByTestId('lobby-stage-2').click();
        await page.getByTestId('m1l5-stage-2-view').waitFor({ state: 'visible' });
        await page.getByTestId('palette-mystery-box').waitFor({ state: 'visible' });
        await selectAndConfirm(page, page.locator('button[data-correct="false"]').first());
        await page.getByTestId('gentle-amber-hint').waitFor({ state: 'visible' });
        await runCheck('83a-m1l5-stage2-palette-hint', { expectAntiSpoilerMin: 3 });
        await selectAndConfirm(page, page.locator('button[data-correct="true"]').first());
        await page.getByTestId('palette-revealed-hanzi').waitFor({ state: 'visible' });
        await runCheck('83b-m1l5-stage2-palette-reveal', { expectAntiSpoilerMin: 3 });
        await page.getByTestId('back-button').click();

        // L5 Stage 3: Rainbow Slide Adventure (capture amber hint & solved state celebration)
        await page.getByTestId('lobby-stage-3').click();
        await page.getByTestId('m1l5-stage-3-view').waitFor({ state: 'visible' });
        await page.locator('[data-testid="rainbow-slide-adventure"][data-solved="false"]').waitFor({
          state: 'visible',
        });
        await selectAndConfirm(page, page.locator('button[data-correct="false"]').first());
        await page.getByTestId('gentle-amber-hint').waitFor({ state: 'visible' });
        await runCheck('84a-m1l5-stage3-slide-hint');
        await selectAndConfirm(page, page.locator('button[data-correct="true"]').first());
        await page.locator('[data-testid="rainbow-slide-adventure"][data-solved="true"]').waitFor({
          state: 'visible',
        });
        await runCheck('84b-m1l5-stage3-slide-solved');
        await page.getByTestId('back-button').click();

        // L5 Stage 4: Dual sub-types (pattern-fill + sentence-order)
        await page.getByTestId('lobby-stage-4').click();
        await page.getByTestId('m1l5-stage-4-view').waitFor({ state: 'visible' });
        let capturedL5Fill = false;
        let capturedL5Sent = false;
        for (let step = 0; step < 4 && (!capturedL5Fill || !capturedL5Sent); step += 1) {
          const qKind = await page.getByTestId('m1l5-stage-4-view').getAttribute('data-question-kind');
          if (qKind === 'pattern-fill' && !capturedL5Fill) {
            await selectAndConfirm(page, page.locator('button[data-correct="false"]').first());
            await page.getByTestId('gentle-amber-hint').waitFor({ state: 'visible' });
            await runCheck('85a-m1l5-stage4-fill');
            capturedL5Fill = true;
            if (!capturedL5Sent) {
              await selectAndConfirm(page, page.locator('button[data-correct="true"]').first());
              await page.getByTestId('next-question-button').click();
            }
          } else if (qKind === 'sentence-order' && !capturedL5Sent) {
            await page.getByTestId('sent-card-0').click();
            await runCheck('85b-m1l5-stage4-sentence');
            capturedL5Sent = true;
            if (!capturedL5Fill) {
              await page.getByTestId('sent-card-1').click();
              await page.getByTestId('sent-card-2').click();
              await page.getByTestId('sentence-submit-button').click();
              await page.getByTestId('next-question-button').click();
            }
          }
        }
        await page.getByTestId('back-button').click();

        // L5 Stage 5: Three Shared Thinking Games (PR #9 equal brightness verified) + Stage Clear view
        await page.getByTestId('lobby-stage-5').click();
        totalChecked += await auditThinkingStage5(page, viewport, '86-m1l5-stage5', failures, {
          captureClear: true,
        });

        // ==================== MANDARIN 1A LESSON 6 《秋千》 (13 views: 87..92) ====================
        await page.goto(BASE_URL, { waitUntil: 'networkidle' });
        await page.getByTestId('subject-tab-mandarin').click();
        await page.getByTestId('enter-mandarin-l06-button').click();
        await page.getByTestId('unit-lobby-page').waitFor({ state: 'visible' });
        await runCheck('87-m1l6-lobby');

        // L6 Stage 1: Swing Reading Station (verify >=1 anti-spoiler plain Hanzi card + amber hint)
        await page.getByTestId('lobby-stage-1').click();
        await page.getByTestId('m1l6-stage-1-view').waitFor({ state: 'visible' });
        await selectAndConfirm(page, page.locator('button[data-correct="false"]').first());
        await page.getByTestId('gentle-amber-hint').waitFor({ state: 'visible' });
        await runCheck('88-m1l6-stage1-reading', { expectAntiSpoilerMin: 1 });
        await page.getByTestId('back-button').click();

        // L6 Stage 2: Word Family Puzzle Board (capture mystery ? amber hint & golden-teal reveal)
        await page.getByTestId('lobby-stage-2').click();
        await page.getByTestId('m1l6-stage-2-view').waitFor({ state: 'visible' });
        await page.getByTestId('puzzle-mystery-box').waitFor({ state: 'visible' });
        await selectAndConfirm(page, page.locator('button[data-correct="false"]').first());
        await page.getByTestId('gentle-amber-hint').waitFor({ state: 'visible' });
        await runCheck('89a-m1l6-stage2-puzzle-hint', { expectAntiSpoilerMin: 3 });
        await selectAndConfirm(page, page.locator('button[data-correct="true"]').first());
        await page.getByTestId('puzzle-revealed-hanzi').waitFor({ state: 'visible' });
        await runCheck('89b-m1l6-stage2-puzzle-reveal', { expectAntiSpoilerMin: 3 });
        await page.getByTestId('back-button').click();

        // L6 Stage 3: Cloud Swing High-Low Stage (capture amber hint & solved state celebration)
        await page.getByTestId('lobby-stage-3').click();
        await page.getByTestId('m1l6-stage-3-view').waitFor({ state: 'visible' });
        await page.locator('[data-testid="cloud-swing-stage"][data-solved="false"]').waitFor({
          state: 'visible',
        });
        await selectAndConfirm(page, page.locator('button[data-correct="false"]').first());
        await page.getByTestId('gentle-amber-hint').waitFor({ state: 'visible' });
        await runCheck('90a-m1l6-stage3-swing-hint');
        await selectAndConfirm(page, page.locator('button[data-correct="true"]').first());
        await page.locator('[data-testid="cloud-swing-stage"][data-solved="true"]').waitFor({
          state: 'visible',
        });
        await runCheck('90b-m1l6-stage3-swing-solved');
        await page.getByTestId('back-button').click();

        // L6 Stage 4: Dual sub-types (pattern-fill + sentence-order)
        await page.getByTestId('lobby-stage-4').click();
        await page.getByTestId('m1l6-stage-4-view').waitFor({ state: 'visible' });
        let capturedL6Fill = false;
        let capturedL6Sent = false;
        for (let step = 0; step < 4 && (!capturedL6Fill || !capturedL6Sent); step += 1) {
          const qKind = await page.getByTestId('m1l6-stage-4-view').getAttribute('data-question-kind');
          if (qKind === 'pattern-fill' && !capturedL6Fill) {
            await selectAndConfirm(page, page.locator('button[data-correct="false"]').first());
            await page.getByTestId('gentle-amber-hint').waitFor({ state: 'visible' });
            await runCheck('91a-m1l6-stage4-fill');
            capturedL6Fill = true;
            if (!capturedL6Sent) {
              await selectAndConfirm(page, page.locator('button[data-correct="true"]').first());
              await page.getByTestId('next-question-button').click();
            }
          } else if (qKind === 'sentence-order' && !capturedL6Sent) {
            await page.getByTestId('sent-card-0').click();
            await runCheck('91b-m1l6-stage4-sentence');
            capturedL6Sent = true;
            if (!capturedL6Fill) {
              await page.getByTestId('sent-card-1').click();
              await page.getByTestId('sent-card-2').click();
              await page.getByTestId('sentence-submit-button').click();
              await page.getByTestId('next-question-button').click();
            }
          }
        }
        await page.getByTestId('back-button').click();

        // L6 Stage 5: Three Shared Thinking Games (PR #9 equal brightness verified) + Stage Clear view
        await page.getByTestId('lobby-stage-5').click();
        totalChecked += await auditThinkingStage5(page, viewport, '92-m1l6-stage5', failures, {
          captureClear: true,
        });

        // ==================== MANDARIN 1A LESSON 7 《回音》 (13 views: 93..98) ====================
        await page.goto(BASE_URL, { waitUntil: 'networkidle' });
        await page.getByTestId('subject-tab-mandarin').click();
        await page.getByTestId('enter-mandarin-l07-button').click();
        await page.getByTestId('unit-lobby-page').waitFor({ state: 'visible' });
        await runCheck('93-m1l7-lobby');

        // L7 Stage 1: Valley Reading Station (verify >=1 anti-spoiler plain Hanzi card + amber hint)
        await page.getByTestId('lobby-stage-1').click();
        await page.getByTestId('m1l7-stage-1-view').waitFor({ state: 'visible' });
        await selectAndConfirm(page, page.locator('button[data-correct="false"]').first());
        await page.getByTestId('gentle-amber-hint').waitFor({ state: 'visible' });
        await runCheck('94-m1l7-stage1-reading', { expectAntiSpoilerMin: 1 });
        await page.getByTestId('back-button').click();

        // L7 Stage 2: Sound Radical Vault (capture mystery ? amber hint & golden echo reveal)
        await page.getByTestId('lobby-stage-2').click();
        await page.getByTestId('m1l7-stage-2-view').waitFor({ state: 'visible' });
        await page.getByTestId('vault-mystery-box').waitFor({ state: 'visible' });
        await selectAndConfirm(page, page.locator('button[data-correct="false"]').first());
        await page.getByTestId('gentle-amber-hint').waitFor({ state: 'visible' });
        await runCheck('95a-m1l7-stage2-vault-hint', { expectAntiSpoilerMin: 3 });
        await selectAndConfirm(page, page.locator('button[data-correct="true"]').first());
        await page.getByTestId('vault-revealed-hanzi').waitFor({ state: 'visible' });
        await runCheck('95b-m1l7-stage2-vault-reveal', { expectAntiSpoilerMin: 3 });
        await page.getByTestId('back-button').click();

        // L7 Stage 3: Canyon Echo Stage (capture amber hint & golden rebounding wave celebration)
        await page.getByTestId('lobby-stage-3').click();
        await page.getByTestId('m1l7-stage-3-view').waitFor({ state: 'visible' });
        await page.locator('[data-testid="canyon-echo-stage"][data-solved="false"]').waitFor({
          state: 'visible',
        });
        await selectAndConfirm(page, page.locator('button[data-correct="false"]').first());
        await page.getByTestId('gentle-amber-hint').waitFor({ state: 'visible' });
        await runCheck('96a-m1l7-stage3-echo-hint');
        await selectAndConfirm(page, page.locator('button[data-correct="true"]').first());
        await page.locator('[data-testid="canyon-echo-stage"][data-solved="true"]').waitFor({
          state: 'visible',
        });
        await runCheck('96b-m1l7-stage3-echo-solved');
        await page.getByTestId('back-button').click();

        // L7 Stage 4: Dual sub-types (pattern-fill + sentence-order)
        await page.getByTestId('lobby-stage-4').click();
        await page.getByTestId('m1l7-stage-4-view').waitFor({ state: 'visible' });
        let capturedL7Fill = false;
        let capturedL7Sent = false;
        for (let step = 0; step < 4 && (!capturedL7Fill || !capturedL7Sent); step += 1) {
          const qKind = await page.getByTestId('m1l7-stage-4-view').getAttribute('data-question-kind');
          if (qKind === 'pattern-fill' && !capturedL7Fill) {
            await selectAndConfirm(page, page.locator('button[data-correct="false"]').first());
            await page.getByTestId('gentle-amber-hint').waitFor({ state: 'visible' });
            await runCheck('97a-m1l7-stage4-fill');
            capturedL7Fill = true;
            if (!capturedL7Sent) {
              await selectAndConfirm(page, page.locator('button[data-correct="true"]').first());
              await page.getByTestId('next-question-button').click();
            }
          } else if (qKind === 'sentence-order' && !capturedL7Sent) {
            await page.getByTestId('sent-card-0').click();
            await runCheck('97b-m1l7-stage4-sentence');
            capturedL7Sent = true;
            if (!capturedL7Fill) {
              await page.getByTestId('sent-card-1').click();
              await page.getByTestId('sent-card-2').click();
              await page.getByTestId('sentence-submit-button').click();
              await page.getByTestId('next-question-button').click();
            }
          }
        }
        await page.getByTestId('back-button').click();

        // L7 Stage 5: Three Shared Thinking Games (PR #9 equal brightness verified) + Stage Clear view
        await page.getByTestId('lobby-stage-5').click();
        totalChecked += await auditThinkingStage5(page, viewport, '98-m1l7-stage5', failures, {
          captureClear: true,
        });

        // ==================== MANDARIN VISUAL MEMORY ATLAS (10 views: 99..108) ====================
        await page.goto(BASE_URL, { waitUntil: 'networkidle' });
        await page.getByTestId('subject-tab-mandarin').click();
        await page.getByTestId('enter-mandarin-atlas-button').waitFor({ state: 'visible' });
        await page.getByTestId('enter-mandarin-atlas-button').click();
        await page.getByTestId('mandarin-visual-atlas-hub').waitFor({ state: 'visible' });
        await runCheck('99-mandarin-atlas-hub-2x2');

        const MANDARIN_ATLAS_AUDIT_LIST = [
          {
            id: 'mandarin-atlas-lookalikes',
            tag: 'lookalikes',
            numStudy: '100',
            numPuzzle: '101',
            slots: [
              'm-look-left-right',
              'm-look-da-tai-tian',
              'm-look-xiao-shao',
              'm-look-ye-ta-chi',
            ],
          },
          {
            id: 'mandarin-atlas-radicals',
            tag: 'radicals',
            numStudy: '102',
            numPuzzle: '103',
            slots: ['m-rad-water', 'm-rad-mouth', 'm-rad-speech', 'm-rad-grass'],
          },
          {
            id: 'mandarin-atlas-tones',
            tag: 'tones',
            numStudy: '104',
            numPuzzle: '105',
            slots: [
              'm-tone-he-han',
              'm-tone-end-neutral',
              'm-tone-ge-zi',
              'm-tone-retroflex',
            ],
          },
          {
            id: 'mandarin-atlas-sentences',
            tag: 'sentences',
            numStudy: '106',
            numPuzzle: '107',
            slots: ['m-sent-period', 'm-sent-question', 'm-sent-exclaim', 'm-sent-a-yi-a'],
          },
        ];

        for (const item of MANDARIN_ATLAS_AUDIT_LIST) {
          await page.getByTestId(`mandarin-atlas-card-${item.id}`).click();
          await page.getByTestId('mandarin-visual-atlas-stage').waitFor({ state: 'visible' });
          // Tap 2nd quadrant hotspot in Study mode to show glowing focus + mnemonic
          await page.getByTestId(`mandarin-atlas-slot-${item.slots[1]}`).click();
          await runCheck(`${item.numStudy}-mandarin-atlas-${item.tag}-study`);

          // Switch to Puzzle mode -> verify STRICT ZERO SVG <text> anti-spoiler before any solve
          await page.getByTestId('mandarin-atlas-mode-puzzle').click();
          await page.getByTestId('mandarin-atlas-sticker-tray').waitFor({ state: 'visible' });
          const leakedSvgTexts = await page
            .locator(`[data-testid="mandarin-atlas-svg-${item.id}"] text`)
            .count();
          const leakedReveals = await page
            .locator('[data-testid^="mandarin-atlas-reveal-"]')
            .count();
          if (leakedSvgTexts > 0 || leakedReveals > 0) {
            failures.push({
              viewport: viewport.name,
              viewName: `${item.numPuzzle}-mandarin-atlas-${item.tag}-puzzle`,
              errors: [
                `Anti-spoiler leak: ${leakedSvgTexts} SVG <text> nodes and ${leakedReveals} reveal chips visible before solving`,
              ],
            });
          }

          // Solve slot[0], then trigger wrong placement (sticker[2] -> slot[1]) so amber spatial hint renders
          await page.getByTestId(`mandarin-atlas-sticker-${item.slots[0]}`).click();
          await page.getByTestId(`mandarin-atlas-slot-${item.slots[0]}`).click();
          await page.getByTestId(`mandarin-atlas-sticker-${item.slots[2]}`).click();
          await page.getByTestId(`mandarin-atlas-slot-${item.slots[1]}`).click();
          await page.getByTestId('gentle-amber-hint').waitFor({ state: 'visible' });
          await runCheck(`${item.numPuzzle}-mandarin-atlas-${item.tag}-puzzle`);

          // Complete all 4 slots on 4th atlas (Sentences) to capture 4/4 celebration & verify persistence
          if (item.id === 'mandarin-atlas-sentences') {
            for (const slotId of item.slots.slice(1)) {
              await page.getByTestId(`mandarin-atlas-sticker-${slotId}`).click();
              await page.getByTestId(`mandarin-atlas-slot-${slotId}`).click();
            }
            await page.getByTestId('mandarin-atlas-puzzle-complete').waitFor({ state: 'visible' });
            await runCheck('108-mandarin-atlas-sentences-clear');
          }

          await page.getByTestId('back-button').click();
          await page.getByTestId('mandarin-visual-atlas-hub').waitFor({ state: 'visible' });
          if (item.id === 'mandarin-atlas-sentences') {
            const hubProg = await page.getByTestId('mandarin-atlas-hub-progress').textContent();
            if (!hubProg || !hubProg.includes('1 ∕ 4')) {
              failures.push({
                viewport: viewport.name,
                viewName: '108-mandarin-atlas-sentences-clear',
                errors: [`Expected updated Mandarin Atlas Hub progress "1 ∕ 4", got "${hubProg}"`],
              });
            }
          }
        }

        // ==================== MANDARIN STARFOX FEYNMAN LAB (9 views: 109..116 incl. pre-select) ====================
        // Return from Mandarin Visual Atlas Hub -> Home Mandarin tab (keeps 1 ∕ 4 atlas & 0 ∕ 8 feynman)
        await page.getByTestId('back-button').click();
        await page.getByTestId('enter-mandarin-feynman-button').waitFor({ state: 'visible' });
        const homeMandarinFeynmanBefore = await page
          .getByTestId('home-mandarin-feynman-progress')
          .textContent();
        if (!homeMandarinFeynmanBefore || !homeMandarinFeynmanBefore.includes('0 ∕ 8')) {
          failures.push({
            viewport: viewport.name,
            viewName: '109-mandarin-feynman-hub-all-4x2',
            errors: [
              `Expected Mandarin Feynman home progress "0 ∕ 8", got "${homeMandarinFeynmanBefore}"`,
            ],
          });
        }

        // 109. Hub 4x2 (all 8 missions)
        await page.getByTestId('enter-mandarin-feynman-button').click();
        await page.getByTestId('mandarin-feynman-hub').waitFor({ state: 'visible' });
        await runCheck('109-mandarin-feynman-hub-all-4x2', { expectAntiSpoilerMin: 6 });

        // 110. Single-category filter: 讀音輕聲 2 (2 spacious cards w/ plain 和 & 嗎)
        await page.getByTestId('mandarin-feynman-filter-tones').click();
        await runCheck('110-mandarin-feynman-hub-filter-tones', { expectAntiSpoilerMin: 2 });

        // 111. Mission #5 (你和我怎麼念) Step 1 pre-select -> confirm wrong -> warm amber hint + anti-spoiler plain 「和」
        await page.getByTestId('mandarin-feynman-card-mandarin-feynman-he-sound').click();
        await page.getByTestId('mandarin-feynman-stage').waitFor({ state: 'visible' });
        await page
          .locator('[data-testid="mandarin-feynman-options-grid"] button[data-correct="false"]')
          .click();
        await assertNoHintBeforeConfirm(
          page,
          viewport,
          '111a-mandarin-feynman-m5-step1-preselect',
          failures,
        );
        await runCheck('111a-mandarin-feynman-m5-step1-preselect', { expectAntiSpoilerMin: 3 });
        await page.getByTestId('confirm-answer-button').click();
        await page.getByTestId('gentle-amber-hint').waitFor({ state: 'visible' });
        await runCheck('111-mandarin-feynman-m5-step1-hint', { expectAntiSpoilerMin: 3 });

        // 112. Step 1 correct -> confirm -> Step 2 wrong -> confirm -> warm amber hint + anti-spoiler plain 「和」
        await selectAndConfirm(
          page,
          page.locator('[data-testid="mandarin-feynman-options-grid"] button[data-correct="true"]'),
        );
        await page
          .locator('[data-testid="mandarin-feynman-stage"][data-step="2"]')
          .waitFor({ state: 'visible' });
        await selectAndConfirm(
          page,
          page.locator('[data-testid="mandarin-feynman-options-grid"] button[data-correct="false"]'),
        );
        await page.getByTestId('gentle-amber-hint').waitFor({ state: 'visible' });
        await runCheck('112-mandarin-feynman-m5-step2-hint', { expectAntiSpoilerMin: 2 });

        // 113. Step 2 correct -> confirm -> Step 3 15-sec speaking task + anti-spoiler plain 「和」
        await selectAndConfirm(
          page,
          page.locator('[data-testid="mandarin-feynman-options-grid"] button[data-correct="true"]'),
        );
        await page.getByTestId('mandarin-feynman-step3-card').waitFor({ state: 'visible' });
        await runCheck('113-mandarin-feynman-m5-step3-speak', { expectAntiSpoilerMin: 2 });

        // 114. Claim gold star -> celebration controls
        await page.getByTestId('mandarin-feynman-complete-button').click();
        await page.getByTestId('mandarin-feynman-star-earned').waitFor({ state: 'visible' });
        await runCheck('114-mandarin-feynman-m5-star-earned', { expectAntiSpoilerMin: 2 });

        // 115. Return to Mandarin Feynman Hub -> verify 1 ∕ 8 progress updated
        await page.getByTestId('mandarin-feynman-back-hub-button').click();
        await page.getByTestId('mandarin-feynman-hub').waitFor({ state: 'visible' });
        const mandarinFeynmanHubUpdated = await page
          .getByTestId('mandarin-feynman-hub-progress')
          .textContent();
        if (!mandarinFeynmanHubUpdated || !mandarinFeynmanHubUpdated.includes('1 ∕ 8')) {
          failures.push({
            viewport: viewport.name,
            viewName: '115-mandarin-feynman-hub-updated',
            errors: [
              `Expected updated Mandarin Feynman Hub progress "1 ∕ 8", got "${mandarinFeynmanHubUpdated}"`,
            ],
          });
        }
        await runCheck('115-mandarin-feynman-hub-updated', { expectAntiSpoilerMin: 6 });

        // 116. Open Parent Notes directly from Mandarin Feynman Hub -> plain Chinese, 1 ∕ 8 + 15s checkpoint
        await page.getByTestId('open-parent-notes-button').click();
        await page.getByTestId('parent-notes-drawer').waitFor({ state: 'visible' });
        const parentMandarinFeynmanText = await page
          .getByTestId('parent-mandarin-feynman-summary')
          .textContent();
        if (
          !parentMandarinFeynmanText ||
          !parentMandarinFeynmanText.includes('1 ∕ 8 題完成') ||
          !parentMandarinFeynmanText.includes('讀音 1/2')
        ) {
          failures.push({
            viewport: viewport.name,
            viewName: '116-parent-notes-mandarin-feynman',
            errors: [
              `Expected ParentNotes Mandarin Feynman summary to contain "1 ∕ 8 題完成" & "讀音 1/2", got "${parentMandarinFeynmanText}"`,
            ],
          });
        }
        await page
          .getByTestId('parent-mandarin-feynman-checkpoint-mandarin-feynman-he-sound')
          .waitFor({ state: 'visible' });
        await runCheck('116-parent-notes-mandarin-feynman', { expectParentPlain: true });
        await page.getByTestId('close-parent-notes-button').click();

        // ==================== FINAL MOCK EXAM & DIAGNOSIS (11 views: 117..127) ====================
        // Return from Mandarin Feynman Hub -> Home Mandarin tab (3-col 56px extensions strip)
        await page.getByTestId('back-button').click();
        await page.getByTestId('mandarin-extensions-row').waitFor({ state: 'visible' });
        await page.getByTestId('enter-mandarin-mock-exam-button').waitFor({ state: 'visible' });
        if (viewport.width === 1024) {
          const mandExtBox = await page.getByTestId('mandarin-extensions-row').boundingBox();
          if (!mandExtBox || mandExtBox.height > 57) {
            failures.push({
              viewport: viewport.name,
              viewName: '117-mandarin-mock-tones-stage',
              errors: [
                `Expected 3-col Mandarin extensions row height <= 57px at 1024x768, got ${mandExtBox?.height}`,
              ],
            });
          }
        }

        // Enter Mandarin Final Mock Exam -> capture tones (anti-spoiler >= 1) & forms (anti-spoiler >= 3)
        await page.getByTestId('enter-mandarin-mock-exam-button').click();
        await page.getByTestId('mock-exam-stage').waitFor({ state: 'visible' });
        let capturedTones = false;
        let capturedForms = false;
        for (let i = 0; i < 8; i += 1) {
          const bucket = await page.getByTestId('mock-exam-stage').getAttribute('data-bucket');
          // Select 1st question wrong & rest correct -> 7 / 8 diagnosis with 1 wrong item to review
          const optSelector =
            i === 0
              ? '[data-testid="mock-exam-options-grid"] button[data-correct="false"]'
              : '[data-testid="mock-exam-options-grid"] button[data-correct="true"]';
          await page.locator(optSelector).first().click();

          if (bucket === 'tones' && !capturedTones) {
            await runCheck('117-mandarin-mock-tones-stage', { expectAntiSpoilerMin: 1 });
            capturedTones = true;
          } else if (bucket === 'forms' && !capturedForms) {
            await runCheck('118-mandarin-mock-forms-stage', { expectAntiSpoilerMin: 3 });
            capturedForms = true;
          }
          await page.getByTestId('mock-exam-next-button').click();
        }
        if (!capturedTones || !capturedForms) {
          failures.push({
            viewport: viewport.name,
            viewName: '117-mandarin-mock-tones-stage',
            errors: [
              `Expected balanced Mandarin exam to visit both tones (${capturedTones}) and forms (${capturedForms})`,
            ],
          });
        }

        // 119. Mandarin 2-Column Diagnosis Card (7 / 8, 3-in-1 portals, zero red X)
        await page.getByTestId('mock-exam-diagnosis-card').waitFor({ state: 'visible' });
        await page.getByTestId('diagnosis-portal-feynman').waitFor({ state: 'visible' });
        await page.getByTestId('diagnosis-portal-atlas').waitFor({ state: 'visible' });
        await page.getByTestId('diagnosis-portal-unit').waitFor({ state: 'visible' });
        await runCheck('119-mandarin-mock-diagnosis');

        // 120. Mandarin Wrong-Question Gentle Review (full Zhuyin restored)
        await page.getByTestId('diagnosis-open-review-button').click();
        await page.getByTestId('mock-exam-wrong-review').waitFor({ state: 'visible' });
        await runCheck('120-mandarin-mock-wrong-review');
        await page.getByTestId('diagnosis-close-review-button').click();
        await page.getByTestId('diagnosis-back-home-button').click();

        // 121. Home Mandarin 3-col updated with 最高 7 ∕ 8 (still <= 57px at 1024x768)
        await page.getByTestId('home-mandarin-mock-exam-progress').waitFor({ state: 'visible' });
        const mandHomeMockProg = await page
          .getByTestId('home-mandarin-mock-exam-progress')
          .textContent();
        if (!mandHomeMockProg || !mandHomeMockProg.includes('7 ∕ 8')) {
          failures.push({
            viewport: viewport.name,
            viewName: '121-home-mandarin-3col-updated',
            errors: [
              `Expected Mandarin home mock progress to include "7 ∕ 8", got "${mandHomeMockProg}"`,
            ],
          });
        }
        await runCheck('121-home-mandarin-3col-updated');

        // Switch to Math tab -> Enter Math Final Mock Exam (6 / 8 -> Diagnosis -> Wrong Review)
        await page.getByTestId('subject-tab-math').click();
        await page.getByTestId('enter-math-mock-exam-button').click();
        await page.getByTestId('mock-exam-stage').waitFor({ state: 'visible' });
        for (let i = 0; i < 8; i += 1) {
          const optSelector =
            i < 2
              ? '[data-testid="mock-exam-options-grid"] button[data-correct="false"]'
              : '[data-testid="mock-exam-options-grid"] button[data-correct="true"]';
          await page.locator(optSelector).first().click();
          if (i === 0) {
            await runCheck('122-math-mock-exam-stage');
          }
          await page.getByTestId('mock-exam-next-button').click();
        }

        // 123. Math 2-Column Diagnosis Card (6 / 8, 3-in-1 portals)
        await page.getByTestId('mock-exam-diagnosis-card').waitFor({ state: 'visible' });
        await page.getByTestId('diagnosis-portal-feynman').waitFor({ state: 'visible' });
        await page.getByTestId('diagnosis-portal-atlas').waitFor({ state: 'visible' });
        await page.getByTestId('diagnosis-portal-unit').waitFor({ state: 'visible' });
        await runCheck('123-math-mock-diagnosis');

        // 124. Math Wrong-Question Gentle Review
        await page.getByTestId('diagnosis-open-review-button').click();
        await page.getByTestId('mock-exam-wrong-review').waitFor({ state: 'visible' });
        await runCheck('124-math-mock-wrong-review');
        await page.getByTestId('diagnosis-close-review-button').click();
        await page.getByTestId('diagnosis-back-home-button').click();

        // 125. Home Math 3-col updated with 最高 6 ∕ 8
        const mathHomeMockProg = await page
          .getByTestId('home-math-mock-exam-progress')
          .textContent();
        if (!mathHomeMockProg || !mathHomeMockProg.includes('6 ∕ 8')) {
          failures.push({
            viewport: viewport.name,
            viewName: '125-home-math-3col-updated',
            errors: [
              `Expected Math home mock progress to include "6 ∕ 8", got "${mathHomeMockProg}"`,
            ],
          });
        }
        await runCheck('125-home-math-3col-updated');

        // 126 & 127. Parent Notes Drawer showing updated Math (6/8) & Mandarin (7/8) Mock Exam summaries
        await page.getByTestId('open-parent-notes-button').click();
        await page.getByTestId('parent-notes-drawer').waitFor({ state: 'visible' });
        const parentMathMockText = await page
          .getByTestId('parent-math-mock-exam-summary')
          .textContent();
        if (!parentMathMockText || !parentMathMockText.includes('最高 6 / 8')) {
          failures.push({
            viewport: viewport.name,
            viewName: '126-parent-notes-math-mock-summary',
            errors: [
              `Expected ParentNotes Math mock summary to include "最高 6 / 8", got "${parentMathMockText}"`,
            ],
          });
        }
        await runCheck('126-parent-notes-math-mock-summary', { expectParentPlain: true });

        await page.getByTestId('parent-subject-mandarin').click();
        const parentMandarinMockText = await page
          .getByTestId('parent-mandarin-mock-exam-summary')
          .textContent();
        if (!parentMandarinMockText || !parentMandarinMockText.includes('最高 7 / 8')) {
          failures.push({
            viewport: viewport.name,
            viewName: '127-parent-notes-mandarin-mock-summary',
            errors: [
              `Expected ParentNotes Mandarin mock summary to include "最高 7 / 8", got "${parentMandarinMockText}"`,
            ],
          });
        }
        await runCheck('127-parent-notes-mandarin-mock-summary', { expectParentPlain: true });
        await page.getByTestId('close-parent-notes-button').click();

        await context.close();
      }
    } finally {
      await browser.close();
    }

    if (failures.length > 0) {
      const summary = failures
        .map((f) => `[${f.viewport} / ${f.viewName}]\n  - ${f.errors.join('\n  - ')}`)
        .join('\n');
      throw new Error(`${failures.length} / ${totalChecked} views FAILED:\n${summary}`);
    }
    if (consoleErrors.length > 0) {
      throw new Error(`Console/page errors detected:\n${consoleErrors.join('\n')}`);
    }
    if (failedResponses.length > 0) {
      throw new Error(`HTTP >= 400 responses detected:\n${failedResponses.join('\n')}`);
    }

    console.log(
      `\nALL ${totalChecked} FULL-SITE DUAL-RESOLUTION CHECKS (${totalChecked / 2} views x 2 viewports, ${EXPECTED_FONT}, anti-spoiler verified, 34px/30px prompts, >=22px floor, zero ellipsis) PASSED!\nScreenshots saved to: ${SCREENSHOT_DIR}`,
    );
  } finally {
    server.kill('SIGTERM');
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
