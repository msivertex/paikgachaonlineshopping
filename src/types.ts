export type BuiltinCategoryId =
  | 'all'
  | 'sundarbans-honey'
  | 'dublar-char-shutki'
  | 'coastal-spices-oil'
  | 'golpata-palm-sweets'
  | 'eco-crafts-mats'
  | 'chui-jhal-culinary'
  | 'organic-rice-grains'
  | 'fresh-crab-sea-fish'
  | 'herbal-wellness'
  | 'dairy-ghee'
  | 'pickles-preserves'
  | 'clay-earthenware'
  | 'organic-veggies-greens'
  | 'coastal-beverages'
  | 'artisan-sea-salts';

export type CategoryId = BuiltinCategoryId | (string & {});

export interface Category {
  id: CategoryId;
  name: string;
  banglaName: string;
  description: string;
  iconName: string;
  image: string;
  itemCount: number;
  featuredTag?: string;
  color: string;
}

export interface Product {
  id: string;
  title: string;
  banglaTitle: string;
  category: CategoryId;
  categoryName: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewsCount: number;
  image: string;
  gallery?: string[];
  videoUrl?: string;
  unit: string;
  inStock: boolean;
  stockCount: number;
  isFeatured?: boolean;
  isBestSeller?: boolean;
  isTrending?: boolean;
  description: string;
  features: string[];
  weightOrSizeOptions?: string[];
  featureBadge?: string;
  featurePills?: string[];
  origin: string;
  shelfLife: string;
  packaging: string;
  shippingSpecs: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedOption?: string;
  unitPrice?: number;
}

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Packed'
  | 'Shipped'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled'
  | 'Returned'
  | 'Dispatched';

export interface OrderDetails {
  orderId: string;
  customerName: string;
  phone: string;
  email?: string;
  unionArea: string;
  address: string;
  paymentMethod: 'cod' | 'bkash' | 'nagad' | 'rocket';
  courierService?: string;
  deliveryNote?: string;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  status: OrderStatus;
  createdAt: string;
  createdAtIso?: string;
  updatedAt?: string;
  updatedAtIso?: string;
  customerAccountKey?: string;
  customerUid?: string;
}

export interface UserProfile {
  accountKey?: string;
  uid?: string;
  authProvider?: 'google' | 'local';
  photoUrl?: string;
  name: string;
  phone: string;
  email: string;
  districtThana?: string;
  address: string;
  unionArea: string;
}

export interface ProductReview {
  reviewId: string;
  productId: string;
  customerUid: string;
  customerName: string;
  customerPhotoUrl?: string;
  orderId: string;
  rating: number;
  text: string;
  verifiedPurchase: boolean;
  isHidden: boolean;
  moderatedByEmail?: string;
  moderatedAt?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface ProductReviewAggregate {
  averageRating: number;
  reviewCount: number;
}



export interface ProductColorOption { name: string; hex: string; image: string; }
export interface Product {
  colorOptions?: ProductColorOption[];
  subcategory?: string;
  material?: string;
  originLabel?: string;
  warranty?: string;
}
