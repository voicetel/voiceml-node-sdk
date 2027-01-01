import { describe, expect, it } from 'vitest';

import { deref, loadSpec, specOps } from './contract/spec.js';

describe('OpenAPI 0.9.24 Balance correction', () => {
  it('documents live carrier values and the fallback stubs', () => {
    const operation = specOps().find((op) => op.operationId === 'balance.fetch');
    const schema = deref(loadSpec(), operation?.responseSchema ?? undefined);

    expect(schema?.properties?.balance?.description).toBe(
      'The balance of the Account, in units specified by the currency. Live from carrier billing when the billing bridge answers; otherwise the fallback stub value 0.00.',
    );
    expect(schema?.properties?.currency?.description).toBe(
      'The units of currency for the account balance. Live from carrier billing when the billing bridge answers; otherwise the fallback stub value USD.',
    );
  });
});
