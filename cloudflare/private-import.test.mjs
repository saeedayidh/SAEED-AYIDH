import test from 'node:test';
import assert from 'node:assert/strict';
import {prepareRestore,FILES} from './private-import.mjs';
const files=Object.fromEntries(FILES.map(name=>[name,{}]));
files['saeed-cms.json']={submissions:[{message:"don't publish"}]};
files['saeed-smart-links.json']={version:1,profiles:{'/go/test':{username:'test',path:'/go/test',editHash:'a'.repeat(64)}}};
const read=name=>Buffer.from(JSON.stringify(files[name]));
test('stage preserves all JSON files and hashes without using public tables',()=>{
 const result=prepareRestore(read);
 assert.equal(result.files,5);assert.equal(result.profiles,1);
 assert.match(result.sql,/private_restore_files/);
 assert.match(result.sql,/private_smart_links/);
 assert.ok(result.sql.includes("don''t publish"));
 assert.ok(!result.sql.includes('public_cms'));
 assert.ok(!result.sql.includes('.session-secret'));
 assert.ok(!result.sql.includes('ON CONFLICT'));
});
test('reject malformed backup and oversized rows',()=>{
 assert.throws(()=>prepareRestore(name=>name==='saeed-data.json'?Buffer.from('[]'):read(name)));
 assert.throws(()=>prepareRestore(name=>name==='data.json'?Buffer.from(JSON.stringify({big:'x'.repeat(81000)})):read(name)));
});
test('reject smart link path mismatch',()=>{
 assert.throws(()=>prepareRestore(name=>name==='saeed-smart-links.json'?Buffer.from(JSON.stringify({version:1,profiles:{'/go/wrong':{username:'test',path:'/go/test',editHash:'a'.repeat(64)}}})):read(name)));
});
