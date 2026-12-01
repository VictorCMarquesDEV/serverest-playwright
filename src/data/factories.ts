export type Admin = 'true' | 'false';

export type NewUser = {
  nome: string;
  email: string;
  password: string;
  administrador: Admin;
};

export type NewProduct = {
  nome: string;
  preco: number;
  descricao: string;
  quantidade: number;
};

// Dados únicos por execução: a API pública é compartilhada e roda em paralelo.
const uid = () => `${Date.now()}${Math.floor(Math.random() * 1_000_000)}`;

export const buildUser = (overrides: Partial<NewUser> = {}): NewUser => {
  const id = uid();
  return {
    nome: `QA Portfolio ${id}`,
    email: `qa.${id}@portfolio.dev`,
    password: 'Senha@123',
    administrador: 'true',
    ...overrides,
  };
};

export const buildProduct = (overrides: Partial<NewProduct> = {}): NewProduct => ({
  nome: `Produto QA ${uid()}`,
  preco: 150,
  descricao: 'Produto criado por teste automatizado',
  quantidade: 10,
  ...overrides,
});
