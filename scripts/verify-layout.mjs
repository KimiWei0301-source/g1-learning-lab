#!/usr/bin/env node
/**
 * Dual-resolution (1024x768 & 1440x900) Playwright verification & screenshot capture
 * against the production `dist/` bundle served via `vite preview` at `/g1-learning-lab/`.
 *
 * Covers:
 * - HomePage dual Math cards (U8 + U9, 0/10 global badges)
 * - ParentNotesDrawer U8 & U9 tabs (plain font isolation)
 * - Unit 8 Lobby + Stages 1..5 (F1PitTakeAwayBoard, BaseballCompareBoard, amber hints, 3 thinking games)
 * - Unit 9 Lobby + Stage 3 regression
 */

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const PORT = 4173;
const BASE_URL = `http://127.0.0.1:${PORT}/g1-learning-lab/`;
const SCREENSHOT_DIR = path.resolve(
  process.env.SCREENSHOT_DIR || 'test-results/screenshots',
);

const VIEWPORTS = [
  { name: 'ipad-1024x768', width: 1024, height: 768 },
  { name: 'desktop-1440x900', width: 1440, height: 900 },
];

function startPreviewServer() {
  return spawn(
    'npx',
    ['vite', 'preview', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'],
    { stdio: ['ignore', 'pipe', 'pipe'] },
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

async function auditView(page, viewport, viewName, { expectParentPlain = false } = {}) {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(180);

  const report = await page.evaluate(
    ({ vpW, vpH, parentPlain }) => {
      const docEl = document.documentElement;
      const scrollHeight = docEl.scrollHeight;
      const clientHeight = docEl.clientHeight;
      const scrollWidth = docEl.scrollWidth;
      const clientWidth = docEl.clientWidth;

      const loadedFonts = [];
      for (const f of document.fonts) {
        if (f.status === 'loaded') loadedFonts.push(f.family.replace(/['"]/g, ''));
      }

      const zhuyinEl = document.querySelector('.font-zhuyin');
      const zhuyinFont = zhuyinEl ? getComputedStyle(zhuyinEl).fontFamily : '';

      const parentHeading = document.querySelector('[data-testid="parent-notes-drawer"] h2');
      const parentFont = parentHeading ? getComputedStyle(parentHeading).fontFamily : '';

      const nestedButtons = document.querySelectorAll('button button').length;
      const rubyCount = document.querySelectorAll('ruby, rt').length;
      const svgTitles = document.querySelectorAll('svg title').length;

      const interactiveNodes = Array.from(document.querySelectorAll('button, a'));
      const visibleBoxes = [];
      const smallTargets = [];
      const clippedTargets = [];

      for (const el of interactiveNodes) {
        const style = getComputedStyle(el);
        if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') {
          continue;
        }
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 && rect.height === 0) continue;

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
        smallTargets,
        clippedTargets,
        overlaps,
        checkedInteractiveCount: visibleBoxes.length,
      };
    },
    { vpW: viewport.width, vpH: viewport.height, parentPlain: expectParentPlain },
  );

  const errors = [];
  if (report.scrollHeight > report.clientHeight) {
    errors.push(`Vertical overflow: scrollHeight=${report.scrollHeight} > clientHeight=${report.clientHeight}`);
  }
  if (report.scrollWidth > report.clientWidth) {
    errors.push(`Horizontal overflow: scrollWidth=${report.scrollWidth} > clientWidth=${report.clientWidth}`);
  }
  if (!report.loadedFonts.includes('BpmfIansuiG1')) {
    errors.push(`BpmfIansuiG1 font not loaded! Loaded: ${report.loadedFonts.join(', ')}`);
  }
  if (!expectParentPlain && !report.zhuyinFont.includes('BpmfIansuiG1')) {
    errors.push(`Child view not using BpmfIansuiG1: ${report.zhuyinFont}`);
  }
  if (expectParentPlain && report.parentFont.includes('BpmfIansuiG1')) {
    errors.push(`ParentNotesDrawer leaked Zhuyin font: ${report.parentFont}`);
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
    throw new Error(`[${viewport.name} / ${viewName}] FAILED:\n  - ${errors.join('\n  - ')}`);
  }

  console.log(
    `[PASS] ${viewport.name} | ${viewName} | ${report.scrollWidth}x${report.scrollHeight} <= ${report.clientWidth}x${report.clientHeight} | targets=${report.checkedInteractiveCount} | font=${expectParentPlain ? 'Plain(Isolated)' : 'BpmfIansuiG1'}`,
  );
}

async function main() {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  const server = startPreviewServer();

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

        // 1. Home page (2x2 four-unit grid: U6, U7, U8, U9 & 0/20 badges)
        await page.goto(BASE_URL, { waitUntil: 'networkidle' });
        await auditView(page, viewport, '01-home-2x2-quad');

        // 2. Parent Notes Drawer (2x2 tabs: U6 default + U7, U8, U9 switches)
        await page.getByTestId('open-parent-notes-button').click();
        await page.getByTestId('parent-notes-drawer').waitFor({ state: 'visible' });
        await auditView(page, viewport, '02-parent-notes-u6', { expectParentPlain: true });
        await page.getByTestId('parent-tab-math-1a-unit07-shapes').click();
        await auditView(page, viewport, '03-parent-notes-u7', { expectParentPlain: true });
        await page.getByTestId('parent-tab-math-1a-unit08-subtraction').click();
        await auditView(page, viewport, '04-parent-notes-u8', { expectParentPlain: true });
        await page.getByTestId('parent-tab-math-1a-unit09-clock').click();
        await auditView(page, viewport, '05-parent-notes-u9', { expectParentPlain: true });
        await page.getByTestId('close-parent-notes-button').click();

        // 3. Unit 7 Lobby
        await page.getByTestId('enter-unit07-button').click();
        await page.getByTestId('unit-lobby-page').waitFor({ state: 'visible' });
        await auditView(page, viewport, '06-u7-lobby');

        // 4. Unit 7 Stage 1 (Ramp & Stack Lab + roll test + gentle amber hint)
        await page.getByTestId('lobby-stage-1').click();
        await page.getByTestId('u7-stage-1-view').waitFor({ state: 'visible' });
        await page.getByTestId('lab-solid-can').click();
        await page.getByTestId('lab-test-roll-button').click();
        await page.locator('button[data-correct="false"]').first().click();
        await auditView(page, viewport, '07-u7-stage1-ramp-stack');
        await page.getByTestId('back-button').click();

        // 5. Unit 7 Stage 2 (Shape Stamp Pad + press stamp + gentle amber hint)
        await page.getByTestId('lobby-stage-2').click();
        await page.getByTestId('u7-stage-2-view').waitFor({ state: 'visible' });
        await page.getByTestId('stamp-press-button').click();
        await page.locator('button[data-correct="false"]').first().click();
        await auditView(page, viewport, '08-u7-stage2-stamp');
        await page.getByTestId('back-button').click();

        // 6. Unit 7 Stage 3 (Anti-Rotation Shape Recognition + first wrong straighten hint)
        await page.getByTestId('lobby-stage-3').click();
        await page.getByTestId('u7-stage-3-view').waitFor({ state: 'visible' });
        await page.locator('button[data-correct="false"]').first().click();
        await auditView(page, viewport, '09-u7-stage3-rotate-hint');
        await page.getByTestId('back-button').click();

        // 7. Unit 7 Stage 4 (Collage Counting / Dual Classification — capture BOTH kinds!)
        await page.getByTestId('lobby-stage-4').click();
        await page.getByTestId('u7-stage-4-view').waitFor({ state: 'visible' });
        let capturedCollage = false;
        let capturedClassify = false;
        for (let step = 0; step < 4 && (!capturedCollage || !capturedClassify); step += 1) {
          const qKind = await page.getByTestId('u7-stage-4-view').getAttribute('data-question-kind');
          if (qKind === 'collage' && !capturedCollage) {
            const firstPiece = page.locator('button[data-testid^="collage-piece-"]').first();
            if ((await firstPiece.count()) > 0) await firstPiece.click();
            await auditView(page, viewport, '10a-u7-stage4-collage');
            capturedCollage = true;
          } else if (qKind === 'classify' && !capturedClassify) {
            await auditView(page, viewport, '10b-u7-stage4-classify');
            capturedClassify = true;
          }
          if (!capturedCollage || !capturedClassify) {
            await page.locator('button[data-correct="true"]').first().click();
            await page.getByTestId('next-question-button').click();
          }
        }
        await page.getByTestId('back-button').click();

        // 8. Unit 7 Stage 5 — All 3 reused thinking games
        await page.getByTestId('lobby-stage-5').click();
        await page.getByTestId('two-question-guess-game').waitFor({ state: 'visible' });
        await page.getByTestId('two-q-ask-0').click();
        await auditView(page, viewport, '11-u7-stage5-two-q');

        await page.getByTestId('two-q-ask-1').click();
        await page.locator('button[data-eliminated="false"]').first().click();
        await page.getByTestId('next-question-button').click();
        await page.getByTestId('silly-assistant-court-game').waitFor({ state: 'visible' });
        await auditView(page, viewport, '12-u7-stage5-silly');

        await page.locator('button[data-is-silly="true"]').first().click();
        await page.getByTestId('next-question-button').click();
        await page.getByTestId('three-step-order-game').waitFor({ state: 'visible' });
        await page.getByTestId('order-card-0').click();
        await auditView(page, viewport, '13-u7-stage5-order');

        // Back to U7 Lobby -> Back to Home -> U6, U8, U9 Regression Checks
        await page.getByTestId('back-button').click();
        await page.getByTestId('back-button').click();

        await page.getByTestId('enter-unit06-button').click();
        await page.getByTestId('unit-lobby-page').waitFor({ state: 'visible' });
        await auditView(page, viewport, '14-u6-lobby-regression');
        await page.getByTestId('back-button').click();

        await page.getByTestId('enter-unit08-button').click();
        await page.getByTestId('unit-lobby-page').waitFor({ state: 'visible' });
        await auditView(page, viewport, '15-u8-lobby-regression');
        await page.getByTestId('back-button').click();

        await page.getByTestId('enter-unit09-button').click();
        await page.getByTestId('unit-lobby-page').waitFor({ state: 'visible' });
        await auditView(page, viewport, '16-u9-lobby-regression');

        await context.close();
      }
    } finally {
      await browser.close();
    }

    if (consoleErrors.length > 0) {
      throw new Error(`Console/page errors detected:\n${consoleErrors.join('\n')}`);
    }
    if (failedResponses.length > 0) {
      throw new Error(`HTTP >= 400 responses detected:\n${failedResponses.join('\n')}`);
    }

    console.log(
      `\nALL DUAL-RESOLUTION CHECKS (U7 + U6/U8/U9 REGRESSION) PASSED! Screenshots saved to: ${SCREENSHOT_DIR}`,
    );
  } finally {
    server.kill('SIGTERM');
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
