import {readFileSync} from 'node:fs';
import {publicLink} from './public-links.mjs';
const input=JSON.parse(readFileSync(process.argv[2],'utf8'));
if(input.version!==1||!input.profiles||typeof input.profiles!=='object'||Array.isArray(input.profiles))throw Error('Invalid snapshot');
const q=s=>"'"+s.replaceAll("'","''")+"'";
const statements=[];
let empty=0;
for(const [path,profile] of Object.entries(input.profiles)){
 const projected=publicLink(path,profile);
 if(!projected.accounts.length)empty++;
 statements.push('INSERT INTO public_smart_links(path,value) VALUES ('+q(path)+','+q(JSON.stringify(projected))+') ON CONFLICT(path) DO UPDATE SET value=excluded.value;');
}
process.stdout.write(statements.join('\n')+'\n');
process.stderr.write('Prepared '+statements.length+' public links; '+empty+' need account compatibility review.\n');
