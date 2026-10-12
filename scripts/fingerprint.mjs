import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
const dir = path.resolve('dist'), visited = new Map();
const hash = text => createHash('sha256').update(text).digest('hex').slice(0,10);
async function moduleFile(name) {
  if(visited.has(name))return visited.get(name);
  let source=await readFile(path.join(dir,name),'utf8');
  const imports=[...source.matchAll(/from\s+['"]\.\/([^'"]+)['"]/g)];
  for(const match of imports){const imported=match[1].split('?')[0];if(imported.startsWith('vendor/'))continue;const file=await moduleFile(imported);source=source.replaceAll(`./${match[1]}`,`./${file}`);}
  const extension=path.extname(name),output=name.slice(0,-extension.length)+'.'+hash(source)+extension;
  await writeFile(path.join(dir,output),source);visited.set(name,output);return output;
}
const entry=await moduleFile('scene-v2.js'),css=await readFile(path.join(dir,'style.css'),'utf8'),cssFile=`style.${hash(css)}.css`;
await writeFile(path.join(dir,cssFile),css);
let html=await readFile(path.join(dir,'index.html'),'utf8');
html=html.replace(/src="scene-v2[^" ]*"/,`src="${entry}"`).replace(/href="style[^" ]*\.css(?:\?[^" ]*)?"/,`href="${cssFile}"`);
await writeFile(path.join(dir,'index.html'),html);
console.log(JSON.stringify({entry,stylesheet:cssFile,modules:visited.size}));
