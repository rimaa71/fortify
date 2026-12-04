import { describe, expect, it } from 'vitest';
import {
  DONATION,
  DONATION_GROUPS,
  explorerUrl,
  isValidBtcAddress,
  isValidEvmAddress,
  isValidTronAddress,
} from '../electron/shared/donate';

describe('donation config', () => {
  it('uses the addresses from the donation source file', () => {
    expect(DONATION.address).toBe('0xC86319b8E0aEF291e1Fe632EF7dA51aD6c2dF14B');
    expect(DONATION_GROUPS.find((group) => group.id === 'evm')?.address).toBe(DONATION.address);
    expect(DONATION_GROUPS.find((group) => group.id === 'tron')?.address).toBe(
      'TPZXhShtqrxmXQHTNAVHi4HHjyPFfV3fbM',
    );
    expect(DONATION_GROUPS.find((group) => group.id === 'btc')?.address).toBe(
      '1LerXUrjsLGqKESBCJ8oCbybB4xbEbM8L9',
    );
  });

  it('holds well formed addresses for every network', () => {
    expect(isValidEvmAddress(DONATION.address)).toBe(true);
    expect(isValidTronAddress(DONATION_GROUPS[1].address)).toBe(true);
    expect(isValidBtcAddress(DONATION_GROUPS[2].address)).toBe(true);
  });

  it('covers BEP20, ERC20, Arbitrum, Optimism, TRC20 and BTC', () => {
    const ids = DONATION_GROUPS.flatMap((group) => group.networks.map((network) => network.id));
    for (const id of ['bsc', 'eth', 'arbitrum', 'optimism', 'trc20', 'bitcoin']) {
      expect(ids).toContain(id);
    }
  });

  it('rejects malformed addresses', () => {
    expect(isValidTronAddress('')).toBe(false);
    expect(isValidTronAddress('not-an-address')).toBe(false);
    expect(isValidTronAddress('TPsD3JMST4i1Nnr3bYdQxya3EhBgiZTnnX')).toBe(false);
    expect(isValidTronAddress(DONATION_GROUPS[1].address.slice(0, 33) + '1')).toBe(false);
    expect(isValidEvmAddress('0x123')).toBe(false);
    expect(isValidBtcAddress('not-an-address')).toBe(false);
  });

  it('builds explorer links that contain the address', () => {
    expect(DONATION.explorer).toContain(DONATION.address);
    expect(explorerUrl(DONATION_GROUPS[1].networks[0].explorer, DONATION_GROUPS[1].address)).toContain(
      DONATION_GROUPS[1].address,
    );
  });
});
