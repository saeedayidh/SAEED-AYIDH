// Never print or commit output; contains edit-token hashes only.
import {readFileSync} from 'node:fs';
import {validPath} from './public-links.mjs';
const data=JSON.parse(readFileSync(process.argv[2],'utf8'));
const q=s=>"'"+s.replaceAll("'","''")+"'";
const out=[];
for(const [path,p] of Object.entries(data.profiles)){
 if(!p.editHash)continue;
 if(!validPath(path)||path!==p.path||!/^[a-f0-9]{64}$/.test(p.editHash))throw Error('Invalid edit credential');
 out.push('INSERT INTO smart_edit_credentials(path,edit_hash) VALUES ('+q(path)+','+q(p.editHash)+') ON CONFLICT(path) DO NOTHING;');
}
process.stdout.write(out.join('\n')+'\n');
process.stderr.write('Prepared '+out.length+' existing edit credential(s).\n');
