// Diz se o HTML já presente no #root é o prerender da URL atual.
const normalizePath = (path: string): string => path.replace(/\/+$/, '') || '/';

export const isPrerenderedFor = (pathname: string, doc: Document = document): boolean => {
  if (!doc.getElementById('root')?.hasChildNodes()) return false;

  // Rotas sem arquivo próprio recebem o HTML da home como shell; o canonical denuncia.
  const links = doc.querySelectorAll<HTMLLinkElement>('link[rel="canonical"]');
  const href = links[links.length - 1]?.getAttribute('href');
  if (!href) return false;

  try {
    return normalizePath(new URL(href, doc.baseURI).pathname) === normalizePath(pathname);
  } catch {
    return false;
  }
};
