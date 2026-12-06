// Usage: node cloudflare/export-public-cms.mjs /private/path/cms.json > /private/path/public-cms.sql
// Run locally; never commit either the original JSON or the generated SQL.
import {readFileSync} from 'node:fs';
import {publicSnapshot} from './public-cms.mjs';
const source=process.argv[2];
if(!source) throw new Error('Provide a private CMS backup path');
const snapshot=publicSnapshot(JSON.parse(readFileSync(source,'utf8')));
const quote=s=>"'"+s.replaceAll("'","''")+"'";
const rows=Object.entries(snapshot).map(([key,value])=>{
  const serialized=JSON.stringify(value);
  const statement='INSERT INTO public_cms(field,value) VALUES ('+quote(key)+','+quote(serialized)+');';
  if(Buffer.byteLength(statement)>90000) throw new Error('Field '+key+' exceeds safe SQL statement size; split migration before importing');
  return statement;
});
if(!rows.length) throw new Error('No supported public fields');
process.stdout.write(['DELETE FROM public_cms;',...rows,''].join('\n'));
