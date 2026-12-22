import type { Category, Product } from '../types';
const img = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=80`;
const p = (id: string, category: Product['category'], title: string, banglaTitle: string, price: number, originalPrice: number, unit: string, image: string, description: string): Product => ({
  id, title, banglaTitle, category, price, originalPrice, unit, weightOrVolume: unit,
  description, banglaDescription: description, image, rating: 4.8, reviewsCount: 120,
  stock: 50, sellerName: 'Paikgacha Online Shopping', origin: 'Bangladesh', badge: '15% OFF',
  shelfLife: 'N/A', isOrganic: false,
});
export const NEW_CATEGORIES: Category[] = [
  { id: 'garments', name: 'Garments', banglaName: 'পোশাক', description: 'Panjabi, T-shirt, hoodie, denim jacket and dress for everyday Bangladesh wear.', iconName: 'Sparkles', image: 'https://plus.unsplash.com/premium_photo-1692038687132-9da9c8e4c7b3?auto=format&fit=crop&w=900&q=80', itemCount: 5, featuredTag: 'New', color: 'rose' },
  { id: 'shoes', name: 'Shoes', banglaName: 'জুতা', description: 'Running shoes, sneakers, boots, sandals and formal leather shoes.', iconName: 'Sparkles', image: img('photo-1542291026-7eec264c27ff'), itemCount: 5, featuredTag: 'New', color: 'blue' },
  { id: 'bags', name: 'Bags', banglaName: 'ব্যাগ', description: 'Backpacks, handbags, tote bags, wallets and travel bags.', iconName: 'Sparkles', image: img('photo-1553062407-98eeb64c6a62'), itemCount: 5, featuredTag: 'New', color: 'amber' },
  { id: 'sunglasses-accessories', name: 'Sunglasses & Accessories', banglaName: 'সানগ্লাস ও আনুষঙ্গিক', description: 'Sunglasses, analog watch, baseball cap and leather belt.', iconName: 'Sparkles', image: img('photo-1572635196237-14b3f281503f'), itemCount: 5, featuredTag: 'New', color: 'violet' },
  { id: 'electronics', name: 'Electronics', banglaName: 'ইলেকট্রনিক্স', description: 'Wireless earbuds, headphones, smart watch, Bluetooth speaker and power bank.', iconName: 'Sparkles', image: img('photo-1505740420928-5e560c06d30e'), itemCount: 5, featuredTag: 'New', color: 'cyan' },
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
