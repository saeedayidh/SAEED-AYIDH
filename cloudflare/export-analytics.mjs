import {readFileSync} from 'node:fs';
const data=JSON.parse(readFileSync(process.argv[2],'utf8'));
if(!Number.isSafeInteger(data.visits)||data.visits<0)throw Error('Invalid historical visit count');
process.stdout.write('UPDATE visitor_stats SET visits=visits+'+data.visits+', imported=1 WHERE id=1 AND imported=0;\n');
process.stderr.write('Prepared historical visit count.\n');
