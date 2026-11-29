import { describe, expect, it } from 'vitest';
import { DONATION, isValidTronAddress } from '../electron/shared/donate';

describe('donation config', () => {
  it('holds a well formed TRC20 address', () => {
    expect(DONATION.address.startsWith('T')).toBe(true);
    expect(DONATION.address).toHaveLength(34);
    expect(isValidTronAddress(DONATION.address)).toBe(true);
  });

  it('rejects malformed addresses', () => {
    expect(isValidTronAddress('')).toBe(false);
    expect(isValidTronAddress('not-an-address')).toBe(false);
    expect(isValidTronAddress('TPsD3JMST4i1Nnr3bYdQxya3EhBgiZTnnX')).toBe(false);
    expect(isValidTronAddress(DONATION.address.slice(0, 33) + '1')).toBe(false);
  });

  it('points the explorer at the same address', () => {
    expect(DONATION.explorer).toContain(DONATION.address);
  });
});
