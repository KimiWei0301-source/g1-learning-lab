const STYLE_ELEMENT_ID = 'g1-zhuyin-font-face';
export const ZHUYIN_FONT_FAMILY = 'BpmfGenSenRounded-M';

/**
 * Dynamically injects @font-face referencing `${import.meta.env.BASE_URL}fonts/BpmfGenSenRounded-M-Subset.woff2`
 * so the bundled Taiwan MOE vertical right-side Zhuyin font (源泉注音圓體 Medium) loads reliably
 * both in local dev and on GitHub Pages subpaths (/g1-learning-lab/).
 */
export function injectZhuyinFontFace(): void {
  if (typeof document === 'undefined') return;
  if (document.getElementById(STYLE_ELEMENT_ID)) return;

  const baseUrl = import.meta.env.BASE_URL || '/';
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  const fontUrl = `${normalizedBase}fonts/BpmfGenSenRounded-M-Subset.woff2`;

  const style = document.createElement('style');
  style.id = STYLE_ELEMENT_ID;
  style.textContent = `
@font-face {
  font-family: '${ZHUYIN_FONT_FAMILY}';
  src: url('${fontUrl}') format('woff2');
  font-weight: 100 900;
  font-style: normal;
  font-display: swap;
}
`;
  document.head.appendChild(style);
}
