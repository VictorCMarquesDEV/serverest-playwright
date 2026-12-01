import { test as base, expect, request } from '@playwright/test';
import { ServeRestApi, type Session } from './api/ServeRestApi';
import { API_URL } from './env';

type Fixtures = {
  api: ServeRestApi;
  admin: Session;
  customer: Session;
};

export const test = base.extend<Fixtures>({
  // Contexto próprio apontando para a API, inclusive nos testes E2E.
  api: async ({}, use) => {
    const context = await request.newContext({ baseURL: API_URL });
    const api = new ServeRestApi(context);
    await use(api);
    await api.cleanup();
    await context.dispose();
  },
  admin: async ({ api }, use) => {
    await use(await api.createSession('true'));
  },
  customer: async ({ api }, use) => {
    await use(await api.createSession('false'));
  },
});

export { expect };
