import fs from 'node:fs';
import vm from 'node:vm';
const html=fs.readFileSync('dist/index.html','utf8');
if (!html.includes('누적 </span>') || !html.includes('<strong>11억</strong>') || !html.includes('2기 신청')) throw Error('Content check failed');
for (const match of html.matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/g)) {
  if (!match[1]?.includes('text/plain')) new vm.Script(match[2]);
}
new vm.Script(fs.readFileSync('dist/application.js','utf8'));
for (const match of html.matchAll(/(?:src|href)="(\/assets\/[^\"]+)"/g)) if(!fs.existsSync('dist'+match[1])) throw Error('Missing asset');
console.log('Page content, scripts, and assets verified');
