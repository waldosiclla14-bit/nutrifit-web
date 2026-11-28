import { RequestMethod } from '@nestjs/common';
import { METHOD_METADATA, PATH_METADATA } from '@nestjs/common/constants';
import { PurchasesController } from './purchases.controller';

type Route = { name: string; path: string; method: RequestMethod };

function listRoutes(): Route[] {
  const proto = PurchasesController.prototype as unknown as Record<string, unknown>;

  return Object.getOwnPropertyNames(proto)
    .filter((name) => name !== 'constructor' && typeof proto[name] === 'function')
    .flatMap((name) => {
      const fn = proto[name] as (...args: unknown[]) => unknown;
      const path = Reflect.getMetadata(PATH_METADATA, fn) as string | undefined;
      const method = Reflect.getMetadata(METHOD_METADATA, fn) as RequestMethod | undefined;
      return typeof path === 'string' && method !== undefined ? [{ name, path, method }] : [];
    });
}

describe('PurchasesController · orden de rutas', () => {
  it('declara GET estáticos antes de GET :id (Nest resuelve por orden)', () => {
    const paths = listRoutes()
      .filter((route) => route.method === RequestMethod.GET)
      .map((route) => route.path);

    const dynamicIndex = paths.indexOf(':id');
    expect(dynamicIndex).toBeGreaterThanOrEqual(0);

    for (const staticPath of ['alerts', 'reports']) {
      const staticIndex = paths.indexOf(staticPath);
      expect(staticIndex).toBeGreaterThanOrEqual(0);
      expect(staticIndex).toBeLessThan(dynamicIndex);
    }
  });
});
