const fs=require('node:fs'), path=require('node:path');
const BASE='https://4cdbc2026-art.github.io/duetto/';
const read=f=>fs.existsSync(f)?fs.readFileSync(f,'utf8'):'';
if(!read('index.html').includes('DUETTO')||!read('CSS/layout.css')) throw Error('Run in DUETTO root after layout upgrade.');
const apply=process.argv.includes('--apply');
const utility=new Set(['cart.html','checkout.html','wishlist.html','404.html']);
const files=[...fs.readdirSync('.').filter(x=>x.endsWith('.html')),...['products','blog'].flatMap(d=>fs.existsSync(d)?fs.readdirSync(d).filter(x=>x.endsWith('.html')).map(x=>d+'/'+x):[])].sort();
const esc=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const attr=(t,n)=>{const m=t.match(new RegExp('\\s'+n+'\\s*=\\s*(["\'])(.*?)\\1','i'));return m?m[2]:null};
const stage=new Map(), urls=[], report=['DUETTO SEO audit (static HTML only)','Base: '+BASE,''];
const titles=new Map();
const favicon='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="10" fill="#111"/><text x="32" y="45" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-size="42" fill="#f7f4ef">D</text></svg>';
if(!fs.existsSync('favicon.svg'))stage.set('favicon.svg',favicon);
for(const f of files){let s=read(f);if(!/<head\b[^>]*>[\s\S]*?<\/head>/i.test(s)||!/<body\b/i.test(s)){report.push(f+': skipped (empty or verification file)');continue;}
const prefix=f.includes('/')?'../':'';const url=BASE+(f==='index.html'?'':f);let h=s.match(/<head\b[^>]*>[\s\S]*?<\/head>/i)[0];
function insert(t){h=h.replace(/<\/head>/i,()=>t+'\n</head>')}
function meta(n,v){const tags=h.match(/<meta\b[^>]*>/gi)||[];const matching=tags.filter(t=>(attr(t,'name')||'').toLowerCase()===n);if(matching.length){h=h.replace(matching[0],`<meta name="${n}" content="${esc(v)}">`);for(const t of matching.slice(1))h=h.replace(t,'');}else insert(`<meta name="${n}" content="${esc(v)}">`)}
const canonical=(h.match(/<link\b[^>]*>/gi)||[]).filter(t=>(attr(t,'rel')||'').toLowerCase()==='canonical');
if(!utility.has(f)){for(const t of canonical)h=h.replace(t,'');insert(`<link rel="canonical" href="${esc(url)}">`)}
if(utility.has(f))meta('robots','noindex,follow');
if(f==='index.html'||f==='collection.html'){const title=f==='index.html'?'DUETTO | Áo đôi cá nhân hóa và thời trang streetwear':'Cửa hàng áo đôi DUETTO | T-shirt, Hoodie, Longsleeve, Sweater';const desc=f==='index.html'?'Khám phá thời trang đôi DUETTO: áo thun, hoodie, longsleeve và sweater phong cách boxy oversized. Two Souls, One Vibe.':'Khám phá các mẫu áo đôi DUETTO theo danh mục T-shirt, Hoodie, Longsleeve và Sweater. Chọn phong cách và kích thước phù hợp.';if(/<title>[\s\S]*?<\/title>/i.test(h))h=h.replace(/<title>[\s\S]*?<\/title>/i,`<title>${title}</title>`);else insert(`<title>${title}</title>`);meta('description',desc);}
if(!(h.match(/<link\b[^>]*>/gi)||[]).some(t=>/\bicon\b/i.test(attr(t,'rel')||'')))insert(`<link rel="icon" type="image/svg+xml" href="${prefix}favicon.svg">`);
s=s.replace(/<head\b[^>]*>[\s\S]*?<\/head>/i,()=>h);if(s!==read(f))stage.set(f,s);
const title=(h.match(/<title>([\s\S]*?)<\/title>/i)||[])[1]||'';if(title){if(titles.has(title))report.push(f+': duplicate title with '+titles.get(title));else titles.set(title,f)}else report.push(f+': missing title');
if(!(h.match(/<meta\b[^>]*>/gi)||[]).some(t=>attr(t,'name')==='description'&&attr(t,'content')))report.push(f+': missing meta description');
const noindex=(h.match(/<meta\b[^>]*>/gi)||[]).some(t=>attr(t,'name')==='robots'&&/noindex/i.test(attr(t,'content')||''));if(!noindex&&!utility.has(f))urls.push(url);
const body=s.replace(/<script\b[^]*?<\/script>/gi,'').replace(/<!--[\s\S]*?-->/g,'');const h1=(body.match(/<h1\b/gi)||[]).length;if(h1!==1)report.push(f+': H1 count '+h1+' (manual review, hidden sections may affect count)');
for(const t of body.match(/<img\b[^>]*>/gi)||[]){const src=attr(t,'src');if(attr(t,'alt')===null)report.push(f+': missing alt: '+src);if(src&&!/^(https?:|data:|\/\/|#)/i.test(src)){const p=path.resolve(path.dirname(f),src.split(/[?#]/)[0]);if(!fs.existsSync(p))report.push(f+': missing image '+src);}}
for(const t of body.match(/<a\b[^>]*>/gi)||[]){const href=attr(t,'href');if(!href||/^(https?:|mailto:|tel:|javascript:|#|\/\/)/i.test(href))continue;const target=href.split(/[?#]/)[0];if(!target)continue;const p=target.startsWith('/duetto/')?target.slice(8):path.join(path.dirname(f),target);if(!fs.existsSync(p)||(/\.html$/i.test(p)&&!read(p).trim()))report.push(f+': missing/empty link '+href);}
}
stage.set('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+[...new Set(urls)].map(u=>'  <url><loc>'+esc(u)+'</loc></url>').join('\n')+'\n</urlset>\n');
report.push('',`Indexable candidates: ${urls.length}`,`Planned files: ${stage.size}`,'No image bytes changed. JS-rendered links and runtime behavior not audited.');
const out=path.resolve('..','DUETTO_SEO_REPORT.txt');fs.writeFileSync(out,report.join('\n'));console.log('Report: '+out);console.log('Planned changes: '+stage.size+'; sitemap URLs: '+urls.length);
if(!apply){console.log('PREVIEW only. Run node duetto-seo.cjs --apply to write changes.');process.exit(0)}
const backup=path.resolve('..','DUETTO_SEO_BACKUP_'+Date.now());for(const [f] of stage)if(fs.existsSync(f)){const dest=path.join(backup,f);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(f,dest)}for(const [f,s] of stage){fs.writeFileSync(f,s);console.log('Updated '+f)}console.log('DONE. Backup: '+backup+'; IMG untouched.');
