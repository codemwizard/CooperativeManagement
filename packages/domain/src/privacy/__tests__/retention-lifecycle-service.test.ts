import { describe, expect, it, vi } from 'vitest';
import { RetentionLifecycleService } from '../retention-lifecycle-service.js';

describe('RetentionLifecycleService', () => {
  it('refuses held records without deleting keys or recording success', async () => {
    const deleteKey = vi.fn();
    const recordShred = vi.fn();
    const service = new RetentionLifecycleService({ deleteKey }, {
      get: async () => ({ id: 'evidence-1', identity_key_ref: 'key-1', disposition: 'eligible', legal_hold: true }),
      recordShred,
    });
    await expect(service.shred('tenant-1','evidence-1','actor-1',new Date())).rejects.toMatchObject({ code: 'LEGAL_HOLD_ACTIVE' });
    expect(deleteKey).not.toHaveBeenCalled();
    expect(recordShred).not.toHaveBeenCalled();
  });

  it('does not record success if key destruction fails and safely retries after durable key deletion', async () => {
    let disposition: 'eligible' | 'shredded' = 'eligible';
    let keyDeleted = false;
    let databaseWriteFailsOnce = true;
    const recordShred = vi.fn(async () => {
      if (databaseWriteFailsOnce) { databaseWriteFailsOnce = false; throw new Error('database unavailable'); }
      disposition = 'shredded';
    });
    const deleteKey = vi.fn(async () => {
      if (!keyDeleted) { keyDeleted = true; return; }
    });
    const service = new RetentionLifecycleService({ deleteKey }, {
      get: async () => ({ id: 'evidence-1', identity_key_ref: 'key-1', disposition, legal_hold: false }),
      recordShred,
    });
    await expect(service.shred('tenant-1','evidence-1','actor-1',new Date())).rejects.toThrow('database unavailable');
    expect(disposition).toBe('eligible');
    await service.shred('tenant-1','evidence-1','actor-1',new Date());
    expect(deleteKey).toHaveBeenCalledTimes(2);
    expect(recordShred).toHaveBeenCalledTimes(2);
  });

  it('leaves the row eligible when key deletion fails', async () => {
    const recordShred = vi.fn();
    const service = new RetentionLifecycleService({ deleteKey: async () => { throw new Error('OpenBao unavailable'); } }, {
      get: async () => ({ id: 'evidence-1', identity_key_ref: 'key-1', disposition: 'eligible', legal_hold: false }),
      recordShred,
    });
    await expect(service.shred('tenant-1','evidence-1','actor-1',new Date())).rejects.toThrow('OpenBao unavailable');
    expect(recordShred).not.toHaveBeenCalled();
  });
});
