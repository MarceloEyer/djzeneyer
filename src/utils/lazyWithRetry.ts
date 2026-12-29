import { lazy, type LazyExoticComponent } from 'react';
import { recoverFromChunkLoadError } from './chunkRecovery';

/** Mesma restrição que o React.lazy impõe. */
type AnyLazyComponent = Awaited<ReturnType<Parameters<typeof lazy>[0]>>['default'];

type LazyComponentModule<T extends AnyLazyComponent> = {
  default: T;
};

export type PreloadableComponent<T extends AnyLazyComponent> = LazyExoticComponent<T> & {
  /** Baixa o chunk antes do primeiro render, para o componente não suspender. */
  preload: () => Promise<void>;
};

export const lazyWithRetry = <T extends AnyLazyComponent>(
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
