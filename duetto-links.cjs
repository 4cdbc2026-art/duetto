const fs = require('node:fs');
const path = require('node:path');
const root = process.cwd();
const apply = process.argv.includes('--apply');
if (!fs.existsSync(path.join(root,'index.html')) || !fs.existsSync(path.join(root,'blog')) || !fs.existsSync(path.join(root,'products'))) { console.error('Run in DUETTO project root.'); process.exit(1); }
const base = 'https://duettostore.github.io/duetto/';
const dirs = ['', 'blog', 'products'];
const pages = dirs.flatMap(d=>fs.readdirSync(path.join(root,d),{withFileTypes:true}).filter(e=>e.isFile() && /\.html$/i.test(e.name) && !/^google[\da-f]+\.html$/i.test(e.name)).map(e=>[d,e.name].filter(Boolean).join('/')));
const exists = p => { try { const f=path.resolve(root,p); if(f!==root&&!f.startsWith(root+path.sep))return false; const s=fs.statSync(f); return s.isFile() || (s.isDirectory()&&fs.existsSync(path.join(f,'index.html'))); } catch {return false;} };
let fixes=[], issues=[], changes=[];
for(const file of pages){
 const full=path.join(root,file), orig=fs.readFileSync(full,'utf8');
 // Only quoted href/src attributes in opening tags; skip script/style bodies and comments.
 const next=orig.replace(/<!--[\s\S]*?-->|<(script|style)\b(?:"[^"]*"|'[^']*'|[^'">])*?>[\s\S]*?<\/\1\s*>|<[a-z][\w:-]*\b(?:"[^"]*"|'[^']*'|[^'">])*?>/gi,(tag,block)=>{
 if(tag.startsWith('<!--'))return tag;
 const opening=block?tag.slice(0,tag.indexOf('>')+1):tag;
 const updated=opening.replace(/(\s(?:href|src)\s*=\s*)(["'])(.*?)\2/gi,(whole,prefix,q,value)=>{
 if(!value||/^(?:#|\?|\/\/|[a-z][\w+.-]*:)/i.test(value)&&!value.startsWith(base))return whole;
 if(/&(?:amp|quot|#)/i.test(value))return whole;
 let url; try{url=new URL(value,base+file);}catch{return whole;}
 if(!url.href.startsWith(base))return whole;
 let local;try{local=decodeURIComponent(url.pathname.slice('/duetto/'.length));}catch{return whole;}
 if(exists(local))return whole;
 // Only unambiguous root-relative fallback for broken relative paths in nested pages.
 const raw=value.split(/[?#]/)[0];
 if(file.includes('/') && /^(?:[\w.-]+\/)*[\w.-]+\.[a-z0-9]+$/i.test(raw) && !raw.split('/').includes('..') && exists(raw)){
 const fixed=path.posix.relative(path.posix.dirname(file),raw)+url.search+url.hash;
 fixes.push(`${file}: ${value} -> ${fixed}`);return prefix+q+fixed+q;
 }
 issues.push(`${file}: ${value} (resolved: ${local})`);return whole;
 });return updated+tag.slice(opening.length);
 });
 if(next!==orig)changes.push({file,orig,next});
}
const report=['DUETTO LINK AUDIT',`Mode: ${apply?'APPLY':'PREVIEW'}`,`HTML pages: ${pages.length}`,`Files with proposed changes: ${changes.length}`,`Fixable attributes: ${fixes.length}`,`Unresolved attributes: ${issues.length}`,'','FIXES',...fixes,'','UNRESOLVED - review manually',...issues,'','Scope: quoted static HTML href/src only; not JavaScript-generated links, external URLs, CSS URLs, fragments or live HTTP status.'].join('\n');
const reportPath=path.join(path.dirname(root),'DUETTO_LINK_REPORT.txt');fs.writeFileSync(reportPath,report,'utf8');
if(apply&&changes.length){const backup=fs.mkdtempSync(path.join(path.dirname(root),'DUETTO_LINK_BACKUP_'));for(const c of changes){const dest=path.join(backup,c.file);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,c.orig,'utf8');}for(const c of changes)fs.writeFileSync(path.join(root,c.file),c.next,'utf8');console.log('Backup:',backup);}
console.log(report.split('\n').slice(0,6).join('\n'));console.log('Report:',reportPath);if(!apply)console.log('Preview only. Run node duetto-links.cjs --apply after reviewing report.');
