/**
 * Returns a copy of a key-to-roles map where `role` is toggled for `key`:
 * added at the end when missing, removed when present. The input is not
 * mutated, so the tabs can hand the whole map to `onChange`.
 *
 * @param data The map, e.g. the permission roles of a state.
 * @param key The permission or group the role is toggled for.
 * @param role The role to add or remove.
 * @returns The new map.
 */
export function toggleRole(
  data: Record<string, string[]>,
  key: string,
  role: string,
): Record<string, string[]> {
  const roles = data[key] ?? [];
  const next = roles.includes(role)
    ? roles.filter((current) => current !== role)
    : [...roles, role];
  return { ...data, [key]: next };
}
