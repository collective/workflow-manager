import { toggleRole } from './toggleRole';

describe('toggleRole', () => {
  it('adds a role that is missing, at the end', () => {
    expect(toggleRole({ View: ['Anonymous'] }, 'View', 'Editor')).toEqual({
      View: ['Anonymous', 'Editor'],
    });
  });

  it('removes a role that is present', () => {
    expect(
      toggleRole({ View: ['Anonymous', 'Editor'] }, 'View', 'Anonymous'),
    ).toEqual({ View: ['Editor'] });
  });

  it('creates the key when the map has none for it', () => {
    expect(toggleRole({}, 'Modify', 'Reviewer')).toEqual({
      Modify: ['Reviewer'],
    });
  });

  it('does not mutate the map it was given', () => {
    const data = { View: ['Anonymous'] };
    toggleRole(data, 'View', 'Anonymous');
    expect(data).toEqual({ View: ['Anonymous'] });
  });
});
