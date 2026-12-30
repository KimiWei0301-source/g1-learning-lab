import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { injectZhuyinFontFace } from './components/zhuyin/zhuyinFont';
import { registerPwaServiceWorker } from './utils/pwa';
import { App } from './App';

injectZhuyinFontFace();
registerPwaServiceWorker();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
