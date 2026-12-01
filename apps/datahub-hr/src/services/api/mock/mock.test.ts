import { queryCollection } from '@/services/api/mock/collection';
import { failNextRequest, setMockConfig } from '@/services/api/mock/mockConfig';
import { mockRequest } from '@/services/api/mock/mockRequest';
import { createMockStore } from '@/services/api/mock/store';
import { ApiError, isRetryable } from '@/services/api/types';
import { onUnauthorized } from '@/services/auth/credentials';
import { requestAs } from '@/test/auth';

interface Row {
  id: string;
  name: string;
  status: 'pending' | 'approved' | 'rejected';
}

const ROWS: Row[] = [
  { id: 'r-1', name: 'Alpha Test', status: 'pending' },
  { id: 'r-2', name: 'Bravo Sample', status: 'approved' },
  { id: 'r-3', name: 'Charlie Demo', status: 'pending' },
];

describe('queryCollection', () => {
  it('searches, filters, sorts and paginates (1-based)', () => {
    const page = queryCollection<Row, Pick<Row, 'status'>>(ROWS, {
      page: 2,
      pageSize: 1,
      sortBy: 'name',
      sortDirection: 'desc',
      filters: { status: 'pending' },
    });
    expect(page).toMatchObject({ total: 2, totalPages: 2, items: [{ id: 'r-1' }] });
    expect(queryCollection(ROWS, { page: 1, pageSize: 10, search: 'DEMO' }, { searchFields: ['name'] }).items).toHaveLength(1);
  });
});

describe('createMockStore', () => {
  it('creates, updates, removes and resets without touching the seed', () => {
    const store = createMockStore(ROWS, 'r');
    const created = store.create({ name: 'New', status: 'pending' });
    store.update(created.id, { name: 'Renamed' });
    expect(store.get(created.id).name).toBe('Renamed');
    store.remove(created.id);
    store.reset();
    expect(store.all()).toEqual(ROWS);
    expect(() => store.get('missing')).toThrow(ApiError);
  });

  it('allows a workflow transition only from the right state', () => {
    const store = createMockStore(ROWS, 'r');
    const isPending = (r: Row) => r.status === 'pending';
    expect(store.transition('r-1', isPending, { status: 'approved' }).status).toBe('approved');
    expect(() => store.transition('r-1', isPending, { status: 'rejected' })).toThrow(/cannot change/);
  });
});

describe('mockRequest', () => {
  beforeEach(() => requestAs());

  it('returns a copy so callers cannot change the stored data', async () => {
    const source = { list: [1] };
    const result = await mockRequest(() => source);
    result.list.push(2);
    expect(source.list).toEqual([1]);
  });

  it('fails the next request with the queued code, then succeeds', async () => {
    failNextRequest('FORBIDDEN');
    await expect(mockRequest(() => 'ok')).rejects.toMatchObject({ code: 'FORBIDDEN', status: 403 });
    await expect(mockRequest(() => 'ok')).resolves.toBe('ok');
  });

  it('simulates server failures', async () => {
    setMockConfig({ failureRate: 1 });
    await expect(mockRequest(() => 'ok')).rejects.toMatchObject({ code: 'SERVER' });
  });

  it('can be cancelled while waiting', async () => {
    setMockConfig({ delayMs: { min: 1000, max: 1000 } });
    const controller = new AbortController();
    const pending = mockRequest(() => 'late', { signal: controller.signal });
    controller.abort();
    await expect(pending).rejects.toMatchObject({ name: 'AbortError' });
  });
});

describe('mockRequest authorization', () => {
  it('refuses a request without a token', async () => {
    await expect(mockRequest(() => 'ok')).rejects.toMatchObject({ code: 'UNAUTHORIZED' });
  });

  it('rejects an expired token and reports it', async () => {
    const listener = jest.fn();
    const unsubscribe = onUnauthorized(listener);
    requestAs({ expiresIn: -1 });
    await expect(mockRequest(() => 'ok')).rejects.toMatchObject({ code: 'UNAUTHORIZED' });
    expect(listener).toHaveBeenCalledTimes(1);
    unsubscribe();
  });

  it('requires one of the permissions, and identifies the caller from the token', async () => {
    requestAs({ sub: 'usr-9', permission: ['hr.leave.view.own'] });
    await expect(mockRequest(() => 'ok', { requires: ['hr.attendance.view.own'] })).rejects.toMatchObject({ code: 'FORBIDDEN' });
    await expect(mockRequest((c) => c.userId, { requires: ['hr.leave.view.own'] })).resolves.toBe('usr-9');
  });
});

describe('retry policy', () => {
  it('retries network and server errors only', () => {
    expect(isRetryable(new ApiError('NETWORK'))).toBe(true);
    expect(isRetryable(new ApiError('SERVER'))).toBe(true);
    expect(isRetryable(new ApiError('NOT_FOUND'))).toBe(false);
    expect(isRetryable(new ApiError('VALIDATION'))).toBe(false);
  });
});
