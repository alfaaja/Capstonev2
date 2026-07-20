import { AppError } from '../../domain/errors';
import type { MockAdapterOptions } from './types';

export function cloneFixture<T>(value: T): T {
  if (value === undefined || value === null) {
    return value;
  }
  return JSON.parse(JSON.stringify(value)) as T;
}

export function simulate<T>(
  value: T,
  emptyValue: T,
  options: MockAdapterOptions = {},
): Promise<T> {
  const delayMs = options.delayMs ?? 120;

  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (options.scenario === 'error') {
        reject(new AppError('NETWORK', 'Mock network error.'));
        return;
      }

      resolve(cloneFixture(options.scenario === 'empty' ? emptyValue : value));
    }, delayMs);
  });
}

export function simulateAction(options: MockAdapterOptions = {}): Promise<void> {
  return simulate(undefined, undefined, options);
}
