import { writeFileSync } from 'node:fs';
const POOLS={kurta:['kurta','men kurta'],salwar:['salwar kameez'],kurti:['kurti'],sari:['saree'],abaya:['abaya'],blouse:['blouse'],skirt:['skirt'],dress:['elegant dress','party dress'],hoodie:['hoodie','hoodie fashion'],blazer:['blazer'],jacket:['jacket'],jeans:['jeans'],trousers:['trousers'],poloshirt:['polo shirt'],tshirt:['t-shirt'],shirt:['shirt','mens shirt','formal shirt','casual shirt'],runningshoes:['running shoes'],sneakers:['sneakers'],boots:['boots'],heels:['high heels'],sandals:['sandals'],shoes:['shoes','kids shoes','school shoes','party shoes'],backpack:['backpack'],handbag:['handbag'],totebag:['tote bag'],wallet:['leather wallet'],duffelbag:['duffel bag'],laptopbag:['laptop bag'],sunglasses:['sunglasses','eyewear','aviator sunglasses','sunglasses style','ray ban'],earbuds:['wireless earbuds'],headphones:['headphones'],smartwatch:['smartwatch'],speaker:['bluetooth speaker'],powerbank:['power bank'],keyboard:['keyboard'],computermouse:['computer mouse'],charger:['phone charger'],fashion:['fashion']};
const headers={'user-agent':'PaikgachaPOS/1.0 (photo pool collector)'};
const used=new Set(); const out={};
const add=(pool,u)=>{ if(u&&/\.(jpe?g|png|webp)(\?|$)/i.test(u)&&!used.has(u)){ used.add(u); pool.push(u); } };
const getJson=async(url)=>{ const r=await fetch(url,{headers}); console.log(url.slice(0,60),r.status); return r.json(); };
for(const [key,terms] of Object.entries(POOLS)){
 const pool=[];
 for(const term of terms){
  try{ const j=await getJson(`https://api.openverse.org/v1/images/?q=${encodeURIComponent(term)}&page_size=50&license_type=all&filter_dead=false`); (j.results||[]).forEach(x=>add(pool,x.url)); }catch(e){ console.log(key,'openverse',e.message); }
  try{ const j=await getJson(`https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(term+' filetype:bitmap')}&gsrnamespace=6&gsrlimit=50&prop=imageinfo&iiprop=url&iiurlwidth=900&format=json`); Object.values(j.query?.pages||{}).forEach(p=>add(pool,p.imageinfo?.[0]?.thumburl)); }catch(e){ console.log(key,'commons',e.message); }
  try{ const j=await getJson(`https://api.flickr.com/services/feeds/photos_public.gne?tags=${encodeURIComponent(term.replace(/ /g,','))}&format=json&nojsoncallback=1`); (j.items||[]).forEach(x=>add(pool,x.media?.m?.replace('_m.jpg','_b.jpg'))); }catch(e){ console.log(key,'flickr',e.message); }
 }
 out[key]=pool.slice(0,90); console.log(key,out[key].length);
}
console.log('TOTAL distinct',used.size);
writeFileSync('src/data/photoPools.json',JSON.stringify(out,null,1));
