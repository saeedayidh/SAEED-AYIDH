// Run on the trusted local machine only. Output contains private data.
// Never commit, upload to a public service, or print the generated SQL in chat.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
export const FILES = Object.freeze(['data.json','saeed-data.json','saeed-cms.json','saeed-analytics.json','saeed-smart-links.json']);
const quoted = text => "'" + text.replaceAll("'", "''") + "'";
const obj = value => value !== null && typeof value === 'object' && !Array.isArray(value);
function insert(table, columns, values) {
  const statement = 'INSERT INTO '+table+' ('+columns.join(',')+') VALUES ('+values.map(quoted).join(',')+');';
  if (Buffer.byteLength(statement) > 80000) throw Error('Restore statement exceeds safe size; split the record first');
  return statement;
}
export function prepareRestore(read) {
  const statements=[];
  let profiles=0, legacyProfiles=0;
  for (const name of FILES) {
    const raw=read(name);
    const parsed=JSON.parse(raw.toString('utf8'));
    if (!obj(parsed)) throw Error('Invalid backup file: '+name);
    statements.push(insert('private_restore_files',['filename','value','sha256'],[name,JSON.stringify(parsed),createHash('sha256').update(raw).digest('hex')]));
    if (name==='saeed-smart-links.json') {
      if (parsed.version!==1 || !obj(parsed.profiles)) throw Error('Invalid smart links backup');
      for (const [path,profile] of Object.entries(parsed.profiles)) {
        // Legacy entries without edit credentials remain in the complete private snapshot.
        // Do not make them editable or expose them through the modern lookup table.
        if (obj(profile) && profile.path===path && path.startsWith('/go/') && path.length<=2000 && !profile.username && !profile.editHash) {
          legacyProfiles++;
          continue;
        }
        if (!obj(profile) || typeof profile.username!=='string' || !/^[\p{L}\p{N}][\p{L}\p{N}_.-]{2,39}$/u.test(profile.username) || path!=='/go/'+encodeURIComponent(profile.username) || profile.path!==path || !/^[a-f0-9]{64}$/.test(profile.editHash||'')) throw Error('Invalid smart link record');
        statements.push(insert('private_smart_links',['path','value'],[path,JSON.stringify(profile)]));
        profiles++;
      }
    }
  }
  return {sql:statements.join('\n')+'\n',files:FILES.length,profiles,legacyProfiles};
}
if (process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const dir=process.argv[2];
  if (!dir) throw Error('Pass the local backup directory');
  const result=prepareRestore(name=>readFileSync(resolve(dir,name)));
  process.stdout.write(result.sql);
  process.stderr.write('Prepared '+result.files+' files; '+result.profiles+' modern links; '+result.legacyProfiles+' legacy links preserved in private snapshot.\n');
}
