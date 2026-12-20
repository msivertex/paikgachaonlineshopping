import React, { useState } from 'react';
import {
  ArrowLeft,
  ShieldCheck,
  FileText,
  RotateCcw,
  HelpCircle,
  Truck,
  Banknote,
  Mail,
  Phone,
  MapPin,
  ChevronDown,
  Building2,
} from 'lucide-react';

export type TrustPageId = 'privacy' | 'terms' | 'return-refund' | 'faq';

interface TrustPolicyPageProps {
  activePage: TrustPageId;
  onSelectPage: (page: TrustPageId) => void;
  onBackToStore: () => void;
}

interface PolicySection {
  id: string;
  enTitle: string;
  bnTitle: string;
  enBody: string[];
  bnBody: string[];
}

interface FaqItem {
  id: string;
  enQuestion: string;
  bnQuestion: string;
  enAnswer: string;
  bnAnswer: string;
}

const TRUST_TABS: {
  id: TrustPageId;
  labelEn: string;
  labelBn: string;
  hash: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'privacy',
    labelEn: 'Privacy Policy',
    labelBn: 'গোপনীয়তা নীতি',
    hash: '#/privacy',
    icon: ShieldCheck,
  },
  {
    id: 'terms',
    labelEn: 'Terms & Conditions',
    labelBn: 'শর্তাবলী',
    hash: '#/terms',
    icon: FileText,
  },
  {
    id: 'return-refund',
    labelEn: 'Return & Refund Policy',
    labelBn: 'রিটার্ন ও রিফান্ড নীতি',
    hash: '#/return-refund',
    icon: RotateCcw,
  },
  {
    id: 'faq',
    labelEn: 'FAQ',
    labelBn: 'প্রশ্নোত্তর (FAQ)',
    hash: '#/faq',
    icon: HelpCircle,
  },
];

const PRIVACY_SECTIONS: PolicySection[] = [
  {
    id: 'privacy-1',
    enTitle: '1. Who We Are & Scope of Policy',
    bnTitle: '১. আমাদের পরিচয় ও নীতির আওতা',
    enBody: [
      'Paikgacha Online Shopping (POS) is an official regional e-commerce initiative and a sister concern of MSI Vertex, operating from Paikgacha Zero Point, Paikgacha, Khulna-9280, Bangladesh. We respect your personal privacy and protect every detail you share while ordering Sundarbans honey, Dublar Char sun-dried fish, coastal spices, fresh seafood, and eco crafts.',
    ],
    bnBody: [
      'পাইকগাছা অনলাইন শপিং (POS) হলো MSI Vertex-এর একটি অনুমোদিত অঙ্গপ্রতিষ্ঠান (Sister Concern), যা পাইকগাছা জিরো পয়েন্ট, পাইকগাছা, খুলনা-৯২৮০ থেকে পরিচালিত হয়। সুন্দরবনের মধু, দুবলার চরের শুঁটকি, চুই ঝাল, উপকূলীয় মসলা ও অন্যান্য পণ্য অর্ডারের সময় আপনার ব্যক্তিগত তথ্যের সর্বোচ্চ গোপনীয়তা রক্ষা করা আমাদের অঙ্গীকার।',
    ],
  },
  {
    id: 'privacy-2',
    enTitle: '2. Information We Collect',
    bnTitle: '২. আমরা কী তথ্য সংগ্রহ করি',
    enBody: [
      'When you place an order or create an account, we collect only the necessary details: your full name, mobile phone number, delivery area and street address (Paikgacha or Khulna, Bagerhat, Satkhira, Jashore), chosen payment method (Cash on Delivery / bKash / Nagad / Rocket), and optional email address for order confirmations or password reset OTP codes.',
    ],
    bnBody: [
      'অর্ডার বা অ্যাকাউন্ট তৈরির সময় আমরা কেবল প্রয়োজনীয় তথ্য সংগ্রহ করি: আপনার নাম, মোবাইল নম্বর, ডেলিভারি এলাকা ও পূর্ণ ঠিকানা (পাইকগাছা অথবা খুলনা, বাগেরহাট, সাতক্ষীরা ও যশোর), পেমেন্ট মাধ্যম (ক্যাশ অন ডেলিভারি / বিকাশ / নগদ / রকেট) এবং অর্ডার কনফার্মেশন বা পাসওয়ার্ড রিসেট ওটিপি (OTP)-এর জন্য ইমেইল ঠিকানা।',
    ],
  },
  {
    id: 'privacy-3',
    enTitle: '3. How We Use & Protect Your Data',
    bnTitle: '৩. তথ্যের ব্যবহার ও সুরক্ষা',
    enBody: [
      'Your information is used strictly to verify orders, dispatch deliveries accurately (Paikgacha 40 Taka; Khulna, Bagerhat, Satkhira, Jashore 80 Taka), send order confirmation emails, and process 5-minute single-use password reset OTP verification. We never sell, rent, or trade your personal contact information to third-party marketers.',
      'Shopping cart items are saved locally in your browser for convenience, while verified orders and catalog records are protected with authenticated cloud infrastructure.',
    ],
    bnBody: [
      'আপনার তথ্য শুধুমাত্র অর্ডার যাচাই, সঠিক ঠিকানায় পণ্য পৌঁছে দেওয়া (পাইকগাছা ৪০ টাকা; খুলনা, বাগেরহাট, সাতক্ষীরা ও যশোর ৮০ টাকা), অর্ডার কনফার্মেশন ইমেইল পাঠানো এবং ৫ মিনিট মেয়াদী ওটিপি (OTP) যাচাইয়ের কাজে ব্যবহৃত হয়। আমরা কখনোই গ্রাহকের তথ্য তৃতীয় পক্ষের কাছে বিক্রি বা ভাড়া দিই না।',
    ],
  },
  {
    id: 'privacy-4',
    enTitle: '4. Your Rights & Data Requests',
    bnTitle: '৪. আপনার অধিকার ও যোগাযোগ',
    enBody: [
      'You may request to review, update, or remove your order contact details at any time by emailing paikgachaonlineshopping@gmail.com or calling +880 1614-261129.',
    ],
    bnBody: [
      'আপনি যেকোনো সময় আপনার ব্যক্তিগত তথ্য সংশোধন বা মুছে ফেলার অনুরোধ জানাতে পারেন আমাদের অফিসিয়াল ইমেইল paikgachaonlineshopping@gmail.com অথবা হটলাইন +880 1614-261129-এ যোগাযোগ করে।',
    ],
  },
];

const TERMS_SECTIONS: PolicySection[] = [
  {
    id: 'terms-1',
    enTitle: '1. Platform Governance & Acceptance',
    bnTitle: '১. প্ল্যাটফর্ম পরিচালনা ও সম্মতি',
    enBody: [
      'By browsing or placing an order on Paikgacha Online Shopping (POS) — a sister concern of MSI Vertex — you agree to these Terms & Conditions. All orders are processed from our main coastal hub at Paikgacha Zero Point, Khulna.',
    ],
    bnBody: [
      'MSI Vertex-এর অঙ্গপ্রতিষ্ঠান পাইকগাছা অনলাইন শপিং (POS) ব্যবহার বা অর্ডার করার মাধ্যমে আপনি এই শর্তাবলীতে সম্মতি প্রদান করছেন। সকল অর্ডার আমাদের পাইকগাছা জিরো পয়েন্ট, খুলনা মূল হাব থেকে প্রক্রিয়াকরণ করা হয়।',
    ],
  },
  {
    id: 'terms-2',
    enTitle: '2. Product Authenticity, Pricing & Stock',
    bnTitle: '২. পণ্যের মান, মূল্য ও স্টক',
    enBody: [
      'All prices are listed in Bangladeshi Taka (BDT / ৳) and reflect real-time inventory availability. Because Sundarbans honey, Dublar Char sun-dried fish, fresh coastal crab, sea fish, and seasonal palm sweets depend on natural harvests, stock quantities and pack prices may update dynamically without prior notice once an existing order is not yet placed.',
      'Once your order is confirmed, the price shown on your invoice is locked and will not change.',
    ],
    bnBody: [
      'সকল পণ্যের মূল্য বাংলাদেশী টাকায় (৳) প্রদর্শিত এবং রিয়েল-টাইম স্টক অনুযায়ী হালনাগাদ হয়। সুন্দরবনের মধু, দুবলার চরের শুঁটকি, তাজা কাঁকড়া ও সামুদ্রিক মাছ প্রাকৃতিক আহরণের ওপর নির্ভরশীল হওয়ায় নতুন অর্ডারের আগে স্টক ও মূল্য পরিবর্তিত হতে পারে। তবে অর্ডার কনফার্ম হয়ে গেলে ইনভয়েসে উল্লেখিত মূল্য অপরিবর্তিত থাকে।',
    ],
  },
  {
    id: 'terms-3',
    enTitle: '3. Delivery Coverage, Charges & Cash on Delivery (COD)',
    bnTitle: '৩. ডেলিভারি এলাকা, চার্জ ও ক্যাশ অন ডেলিভারি (COD)',
    enBody: [
      'Paikgacha Upazila (Local Hub Delivery): Flat 40 Taka (৳40). Same-day or next-day doorstep delivery across Paikgacha municipal & union areas.',
      'Khulna, Bagerhat, Satkhira & Jashore Districts (Regional Delivery): Flat 80 Taka (৳80) via trusted regional courier & hub dispatch.',
      'Cash on Delivery (COD) is available across our entire delivery coverage so you can inspect sealed packages upon arrival and pay conveniently in cash. Digital payment options (bKash, Nagad, Rocket) are also supported.',
    ],
    bnBody: [
      'পাইকগাছা উপজেলা: মাত্র ৪০ টাকা (৳৪০) ডেলিভারি চার্জ। পাইকগাছা পৌরসভা ও ইউনিয়নসমূহে দ্রুত হোম ডেলিভারি।',
      'খুলনা, বাগেরহাট, সাতক্ষীরা ও যশোর জেলা: মাত্র ৮০ টাকা (৳৮০) ডেলিভারি চার্জ।',
      'আমাদের সম্পূর্ণ ডেলিভারি এলাকায় ক্যাশ অন ডেলিভারি (COD) সুবিধা চালু রয়েছে—পণ্য হাতে পেয়ে যাচাই করে মূল্য পরিশোধ করতে পারবেন। পাশাপাশি বিকাশ, নগদ ও রকেট পেমেন্ট সুবিধাও রয়েছে।',
    ],
  },
  {
    id: 'terms-4',
    enTitle: '4. Order Verification & Cancellations',
    bnTitle: '৪. অর্ডার যাচাই ও বাতিলকরণ',
    enBody: [
      'Our team may confirm your mobile number and address before dispatching perishable coastal goods. Orders may be cancelled free of charge before they enter the "Packed" or "Shipped" stage by contacting paikgachaonlineshopping@gmail.com or +880 1614-261129.',
    ],
    bnBody: [
      'পচনশীল ও তাজা উপকূলীয় পণ্য পাঠানোর আগে আমাদের টিম আপনার মোবাইল নম্বর ও ঠিকানা নিশ্চিত করতে পারে। অর্ডার "Packed" বা "Shipped" হওয়ার আগে paikgachaonlineshopping@gmail.com বা +880 1614-261129-এ যোগাযোগ করে কোনো চার্জ ছাড়াই অর্ডার বাতিল করা যাবে।',
    ],
  },
];

const RETURN_SECTIONS: PolicySection[] = [
  {
    id: 'return-1',
    enTitle: '1. Doorstep Inspection Under Cash on Delivery (COD)',
    bnTitle: '১. ক্যাশ অন ডেলিভারিতে (COD) হাতে পেয়ে যাচাই সুবিধা',
    enBody: [
      'At Paikgacha Online Shopping (POS), customer trust comes first. When receiving a Cash on Delivery (COD) parcel in Paikgacha (৳40) or Khulna, Bagerhat, Satkhira, and Jashore (৳80), please inspect the outer seal, quantity, and product match in front of the delivery rider.',
    ],
    bnBody: [
      'পাইকগাছা অনলাইন শপিং (POS)-এ গ্রাহকের আস্থাই আমাদের মূল শক্তি। পাইকগাছা (৪০ টাকা) কিংবা খুলনা, বাগেরহাট, সাতক্ষীরা ও যশোরে (৮০ টাকা) ক্যাশ অন ডেলিভারি (COD) গ্রহণের সময় ডেলিভারি প্রতিনিধির সামনে পণ্যের সিল, পরিমাণ ও সঠিকতা যাচাই করে নিন।',
    ],
  },
  {
    id: 'return-2',
    enTitle: '2. Eligible Return & Replacement Conditions',
    bnTitle: '২. রিটার্ন ও রিপ্লেসমেন্টের শর্তাবলী',
    enBody: [
      'You are eligible for a free replacement or refund if: (a) you received the wrong product or pack size, (b) the honey jar, oil bottle, clayware, or sealed pack arrived damaged or leaking, or (c) perishable coastal items (fresh crab, sea fish, shutki, dairy/ghee) arrived spoiled or below quality standards.',
      'Please report perishable or damaged item issues within 24 hours of delivery with a clear photo or short unboxing video sent to paikgachaonlineshopping@gmail.com or WhatsApp (+880 1614-261129). Non-perishable eco crafts, cotton items, and earthenware can be reported within 3 days if unused and in original condition.',
    ],
    bnBody: [
      'নিম্নোক্ত ক্ষেত্রে আপনি বিনামূল্যে রিপ্লেসমেন্ট বা রিফান্ড পাবেন: (ক) ভুল পণ্য বা ভুল ওজনের প্যাক এলে, (খ) মধুর জার, তেলের বোতল, মাটির পণ্য বা সিলড প্যাক ভাঙা বা লিক অবস্থায় পৌঁছালে, অথবা (গ) তাজা কাঁকড়া, সামুদ্রিক মাছ, শুঁটকি বা ঘি নষ্ট বা নিম্নমানের হলে।',
      'পচনশীল বা ক্ষতিগ্রস্ত পণ্যের ক্ষেত্রে ডেলিভারির ২৪ ঘণ্টার মধ্যে স্পষ্ট ছবি বা ভিডিওসহ paikgachaonlineshopping@gmail.com অথবা হোয়াটসঅ্যাপে (+880 1614-261129) জানান। অ-পচনশীল হস্তশিল্প ও মাটির পণ্য অব্যবহৃত অবস্থায় ৩ দিনের মধ্যে জানানো যাবে।',
    ],
  },
  {
    id: 'return-3',
    enTitle: '3. Non-Returnable Situations',
    bnTitle: '৩. যে ক্ষেত্রে রিটার্ন প্রযোজ্য নয়',
    enBody: [
      'Opened or partially consumed food packs (honey, spices, pickles, shutki, rice, ghee) cannot be returned due to food safety hygiene unless there is a verified quality defect.',
    ],
    bnBody: [
      'খাদ্য নিরাপত্তার স্বার্থে খোলা বা আংশিক ব্যবহৃত খাদ্যপণ্য (মধু, মসলা, আচার, শুঁটকি, চাল, ঘি) কোনো মানগত ত্রুটি ছাড়া ফেরত নেওয়া সম্ভব নয়।',
    ],
  },
  {
    id: 'return-4',
    enTitle: '4. Refund Process & Timeline',
    bnTitle: '৪. রিফান্ড প্রক্রিয়া ও সময়সীমা',
    enBody: [
      'Approved refunds are processed within 3 to 5 working days via bKash, Nagad, Rocket, or cash adjustment on replacement delivery. If the error was on our side, POS (a sister concern of MSI Vertex) bears 100% of the return delivery cost.',
    ],
    bnBody: [
      'অনুমোদিত রিফান্ড ৩ থেকে ৫ কর্মদিবসের মধ্যে বিকাশ, নগদ, রকেট অথবা রিপ্লেসমেন্ট ডেলিভারির সাথে সমন্বয় করে পরিশোধ করা হয়। আমাদের ত্রুটির কারণে রিটার্ন হলে রিটার্ন ডেলিভারি চার্জ সম্পূর্ণভাবে POS (MSI Vertex-এর অঙ্গপ্রতিষ্ঠান) বহন করবে।',
    ],
  },
];

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-1',
    enQuestion: 'Who operates Paikgacha Online Shopping (POS)?',
    bnQuestion: 'পাইকগাছা অনলাইন শপিং (POS) কারা পরিচালনা করে?',
    enAnswer:
      'Paikgacha Online Shopping (POS) is an official coastal e-commerce platform and a sister concern of MSI Vertex, operating from Paikgacha Zero Point, Paikgacha, Khulna-9280, Bangladesh.',
    bnAnswer:
      'পাইকগাছা অনলাইন শপিং (POS) হলো MSI Vertex-এর একটি অনুমোদিত অঙ্গপ্রতিষ্ঠান (Sister Concern), যা পাইকগাছা জিরো পয়েন্ট, পাইকগাছা, খুলনা-৯২৮০ থেকে সরাসরি পরিচালিত হয়।',
  },
  {
    id: 'faq-2',
    enQuestion: 'What are your delivery areas and delivery charges?',
    bnQuestion: 'আপনাদের ডেলিভারি এলাকা ও ডেলিভারি চার্জ কত?',
    enAnswer:
      'Delivery within Paikgacha Upazila is 40 Taka (৳40). Regional delivery to Khulna, Bagerhat, Satkhira, and Jashore districts is 80 Taka (৳80).',
    bnAnswer:
      'পাইকগাছা উপজেলার মধ্যে ডেলিভারি চার্জ মাত্র ৪০ টাকা (৳৪০)। এবং খুলনা, বাগেরহাট, সাতক্ষীরা ও যশোর জেলায় ডেলিভারি চার্জ মাত্র ৮০ টাকা (৳৮০)।',
  },
  {
    id: 'faq-3',
    enQuestion: 'Is Cash on Delivery (COD) available?',
    bnQuestion: 'ক্যাশ অন ডেলিভারি (COD) সুবিধা কি আছে?',
    enAnswer:
      'Yes! Cash on Delivery (COD) is available across Paikgacha, Khulna, Bagerhat, Satkhira, and Jashore. You can check your package at delivery and pay in cash, or choose bKash, Nagad, or Rocket during checkout.',
    bnAnswer:
      'হ্যাঁ! পাইকগাছা, খুলনা, বাগেরহাট, সাতক্ষীরা ও যশোর—সব এলাকায় ক্যাশ অন ডেলিভারি (COD) সুবিধা রয়েছে। পণ্য হাতে পেয়ে টাকা পরিশোধ করতে পারবেন, অথবা চেকআউটের সময় বিকাশ, নগদ বা রকেট বেছে নিতে পারবেন।',
  },
  {
    id: 'faq-4',
    enQuestion: 'Are your Sundarbans honey, Dublar Char shutki, and Chui Jhal authentic?',
    bnQuestion: 'সুন্দরবনের মধু, দুবলার চরের শুঁটকি ও চুই ঝাল কি শতভাগ খাঁটি?',
    enAnswer:
      'Yes. Every batch is sourced directly from traditional Sundarbans honey collectors (Mawalis), Dublar Char sun-drying yards, and local Paikgacha farms with no artificial sugar syrup, formalin, or chemical preservatives.',
    bnAnswer:
      'জি, শতভাগ খাঁটি। সুন্দরবনের মৌয়ালদের সংগৃহীত প্রাকৃতিক মধু, দুবলার চরের রাসায়নিকমুক্ত শুঁটকি এবং পাইকগাছার স্থানীয় চাষিদের আসল চুই ঝাল সরাসরি সংগ্রহ ও যাচাই করে সরবরাহ করা হয়।',
  },
  {
    id: 'faq-5',
    enQuestion: 'How does password reset work if I forget my account password?',
    bnQuestion: 'অ্যাকাউন্টের পাসওয়ার্ড ভুলে গেলে কীভাবে রিসেট করব?',
    enAnswer:
      'Click Account → Forgot Password and enter your email address. We send a 6-digit One-Time Password (OTP) to your email that stays valid for 5 minutes so you can securely set a new password.',
    bnAnswer:
      'Account → Forgot Password-এ ক্লিক করে আপনার ইমেইল দিন। আপনার ইমেইলে একটি ৬ সংখ্যার ওটিপি (OTP) পাঠানো হবে যা ৫ মিনিট পর্যন্ত কার্যকর থাকবে, এবং এর মাধ্যমে নিরাপদে নতুন পাসওয়ার্ড সেট করতে পারবেন।',
  },
  {
    id: 'faq-6',
    enQuestion: 'How can I contact customer support or request a return?',
    bnQuestion: 'কাস্টমার সাপোর্ট বা রিটার্নের জন্য কীভাবে যোগাযোগ করব?',
    enAnswer:
      'Email us at paikgachaonlineshopping@gmail.com or call/WhatsApp our order hotline at +880 1614-261129 with your POS order ID (e.g., POS-...) and we will assist promptly.',
    bnAnswer:
      'আপনার POS অর্ডার আইডি (যেমন: POS-...) সহ ইমেইল করুন paikgachaonlineshopping@gmail.com-এ অথবা কল/হোয়াটসঅ্যাপ করুন +880 1614-261129 নম্বরে। আমাদের টিম দ্রুত সহায়তা করবে।',
  },
];

export const TrustPolicyPage: React.FC<TrustPolicyPageProps> = ({
  activePage,
  onSelectPage,
  onBackToStore,
}) => {
  const [openFaqId, setOpenFaqId] = useState<string>(FAQ_ITEMS[0].id);

  const pageMeta: Record<
    TrustPageId,
    { titleEn: string; titleBn: string; subtitleEn: string; subtitleBn: string }
  > = {
    privacy: {
      titleEn: 'Privacy Policy',
      titleBn: 'গোপনীয়তা নীতি',
      subtitleEn:
        'How Paikgacha Online Shopping (POS), a sister concern of MSI Vertex, safeguards your personal and order information.',
      subtitleBn:
        'MSI Vertex-এর অঙ্গপ্রতিষ্ঠান পাইকগাছা অনলাইন শপিং (POS) কীভাবে আপনার ব্যক্তিগত ও অর্ডার তথ্যের নিরাপত্তা নিশ্চিত করে।',
    },
    terms: {
      titleEn: 'Terms & Conditions',
      titleBn: 'শর্তাবলী',
      subtitleEn:
        'Transparent terms for ordering authentic Sundarbans & coastal products, regional delivery charges, and Cash on Delivery (COD).',
      subtitleBn:
        'সুন্দরবন ও উপকূলীয় পণ্য অর্ডার, ডেলিভারি চার্জ এবং ক্যাশ অন ডেলিভারি (COD) সংক্রান্ত স্বচ্ছ শর্তাবলী।',
    },
    'return-refund': {
      titleEn: 'Return & Refund Policy',
      titleBn: 'রিটার্ন ও রিফান্ড নীতি',
      subtitleEn:
        'Fair doorstep inspection, fast replacement, and refund protection for perishable and artisan coastal goods.',
      subtitleBn:
        'পচনশীল ও উপকূলীয় পণ্যের জন্য হাতে পেয়ে যাচাই, দ্রুত রিপ্লেসমেন্ট এবং সহজ রিফান্ড সুবিধা।',
    },
    faq: {
      titleEn: 'Frequently Asked Questions (FAQ)',
      titleBn: 'সচরাচর জিজ্ঞাসিত প্রশ্নাবলী',
      subtitleEn:
        'Quick English & Bangla answers about MSI Vertex, Paikgacha & regional Khulna delivery, Cash on Delivery (COD), and product authenticity.',
      subtitleBn:
        'MSI Vertex, পাইকগাছা ও আঞ্চলিক ডেলিভারি, ক্যাশ অন ডেলিভারি (COD) এবং পণ্যের মান নিয়ে সাধারণ প্রশ্নের উত্তর।',
    },
  };

  const currentMeta = pageMeta[activePage];
  const activeSections =
    activePage === 'privacy'
      ? PRIVACY_SECTIONS
      : activePage === 'terms'
      ? TERMS_SECTIONS
      : activePage === 'return-refund'
      ? RETURN_SECTIONS
      : [];

  return (
    <section
      id={`trust-policy-page-${activePage}`}
      className="bg-slate-50/70 py-8 sm:py-12 min-h-[70vh]"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-6">
        {/* Top Back Navigation & Policy Tab Switcher */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <button
            id="trust-back-to-store-btn"
            type="button"
            onClick={onBackToStore}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-white hover:bg-emerald-50 text-slate-800 hover:text-emerald-800 border border-slate-200 text-xs font-bold transition-colors self-start cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>Back to Storefront / শপে ফিরে যান</span>
          </button>

          <div className="inline-flex items-center gap-1.5 max-w-full text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg self-start sm:self-auto">
            <Building2 className="w-3.5 h-3.5 shrink-0" />
            <span className="break-words">Paikgacha Online Shopping (POS) · Sister Concern of MSI Vertex</span>
          </div>
        </div>

        {/* 4-Page Policy Navigation Strip */}
        <nav
          aria-label="Store Policy Pages"
          className="grid grid-cols-2 lg:grid-cols-4 gap-2.5"
        >
          {TRUST_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activePage === tab.id;
            return (
              <a
                key={tab.id}
                id={`policy-tab-${tab.id}`}
                href={tab.hash}
                onClick={(e) => {
                  e.preventDefault();
                  onSelectPage(tab.id);
                }}
                className={`flex items-center gap-2.5 px-3.5 py-3 rounded-xl border text-left transition-all ${
                  isActive
                    ? 'bg-emerald-900 text-white border-emerald-900 shadow-sm'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/40'
                }`}
              >
                <Icon
                  className={`w-4 h-4 flex-shrink-0 ${
                    isActive ? 'text-amber-300' : 'text-emerald-700'
                  }`}
                />
                <div className="min-w-0">
                  <span className="block text-xs font-extrabold truncate">{tab.labelEn}</span>
                  <span
                    className={`block text-[11px] truncate ${
                      isActive ? 'text-emerald-200' : 'text-slate-500'
                    }`}
                  >
                    {tab.labelBn}
                  </span>
                </div>
              </a>
            );
          })}
        </nav>

        {/* Page Header Banner */}
        <div className="rounded-2xl bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-950 text-white p-6 sm:p-8 border border-emerald-800 space-y-3">
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              {currentMeta.titleEn}
            </h1>
            <p className="text-base sm:text-lg font-bold text-amber-300">{currentMeta.titleBn}</p>
          </div>
          <p className="text-xs sm:text-sm text-emerald-100 leading-relaxed max-w-3xl">
            {currentMeta.subtitleEn}
          </p>
          <p className="text-xs sm:text-sm text-emerald-200/90 leading-relaxed max-w-3xl">
            {currentMeta.subtitleBn}
          </p>
        </div>

        {/* Key Service Facts Strip (Delivery Areas, COD, Official Contact) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center flex-shrink-0">
              <Truck className="w-4 h-4" />
            </div>
            <div className="text-xs space-y-1">
              <p className="font-extrabold text-slate-900">Delivery Charges / ডেলিভারি চার্জ</p>
              <p className="text-slate-600">
                <strong>Paikgacha (পাইকগাছা):</strong> ৳40 (40 Taka)
              </p>
              <p className="text-slate-600">
                <strong>Khulna, Bagerhat, Satkhira &amp; Jashore:</strong> ৳80 (80 Taka)
              </p>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center flex-shrink-0">
              <Banknote className="w-4 h-4" />
            </div>
            <div className="text-xs space-y-1">
              <p className="font-extrabold text-slate-900">Payment / পেমেন্ট মাধ্যম</p>
              <p className="text-slate-600">
                <strong>Cash on Delivery (COD)</strong> across all coverage districts.
              </p>
              <p className="text-slate-600">
                ক্যাশ অন ডেলিভারি (COD) সহ বিকাশ, নগদ ও রকেট সুবিধা।
              </p>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center flex-shrink-0">
              <Mail className="w-4 h-4" />
            </div>
            <div className="text-xs space-y-1 min-w-0">
              <p className="font-extrabold text-slate-900">Official Support / যোগাযোগ</p>
              <a
                href="mailto:paikgachaonlineshopping@gmail.com"
                className="block font-bold text-emerald-700 hover:underline break-all"
              >
                paikgachaonlineshopping@gmail.com
              </a>
              <p className="text-slate-600 flex items-center gap-1">
                <Phone className="w-3 h-3 text-slate-400" />
                <span>+880 1614-261129</span>
              </p>
            </div>
          </div>
        </div>

        {/* Policy Body Sections OR Interactive FAQ Accordion */}
        {activePage === 'faq' ? (
          <div id="trust-faq-list" className="space-y-3">
            {FAQ_ITEMS.map((item) => {
              const isOpen = openFaqId === item.id;
              return (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl border border-slate-200 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqId(isOpen ? '' : item.id)}
                    aria-expanded={isOpen}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <div className="space-y-0.5">
                      <p className="text-sm font-extrabold text-slate-900">{item.enQuestion}</p>
                      <p className="text-xs font-semibold text-emerald-800">{item.bnQuestion}</p>
                    </div>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-500 flex-shrink-0 transition-transform ${
                        isOpen ? 'rotate-180 text-emerald-700' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-5 pt-1 border-t border-slate-100 space-y-2.5 text-xs sm:text-sm leading-relaxed">
                      <p className="text-slate-700">{item.enAnswer}</p>
                      <p className="text-slate-800 bg-emerald-50/60 border border-emerald-100 rounded-xl p-3">
                        {item.bnAnswer}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="space-y-4">
            {activeSections.map((sec) => (
              <article
                key={sec.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-3"
              >
                <div className="border-b border-slate-100 pb-2.5">
                  <h2 className="text-sm sm:text-base font-extrabold text-slate-900">
                    {sec.enTitle}
                  </h2>
                  <h3 className="text-xs sm:text-sm font-bold text-emerald-800 mt-0.5">
                    {sec.bnTitle}
                  </h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm leading-relaxed">
                  <div className="space-y-2 text-slate-700">
                    {sec.enBody.map((para, idx) => (
                      <p key={idx}>{para}</p>
                    ))}
                  </div>
                  <div className="space-y-2 text-slate-800 bg-slate-50 border border-slate-100 rounded-xl p-3.5">
                    {sec.bnBody.map((para, idx) => (
                      <p key={idx}>{para}</p>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Bottom Store Hub & MSI Vertex Assurance Card */}
        <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
          <div className="flex items-start gap-3 min-w-0">
            <MapPin className="w-4 h-4 text-emerald-700 flex-shrink-0 mt-0.5" />
            <div className="space-y-0.5 min-w-0">
              <p className="font-extrabold text-slate-900 break-words">
                Paikgacha Online Shopping (POS) — A Sister Concern of MSI Vertex
              </p>
              <p className="text-slate-600 break-words">
                Main Hub: Paikgacha Zero Point, Paikgacha, Khulna-9280, Bangladesh · Email:{' '}
                <a
                  href="mailto:paikgachaonlineshopping@gmail.com"
                  className="font-bold text-emerald-700 hover:underline break-all"
                >
                  paikgachaonlineshopping@gmail.com
                </a>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onBackToStore}
            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold transition-colors whitespace-nowrap self-start sm:self-auto cursor-pointer"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    </section>
  );
};
