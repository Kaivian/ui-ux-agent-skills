import { StrictMode } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { App } from './App';

const mountNode = document.getElementById('showroom-root') || document.getElementById('root');
if (mountNode) {
  const root = createRoot(mountNode);
  flushSync(() => {
    root.render(
      <StrictMode>
        <App />
      </StrictMode>,
    );
  });
}
