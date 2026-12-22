import { writeFileSync } from 'node:fs';
const POOLS={kurta:['men panjabi kurta','kurta men'],salwar:['salwar kameez'],kurti:['kurti women'],sari:['saree women'],abaya:['abaya women'],blouse:['women blouse top'],skirt:['women skirt'],dress:['elegant dress women','party dress'],hoodie:['hoodie sweatshirt'],blazer:['men blazer'],jacket:['denim jacket'],jeans:['jeans pants'],trousers:['formal trousers men'],poloshirt:['polo shirt men'],tshirt:['t-shirt men','plain t-shirt'],shirt:['formal shirt men','casual shirt men'],runningshoes:['running shoes'],sneakers:['sneakers shoes'],boots:['leather boots shoes'],heels:['high heel shoes women'],sandals:['sandals shoes'],shoes:['leather formal shoes','oxford shoes men'],backpack:['backpack bag'],handbag:['handbag women'],totebag:['tote bag'],wallet:['leather wallet'],duffelbag:['duffel bag'],laptopbag:['laptop bag'],sunglasses:['sunglasses'],earbuds:['wireless earbuds'],headphones:['headphones'],smartwatch:['smartwatch'],speaker:['bluetooth speaker'],powerbank:['power bank'],keyboard:['computer keyboard'],computermouse:['computer mouse'],charger:['phone charger adapter'],fashion:['women fashion top'],claypot:['terracotta clay pot'],vegetables:['fresh vegetables'],beverage:['mango juice drink'],seasalt:['sea salt'],pickle:['mango pickle'],honeyjar:['honey jar']};
const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36';
const used=new Set(); const out={};
const add=(pool,u)=>{ if(u&&!used.has(u)){ used.add(u); pool.push(u); } };
const SYN={saree:['sari'],panjabi:['kurta'],heels:['heel'],shoes:['shoe'],bag:['backpack','handbag','tote','duffel'],top:['blouse','kurti'],sweatshirt:['hoodie'],pants:['jeans','trousers']};
const hit=(s,w)=>s.includes(w)||(SYN[w]||[]).some(x=>s.includes(x));
const matches=(text,term)=>{ const s=(text||'').toLowerCase(); const t=term.toLowerCase(); if(t.includes(' men')&&/(women|woman|girl|dress|skirt|heels)/.test(s)) return false; if(t.includes('women')&&/(\bmen\b|mens|boys)/.test(s)) return false; const ws=t.split(/[^a-z-]+/).filter(w=>w.length>3&&w!=='women'); if(!ws.length) return false; const head=ws[ws.length-1]; if(!hit(s,head)) return false; return ws.length<2||ws.slice(0,-1).some(w=>hit(s,w)); };
const dec=s=>s.replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/\\u0026/g,'&');
async function bing(pool,term){
 for(const first of [1,36,71]){
  if(pool.length>=65) break;
  const url='https://www.bing.com/images/search?q='+encodeURIComponent('"'+term+'" product')+'&form=HDRSC2&first='+first;
  const r=await fetch(url,{headers:{'user-agent':UA,'accept-language':'en-US'}});
  const html=await r.text(); let kept=0,total=0;
  for(const chunk of html.split('iusc')){
   const um=chunk.match(/turl(?:"|&quot;)(?::|&#58;)(?:"|&quot;)(https:[^"&]+(?:&amp;|&)[^" ]*?)(?:"|&quot;)/);
   if(!um) continue; total++;
   const tm=chunk.match(/(?:"|&quot;)t(?:"|&quot;)(?::|&#58;)(?:"|&quot;)(.*?)(?:"|&quot;)(?:,|&)/);
   const title=tm?dec(tm[1]):'';
   const u=dec(um[1]);
   if(u.includes('mm.bing.net')&&matches(title,term)){ add(pool,u); kept++; }
   if(pool.length>=70) break;
  }
  console.log('bing',term,first,r.status,'kept',kept,'of',total,'pool',pool.length);
 }
}
async function fallback(pool,term){
 const h={'user-agent':'PaikgachaPOS/1.0'};
 try{ const j=await (await fetch('https://api.openverse.org/v1/images/?q='+encodeURIComponent(term)+'&page_size=50&license_type=all&filter_dead=false',{headers:h})).json(); (j.results||[]).forEach(x=>{ if(matches(x.title+' '+((x.tags||[]).map(t=>t.name).join(' ')),term)) add(pool,x.url); }); }catch(e){ console.log('openverse err',term,String(e)); }
 try{ const j=await (await fetch('https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch='+encodeURIComponent(term+' filetype:bitmap')+'&gsrnamespace=6&gsrlimit=50&prop=imageinfo&iiprop=url&iiurlwidth=900&format=json',{headers:h})).json(); Object.values(j.query?.pages||{}).forEach(x=>{ if(matches(x.title,term)) add(pool,x.imageinfo?.[0]?.thumburl||x.imageinfo?.[0]?.url); }); }catch(e){ console.log('wikimedia err',term,String(e)); }
}
for(const [key,terms] of Object.entries(POOLS)){
 const pool=[];
 for(const term of terms){ try{ await bing(pool,term); }catch(e){ console.log('bing err',term,String(e)); } if(pool.length<25){ await fallback(pool,term); } }
 out[key]=pool.slice(0,80); console.log(key,out[key].length);
}
console.log('TOTAL distinct',used.size);
writeFileSync('src/data/photoPools.json',JSON.stringify(out,null,1));
