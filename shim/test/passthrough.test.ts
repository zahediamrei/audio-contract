// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { installShim } from '../src/index.js';

describe('running inside Operatour', () => {
  it('stands down when the real host has already installed the contract', async () => {
    // The whole point of the shim: the same file runs on a laptop and on stage.
    // On stage it must not touch the contract the host is writing to.
    const host = { contractVersion: '1.0.0', host: { name: 'operatour', version: '0.1.0' } };
    Object.defineProperty(globalThis, 'operatour', { value: host, configurable: true });

    let created = false;
    const handle = await installShim({
      source: {
        kind: 'custom',
        create: () => {
          created = true;
          return { sampleRate: 48_000, read: () => {}, close: () => {} };
        },
      },
      schedule: () => {
        throw new Error('the shim must not schedule frames inside Operatour');
      },
    });

    expect(handle.passthrough).toBe(true);
    expect(handle.operatour).toBe(host);
    expect(created).toBe(false);
    expect(() => handle.stop()).not.toThrow();
  });
});
