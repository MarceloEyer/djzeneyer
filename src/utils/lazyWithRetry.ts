import { lazy, type ComponentType, type LazyExoticComponent } from 'react';
import { recoverFromChunkLoadError } from './chunkRecovery';

type LazyComponentModule<T extends ComponentType<never>> = {
  default: T;
};

export type PreloadableComponent<T extends ComponentType<never>> = LazyExoticComponent<T> & {
  /** Baixa o chunk antes do primeiro render, para o componente não suspender. */
  preload: () => Promise<void>;
};

export const lazyWithRetry = <T extends ComponentType<never>>(
  factory: () => Promise<LazyComponentModule<T>>,
  source: string
): PreloadableComponent<T> => {
  let loaded: LazyComponentModule<T> | undefined;

  const load = () =>
    factory().then((module) => {
      loaded = module;
      return module;
    });

  const Component = lazy(() => {
    if (loaded) {
      // O React.lazy sempre suspende diante de uma Promise, mesmo já resolvida.
      // Um thenable síncrono faz o componente renderizar na primeira passagem.
      const module = loaded;
      return {
        then: (resolve: (value: LazyComponentModule<T>) => void) => resolve(module),
      } as unknown as Promise<LazyComponentModule<T>>;
    }

    return load().catch((error) => {
      if (recoverFromChunkLoadError(error, source)) {
        return new Promise<LazyComponentModule<T>>((_, reject) => {
          window.setTimeout(() => {
            reject(error);
          }, 1000);
        });
      }

      throw error;
    });
  });

  return Object.assign(Component, {
    preload: () => load().then(() => undefined),
  });
};
