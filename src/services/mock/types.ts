export type MockScenario = 'success' | 'empty' | 'error';

export type MockAdapterOptions = {
  scenario?: MockScenario;
  delayMs?: number;
};
