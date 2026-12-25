import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { initSiteTheme } from './utils/theme';
import { isPrerenderedFor } from './utils/isPrerenderedFor';
import { prepareInitialRoute } from './utils/prepareInitialRoute';
import './index.css';
import './i18n';

// Definição global da interface
declare global {
  interface Window {
    wpData?: {
      rootUrl?: string;
      siteUrl?: string;
      restUrl: string;
      nonce: string;
    };
  }
}

initSiteTheme();

const renderApp = () => {
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      {/* O BrowserRouter é essencial aqui para o useRoutes funcionar lá dentro */}
      <BrowserRouter>
        {/* Removemos o UserProvider daqui pois ele já está dentro do App.tsx */}
        <App />
      </BrowserRouter>
    </React.StrictMode>
  );
};

// O createRoot substitui o HTML prerenderizado. Se o chunk e as traduções da rota
// ainda não chegaram, o conteúdo pronto vira spinner; por isso esperamos por eles.
const PREPARE_TIMEOUT_MS = 1500;

if (isPrerenderedFor(window.location.pathname)) {
  let timeoutId: number | undefined;
  const timeout = new Promise<void>((resolve) => { timeoutId = window.setTimeout(resolve, PREPARE_TIMEOUT_MS); });
  void Promise.race([prepareInitialRoute(window.location.pathname), timeout])
    .catch(() => undefined) // Sem preparo, o Suspense e o retry de chunk assumem.
    .finally(() => { window.clearTimeout(timeoutId); renderApp(); });
} else {
  renderApp();
}
