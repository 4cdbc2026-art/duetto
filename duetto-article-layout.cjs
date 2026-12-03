const fs = require('node:fs');
const path = require('node:path');
const root = process.cwd(), apply = process.argv.includes('--apply');
const read = p => fs.readFileSync(path.join(root,p),'utf8');
const exists = p => fs.existsSync(path.join(root,p));
if (!['index.html','blog.html','CSS/blog.css','blog/ao-boxy-fit-la-gi.html','collection.html'].every(exists)) { console.error('Run in DUETTO project root.'); process.exit(1); }
const changes=[], warnings=[]; let articles=0, links=0;
function add(file,old,next){if(old!==next)changes.push({file,old,next});}
for(const dir of ['blog','products']){
 if(!exists(dir))continue;
 for(const name of fs.readdirSync(path.join(root,dir)).filter(n=>n.endsWith('.html'))){
  const file=dir+'/'+name, old=read(file);
  // Only fix known shop menu target, preserving HTML entities and filter parameters.
  let next=old.replace(/<a\b(?:"[^"]*"|'[^']*'|[^'">])*?>/gi,tag=>tag.replace(/(\shref\s*=\s*)(["'])collection\.html(?=#|\?|\2)/gi,(_,p,q)=>{links++;return p+q+'../collection.html';}));
  if(dir==='blog'){
   const re=/<article\b[^>]*class="[^"]*\bdb-article\b[^"]*"[^>]*>[\s\S]*?<\/article>/gi;
   const matches=[...next.matchAll(re)];
   if(matches.length!==1){warnings.push(file+': unexpected article structure; article unchanged');}
   else {
    const a=matches[0][0];
    if(!/<h1\b/i.test(a)||!/<nav\b[^>]*class="[^"]*db-toc/i.test(a)){warnings.push(file+': missing H1 or TOC; article unchanged');}
    else {articles++; let b=a.replace(/<article\b([^>]*?)>/i,(m,attrs)=>/\bdata-duetto-article\s*=/.test(attrs)?m:'<article'+attrs+' data-duetto-article="v3">');
     b=b.replace(/<nav\b([^>]*class="[^"]*db-toc[^"]*"[^>]*?)>/i,(m,attrs)=>/\bdata-duetto-toc\s*=/.test(attrs)?m:'<nav'+attrs+' data-duetto-toc="true">');
     next=next.replace(a,()=>b);
    }
   }
  }
  add(file,old,next);
 }
}
const cssFile='CSS/blog.css', css=read(cssFile);
const extra=`\n/* DUETTO ARTICLE V3 START */\n.db-article {overflow-wrap: anywhere; min-width: 0;}\n.db-article[data-duetto-article] h1 {line-height:1.15; margin-bottom:16px; overflow-wrap:anywhere;}\n.db-article[data-duetto-article] p {line-height:1.85; margin:0 0 16px;}\n.db-article[data-duetto-article] h2 {line-height:1.25; margin:12px 0 16px;}\n.db-article[data-duetto-article] h3 {font-size:clamp(19px,2.5vw,24px); line-height:1.35; margin:20px 0 10px;}\n.db-article[data-duetto-article] .db-cover {display:block; margin:20px 0 24px;}\n.db-article[data-duetto-article] .db-toc {margin:24px 0; border:1px solid #ded8ce;}\n.db-article[data-duetto-article] .db-toc ol {padding-inline-start:24px; margin:12px 0 0;}\n.db-article[data-duetto-article] .db-toc li {margin:8px 0;}\n.db-article[data-duetto-article] a:not(.dc-btn) {text-decoration:underline; text-underline-offset:3px;}\n.db-article[data-duetto-article] a:focus-visible {outline:2px solid currentColor; outline-offset:4px;}\n.db-article[data-duetto-article] section[id], .db-article[data-duetto-article] h3[id] {scroll-margin-top:140px;}\n.db-article[data-duetto-article] strong {font-weight:700;}\n.db-article[data-duetto-article] em {font-style:italic;}\n.db-article[data-duetto-article] u {text-underline-offset:3px;}\n.db-article[data-duetto-article] figure {margin:24px 0;}\n.db-article[data-duetto-article] figure img {display:block; max-width:100%; height:auto; margin:auto;}\n.db-article[data-duetto-article] figcaption {font-size:14px; line-height:1.5; text-align:center; margin-top:8px;}\n.db-article[data-duetto-article] section ul, .db-article[data-duetto-article] section ol {padding-inline-start:24px; line-height:1.8; margin:12px 0;}\n@media(max-width:600px){.db-article[data-duetto-article] h2{font-size:25px;} .db-article[data-duetto-article] .db-toc{padding:16px;} .db-article[data-duetto-article] section{padding:12px 0;}}\n/* DUETTO ARTICLE V3 END */\n`;
add(cssFile,css,css.includes('/* DUETTO ARTICLE V3 START */')?css:css+extra);
const report=['DUETTO ARTICLE LAYOUT V3','Mode: '+(apply?'APPLY':'PREVIEW'),'Articles matched: '+articles,'Shop menu links fixed/proposed: '+links,'Files changed/proposed: '+changes.length,'Warnings: '+warnings.length,...warnings,'','Files:',...changes.map(c=>c.file)].join('\n');
const reportPath=path.join(path.dirname(root),'DUETTO_ARTICLE_LAYOUT_REPORT.txt');
if(apply&&changes.length){const backup=fs.mkdtempSync(path.join(path.dirname(root),'DUETTO_ARTICLE_LAYOUT_BACKUP_')); for(const c of changes){const target=path.join(backup,c.file);fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,c.old,'utf8');} for(const c of changes)fs.writeFileSync(path.join(root,c.file),c.next,'utf8');console.log('Backup:',backup);}
fs.writeFileSync(reportPath,report,'utf8');console.log(report);console.log('Report:',reportPath);if(!apply)console.log('Preview only. Run with --apply after review.');
