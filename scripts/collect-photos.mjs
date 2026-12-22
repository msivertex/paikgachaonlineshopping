import { writeFileSync } from 'node:fs';
const POOLS={kurta:['men panjabi kurta','kurta'],salwar:['salwar kameez'],kurti:['kurti'],sari:['saree'],abaya:['abaya'],blouse:['women blouse'],skirt:['skirt'],dress:['elegant dress','party dress'],hoodie:['hoodie','hooded sweatshirt'],blazer:['blazer'],jacket:['jacket'],jeans:['jeans'],trousers:['trousers'],poloshirt:['polo shirt'],tshirt:['t-shirt','plain tee shirt'],shirt:['formal shirt','men shirt'],runningshoes:['running shoes'],sneakers:['sneakers'],boots:['leather boots'],heels:['high heels'],sandals:['sandals'],shoes:['leather shoes','formal shoes'],backpack:['backpack'],handbag:['handbag'],totebag:['tote bag'],wallet:['leather wallet'],duffelbag:['duffel bag'],laptopbag:['laptop bag'],sunglasses:['sunglasses'],earbuds:['wireless earbuds'],headphones:['headphones'],smartwatch:['smartwatch'],speaker:['bluetooth speaker'],powerbank:['power bank'],keyboard:['computer keyboard'],computermouse:['computer mouse'],charger:['phone charger'],fashion:['fashion clothing'],claypot:['terracotta clay pot'],vegetables:['fresh vegetables'],beverage:['mango juice drink'],seasalt:['sea salt'],pickle:['mango pickle'],honeyjar:['honey jar']};
const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36';
const used=new Set(); const out={};
const add=(pool,u)=>{ if(u&&!used.has(u)){ used.add(u); pool.push(u); } };
const toks=t=>t.toLowerCase().split(/[^a-z]+/).filter(w=>w.length>3);
const matches=(text,term)=>{ const s=(text||'').toLowerCase(); return toks(term).some(w=>s.includes(w))||(term.includes('saree')&&s.includes('sari')); };
async function bing(pool,term){
 for(const first of [1,36,71]){
  if(pool.length>=80) break;
  const url='https://www.bing.com/images/search?q='+encodeURIComponent(term+' product')+'&form=HDRSC2&first='+first;
  const r=await fetch(url,{headers:{'user-agent':UA,'accept-language':'en-US'}});
  const html=await r.text();
  const re=/turl(?:"|&quot;)(?::|&#58;)(?:"|&quot;)(https:[^"&]+(?:&amp;|&)[^" ]*?)(?:"|&quot;)/g;
  let m,c=0;
  while((m=re.exec(html))&&pool.length<85){ const u=m[1].replace(/&amp;/g,'&').replace(/\\u0026/g,'&'); if(u.includes('mm.bing.net')){ add(pool,u); c++; } }
  console.log('bing',term,first,r.status,'found',c,'pool',pool.length);
 }
}
async function fallback(pool,term){
 const h={'user-agent':'PaikgachaPOS/1.0'};
 try{ const j=await (await fetch('https://api.openverse.org/v1/images/?q='+encodeURIComponent(term)+'&page_size=50&license_type=all&filter_dead=false',{headers:h})).json(); (j.results||[]).forEach(x=>{ if(matches(x.title+' '+((x.tags||[]).map(t=>t.name).join(' ')),term)) add(pool,x.url); }); }catch(e){ console.log('openverse err',term,String(e)); }
 try{ const j=await (await fetch('https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch='+encodeURIComponent(term+' filetype:bitmap')+'&gsrnamespace=6&gsrlimit=50&prop=imageinfo&iiprop=url&iiurlwidth=900&format=json',{headers:h})).json(); Object.values(j.query?.pages||{}).forEach(x=>{ if(matches(x.title,term)) add(pool,x.imageinfo?.[0]?.thumburl||x.imageinfo?.[0]?.url); }); }catch(e){ console.log('wikimedia err',term,String(e)); }
 try{ const j=await (await fetch('https://api.flickr.com/services/feeds/photos_public.gne?tags='+encodeURIComponent(term.replace(/ /g,','))+'&tagmode=all&format=json&nojsoncallback=1',{headers:h})).json(); (j.items||[]).forEach(x=>{ if(matches(x.title+' '+x.tags,term)) add(pool,x.media?.m?.replace('_m.','_b.')); }); }catch(e){ console.log('flickr err',term,String(e)); }
}
for(const [key,terms] of Object.entries(POOLS)){
 const pool=[];
 for(const term of terms){ try{ await bing(pool,term); }catch(e){ console.log('bing err',term,String(e)); } if(pool.length<45){ await fallback(pool,term); } }
 out[key]=pool.slice(0,90); console.log(key,out[key].length);
}
console.log('TOTAL distinct',used.size);
writeFileSync('src/data/photoPools.json',JSON.stringify(out,null,1));
