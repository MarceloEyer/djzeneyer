// Lista de eventos da home em chunk separado, com preload antes do primeiro render.
import { lazyWithRetry } from '../utils/lazyWithRetry';

export const LazyEventsList = lazyWithRetry(
  () => import('./EventsList').then((module) => ({ default: module.EventsList })),
  'home:events-list'
);
