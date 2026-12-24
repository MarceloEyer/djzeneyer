// Carrega o que a rota atual precisa para o primeiro render não suspender.
import { matchRoutes } from 'react-router-dom';
import i18n from '../i18n';
import { ROUTES_CONFIG, buildFullPath, getLocalizedPaths, type Language } from '../config/routes';
import { LazyEventsList } from '../components/LazyEventsList';

// Namespaces além de `translation` que cada rota usa no primeiro render.
const ROUTE_NAMESPACES: Record<string, string[]> = {
  home: ['home'],
  about: ['about'],
  philosophy: ['about'],
  faq: ['faq', 'about'],
  encyclopedia: ['encyclopedia'],
  'encyclopedia-detail': ['encyclopedia'],
  zentribe: ['zentribe'],
  privacy: ['privacy'],
  returns: ['legal'],
  terms: ['legal'],
  conduct: ['conduct'],
  quiz: ['quiz'],
};

export const prepareInitialRoute = async (pathname: string): Promise<void> => {
  const lang: Language = pathname === '/pt' || pathname.startsWith('/pt/') ? 'pt' : 'en';

  const candidates = ROUTES_CONFIG.flatMap((route) =>
    getLocalizedPaths(route, lang).map((path) => {
      const fullPath = buildFullPath(path, lang);
      return { path: route.hasWildcard ? `${fullPath.replace(/\/+$/, '')}/*` : fullPath, route };
    })
  );
  const match = matchRoutes(candidates, pathname)?.[0]?.route;
  if (!match) return;

  const { key, component } = match.route;
  const pending: Promise<unknown>[] = [
    i18n.changeLanguage(lang).then(() => i18n.loadNamespaces(['translation', ...(ROUTE_NAMESPACES[key] ?? [])])),
  ];

  if ('preload' in component) {
    pending.push((component as unknown as { preload: () => Promise<void> }).preload());
  }
  if (key === 'home') {
    pending.push(LazyEventsList.preload());
  }

  await Promise.all(pending);
};
