import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const {values}=parseArgs({options:{
  port:{type:'string',default:process.env.PORT||'4322'},
  host:{type:'string',default:'127.0.0.1'}
}});
const port=Number(values.port);
if(!Number.isInteger(port)||port<1||port>65535)throw new Error('Choose a preview port between 1 and 65,535.');
const entry=new URL('../dist-server/start.mjs',import.meta.url);
if(!existsSync(fileURLToPath(entry)))throw new Error('Run npm run build before starting the preview.');
process.env.PORT=String(port);
process.env.HOST=values.host;
// Preview the same server and API that production uses, with a local-only default host.
await import(entry.href);
