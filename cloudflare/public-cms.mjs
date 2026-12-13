// Public fields match CMSDataStore; never export submissions or admin records.
export const PUBLIC_FIELDS = Object.freeze([
  'theme','global','navbar','hero','sections','contentFields','news','blog',
  'tools','services','portfolio','pages','media'
]);
export const PUBLIC_FIELD_SET = new Set(PUBLIC_FIELDS);
export function publicSnapshot(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('Invalid CMS snapshot');
  return Object.fromEntries(PUBLIC_FIELDS.filter(k => Object.hasOwn(data,k)).map(k => [k,data[k]]));
}
