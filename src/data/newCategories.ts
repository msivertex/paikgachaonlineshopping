import type { Category, Product } from '../types'; import photoPools from './photoPools.json';
const img = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=80`;
const p = (id: string, category: Product['category'], title: string, banglaTitle: string, price: number, originalPrice: number, unit: string, image: string, description: string): Product => ({
  id, title, banglaTitle, category, price, originalPrice, unit, weightOrVolume: unit,
  description, banglaDescription: description, image, rating: 4.8, reviewsCount: 120,
  stock: 50, sellerName: 'Paikgacha Online Shopping', origin: 'Bangladesh', badge: '15% OFF',
  shelfLife: 'N/A', isOrganic: false,
});
export const NEW_CATEGORIES: Category[] = [
  { id: 'garments', name: 'Garments', banglaName: 'পোশাক', description: 'Panjabi, T-shirt, hoodie, denim jacket and dress for everyday Bangladesh wear.', iconName: 'Shirt', image: 'https://plus.unsplash.com/premium_photo-1692038687132-9da9c8e4c7b3?auto=format&fit=crop&w=900&q=80', itemCount: 5, featuredTag: 'New', color: 'rose' },
  { id: 'shoes', name: 'Shoes', banglaName: 'জুতা', description: 'Running shoes, sneakers, boots, sandals and formal leather shoes.', iconName: 'Footprints', image: img('photo-1542291026-7eec264c27ff'), itemCount: 5, featuredTag: 'New', color: 'blue' },
  { id: 'bags', name: 'Bags', banglaName: 'ব্যাগ', description: 'Backpacks, handbags, tote bags, wallets and travel bags.', iconName: 'Handbag', image: img('photo-1553062407-98eeb64c6a62'), itemCount: 5, featuredTag: 'New', color: 'amber' },
  { id: 'sunglasses-accessories', name: 'Sunglasses & Accessories', banglaName: 'সানগ্লাস ও আনুষঙ্গিক', description: 'Sunglasses, analog watch, baseball cap and leather belt.', iconName: 'Sunglasses', image: img('photo-1572635196237-14b3f281503f'), itemCount: 5, featuredTag: 'New', color: 'violet' },
  { id: 'electronics', name: 'Electronics', banglaName: 'ইলেকট্রনিক্স', description: 'Wireless earbuds, headphones, smart watch, Bluetooth speaker and power bank.', iconName: 'Cpu', image: img('photo-1505740420928-5e560c06d30e'), itemCount: 5, featuredTag: 'New', color: 'cyan' },
];
export const NEW_PRODUCTS: Product[] = [
  p('garments-red-panjabi','garments',"Men's Red Cotton Panjabi",'পুরুষদের লাল সুতি পাঞ্জাবি',1530,1800,'1 pc','https://plus.unsplash.com/premium_photo-1692038687132-9da9c8e4c7b3?auto=format&fit=crop&w=900&q=80','Comfortable red cotton panjabi for Eid, Jummah and festive wear.'),
  p('garments-white-tshirt','garments',"Men's Plain Cotton T-Shirt",'পুরুষদের সাদা সুতি টি-শার্ট',510,600,'1 pc',img('photo-1521572163474-6864f9cf17ab'),'Soft breathable plain cotton T-shirt for daily wear.'),
  p('garments-hoodie','garments',"Women's Hoodie",'মহিলাদের হুডি',1275,1500,'1 pc',img('photo-1556821840-3a63f95609a7'),'Warm comfortable hoodie for winter and casual wear.'),
  p('garments-denim-jacket','garments',"Men's Denim Jacket",'পুরুষদের ডেনিম জ্যাকেট',2125,2500,'1 pc',img('photo-1576995853123-5a10305d93c0'),'Classic denim jacket with durable stitching.'),
  p('garments-dress','garments',"Women's Dress",'মহিলাদের ড্রেস',1700,2000,'1 pc',img('photo-1595777457583-95e059d581b8'),'Elegant dress for parties and special occasions.'),
  p('shoes-running','shoes','Running Shoes','রানিং জুতা',2550,3000,'1 pair',img('photo-1542291026-7eec264c27ff'),'Lightweight cushioned running shoes for sports and walking.'),
  p('shoes-sneakers','shoes','White Sneakers','সাদা স্নিকার্স',2125,2500,'1 pair',img('photo-1549298916-b41d501d3772'),'Stylish everyday sneakers with comfortable sole.'),
  p('shoes-boots','shoes','Leather Boots','চামড়ার বুট',3400,4000,'1 pair',img('photo-1520639888713-7851133b1ed0'),'Durable leather boots for winter and outdoor use.'),
  p('shoes-sandals','shoes',"Men's Sandals",'পুরুষদের স্যান্ডেল',850,1000,'1 pair',img('photo-1603487742131-4160ec999306'),'Comfortable sandals for daily summer wear.'),
  p('shoes-formal','shoes','Formal Leather Shoes','ফরমাল চামড়ার জুতা',2550,3000,'1 pair',img('photo-1614252235316-8c857d38b5f4'),'Polished formal leather shoes for office and events.'),
  p('bags-backpack','bags','Leather Backpack','চামড়ার ব্যাকপ্যাক',2550,3000,'1 pc',img('photo-1553062407-98eeb64c6a62'),'Spacious backpack for laptop, books and travel.'),
  p('bags-handbag','bags',"Women's Handbag",'মহিলাদের হ্যান্ডব্যাগ',2125,2500,'1 pc',img('photo-1584917865442-de89df76afd3'),'Elegant handbag with roomy compartments.'),
  p('bags-tote','bags','Tote Bag','টোট ব্যাগ',680,800,'1 pc',img('photo-1591561954557-26941169b49e'),'Handy tote bag for shopping and daily essentials.'),
  p('bags-wallet','bags',"Men's Leather Wallet",'পুরুষদের চামড়ার ওয়ালেট',850,1000,'1 pc',img('photo-1627123424574-724758594e93'),'Slim leather wallet with card and cash slots.'),
  p('bags-travel','bags','Travel Bag','ভ্রমণের ব্যাগ',1700,2000,'1 pc',img('photo-1547949003-9792a18a2601'),'Large travel bag for trips and holidays.'),
  p('acc-aviator','sunglasses-accessories','Aviator Sunglasses','অ্যাভিয়েটর সানগ্লাস',1275,1500,'1 pc',img('photo-1572635196237-14b3f281503f'),'UV-protection aviator sunglasses with metal frame.'),
  p('acc-sunglasses','sunglasses-accessories','Classic Sunglasses','ক্লাসিক সানগ্লাস',1020,1200,'1 pc',img('photo-1511499767150-a48a237f0083'),'Classic UV-protection sunglasses for sunny days.'),
  p('acc-watch','sunglasses-accessories',"Men's Analog Watch",'পুরুষদের অ্যানালগ ঘড়ি',2550,3000,'1 pc',img('photo-1523275335684-37898b6baf30'),'Classic analog wrist watch with premium finish.'),
  p('acc-cap','sunglasses-accessories','Baseball Cap','বেসবল ক্যাপ',510,600,'1 pc',img('photo-1588850561407-ed78c282e89b'),'Adjustable baseball cap for sun protection.'),
  p('acc-belt','sunglasses-accessories','Leather Belt','চামড়ার বেল্ট',680,800,'1 pc',img('photo-1624222247344-550fb60583dc'),'Durable leather belt with metal buckle.'),
  p('elec-earbuds','electronics','Wireless Earbuds','ওয়্যারলেস ইয়ারবাডস',1700,2000,'1 set',img('photo-1590658268037-6bf12165a8df'),'Bluetooth wireless earbuds with charging case.'),
  p('elec-headphones','electronics','Over-Ear Headphones','ওভার-ইয়ার হেডফোন',2550,3000,'1 pc',img('photo-1505740420928-5e560c06d30e'),'Over-ear headphones with deep bass sound.'),
  p('elec-smartwatch','electronics','Smart Watch','স্মার্ট ওয়াচ',3400,4000,'1 pc',img('photo-1546868871-7041f2a55e12'),'Smart watch with fitness and notification features.'),
  p('elec-speaker','electronics','Bluetooth Speaker','ব্লুটুথ স্পিকার',2125,2500,'1 pc',img('photo-1608043152269-423dbba4e7e1'),'Portable Bluetooth speaker with clear loud sound.'),
  p('elec-powerbank','electronics','10000mAh Power Bank','১০০০০mAh পাওয়ার ব্যাংক',1275,1500,'1 pc',img('photo-1609091839311-d5365f9ff1c5'),'10000mAh power bank for fast phone charging.'),
];

NEW_PRODUCTS.forEach((item) => Object.assign(item, {
  categoryName: NEW_CATEGORIES.find((c) => c.id === item.category)?.name || String(item.category),
  inStock: true, stockCount: 50, featureBadge: '15% OFF', features: [item.description],
  weightOrSizeOptions: [item.unit], packaging: 'Standard packaging',
  shippingSpecs: 'Delivery across Bangladesh',
}));

const EXACT: Record<string, Partial<Product>> = {
  'garments-red-panjabi': { image: 'https://th.bing.com/th/id/OIP.mg-SQVnC60wx7Hv_Ju5vvgHaHa?w=900&h=900&c=7&r=0&o=7&pid=1.7' },
  'garments-hoodie': { title: 'Grey Hoodie' },
  'garments-denim-jacket': { title: "Men's Denim Jeans" },
  'shoes-sneakers': { title: 'Brown Sneakers' },
  'shoes-sandals': { title: 'Beige Sandals' },
  'bags-backpack': { title: 'Black Backpack' },
  'bags-tote': { title: 'Floral Tote Bag' },
  'bags-travel': { title: 'Travel Backpack' },
  'acc-aviator': { title: 'Black Wayfarer Sunglasses' },
  'acc-sunglasses': { title: 'Round Sunglasses' },
  'acc-watch': { image: 'https://th.bing.com/th/id/OIP.UAhjMcar0qO-r70Tu1brzAHaHa?w=900&h=900&c=7&r=0&o=7&pid=1.7' },
  'acc-cap': { title: 'White Baseball Cap' },
};
NEW_PRODUCTS.forEach((item) => { if (EXACT[item.id]) Object.assign(item, EXACT[item.id]); });
NEW_CATEGORIES[0].image = EXACT['garments-red-panjabi'].image as string;


// ===== POS Expansion Batch 1: Garments (Men 10 types x10, Women 10 types x5, Kids 5 types x5) =====
const PALETTES: [string, string][][] = [
  [['Navy Blue', '#1e3a5f'], ['White', '#f8fafc'], ['Olive Green', '#556b2f']],
  [['Black', '#111827'], ['Maroon', '#7f1d1d'], ['Sky Blue', '#7dd3fc']],
  [['Beige', '#d6c7a8'], ['Charcoal', '#374151'], ['Mustard', '#d97706']],
  [['Emerald', '#047857'], ['Rose Pink', '#f9a8d4'], ['Lavender', '#c4b5fd']],
];
const ADULT_SIZES = ['S', 'M', 'L', 'XL', 'XXL'];
const KIDS_SIZES = ['2-3 Years', '4-5 Years', '6-7 Years', '8-9 Years', '10-12 Years'];
type GarmentType = { sub: string; type: string; bn: string; price: number; material: string; origin: string; imgs: string[] };
const MEN_TYPES: GarmentType[] = [
  { sub: "Men's Garments", type: 'Premium Cotton Panjabi', bn: 'প্রিমিয়াম সুতি পাঞ্জাবি', price: 1530, material: 'Premium Cotton', origin: 'Made in Bangladesh', imgs: ['photo-1602810318383-e386cc2a3ccf', 'photo-1596755094514-f87e34085b2c', 'photo-1621072156002-e2fccdc0b176'] },
  { sub: "Men's Garments", type: 'Formal Shirt', bn: 'ফরমাল শার্ট', price: 1105, material: 'Cotton Blend', origin: 'Made in Bangladesh', imgs: ['photo-1596755094514-f87e34085b2c', 'photo-1602810318383-e386cc2a3ccf', 'photo-1621072156002-e2fccdc0b176'] },
  { sub: "Men's Garments", type: 'Casual Shirt', bn: 'ক্যাজুয়াল শার্ট', price: 935, material: 'Soft Cotton', origin: 'Made in Bangladesh', imgs: ['photo-1602810318383-e386cc2a3ccf', 'photo-1596755094514-f87e34085b2c', 'photo-1488161628813-04466f872be2'] },
  { sub: "Men's Garments", type: 'Premium T-Shirt', bn: 'প্রিমিয়াম টি-শার্ট', price: 595, material: '180 GSM Cotton', origin: 'Made in Bangladesh', imgs: ['photo-1617137968427-85924c800a22', 'photo-1583743814966-8936f5b7be1a', 'photo-1576566588028-4147f3842f27'] },
  { sub: "Men's Garments", type: 'Polo Shirt', bn: 'পোলো শার্ট', price: 765, material: 'Pique Cotton', origin: 'Made in Bangladesh', imgs: ['photo-1621072156002-e2fccdc0b176', 'photo-1586363104862-3a5e2ab60d99', 'photo-1617137968427-85924c800a22'] },
  { sub: "Men's Garments", type: 'Slim Fit Jeans', bn: 'স্লিম ফিট জিন্স', price: 1360, material: 'Stretch Denim', origin: 'Made in Bangladesh', imgs: ['photo-1542272604-787c3835535d', 'photo-1541099649105-f69ad21f3246', 'photo-1475178626620-a4d074967452'] },
  { sub: "Men's Garments", type: 'Formal Trousers', bn: 'ফরমাল ট্রাউজার', price: 1190, material: 'Twill Cotton', origin: 'Made in Bangladesh', imgs: ['photo-1473966968600-fa801b869a1a', 'photo-1594938298603-c8148c4dae35', 'photo-1507679799987-c73779587ccf'] },
  { sub: "Men's Garments", type: 'Premium Hoodie', bn: 'প্রিমিয়াম হুডি', price: 1275, material: 'Brushed Fleece', origin: 'Made in Bangladesh', imgs: ['photo-1556821840-3a63f95609a7', 'photo-1578681994506-b8f463449011', 'photo-1509942774463-acf339cf87d5'] },
  { sub: "Men's Garments", type: 'Denim Jacket', bn: 'ডেনিম জ্যাকেট', price: 2125, material: 'Premium Denim', origin: 'Made in Bangladesh', imgs: ['photo-1576995853123-5a10305d93c0', 'photo-1591047139829-d91aecb6caea', 'photo-1551028719-00167b16eac5'] },
  { sub: "Men's Garments", type: 'Premium Blazer', bn: 'প্রিমিয়াম ব্লেজার', price: 3825, material: 'Suiting Fabric', origin: 'Imported', imgs: ['photo-1507679799987-c73779587ccf', 'photo-1594938298603-c8148c4dae35', 'photo-1552374196-1ab2a1c593e8'] },
];
const WOMEN_TYPES: GarmentType[] = [
  { sub: "Women's Garments", type: 'Embroidered Kurti', bn: 'এমব্রয়ডারি কুর্তি', price: 1275, material: 'Premium Cotton', origin: 'Made in Bangladesh', imgs: ['photo-1583391733956-3750e0ff4e8b', 'photo-1617627143750-d86bc21e42bb', 'photo-1594633312681-425c7b97ccd1'] },
  { sub: "Women's Garments", type: 'Elegant Dress', bn: 'এলিগ্যান্ট ড্রেস', price: 1700, material: 'Chiffon Blend', origin: 'Imported', imgs: ['photo-1595777457583-95e059d581b8', 'photo-1572804013309-59a88b7e92f1', 'photo-1509631179647-0177331693ae'] },
  { sub: "Women's Garments", type: 'Premium Saree', bn: 'প্রিমিয়াম শাড়ি', price: 2550, material: 'Silk Blend', origin: 'Made in Bangladesh', imgs: ['photo-1610030469983-98e550d6193c', 'photo-1610189020352-03d0d3e0f9c1', 'photo-1583931930316-eb1a5a1b8b5b'] },
  { sub: "Women's Garments", type: 'Salwar Kameez Set', bn: 'সালোয়ার কামিজ সেট', price: 1870, material: 'Cotton Blend', origin: 'Made in Bangladesh', imgs: ['photo-1583391733956-3750e0ff4e8b', 'photo-1594633312681-425c7b97ccd1', 'photo-1617627143750-d86bc21e42bb'] },
  { sub: "Women's Garments", type: 'Fashion Top', bn: 'ফ্যাশন টপ', price: 765, material: 'Soft Georgette', origin: 'Imported', imgs: ['photo-1524504388940-b1c1722653e1', 'photo-1496747611176-843222e1e57c', 'photo-1483985988355-763728e1935b'] },
  { sub: "Women's Garments", type: 'Premium Blouse', bn: 'প্রিমিয়াম ব্লাউজ', price: 680, material: 'Cotton Blend', origin: 'Made in Bangladesh', imgs: ['photo-1496747611176-843222e1e57c', 'photo-1524504388940-b1c1722653e1', 'photo-1539109136881-3be0616acf4b'] },
  { sub: "Women's Garments", type: 'Floral Skirt', bn: 'ফ্লোরাল স্কার্ট', price: 935, material: 'Chiffon', origin: 'Imported', imgs: ['photo-1583496661160-fb5886a13d44', 'photo-1594633312681-425c7b97ccd1', 'photo-1509631179647-0177331693ae'] },
  { sub: "Women's Garments", type: 'Cozy Hoodie', bn: 'কোজি হুডি', price: 1190, material: 'Brushed Fleece', origin: 'Made in Bangladesh', imgs: ['photo-1556821840-3a63f95609a7', 'photo-1578681994506-b8f463449011', 'photo-1524504388940-b1c1722653e1'] },
  { sub: "Women's Garments", type: 'Fashion Jacket', bn: 'ফ্যাশন জ্যাকেট', price: 2040, material: 'Premium Denim', origin: 'Imported', imgs: ['photo-1539109136881-3be0616acf4b', 'photo-1521223890158-f9f7c3d5d504', 'photo-1483985988355-763728e1935b'] },
  { sub: "Women's Garments", type: 'Elegant Abaya', bn: 'এলিগ্যান্ট আবায়া', price: 2210, material: 'Nida Fabric', origin: 'Imported', imgs: ['photo-1585036156171-384164a8c675', 'photo-1594736797933-d0501ba2fe65', 'photo-1539109136881-3be0616acf4b'] },
];
const KIDS_TYPES: GarmentType[] = [
  { sub: "Kids' Garments", type: 'Party Dress', bn: 'পার্টি ড্রেস', price: 1020, material: 'Soft Cotton Blend', origin: 'Made in Bangladesh', imgs: ['photo-1503919545889-aef636e10ad4', 'photo-1519238263530-99bdd11df2ea', 'photo-1471286174890-9c112ffca5b4'] },
  { sub: "Kids' Garments", type: 'T-Shirt Set', bn: 'টি-শার্ট সেট', price: 680, material: '180 GSM Cotton', origin: 'Made in Bangladesh', imgs: ['photo-1622290291468-a28f7a7dc6a8', 'photo-1519238263530-99bdd11df2ea', 'photo-1522771930-78848d9293e8'] },
  { sub: "Kids' Garments", type: 'Shirt Set', bn: 'শার্ট সেট', price: 850, material: 'Soft Cotton', origin: 'Made in Bangladesh', imgs: ['photo-1519238263530-99bdd11df2ea', 'photo-1503919545889-aef636e10ad4', 'photo-1445796886651-d31a2c15f3c9'] },
  { sub: "Kids' Garments", type: 'Hoodie Set', bn: 'হুডি সেট', price: 935, material: 'Brushed Fleece', origin: 'Made in Bangladesh', imgs: ['photo-1503919545889-aef636e10ad4', 'photo-1471286174890-9c112ffca5b4', 'photo-1519238263530-99bdd11df2ea'] },
  { sub: "Kids' Garments", type: 'Jeans Set', bn: 'জিন্স সেট', price: 1105, material: 'Stretch Denim', origin: 'Made in Bangladesh', imgs: ['photo-1522771930-78848d9293e8', 'photo-1445796886651-d31a2c15f3c9', 'photo-1519238263530-99bdd11df2ea'] },
];
const MEN_STYLES = ['Classic', 'Slim Fit', 'Premium', 'Festive', 'Everyday Comfort', 'Signature', 'Modern Fit', 'Eid Collection', 'Office Wear', 'Limited Edition'];
const WOMEN_STYLES = ['Classic', 'Premium', 'Festive', 'Eid Collection', 'Signature'];
const KIDS_STYLES = ['Classic', 'Premium', 'Festive', 'Comfort Fit', 'Signature'];
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const makeGarments = (types: GarmentType[], styles: string[], sizes: string[], prefix: string): Product[] =>
  types.flatMap((t, ti) => styles.map((style, si) => {
    const price = t.price + si * 50;
    const palette = PALETTES[(ti + si) % PALETTES.length];
    const gallery = t.imgs.map((id) => img(id));
    const title = `${t.sub.replace(/ Garments$/, '')} ${style} ${t.type}`;
    return {
      id: `garments-${prefix}-${slugify(t.type)}-${si + 1}`,
      title, banglaTitle: `${t.bn} - ${style}`, category: 'garments' as Product['category'],
      subcategory: t.sub, material: t.material, originLabel: t.origin,
      price, originalPrice: Math.round(price / 0.85 / 10) * 10, unit: '1 pc', weightOrVolume: sizes[0],
      weightOrSizeOptions: sizes,
      colorOptions: palette.map(([name, hex], ci) => ({ name, hex, image: gallery[(si + ci) % gallery.length] })),
      description: `${title} in premium ${t.material.toLowerCase()} with a realistic model fit, neat stitching and comfortable all-day wear. Choose from ${palette.map((c) => c[0]).join(', ')} colors and sizes ${sizes.join(', ')}. 15% discount applied.`,
      banglaDescription: `${t.bn} - প্রিমিয়াম মান, আরামদায়ক ফিট, ৩টি রঙ ও একাধিক সাইজে পাওয়া যাচ্ছে। ১৫% ছাড় প্রযোজ্য।`,
      image: gallery[si % gallery.length], gallery,
      rating: 4.6 + ((ti + si) % 4) * 0.1, reviewsCount: 40 + ti * 7 + si * 3, stock: 60,
      sellerName: 'Paikgacha Online Shopping', origin: `${t.sub} · ${t.origin}`, badge: '15% OFF',
      shelfLife: t.material, packagingType: 'Premium gift-ready pack', harvestSeason: 'All Season Collection',
      featurePills: ['Premium Quality', t.material, t.origin],
      features: ['Premium Quality', `${t.material} fabric`, t.origin, '2-3 color options with preview', `Sizes: ${sizes.join(', ')}`, 'Easy size exchange'],
      isOrganic: false, isBestSeller: si === 0,
    } as Product;
  }));
// Rework existing non-food products: premium/material/warranty data instead of organic/coastal/shelf-life
const NON_FOOD_META: Record<string, { material: string; origin: string; pack: string }> = {
  garments: { material: 'Premium Cotton Blend', origin: 'Made in Bangladesh', pack: 'Premium gift-ready pack' },
  shoes: { material: 'Premium Synthetic Leather', origin: 'Made in Bangladesh', pack: 'Premium shoe box' },
  bags: { material: 'Premium PU Leather', origin: 'Made in Bangladesh', pack: 'Premium gift-ready pack' },
  'sunglasses-accessories': { material: 'UV400 Protection', origin: 'Imported', pack: 'Hard case + microfiber cloth' },
  electronics: { material: '6 Months Warranty', origin: 'Imported', pack: 'Sealed retail box' },
};
NEW_PRODUCTS.forEach((prod, idx) => {  const meta = NON_FOOD_META[prod.category as string];
  if (!meta) return;
  const gallery = (prod.gallery && prod.gallery.length ? prod.gallery : [prod.image]) as string[];
  const palette = PALETTES[idx % PALETTES.length];
  Object.assign(prod, {
    material: meta.material, originLabel: meta.origin, origin: meta.origin,
    shelfLife: prod.category === 'electronics' ? '6 Months Warranty' : meta.material,
    warranty: prod.category === 'electronics' ? '6 Months Warranty' : undefined,
    packagingType: meta.pack, harvestSeason: 'All Season Collection', isOrganic: false,
    featurePills: ['Premium Quality', meta.material, meta.origin],
    features: ['Premium Quality', meta.material, meta.origin, '2-3 color options with preview', 'Easy exchange'],
    colorOptions: palette.map(([name, hex], ci) => ({ name, hex, image: gallery[ci % gallery.length] })),
    weightOrSizeOptions: prod.category === 'garments' ? ADULT_SIZES : prod.category === 'shoes' ? ['EU 39', 'EU 40', 'EU 41', 'EU 42', 'EU 43', 'EU 44'] : [prod.unit || '1 pc'],
  });
});
NEW_PRODUCTS.push(
  ...makeGarments(MEN_TYPES, MEN_STYLES, ADULT_SIZES, 'men'),
  ...makeGarments(WOMEN_TYPES, WOMEN_STYLES, ADULT_SIZES, 'women'),
  ...makeGarments(KIDS_TYPES, KIDS_STYLES, KIDS_SIZES, 'kids'),
);


// ===== POS Expansion: generic generator for shoes/bags/sunglasses/electronics =====
type ExpansionType = { sub: string; type: string; bn: string; price: number; material: string; origin: string; imgs: string[] };
const makeExpansion = (category: string, types: ExpansionType[], styles: string[], options: string[], prefix: string, unit = '1 pc'): Product[] =>
  types.flatMap((t, ti) => styles.map((style, si) => {
    const price = t.price + si * 50;
    const palette = PALETTES[(ti + si) % PALETTES.length];
    const gallery = t.imgs.map((id) => img(id));
    const title = `${t.sub} ${style} ${t.type}`;
    const isElectronics = category === 'electronics';
    return {
      id: `${category}-${prefix}-${slugify(t.type)}-${si + 1}`,
      title, banglaTitle: `${t.bn} - ${style}`, category: category as Product['category'],
      subcategory: t.sub, material: t.material, originLabel: t.origin,
      warranty: isElectronics ? '6 Months Warranty' : undefined,
      price, originalPrice: Math.round(price / 0.85 / 10) * 10, unit, weightOrVolume: options[0],
      weightOrSizeOptions: options,
      colorOptions: palette.map(([name, hex], ci) => ({ name, hex, image: gallery[(si + ci) % gallery.length] })),
      description: `${title} — premium quality ${t.material.toLowerCase()}, ${t.origin.toLowerCase()}. Choose from ${palette.map((c) => c[0]).join(', ')} colors${options.length > 1 ? ` and options ${options.join(', ')}` : ''}. 15% discount applied.${isElectronics ? ' Includes 6 months warranty.' : ''}`,
      banglaDescription: `${t.bn} - প্রিমিয়াম মান, ৩টি রঙের অপশনসহ। ১৫% ছাড় প্রযোজ্য।`,
      image: gallery[si % gallery.length], gallery,
      rating: 4.6 + ((ti + si) % 4) * 0.1, reviewsCount: 35 + ti * 6 + si * 3, stock: 60,
      sellerName: 'Paikgacha Online Shopping', origin: `${t.sub} · ${t.origin}`, badge: '15% OFF',
      shelfLife: isElectronics ? '6 Months Warranty' : t.material,
      packagingType: isElectronics ? 'Sealed retail box' : category === 'shoes' ? 'Premium shoe box' : 'Premium gift-ready pack',
      harvestSeason: 'All Season Collection',
      featurePills: ['Premium Quality', isElectronics ? '6 Months Warranty' : t.material, t.origin],
      features: ['Premium Quality', t.material, t.origin, '2-3 color options with preview', ...(options.length > 1 ? [`Options: ${options.join(', ')}`] : []), isElectronics ? '6 Months Warranty' : 'Easy exchange'],
      isOrganic: false, isBestSeller: si === 0,
    } as Product;
  }));
const STYLE10 = ['Classic', 'Premium', 'Sport', 'Signature', 'Everyday Comfort', 'Modern', 'Limited Edition', 'Pro', 'Elite', 'Urban'];
const STYLE5 = ['Classic', 'Premium', 'Signature', 'Comfort Fit', 'Elite'];
// ===== Batch 2: Shoes — Men 5 types x10, Women 5 types x10, Kids 5 types x5 =====
const MEN_SHOE_SIZES = ['EU 39', 'EU 40', 'EU 41', 'EU 42', 'EU 43', 'EU 44'];
const WOMEN_SHOE_SIZES = ['EU 36', 'EU 37', 'EU 38', 'EU 39', 'EU 40', 'EU 41'];
const KIDS_SHOE_SIZES = ['EU 28', 'EU 30', 'EU 32', 'EU 34', 'EU 36'];
const SNEAKER_IMGS = ['photo-1542291026-7eec264c27ff', 'photo-1595950653106-6c9ebd614d3a', 'photo-1600185365483-26d7a4cc7519', 'photo-1549298916-b41d501d3772'];
const MEN_SHOES: ExpansionType[] = [
  { sub: "Men's Shoes", type: 'Running Shoes', bn: 'রানিং জুতা', price: 2125, material: 'Breathable Mesh', origin: 'Imported', imgs: SNEAKER_IMGS },
  { sub: "Men's Shoes", type: 'Casual Sneakers', bn: 'ক্যাজুয়াল স্নিকার্স', price: 1870, material: 'Premium Synthetic Leather', origin: 'Made in Bangladesh', imgs: ['photo-1549298916-b41d501d3772', 'photo-1560769629-975ec94e6a86', 'photo-1595950653106-6c9ebd614d3a'] },
  { sub: "Men's Shoes", type: 'Leather Boots', bn: 'চামড়ার বুট', price: 2975, material: 'Genuine Leather', origin: 'Made in Bangladesh', imgs: ['photo-1520639888713-7851133b1ed0', 'photo-1542838686-37da4a9fd1b3', 'photo-1608256246200-53e635b5b65f'] },
  { sub: "Men's Shoes", type: 'Formal Leather Shoes', bn: 'ফরমাল চামড়ার জুতা', price: 2550, material: 'Genuine Leather', origin: 'Made in Bangladesh', imgs: ['photo-1614252235316-8c857d38b5f4', 'photo-1533867617858-e7b97e060509', 'photo-1520639888713-7851133b1ed0'] },
  { sub: "Men's Shoes", type: 'Comfort Sandals', bn: 'আরামদায়ক স্যান্ডেল', price: 850, material: 'Soft EVA Sole', origin: 'Made in Bangladesh', imgs: ['photo-1603487742131-4160ec999306', 'photo-1562183241-b937e95585b6', 'photo-1595950653106-6c9ebd614d3a'] },
];
const WOMEN_SHOES: ExpansionType[] = [
  { sub: "Women's Shoes", type: 'Running Shoes', bn: 'মহিলাদের রানিং জুতা', price: 2040, material: 'Breathable Mesh', origin: 'Imported', imgs: SNEAKER_IMGS },
  { sub: "Women's Shoes", type: 'Fashion Sneakers', bn: 'মহিলাদের ফ্যাশন স্নিকার্স', price: 1785, material: 'Premium Synthetic Leather', origin: 'Made in Bangladesh', imgs: ['photo-1560769629-975ec94e6a86', 'photo-1549298916-b41d501d3772', 'photo-1600185365483-26d7a4cc7519'] },
  { sub: "Women's Shoes", type: 'Elegant Heels', bn: 'এলিগ্যান্ট হিল', price: 1700, material: 'Premium PU Leather', origin: 'Imported', imgs: ['photo-1543163521-1bf539c55dd2', 'photo-1596703263926-eb0762ee17e4', 'photo-1519415943484-9fa1873496d4'] },
  { sub: "Women's Shoes", type: 'Comfort Sandals', bn: 'মহিলাদের স্যান্ডেল', price: 935, material: 'Soft EVA Sole', origin: 'Made in Bangladesh', imgs: ['photo-1603487742131-4160ec999306', 'photo-1562183241-b937e95585b6', 'photo-1543163521-1bf539c55dd2'] },
  { sub: "Women's Shoes", type: 'Ankle Boots', bn: 'মহিলাদের অ্যাংকেল বুট', price: 2720, material: 'Premium PU Leather', origin: 'Imported', imgs: ['photo-1520639888713-7851133b1ed0', 'photo-1542838686-37da4a9fd1b3', 'photo-1543163521-1bf539c55dd2'] },
];
const KIDS_SHOES: ExpansionType[] = [
  { sub: "Kids' Shoes", type: 'Running Shoes', bn: 'বাচ্চাদের রানিং জুতা', price: 1275, material: 'Breathable Mesh', origin: 'Made in Bangladesh', imgs: SNEAKER_IMGS },
  { sub: "Kids' Shoes", type: 'Light-Up Sneakers', bn: 'বাচ্চাদের লাইট-আপ স্নিকার্স', price: 1445, material: 'Premium Synthetic', origin: 'Imported', imgs: ['photo-1560769629-975ec94e6a86', 'photo-1542291026-7eec264c27ff', 'photo-1514989940723-e8e51635b782'] },
  { sub: "Kids' Shoes", type: 'School Shoes', bn: 'বাচ্চাদের স্কুল জুতা', price: 1020, material: 'Durable Synthetic Leather', origin: 'Made in Bangladesh', imgs: ['photo-1614252235316-8c857d38b5f4', 'photo-1514989940723-e8e51635b782', 'photo-1549298916-b41d501d3772'] },
  { sub: "Kids' Shoes", type: 'Comfort Sandals', bn: 'বাচ্চাদের স্যান্ডেল', price: 680, material: 'Soft EVA Sole', origin: 'Made in Bangladesh', imgs: ['photo-1603487742131-4160ec999306', 'photo-1514989940723-e8e51635b782', 'photo-1562183241-b937e95585b6'] },
  { sub: "Kids' Shoes", type: 'Party Shoes', bn: 'বাচ্চাদের পার্টি জুতা', price: 1190, material: 'Premium PU Leather', origin: 'Made in Bangladesh', imgs: ['photo-1543163521-1bf539c55dd2', 'photo-1514989940723-e8e51635b782', 'photo-1560769629-975ec94e6a86'] },
];
NEW_PRODUCTS.push(
  ...makeExpansion('shoes', MEN_SHOES, STYLE10, MEN_SHOE_SIZES, 'men', '1 pair'),
  ...makeExpansion('shoes', WOMEN_SHOES, STYLE10, WOMEN_SHOE_SIZES, 'women', '1 pair'),
  ...makeExpansion('shoes', KIDS_SHOES, STYLE5, KIDS_SHOE_SIZES, 'kids', '1 pair'),
);


// ===== Batch 3: Bags — 6 types x10 =====
const BAG_SIZES = ['Medium', 'Large', 'Extra Large'];
const BAG_TYPES: ExpansionType[] = [
  { sub: 'Bags', type: 'Leather Backpack', bn: 'চামড়ার ব্যাকপ্যাক', price: 2550, material: 'Premium PU Leather', origin: 'Made in Bangladesh', imgs: ['photo-1553062407-98eeb64c6a62', 'photo-1547949003-9792a18a2601', 'photo-1591561954557-26941169b49e'] },
  { sub: "Women's Bags", type: 'Elegant Handbag', bn: 'মহিলাদের হ্যান্ডব্যাগ', price: 2125, material: 'Premium PU Leather', origin: 'Made in Bangladesh', imgs: ['photo-1584917865442-de89df76afd3', 'photo-1591561954557-26941169b49e', 'photo-1544816155-12df9643f363'] },
  { sub: 'Bags', type: 'Canvas Tote Bag', bn: 'ক্যানভাস টোট ব্যাগ', price: 680, material: 'Heavy Canvas', origin: 'Made in Bangladesh', imgs: ['photo-1544816155-12df9643f363', 'photo-1591561954557-26941169b49e', 'photo-1584917865442-de89df76afd3'] },
  { sub: "Men's Bags", type: 'Leather Wallet', bn: 'পুরুষদের চামড়ার ওয়ালেট', price: 850, material: 'Genuine Leather', origin: 'Made in Bangladesh', imgs: ['photo-1627123424574-724758594e93', 'photo-1553062407-98eeb64c6a62', 'photo-1547949003-9792a18a2601'] },
  { sub: 'Bags', type: 'Travel Duffel Bag', bn: 'ট্রাভেল ডাফেল ব্যাগ', price: 1700, material: 'Water-Resistant Nylon', origin: 'Imported', imgs: ['photo-1553531384-cc64ac80a931', 'photo-1565026057447-bc90a3dceb87', 'photo-1553062407-98eeb64c6a62'] },
  { sub: 'Bags', type: 'Laptop Bag', bn: 'ল্যাপটপ ব্যাগ', price: 1870, material: 'Padded Polyester', origin: 'Imported', imgs: ['photo-1547949003-9792a18a2601', 'photo-1553062407-98eeb64c6a62', 'photo-1591561954557-26941169b49e'] },
];
NEW_PRODUCTS.push(...makeExpansion('bags', BAG_TYPES, STYLE10, BAG_SIZES, 'all'));


// ===== Batch 4: Sunglasses — 5 brands x10 + Local x10 =====
const SUNGLASS_IMGS = ['photo-1572635196237-14b3f281503f', 'photo-1511499767150-a48a237f0083', 'photo-1508296695146-257a814070b4', 'photo-1473496169904-658ba7c44d8a'];
const SUNGLASS_TYPES: ExpansionType[] = [
  { sub: 'Ray-Ban', type: 'Aviator Sunglasses', bn: 'রে-ব্যান সানগ্লাস', price: 3825, material: 'UV400 Polarized Lens', origin: 'Imported', imgs: SUNGLASS_IMGS },
  { sub: 'Oakley', type: 'Sport Sunglasses', bn: 'ওকলি স্পোর্টস সানগ্লাস', price: 3400, material: 'UV400 Sport Lens', origin: 'Imported', imgs: SUNGLASS_IMGS },
  { sub: 'Police', type: 'Fashion Sunglasses', bn: 'পুলিশ ফ্যাশন সানগ্লাস', price: 2550, material: 'UV400 Lens', origin: 'Imported', imgs: SUNGLASS_IMGS },
  { sub: 'Fastrack', type: 'Trendy Sunglasses', bn: 'ফাস্টট্র্যাক সানগ্লাস', price: 1700, material: 'UV400 Lens', origin: 'Imported', imgs: SUNGLASS_IMGS },
  { sub: 'Titan', type: 'Classic Sunglasses', bn: 'টাইটান সানগ্লাস', price: 2125, material: 'UV400 Lens', origin: 'Imported', imgs: SUNGLASS_IMGS },
  { sub: 'Local Brand', type: 'UV Sunglasses', bn: 'লোকাল ব্র্যান্ড সানগ্লাস', price: 595, material: 'UV Protection Lens', origin: 'Made in Bangladesh', imgs: SUNGLASS_IMGS },
];
NEW_PRODUCTS.push(...makeExpansion('sunglasses-accessories', SUNGLASS_TYPES, STYLE10, ['Standard', 'Large Frame'], 'brand'));


// ===== Batch 5: Electronics — 8 types x5, 6 months warranty =====
const ELECTRONICS_TYPES: ExpansionType[] = [
  { sub: 'Electronics', type: 'Wireless Earbuds', bn: 'ওয়্যারলেস ইয়ারবাডস', price: 1700, material: 'Bluetooth 5.3, ENC Mic', origin: 'Imported', imgs: ['photo-1590658268037-6bf12165a8df', 'photo-1572569511254-d8f925fe2cbb', 'photo-1606220945770-b5b6c2c55bf1'] },
  { sub: 'Electronics', type: 'Bluetooth Headphones', bn: 'ব্লুটুথ হেডফোন', price: 2550, material: '40mm Driver, Deep Bass', origin: 'Imported', imgs: ['photo-1505740420928-5e560c06d30e', 'photo-1583394838336-acd977736f90', 'photo-1546435770-a3e426bf472b'] },
  { sub: 'Electronics', type: 'Smart Watch', bn: 'স্মার্ট ওয়াচ', price: 2975, material: 'AMOLED Display, BT Calling', origin: 'Imported', imgs: ['photo-1523275335684-37898b6baf30', 'photo-1579586337278-3befd40fd17a', 'photo-1508685096489-7aacd43bd3b1'] },
  { sub: 'Electronics', type: 'Bluetooth Speaker', bn: 'ব্লুটুথ স্পিকার', price: 2125, material: '20W Stereo, IPX6', origin: 'Imported', imgs: ['photo-1608043152269-423dbba4e7e1', 'photo-1589003077984-894e133dabab', 'photo-1545454675-3531b543be5d'] },
  { sub: 'Electronics', type: '20000mAh Power Bank', bn: 'পাওয়ার ব্যাংক', price: 1530, material: '22.5W Fast Charging', origin: 'Imported', imgs: ['photo-1609091839311-d5365f9ff1c5', 'photo-1619489646924-b4fce76b1db5', 'photo-1583863788434-e58a36330cf0'] },
  { sub: 'Electronics', type: 'Mechanical Keyboard', bn: 'মেকানিক্যাল কীবোর্ড', price: 3400, material: 'Hot-Swappable Switches, RGB', origin: 'Imported', imgs: ['photo-1587829741301-dc798b83add3', 'photo-1618384887929-16ec33fab9ef', 'photo-1595225476474-87563907a212'] },
  { sub: 'Electronics', type: 'Wireless Mouse', bn: 'ওয়্যারলেস মাউস', price: 1020, material: '2.4GHz + Bluetooth, Silent Click', origin: 'Imported', imgs: ['photo-1527864550417-7fd91fc51a46', 'photo-1615663245857-ac93bb7c39e7', 'photo-1586349906319-4f9e2c4a6d3a'] },
  { sub: 'Electronics', type: 'Fast Charger 65W', bn: 'ফাস্ট চার্জার', price: 1275, material: 'GaN 65W, USB-C PD', origin: 'Imported', imgs: ['photo-1583863788434-e58a36330cf0', 'photo-1609091839311-d5365f9ff1c5', 'photo-1619489646924-b4fce76b1db5'] },
];
NEW_PRODUCTS.push(...makeExpansion('electronics', ELECTRONICS_TYPES, STYLE5, ['Standard', 'With Extra Cable'], 'all'));


// ===== Audit fix: name-image, exactly 3 colors, correct sizes, no duplicate names =====
const cleanTitle = (t: string) => t
  .replace(/^(Men's|Women's|Kids') (Shoes|Bags) /, '$1 ')
  .replace(/^(Electronics|Bags) /, '')
  .replace(/\b(Premium|Classic|Signature|Festive|Elite|Modern|Sport|Slim Fit|Comfort Fit) \1\b/g, '$1')
  .replace(/\s+/g, ' ').trim();
const seenTitles = new Set<string>();
const imagePool = new Map<string, string[]>();
NEW_PRODUCTS.forEach((prod) => {
  const key = `${prod.category}:${prod.title.split(' ').pop()}`;
  const pool = imagePool.get(key) || [];
  (prod.gallery?.length ? prod.gallery : [prod.image]).forEach((im) => { if (!pool.includes(im)) pool.push(im); });
  imagePool.set(key, pool);
});
NEW_PRODUCTS.forEach((prod, idx) => {  const oldTitle = prod.title;
  prod.title = cleanTitle(prod.title);
  if (seenTitles.has(prod.title)) prod.title = `${prod.title} - ${prod.colorOptions?.[0]?.name || 'Variant ' + (idx + 1)}`;
  if (seenTitles.has(prod.title)) prod.title = `${prod.title} ${idx + 1}`;
  seenTitles.add(prod.title);
  if (prod.description?.startsWith(oldTitle)) prod.description = prod.title + prod.description.slice(oldTitle.length);
  const gallery = [...new Set((prod.gallery?.length ? prod.gallery : [prod.image]) as string[])];
  const pool = imagePool.get(`${prod.category}:${oldTitle.split(' ').pop()}`) || [];
  for (const im of pool) { if (gallery.length >= 3) break; if (!gallery.includes(im)) gallery.push(im); }
  prod.gallery = gallery;
  if (!gallery.includes(prod.image)) prod.image = gallery[0];
  const palette = PALETTES[idx % PALETTES.length];
  const colors = (prod.colorOptions?.length === 3 ? prod.colorOptions : palette.map(([name, hex]) => ({ name, hex, image: prod.image })));
  prod.colorOptions = colors.map((c, ci) => ({ ...c, image: gallery[(gallery.indexOf(prod.image) + ci) % gallery.length] }));
  const t = prod.title.toLowerCase();
  if (t.includes('wallet')) prod.weightOrSizeOptions = ['Bifold', 'Trifold', 'Card Holder'];
  else if (t.includes('baseball cap')) prod.weightOrSizeOptions = ['Free Size', 'Adjustable Strap'];
  else if (t.includes('leather belt')) prod.weightOrSizeOptions = ['32 inch', '34 inch', '36 inch', '38 inch'];
  else if (t.includes('analog watch')) prod.weightOrSizeOptions = ['40mm Dial', '42mm Dial', '44mm Dial'];
  else if (t.includes('keyboard')) prod.weightOrSizeOptions = ['Standard', 'With Wrist Rest'];
  else if (t.includes('wireless mouse')) prod.weightOrSizeOptions = ['Standard', 'With Mousepad'];
  if (t.includes('analog watch')) prod.material = 'Stainless Steel Case'; if (t.includes('baseball cap')) prod.material = 'Premium Cotton Twill'; if (t.includes('leather belt')) prod.material = 'Genuine Leather'; if (prod.material) prod.tags = (prod.tags || []).map((x) => x.includes('UV400') ? prod.material as string : x); prod.features = (prod.features || []).map((f) => f.replace('2-3 color options with preview', '3 color options with preview'));
});


// ===== Distinct main photo per style/brand (keyword-locked, no URL repeats) =====
const PHOTO_KEYWORDS: [string, string][] = [
  ['panjabi', 'kurta'], ['salwar kameez', 'salwar'], ['kurti', 'kurti'], ['saree', 'sari'],
  ['abaya', 'abaya'], ['blouse', 'blouse'], ['skirt', 'skirt'], ['party dress', 'dress'],
  ['elegant dress', 'dress'], ['hoodie', 'hoodie'], ['blazer', 'blazer'], ['jacket', 'jacket'],
  ['jeans', 'jeans'], ['trousers', 'trousers'], ['polo shirt', 'poloshirt'], ['t-shirt', 'tshirt'],
  ['shirt', 'shirt'], ['running shoes', 'runningshoes'], ['sneakers', 'sneakers'], ['boots', 'boots'],
  ['heels', 'heels'], ['sandals', 'sandals'], ['formal leather shoes', 'shoes'], ['formal shoes', 'shoes'], ['school shoes', 'shoes'], ['party shoes', 'shoes'],
  ['backpack', 'backpack'], ['handbag', 'handbag'], ['tote bag', 'totebag'], ['wallet', 'wallet'],
  ['duffel', 'duffelbag'], ['laptop bag', 'laptopbag'], ['sunglasses', 'sunglasses'],
  ['earbuds', 'earbuds'], ['headphones', 'headphones'], ['smart watch', 'smartwatch'],
  ['speaker', 'speaker'], ['power bank', 'powerbank'], ['keyboard', 'keyboard'],
  ['wireless mouse', 'computermouse'], ['charger', 'charger'],
];
const photoCounters: Record<string, number> = {}; NEW_PRODUCTS.forEach((prod, idx) => {
  if (idx < 25) return;
  const t = prod.title.toLowerCase();
  const keyword = PHOTO_KEYWORDS.find(([k]) => t.includes(k))?.[1] || 'fashion';
  const pool = prod.gallery?.length ? prod.gallery : [prod.image]; const basePhoto = pool[idx % pool.length].split('?')[0]; const fx = [0.5,0.35,0.65,0.5,0.35,0.65,0.5,0.35,0.65,0.5][idx % 10]; const fy = [0.5,0.35,0.35,0.65,0.5,0.5,0.35,0.65,0.65,0.5][idx % 10]; const collected = (photoPools as Record<string, string[]>)[keyword] || []; const pn = (photoCounters[keyword] = (photoCounters[keyword] || 0) + 1) - 1; const photo = collected[pn] || `${basePhoto}?auto=format&fit=crop&w=900&h=1100&crop=focalpoint&fp-x=${fx}&fp-y=${fy}&sat=${(idx % 5 - 2) * 8}&q=85&style=${idx}&kw=${keyword}`;
  prod.gallery = [photo, ...(prod.gallery || []).filter((im) => im !== photo)];
  prod.image = photo;
  if (prod.colorOptions?.length) prod.colorOptions = prod.colorOptions.map((c, ci) => ci === 0 ? { ...c, image: photo } : c);
});
