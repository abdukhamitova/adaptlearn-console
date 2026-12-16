import { describe, it, expect } from 'vitest';
import reducer, { changeStatus, subjectFilterChanged } from './contentSlice';

describe('contentSlice', () => {
  it('upserts a unit when a status change succeeds', () => {
    let state = reducer(undefined, { type: '@@init' });
    state = reducer(state, changeStatus.fulfilled({ id: 'c1', title: 'Fractions', status: 'published' }, 'req', { id: 'c1', to: 'published' }));
    expect(state.entities.c1.status).toBe('published');
    expect(state.mutation.status).toBe('succeeded');
  });

  it('stores an error message when a request fails', () => {
    let state = reducer(undefined, { type: '@@init' });
    state = reducer(state, changeStatus.rejected(new Error('Server down'), 'req', { id: 'c1', to: 'review' }));
    expect(state.mutation).toEqual({ status: 'failed', error: 'Server down' });
  });

  it('changes the subject filter', () => {
    const state = reducer(undefined, subjectFilterChanged('Mathematics'));
    expect(state.filter.subject).toBe('Mathematics');
  });
});
