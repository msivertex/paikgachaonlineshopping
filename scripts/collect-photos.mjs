import { writeFileSync } from 'node:fs';
const POOLS = {
kurta:['kurta','men kurta','panjabi kurta'],salwar:['salwar kameez','salwar'],kurti:['kurti','women kurti'],sari:['saree','sari woman'],abaya:['abaya','hijab fashion'],blouse:['blouse woman'],skirt:['skirt woman fashion'],dress:['elegant dress woman','party dress'],hoodie:['hoodie'],blazer:['blazer man'],jacket:['jacket fashion'],jeans:['jeans'],trousers:['trousers man'],poloshirt:['polo shirt'],tshirt:['t-shirt'],shirt:['shirt man fashion'],runningshoes:['running shoes'],sneakers:['sneakers'],boots:['boots shoes'],heels:['high heels'],sandals:['sandals'],shoes:['shoes product','kids shoes'],backpack:['backpack'],handbag:['handbag'],totebag:['tote bag'],wallet:['leather wallet'],duffelbag:['duffel bag'],laptopbag:['laptop bag'],sunglasses:['sunglasses','eyewear','aviator sunglasses','sunglasses fashion'],earbuds:['wireless earbuds'],headphones:['headphones'],smartwatch:['smartwatch'],speaker:['bluetooth speaker'],powerbank:['power bank'],keyboard:['keyboard'],computermouse:['computer mouse'],charger:['phone charger'],fashion:['fashion product']};
const headers={'user-agent':'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/120 Safari/537.36'};
const used=new Set(); const out={};
const add=(pool,u)=>{ if(!used.has(u)){ used.add(u); pool.push(u); } };
for(const [key,terms] of Object.entries(POOLS)){
 const pool=[];
 for(const term of terms){
  for(const url of [`https://unsplash.com/s/photos/${encodeURIComponent(term)}`,`https://www.pexels.com/search/${encodeURIComponent(term)}/`]){
   try{
    const html=await (await fetch(url,{headers})).text();
    for(const m of html.matchAll(/images\.unsplash\.com\/(photo-[\w-]+)/g)) add(pool,`https://images.unsplash.com/${m[1]}?auto=format&fit=crop&w=900&h=1100&q=85`);
    for(const m of html.matchAll(/images\.pexels\.com\/photos\/(\d+)\//g)) add(pool,`https://images.pexels.com/photos/${m[1]}/pexels-photo-${m[1]}.jpeg?auto=compress&cs=tinysrgb&w=900&h=1100&fit=crop`);
   }catch(e){ console.log(key,term,'ERR',e.message); }
  }
 }
 out[key]=pool.slice(0,90); console.log(key,out[key].length);
}
console.log('TOTAL distinct',used.size);
writeFileSync('src/data/photoPools.json',JSON.stringify(out,null,1));
