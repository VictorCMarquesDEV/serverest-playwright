// O front público (front.serverest.dev) sempre consome a API pública,
// então os testes E2E precisam usar a API pública para preparar os dados.
export const API_URL = process.env.API_URL ?? 'https://serverest.dev';
export const WEB_URL = process.env.WEB_URL ?? 'https://front.serverest.dev';
