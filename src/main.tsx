import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { injectZhuyinFontFace } from './components/zhuyin/zhuyinFont';
import { App } from './App';

injectZhuyinFontFace();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
