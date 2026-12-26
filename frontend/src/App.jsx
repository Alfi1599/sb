import React, { useState, useEffect, useMemo } from 'react';
import { MapPin, Phone, Clock, Search, Menu, X, ShoppingBag, Settings, ShieldCheck, ChevronRight, Plus, Minus, Trash2, Edit3, Eye, Sparkles, Calendar, Award, Image as ImageIcon, CheckCircle2, Lock, Unlock, Database, Server, Code, ArrowRight, Mail, UtensilsCrossed, Coffee, Croissant, Cake } from 'lucide-react';
import { adminLogin, adminChangePassword, getSiteSettings, saveSiteSettings, submitEnquiry, getBranches, getBranchMenu, getAdminProducts, createAdminProduct, updateAdminProduct, deleteAdminProduct, uploadAdminProductImage } from "./services/api.js";


// Social media icons (inline SVG; no extra package required)
const Instagram = ({ className = "" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none"
       stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"
       strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" />
  </svg>
);

const Facebook = ({ className = "" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor"
       aria-hidden="true">
    <path d="M13.5 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.5 1.6-1.5h1.7V3.9c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3V10H7.3v3h2.8v8h3.4Z" />
  </svg>
);


// --- INITIAL DATA (Clearly marked as fictional sample data) ---

const INITIAL_SETTINGS = {
  brandName: "Sundaram Bakery",
  slogan: "Not Just a Bakery, A Tradition of Taste.",
  heritageIntroEnabled: true,
  onlineOrderingEnabled: false, // DEFAULT: FALSE (Informational mode)
  announcement: "Festival Pre-Orders & Gift Hampers are now open at all branches!",
  contactEmail: "namaste@sundarambakery.example.com",
  contactPhone: "+91 422 200 1234",
};

const CATEGORIES = [
  "All",
  "Cakes and Pastries",
  "Puffs and Snacks",
  "Bread and Buns",
  "Sweets",
  "Biscuits and Cookies",
  "Beverages",
  "Special Products"
];

const INITIAL_PRODUCTS = [
  {
    id: 1,
    name: "Traditional Plum Cake (Sample)",
    category: "Cakes and Pastries",
    price: 380,
    description: "Rich, dark fruit cake matured with dry fruits and warm traditional spices. A festive classic.",
    veg: true,
    available: true,
    featured: true,
    image: "https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 2,
    name: "Classic Veg Puff (Sample)",
    category: "Puffs and Snacks",
    price: 25,
    description: "Flaky, golden-baked puff pastry stuffed with spiced potatoes, carrots, and green peas.",
    veg: true,
    available: true,
    featured: true,
    image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 3,
    name: "Masala Egg Puff (Sample)",
    category: "Puffs and Snacks",
    price: 35,
    description: "Crisp layered pastry encasing a boiled egg and aromatic onion-pepper masala.",
    veg: false,
    available: true,
    featured: false,
    image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 4,
    name: "Sweet Butter Bun (Sample)",
    category: "Bread and Buns",
    price: 40,
    description: "Soft, pillowy milk bun generously slathered with fresh cultured butter and a dusting of sugar.",
    veg: true,
    available: true,
    featured: true,
    image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 5,
    name: "Nattu Sakkarai Rusk (Sample)",
    category: "Biscuits and Cookies",
    price: 120,
    description: "Twice-baked crunchy tea rusks lightly sweetened with traditional country jaggery.",
    veg: true,
    available: true,
    featured: false,
    image: "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 6,
    name: "Cardamom Butter Biscuits (Sample)",
    category: "Biscuits and Cookies",
    price: 160,
    description: "Melt-in-the-mouth heritage cookies infused with freshly crushed green cardamom.",
    veg: true,
    available: true,
    featured: true,
    image: "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 7,
    name: "Mysore Pak (Sample)",
    category: "Sweets",
    price: 280,
    description: "Traditional ghee-rich gram flour sweet prepared in small batches for authentic texture.",
    veg: true,
    available: true,
    featured: false,
    image: "https://images.unsplash.com/photo-1589119908995-c6838fa146f7?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 8,
    name: "Filter Coffee Decoction (Sample)",
    category: "Beverages",
    price: 140,
    description: "Freshly brewed strong South Indian degree coffee decoction bottle (250ml).",
    veg: true,
    available: true,
    featured: false,
    image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 9,
    name: "Honey Cake Slice (Sample)",
    category: "Special Products",
    price: 45,
    description: "Nostalgic soft sponge soaked in warm honey syrup, topped with jam and desiccated coconut.",
    veg: true,
    available: true,
    featured: true,
    image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80"
  }
];

const INITIAL_BRANCHES = [
  {
    id: 1,
    name: "Aranthangi Court Branch",
    address: "Near Aranthangi Court, Kattumavadi - Aranthangi Rd, Aranthangi, Tamil Nadu 614616",
    phone: "+91 422 200 1001",
    hours: "7:00 AM – 9:30 PM (Daily)",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Near+Aranthangi+Court+Kattumavadi+Aranthangi+Rd+Aranthangi+Tamil+Nadu+614616",
    note: "Full bakery kitchen & festive hamper counter",
    image: "https://images.unsplash.com/photo-1517433670267-08bbd4be890f?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 2,
    name: "Peravurani Road Branch",
    address: "Peravurani - Aranthangi Rd, Aranthangi, Tamil Nadu 614616",
    phone: "+91 422 200 1002",
    hours: "7:30 AM – 10:00 PM (Daily)",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Peravurani+Aranthangi+Rd+Aranthangi+Tamil+Nadu+614616",
    note: "Includes sit-down tea & puffs counter",
    image: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 3,
    name: "Agni Bazar Branch",
    address: "Fathima Kalandar Complex, Agni Bazar, 93, Big Bazaar St, opp. Indane Gas, Aranthangi, Tamil Nadu 614616",
    phone: "+91 422 200 1003",
    hours: "6:30 AM – 9:00 PM (Daily)",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Fathima+Kalandar+Complex+Agni+Bazar+93+Big+Bazaar+St+Aranthangi+Tamil+Nadu+614616",
    note: "Fresh bread & morning buns available from 6:30 AM",
    image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 4,
    name: "Sri Bharathi Maligai Branch",
    address: "5X7R+XQQ Sri Bharathi Maligai, Aranthangi, Tamil Nadu 614616",
    phone: "+91 422 200 1004",
    hours: "7:00 AM – 9:30 PM (Daily)",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=5X7R+XQQ+Sri+Bharathi+Maligai+Aranthangi+Tamil+Nadu+614616",
    note: "Convenient neighborhood bakery counter",
    image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=600&q=80"
  }
];

const INITIAL_TIMELINE = [
  {
    year: "[YEAR]",
    title: "The Humble Beginning",
    description: "Placeholder for founding story: Enter details about the founder, the original oven, and the first neighborhood bakery location."
  },
  {
    year: "[YEAR]",
    title: "Signature Recipes Established",
    description: "Placeholder for milestone: Document the creation of Sundaram Bakery's most beloved breads, puffs, and festive plum cakes."
  },
  {
    year: "[YEAR]",
    title: "Branch Expansion",
    description: "Placeholder for growth: Share the story of expanding to multiple branches across the city while maintaining traditional quality."
  },
  {
    year: "Today",
    title: "A Tradition of Taste",
    description: "Continuing the legacy for new generations with authentic ingredients, family-friendly hospitality, and freshly baked goods every day."
  }
];

const GALLERY_IMAGES = [
  { url: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80", caption: "Morning Bread Batch" },
  { url: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=600&q=80", caption: "Golden Flaky Pastries" },
  { url: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80", caption: "Celebration Cakes" },
  { url: "https://images.unsplash.com/photo-1517433670267-08bbd4be890f?auto=format&fit=crop&w=600&q=80", caption: "Warm Bakery Interior" }
];


// --- MANUALLY WRITTEN TAMIL CONTENT ---
const TAMIL_CATEGORIES = {
  "All": "அனைத்தும்",
  "Cakes and Pastries": "கேக்குகள் மற்றும் பேஸ்ட்ரிகள்",
  "Puffs and Snacks": "பஃப் மற்றும் சிற்றுண்டிகள்",
  "Bread and Buns": "ரொட்டி மற்றும் பன்கள்",
  "Sweets": "இனிப்புகள்",
  "Biscuits and Cookies": "பிஸ்கட் மற்றும் குக்கீஸ்",
  "Beverages": "பானங்கள்",
  "Special Products": "சிறப்புப் பொருட்கள்"
};

const TAMIL_PRODUCTS = {
  1: {
    name: "பாரம்பரிய ப்ளம் கேக்",
    category: "கேக்குகள் மற்றும் பேஸ்ட்ரிகள்",
    description: "உலர் பழங்கள் மற்றும் நறுமணமிக்க பாரம்பரிய மசாலாப் பொருட்களுடன் தயாரிக்கப்படும் செறிவான சுவையுள்ள கேக். விழாக்காலத்தின் சிறப்பான இனிப்பு."
  },
  2: {
    name: "காய்கறி பஃப்",
    category: "பஃப் மற்றும் சிற்றுண்டிகள்",
    description: "மசாலா கலந்த உருளைக்கிழங்கு, கேரட் மற்றும் பச்சைப் பட்டாணி நிரப்பப்பட்ட மொறுமொறுப்பான பொன்னிற பஃப்."
  },
  3: {
    name: "மசாலா முட்டை பஃப்",
    category: "பஃப் மற்றும் சிற்றுண்டிகள்",
    description: "வேகவைத்த முட்டை மற்றும் வெங்காயம், மிளகு சேர்த்த மணமிக்க மசாலா கலவையுடன் தயாரிக்கப்படும் அடுக்குப் பஃப்."
  },
  4: {
    name: "இனிப்பு வெண்ணெய் பன்",
    category: "ரொட்டி மற்றும் பன்கள்",
    description: "மென்மையான பால் பன்னில் புதிய வெண்ணெயும் லேசான இனிப்பும் சேர்க்கப்பட்ட சுவையான சிற்றுண்டி."
  },
  5: {
    name: "நாட்டுச் சர்க்கரை ரஸ்க்",
    category: "பிஸ்கட் மற்றும் குக்கீஸ்",
    description: "பாரம்பரிய நாட்டுச் சர்க்கரையின் இனிப்புடன் இருமுறை சுடப்பட்ட மொறுமொறுப்பான தேநீர் ரஸ்க்."
  },
  6: {
    name: "ஏலக்காய் வெண்ணெய் பிஸ்கட்",
    category: "பிஸ்கட் மற்றும் குக்கீஸ்",
    description: "புதிதாகத் தூளாக்கிய ஏலக்காயின் மணத்துடன் வாயில் கரையும் மென்மையான வெண்ணெய் பிஸ்கட்."
  },
  7: {
    name: "மைசூர் பாக்",
    category: "இனிப்புகள்",
    description: "நெய், கடலை மாவு ஆகியவற்றைக் கொண்டு சிறு தொகுதிகளாகத் தயாரிக்கப்படும் பாரம்பரிய இனிப்பு."
  },
  8: {
    name: "ஃபில்டர் காபி டிகாக்ஷன்",
    category: "பானங்கள்",
    description: "தென்னிந்திய முறையில் தயாரிக்கப்பட்ட அடர்த்தியான ஃபில்டர் காபி டிகாக்ஷன். 250 மில்லி பாட்டில்."
  },
  9: {
    name: "தேன் கேக் துண்டு",
    category: "சிறப்புப் பொருட்கள்",
    description: "தேன் பாகில் ஊறவைத்து, ஜாம் மற்றும் தேங்காய்த் துருவல் சேர்க்கப்பட்ட மென்மையான ஸ்பாஞ்ச் கேக்."
  }
};

const TAMIL_BRANCHES = {
  1: {
    name: "அறந்தாங்கி நீதிமன்றக் கிளை",
    note: "முழுமையான பேக்கரி சமையலறை மற்றும் விழாக்காலப் பரிசுத் தொகுப்பு விற்பனைப் பகுதி."
  },
  2: {
    name: "பேராவூரணி சாலை கிளை",
    note: "அமர்ந்து தேநீர் அருந்தவும் பஃப் சுவைக்கவும் தனிப்பகுதி உள்ளது."
  },
  3: {
    name: "அக்னி பஜார் கிளை",
    note: "காலை 6:30 மணி முதல் புதிய ரொட்டி மற்றும் காலை நேர பன்கள் கிடைக்கும்."
  },
  4: {
    name: "ஸ்ரீ பாரதி மளிகை கிளை",
    note: "அருகிலுள்ள மக்களுக்கான வசதியான பேக்கரி விற்பனைப் பகுதி."
  }
};

const TAMIL_TIMELINE = [
  {
    title: "எளிய தொடக்கம்",
    description: "நிறுவனர், முதல் அடுப்பு மற்றும் முதல் பேக்கரி அமைந்த இடம் குறித்த உறுதிப்படுத்தப்பட்ட விவரங்கள் இங்கு சேர்க்கப்பட வேண்டும்."
  },
  {
    title: "தனித்துவமான சமையல் குறிப்புகள்",
    description: "சுந்தரம் பேக்கரியின் சிறப்பான ரொட்டிகள், பஃப்கள் மற்றும் விழாக்கால ப்ளம் கேக்குகள் பற்றிய உண்மையான தகவல்கள் இங்கு சேர்க்கப்பட வேண்டும்."
  },
  {
    title: "கிளைகளின் வளர்ச்சி",
    description: "புதிய கிளைகள் தொடங்கப்பட்ட ஆண்டுகள் மற்றும் அவற்றின் வளர்ச்சி பற்றிய உரிமையாளரால் உறுதிப்படுத்தப்பட்ட விவரங்கள் இங்கு சேர்க்கப்பட வேண்டும்."
  },
  {
    title: "தொடரும் சுவைப் பாரம்பரியம்",
    description: "தரமான பொருட்கள், அன்பான வரவேற்பு மற்றும் புதிதாகத் தயாரிக்கப்படும் பேக்கரி உணவுகள் மூலம் வாடிக்கையாளர்களை வரவேற்கும் நோக்கம்."
  }
];

const TAMIL_GALLERY = [
  "காலைப் பொழுதின் புதிய ரொட்டிகள்",
  "பொன்னிற மொறுமொறுப்பான பேஸ்ட்ரிகள்",
  "கொண்டாட்டங்களுக்கான கேக்குகள்",
  "அன்பான பேக்கரி உள் அமைப்பு"
];

// --- HELPER SVG: Traditional Brand Emblem ---
const HeritageEmblem = ({ className = "w-16 h-16", color = "#D4AF37" }) => (
  <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="50" cy="50" r="46" stroke={color} strokeWidth="2" />
    <circle cx="50" cy="50" r="40" stroke={color} strokeWidth="1" strokeDasharray="3 3" />
    <path d="M50 14L54 24L65 25L57 32L59 43L50 37L41 43L43 32L35 25L46 24L50 14Z" fill={color} opacity="0.9" />
    <text x="50" y="64" textAnchor="middle" fill={color} fontSize="28" fontFamily="Georgia, serif" fontWeight="bold">S</text>
    <path d="M30 76Q50 86 70 76" stroke={color} strokeWidth="2" strokeLinecap="round" />
  </svg>
);

// --- MAIN APPLICATION ---
export default function App({ mode = "public" }) {
  const isAdminPage = mode === "admin";
  // Core App State
  const [settings, setSettings] = useState(INITIAL_SETTINGS);
  const [siteAnnouncement, setSiteAnnouncement] = useState({
    announcement_en: INITIAL_SETTINGS.announcement,
    announcement_ta: "அனைத்து கிளைகளிலும் விழாக்கால முன்பதிவுகளும் பரிசுத் தொகுப்புகளும் கிடைக்கின்றன!",
    announcement_enabled: true
  });
  const [announcementSaving, setAnnouncementSaving] = useState(false);
  const [announcementError, setAnnouncementError] = useState("");
  const [products, setProducts] = useState(isAdminPage ? INITIAL_PRODUCTS : []);
  const [productSaving, setProductSaving] = useState(false);
  const [productError, setProductError] = useState("");
  const [productImageFile, setProductImageFile] = useState(null);
  const [removeProductImage, setRemoveProductImage] = useState(false);
  const [branches, setBranches] = useState(INITIAL_BRANCHES);
  const [selectedBranchId, setSelectedBranchId] = useState(null);
  const [menuLoading, setMenuLoading] = useState(false);
  const [menuError, setMenuError] = useState("");
  const [timeline, setTimeline] = useState(INITIAL_TIMELINE);

  // Navigation & Intro State
  const [showIntro, setShowIntro] = useState(!isAdminPage && INITIAL_SETTINGS.heritageIntroEnabled);
  const [introFading, setIntroFading] = useState(false);
  const [activeView, setActiveView] = useState(isAdminPage ? "admin" : "home"); // public or admin
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [language, setLanguage] = useState(() => {
    try {
      return window.localStorage.getItem("sundaram-bakery-language") || "en";
    } catch {
      return "en";
    }
  });

  const isTamil = language === "ta";
  const tr = (english, tamil) => isTamil ? tamil : english;
  const sloganText = isTamil && settings.slogan === INITIAL_SETTINGS.slogan
    ? "வெறும் பேக்கரி அல்ல; சுவையைப் பேணும் பாரம்பரியம்."
    : settings.slogan;
  const announcementText = isTamil
    ? siteAnnouncement.announcement_ta
    : siteAnnouncement.announcement_en;


  // Menu Filter State
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [vegOnly, setVegOnly] = useState(false);

  // Optional Cart State (only active when onlineOrderingEnabled === true)
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const showToast = (message) => {
  setToast(message);
  setTimeout(() => {
    setToast(null);
  }, 3000);
};
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [enquiryForm, setEnquiryForm] = useState({
    customer_name: "",
    phone: "",
    message: ""
  });
  const [enquiryBusy, setEnquiryBusy] = useState(false);
  const [enquiryError, setEnquiryError] = useState("");
  const [enquirySuccess, setEnquirySuccess] = useState("");

  // Admin State
  const [adminTab, setAdminTab] = useState("settings"); // 'settings' | 'products'
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [showAdminLogin, setShowAdminLogin] = useState(isAdminPage);
  const [adminUsername, setAdminUsername] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [adminAccessToken, setAdminAccessToken] = useState("");
  const [adminRole, setAdminRole] = useState("");
  const [loginError, setLoginError] = useState("");
  const [changePasswordForm, setChangePasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });
  const [passwordError, setPasswordError] = useState("");
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [newProduct, setNewProduct] = useState({
    name: "", category: "Cakes and Pastries", price: "", description: "", veg: true, available: true, image: ""
  });


  useEffect(() => {
    try {
      window.localStorage.setItem("sundaram-bakery-language", language);
    } catch {
      // Language selection still works for the current page session.
    }
  }, [language]);


  // Load active branches from the database (public page only).
  useEffect(() => {
    if (isAdminPage) return;

    let cancelled = false;

    getBranches()
      .then((rows) => {
        if (cancelled) return;

        if (!Array.isArray(rows) || rows.length === 0) {
          setBranches([]);
          setProducts([]);
          setMenuError("No active bakery branches are currently available.");
          return;
        }

        const normalizedBranches = rows.map((branch, index) => {
          const fallback = INITIAL_BRANCHES[index % INITIAL_BRANCHES.length];

          return {
            ...branch,
            hours: branch.opening_hours || "Please contact the branch",
            mapUrl: branch.maps_url || (branch.address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(branch.address)}` : ""),
            phone: branch.phone || branch.whatsapp_number || "Contact branch",
            image: fallback.image,
            note: "Choose this branch to view its menu and prices.",
          };
        });

        setBranches(normalizedBranches);
        setSelectedBranchId((currentId) => {
          const stillExists = normalizedBranches.some(
            (branch) => String(branch.id) === String(currentId)
          );
          return stillExists ? currentId : normalizedBranches[0].id;
        });
      })
      .catch(() => {
        if (cancelled) return;
        setBranches([]);
        setProducts([]);
        setMenuError("Unable to load bakery branches. Please try again later.");
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Load products and prices for the selected branch (public page only).
  useEffect(() => {
    if (isAdminPage) return;
    if (selectedBranchId === null || selectedBranchId === undefined) return;

    let cancelled = false;

    async function loadSelectedBranchMenu() {
      setMenuLoading(true);
      setMenuError("");
      setProducts([]);

      try {
        const menu = await getBranchMenu(selectedBranchId);

        if (cancelled) return;
        if (!Array.isArray(menu)) {
          throw new Error("The menu response was invalid.");
        }

        setProducts(menu.map((item) => ({
          id: item.id,
          branchProductId: item.branch_product_id,
          name: item.name,
          category: item.category,
          description: item.description || "",
          price: Number(item.price),
          image: item.image_url || null,
          veg: Boolean(item.is_veg ?? item.veg),
          available: Boolean(item.is_available ?? item.available),
          featured: false,
        })));
      } catch (error) {
        if (cancelled) return;
        setProducts([]);
        setMenuError("Unable to load this branch menu. Please try again later.");
      } finally {
        if (!cancelled) setMenuLoading(false);
      }
    }

    loadSelectedBranchMenu();

    return () => {
      cancelled = true;
    };
  }, [selectedBranchId]);

  const refreshAdminProducts = async (token = adminAccessToken) => {
    if (!token) return;
    const rows = await getAdminProducts(token);
    setProducts(rows.map((item) => ({
      ...item,
      id: item.id,
      image: item.image_url || item.image || null,
      price: Number(item.price),
      veg: Boolean(item.veg),
      available: Boolean(item.available),
      featured: false,
    })));
  };

  // Load persistent bilingual announcement settings from Flask.
  useEffect(() => {
    let cancelled = false;

    getSiteSettings()
      .then(data => {
        if (cancelled) return;

        // An updated_at value indicates that an admin has saved settings.
        const hasSavedSettings = Boolean(data.updated_at);

        setSiteAnnouncement({
          announcement_en: hasSavedSettings
            ? data.announcement_en
            : INITIAL_SETTINGS.announcement,
          announcement_ta: hasSavedSettings
            ? data.announcement_ta
            : "அனைத்து கிளைகளிலும் விழாக்கால முன்பதிவுகளும் பரிசுத் தொகுப்புகளும் கிடைக்கின்றன!",
          announcement_enabled: hasSavedSettings
            ? Boolean(data.announcement_enabled)
            : true
        });
      })
      .catch(error => {
        if (!cancelled) {
          setAnnouncementError(error.message || "Could not load announcement settings.");
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);


  // Submit a customer enquiry to Flask and MySQL.
  const handleEnquirySubmit = async (e) => {
    e.preventDefault();
    setEnquiryError("");
    setEnquirySuccess("");

    if (!enquiryForm.message.trim()) {
      setEnquiryError("Please enter your enquiry.");
      return;
    }

    setEnquiryBusy(true);

    try {
      await submitEnquiry({
        customer_name: enquiryForm.customer_name.trim(),
        phone: enquiryForm.phone.trim(),
        message: enquiryForm.message.trim()
      });

      setEnquiryForm({
        customer_name: "",
        phone: "",
        message: ""
      });

      setEnquirySuccess(
        tr("Your enquiry has been received successfully.",
           "உங்கள் விசாரணை வெற்றிகரமாகப் பெறப்பட்டது.")
      );
    } catch (error) {
      setEnquiryError(error.message || "Unable to submit your enquiry.");
    } finally {
      setEnquiryBusy(false);
    }
  };

  // Open the separate Admin page.
  const handleAdminAccess = () => {
    window.location.assign("/admin.html");
  };

  // Authenticate against the Flask backend.
  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setLoginError("");

    try {
      const result = await adminLogin(adminUsername.trim(), adminPassword);

      if (!result.access_token) {
        throw new Error("The server did not return an access token.");
      }

      setAdminAccessToken(result.access_token);
      setAdminRole(result.role || "");
      setIsAdminAuthenticated(true);
      setShowAdminLogin(false);
      setActiveView("admin");
      setAdminPassword("");
      try {
        await refreshAdminProducts(result.access_token);
      } catch (productLoadError) {
        setProductError(productLoadError.message || "Could not load saved products.");
      }
      showToast("Admin login successful.");
    } catch (error) {
      setLoginError(error.message || "Unable to sign in.");
    }
  };

  // Change the currently authenticated admin's password.
  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordError("");

    if (changePasswordForm.newPassword !== changePasswordForm.confirmPassword) {
      setPasswordError("New password and confirmation do not match.");
      return;
    }

    if (changePasswordForm.newPassword.length < 12) {
      setPasswordError("New password must contain at least 12 characters.");
      return;
    }

    if (!adminAccessToken) {
      setPasswordError("Your session has expired. Please sign in again.");
      return;
    }

    setPasswordBusy(true);

    try {
      await adminChangePassword(
        adminAccessToken,
        changePasswordForm.currentPassword,
        changePasswordForm.newPassword
      );

      setChangePasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
      });

      // Clear this browser's session and ask the admin to sign in again.
      setAdminAccessToken("");
      setAdminRole("");
      setIsAdminAuthenticated(false);
      setActiveView("home");
      setAdminUsername("");
      setAdminPassword("");
      setAdminTab("settings");
      showToast("Password changed. Please sign in again.");
    } catch (error) {
      setPasswordError(error.message || "Could not change password.");
    } finally {
      setPasswordBusy(false);
    }
  };


  // Save bilingual announcement settings to MySQL through Flask.
  const handleSaveAnnouncement = async (e) => {
    e.preventDefault();
    setAnnouncementError("");

    if (!adminAccessToken) {
      setAnnouncementError("Please sign in again to save announcement settings.");
      return;
    }

    setAnnouncementSaving(true);

    try {
      const result = await saveSiteSettings(adminAccessToken, siteAnnouncement);

      setSiteAnnouncement({
        announcement_en: result.announcement_en,
        announcement_ta: result.announcement_ta,
        announcement_enabled: result.announcement_enabled
      });

      showToast(result.message || "Announcement saved successfully.");
    } catch (error) {
      setAnnouncementError(error.message || "Could not save announcement.");
    } finally {
      setAnnouncementSaving(false);
    }
  };

  // Handle Admin Logout
  const handleAdminLogout = () => {
    setIsAdminAuthenticated(false);
    setAdminAccessToken("");
    setAdminRole("");
    setAdminUsername("");
    setAdminPassword("");
    setChangePasswordForm({
      currentPassword: "",
      newPassword: "",
      confirmPassword: ""
    });
    setPasswordError("");
    setActiveView(isAdminPage ? "admin" : "home");
    setShowAdminLogin(isAdminPage);
    setAdminTab("settings");
    showToast("Logged out of Admin Panel.");
  };

  // Image selection is optional. The file is uploaded to R2 only when Save is pressed.
  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setProductError("Choose a JPG, PNG or WebP image.");
      e.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setProductError("Image must be 5 MB or smaller.");
      e.target.value = "";
      return;
    }
    setProductError("");
    setProductImageFile(file);
    setNewProduct(prev => ({ ...prev, image: URL.createObjectURL(file) }));
  };

  // Cinematic Heritage Intro Auto-dismiss (5 seconds)
  useEffect(() => {
    if (!showIntro) return;
    const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setShowIntro(false);
      return;
    }

    const fadeTimer = setTimeout(() => setIntroFading(true), 4300);
    const hideTimer = setTimeout(() => setShowIntro(false), 5000);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, [showIntro]);

  const skipIntro = () => {
    setIntroFading(true);
    setTimeout(() => setShowIntro(false), 400);
  };

  // Filtered Menu Products
  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchesCat = selectedCategory === "All" || p.category === selectedCategory;
      const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            p.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesVeg = !vegOnly || p.veg;
      return matchesCat && matchesSearch && matchesVeg;
    });
  }, [products, selectedCategory, searchQuery, vegOnly]);

  // Cart Actions (Only reachable when onlineOrderingEnabled is true)
  const addToCart = (product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, qty: item.qty + 1 } : item);
      }
      return [...prev, { ...product, qty: 1 }];
    });
    showToast(isTamil ? `${TAMIL_PRODUCTS[product.id]?.name || product.name} கூடையில் சேர்க்கப்பட்டது` : `Added ${product.name} to basket`);
  };

  const updateCartQty = (id, delta) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = item.qty + delta;
        return newQty > 0 ? { ...item, qty: newQty } : null;
      }
      return item;
    }).filter(Boolean));
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  // Admin Product Actions — every change is persisted through Flask to PostgreSQL.
  const resetProductForm = () => {
    setNewProduct({ name: "", category: "Cakes and Pastries", price: "", description: "", veg: true, available: true, image: "" });
    setProductImageFile(null);
    setRemoveProductImage(false);
    setEditingProduct(null);
    setProductError("");
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    setProductError("");
    if (!adminAccessToken) {
      setProductError("Please sign in again before saving products.");
      return;
    }
    if (!newProduct.name.trim() || newProduct.price === "") {
      setProductError("Product name and price are required.");
      return;
    }
    setProductSaving(true);
    try {
      let imageUrl = newProduct.image && /^https?:\/\//i.test(newProduct.image)
        ? newProduct.image
        : "";
      if (productImageFile) {
        const uploaded = await uploadAdminProductImage(adminAccessToken, productImageFile);
        imageUrl = uploaded.image_url;
      }
      const payload = {
        name: newProduct.name.trim(),
        category: newProduct.category,
        price: Number(newProduct.price),
        description: newProduct.description.trim(),
        is_veg: newProduct.veg,
        is_available: newProduct.available,
      };
      if (imageUrl) payload.image_url = imageUrl;
      if (editingProduct) {
        if (removeProductImage) { payload.image_url = ""; payload.remove_image = true; }
        await updateAdminProduct(adminAccessToken, editingProduct.id, payload);
      } else {
        // Backend assigns the product to all active branches by default.
        await createAdminProduct(adminAccessToken, payload);
      }
      await refreshAdminProducts();
      resetProductForm();
      showToast(editingProduct ? "Product updated successfully." : "Product saved to the database.");
    } catch (error) {
      setProductError(error.message || "Could not save the product.");
    } finally {
      setProductSaving(false);
    }
  };

  const handleEditProduct = (product) => {
    setEditingProduct(product);
    setProductImageFile(null);
    setRemoveProductImage(false);
    setProductError("");
    setNewProduct({
      name: product.name,
      category: product.category,
      price: String(product.price),
      description: product.description || "",
      veg: Boolean(product.veg),
      available: Boolean(product.available),
      image: product.image || "",
    });
  };

  const handleDeleteProduct = async (id) => {
    if (!adminAccessToken) return;
    if (!window.confirm("Delete this product from all branches?")) return;
    setProductError("");
    try {
      await deleteAdminProduct(adminAccessToken, id);
      await refreshAdminProducts();
      if (editingProduct?.id === id) resetProductForm();
      showToast("Product deleted from the catalogue.");
    } catch (error) {
      setProductError(error.message || "Could not delete the product.");
    }
  };

  const toggleProductAvailability = async (product) => {
    if (!adminAccessToken) return;
    try {
      await updateAdminProduct(adminAccessToken, product.id, { available: !product.available });
      await refreshAdminProducts();
    } catch (error) {
      setProductError(error.message || "Could not update product availability.");
    }
  };

  return (
    <div className="min-h-screen font-sans text-[#2C1810] bg-[#FAF4E8] selection:bg-[#6B1D1D] selection:text-[#FAF4E8]">
      {/* Custom Styles for Traditional Typography & Patterns */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,400&family=Lora:wght@400;500;600&display=swap');
        .font-serif-heritage { font-family: 'Playfair Display', Georgia, serif; }
        .font-body-heritage { font-family: 'Lora', Georgia, serif; }
        .bg-kolam-pattern {
          background-color: #2C1810;
          background-image: radial-gradient(#D4AF37 0.7px, transparent 0.7px), radial-gradient(#D4AF37 0.7px, #2C1810 0.7px);
          background-size: 28px 28px;
          background-position: 0 0, 14px 14px;
        }
        .border-vintage-double {
          border: 3px double #C5A059;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-heritage-in {
          animation: fadeIn 0.8s ease-out forwards;
        }
      `}</style>

      {/* --- 1. CINEMATIC HERITAGE INTRO SCREEN --- */}
      {!isAdminPage && showIntro && (
        <div
          onClick={skipIntro}
          className={`fixed inset-0 z-50 flex flex-col items-center justify-center p-6 text-center cursor-pointer transition-opacity duration-700 bg-kolam-pattern ${
            introFading ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
        >
          <div className="max-w-lg w-full p-8 sm:p-12 rounded-2xl bg-[#2C1810]/95 border-vintage-double shadow-2xl animate-heritage-in">
            <HeritageEmblem className="w-24 h-24 mx-auto mb-6 animate-pulse" />
            <p className="text-[#D4AF37] uppercase tracking-[0.25em] text-xs font-semibold mb-3">
              {tr("Official Digital Heritage", "சுந்தரம் பேக்கரியின் பாரம்பரிய இணைய இல்லம்")}
            </p>
            <h1 className="font-serif-heritage text-4xl sm:text-5xl text-[#FAF4E8] font-bold mb-4">
              {settings.brandName}
            </h1>
            <div className="w-24 h-[1px] bg-[#D4AF37] mx-auto mb-5" />
            <p className="font-body-heritage italic text-lg text-[#E8D8B8] mb-8">
              "{sloganText}"
            </p>
            <button
              onClick={(e) => { e.stopPropagation(); skipIntro(); }}
              className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#D4AF37] text-[#2C1810] font-semibold text-sm tracking-wide hover:bg-[#e5c158] transition-all shadow-lg"
            >
              {tr("Enter Website", "இணையதளத்திற்குள் செல்ல")} <ArrowRight className="w-4 h-4" />
            </button>
            <p className="text-[#A89378] text-xs mt-5">
              {tr("Tap anywhere to skip • Entering automatically in 5s", "தொடர திரையைத் தொடவும் • 5 விநாடிகளில் தானாகத் திறக்கும்")}
            </p>
          </div>
        </div>
      )}

      {/* --- TOAST NOTIFICATION --- */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#2C1810] text-[#FAF4E8] border border-[#D4AF37] px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 animate-heritage-in">
          <CheckCircle2 className="w-5 h-5 text-[#D4AF37]" />
          <span className="text-sm font-medium">{toast}</span>
        </div>
      )}

      {/* --- TOP ANNOUNCEMENT BAR --- */}
      {!isAdminPage && siteAnnouncement.announcement_enabled && announcementText.trim() && (
        <div className="bg-[#6B1D1D] text-[#FAF4E8] text-xs sm:text-sm py-2 px-4 text-center font-medium tracking-wide border-b border-[#D4AF37]/40">
          <span className="inline-flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
            {announcementText}
          </span>
        </div>
      )}

      {/* --- NAVIGATION BAR --- */}
{!isAdminPage && (
      <header className="sticky top-0 z-40 bg-[#2C1810]/95 backdrop-blur-md text-[#FAF4E8] border-b border-[#D4AF37]/30 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          {/* Brand Logo */}
          <button
            onClick={() => setActiveView("home")}
            className="flex items-center gap-3 text-left group"
          >
            <HeritageEmblem className="w-11 h-11 transition-transform group-hover:scale-105" />
            <div>
              <span className="font-serif-heritage text-xl sm:text-2xl font-bold tracking-wide text-[#FAF4E8] block leading-tight">
                {settings.brandName}
              </span>
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#D4AF37] block">
                Heritage Bakery
              </span>
            </div>
          </button>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#E8D8B8]">
            {activeView === "home" ? (
              <>
                <a href="#heritage" className="hover:text-[#D4AF37] transition-colors">{language === "ta" ? "எங்கள் பாரம்பரியம்" : "Our Heritage"}</a>
                <a href="#menu" className="hover:text-[#D4AF37] transition-colors">{language === "ta" ? "உணவுப் பட்டியல்" : "Digital Menu"}</a>
                <a href="#branches" className="hover:text-[#D4AF37] transition-colors">{language === "ta" ? "கிளைகள்" : "Branches"}</a>
                <a href="#gallery" className="hover:text-[#D4AF37] transition-colors">{language === "ta" ? "புகைப்படங்கள்" : "Gallery"}</a>
                <a href="#contact" className="hover:text-[#D4AF37] transition-colors">{language === "ta" ? "தொடர்பு" : "Contact"}</a>
              </>
            ) : (
              <button
                onClick={() => setActiveView("home")}
                className="text-[#D4AF37] hover:underline flex items-center gap-1"
              >
                ← Back to Public Website
              </button>
            )}
          </nav>

          {/* Right Action Controls */}
          <div className="flex items-center gap-3">
            {activeView === "home" && (
              <div className="flex items-center rounded-full border border-[#D4AF37]/60 p-1 text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() => setLanguage("ta")}
                  aria-pressed={language === "ta"}
                  className={`px-2.5 py-1.5 rounded-full transition-colors ${
                    language === "ta"
                      ? "bg-[#D4AF37] text-[#2C1810]"
                      : "text-[#FAF4E8] hover:text-[#D4AF37]"
                  }`}
                >
                  தமிழ்
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage("en")}
                  aria-pressed={language === "en"}
                  className={`px-2.5 py-1.5 rounded-full transition-colors ${
                    language === "en"
                      ? "bg-[#D4AF37] text-[#2C1810]"
                      : "text-[#FAF4E8] hover:text-[#D4AF37]"
                  }`}
                >
                  English
                </button>
              </div>
            )}

            {/* Optional Shopping Cart (ONLY visible when ONLINE_ORDERING = TRUE) */}
            {settings.onlineOrderingEnabled && activeView === "home" && (
              <button
                onClick={() => setCartOpen(true)}
                className="relative flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#6B1D1D] border border-[#D4AF37]/60 text-[#FAF4E8] text-xs font-semibold hover:bg-[#822424] transition-colors"
              >
                <ShoppingBag className="w-4 h-4 text-[#D4AF37]" />
                <span className="hidden sm:inline">{tr("Basket", "கூடை")}</span>
                {cartCount > 0 && (
                  <span className="ml-1 px-1.5 py-0.5 rounded-full bg-[#D4AF37] text-[#2C1810] text-[10px] font-bold">
                    {cartCount}
                  </span>
                )}
              </button>
            )}

            {/* Admin View Indicator / Logout (Only visible when logged in as Owner) */}
            {activeView === "admin" && isAdminAuthenticated && (
              <button
                onClick={handleAdminLogout}
                className="flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-semibold border border-[#D4AF37] bg-[#D4AF37] text-[#2C1810] transition-all hover:bg-[#e5c158]"
              >
                <Lock className="w-4 h-4" />
                <span className="hidden sm:inline">Exit & Lock Admin</span>
              </button>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-[#D4AF37]"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Nav */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#2C1810] border-t border-[#D4AF37]/20 px-4 py-4 space-y-3 text-sm">
            <a href="#heritage" onClick={() => { setActiveView("home"); setMobileMenuOpen(false); }} className="block py-1 text-[#E8D8B8]">{language === "ta" ? "எங்கள் பாரம்பரியம்" : "Our Heritage"}</a>
            <a href="#menu" onClick={() => { setActiveView("home"); setMobileMenuOpen(false); }} className="block py-1 text-[#E8D8B8]">{language === "ta" ? "உணவுப் பட்டியல்" : "Digital Menu"}</a>
            <a href="#branches" onClick={() => { setActiveView("home"); setMobileMenuOpen(false); }} className="block py-1 text-[#E8D8B8]">{language === "ta" ? "கிளைகள்" : "Branches"}</a>
            <a href="#gallery" onClick={() => { setActiveView("home"); setMobileMenuOpen(false); }} className="block py-1 text-[#E8D8B8]">{language === "ta" ? "புகைப்படங்கள்" : "Gallery"}</a>
            <a href="#contact" onClick={() => { setActiveView("home"); setMobileMenuOpen(false); }} className="block py-1 text-[#E8D8B8]">{language === "ta" ? "தொடர்பு" : "Contact"}</a>
          </div>
        )}
      </header>
      )}

      {/* ========================================================= */}
      {/* VIEW 1: PUBLIC DIGITAL HERITAGE WEBSITE                   */}
      {/* ========================================================= */}
      {!isAdminPage && activeView === "home" && (
        <main>
          {/* --- HERO SECTION --- */}
          <section className="relative bg-[#2C1810] text-[#FAF4E8] overflow-hidden">
            <div className="absolute inset-0 opacity-25">
              <img
                src="https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1600&q=80"
                alt="Traditional Bakery Breads"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="absolute inset-0 bg-gradient-to-r from-[#2C1810] via-[#2C1810]/85 to-[#2C1810]/50" />

            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 lg:py-32">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#D4AF37]/50 bg-[#2C1810]/60 text-[#D4AF37] text-xs uppercase tracking-[0.2em] mb-6">
                  {tr("Official Digital Home", "சுவைப் பாரம்பரியத்தின் டிஜிட்டல் இல்லம்")}
                </div>
                <h1 className="font-serif-heritage text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-5">
                  {settings.brandName}
                </h1>
                <p className="font-body-heritage italic text-xl sm:text-2xl text-[#E8D8B8] mb-6">
                  "{sloganText}"
                </p>
                <p className="text-[#D4C5B0] text-base sm:text-lg leading-relaxed mb-9 max-w-xl">
                  {tr(
                    "Welcome to our digital heritage experience. Explore our traditional recipes, crafted fresh daily with warmth, authenticity, and timeless flavors across all our neighborhood branches.",
                    "சுந்தரம் பேக்கரியின் சுவைப் பாரம்பரியத்திற்கு அன்புடன் வரவேற்கிறோம். பாரம்பரிய உணவு வகைகள், அன்றாடப் புத்துணர்ச்சி மற்றும் அன்பான விருந்தோம்பல் ஆகியவற்றை எங்கள் கிளைகள் வழியாக அறிந்துகொள்ளுங்கள்."
                  )}
                </p>

                <div className="flex flex-wrap gap-4">
                  <a
                    href="#menu"
                    className="px-7 py-3.5 rounded-full bg-[#D4AF37] text-[#2C1810] font-semibold text-sm tracking-wide hover:bg-[#e5c158] transition-all shadow-lg inline-flex items-center gap-2"
                  >
                    <UtensilsCrossed className="w-4 h-4" /> {tr("View Digital Menu", "உணவுப் பட்டியலைப் பார்க்க")}
                  </a>
                  <a
                    href="#branches"
                    className="px-7 py-3.5 rounded-full border border-[#FAF4E8]/40 text-[#FAF4E8] font-semibold text-sm tracking-wide hover:bg-[#FAF4E8]/10 transition-all inline-flex items-center gap-2"
                  >
                    <MapPin className="w-4 h-4 text-[#D4AF37]" /> {tr("Find Our Branches", "எங்கள் கிளைகளைக் காண")}
                  </a>
                </div>

                {/* Subtle status indicator for ordering mode */}
                <div className="mt-8 inline-flex items-center gap-2 text-xs text-[#C5A059] bg-[#2C1810]/80 px-3.5 py-1.5 rounded-lg border border-[#D4AF37]/30">
                  {settings.onlineOrderingEnabled ? (
                    <><Unlock className="w-3.5 h-3.5" /> {tr("Online Ordering is currently ENABLED by Owner", "உரிமையாளரால் இணையவழி ஆர்டர் வசதி இயக்கப்பட்டுள்ளது")}</>
                  ) : (
                    <><Lock className="w-3.5 h-3.5" /> {tr("Informational Mode • Visit any branch to purchase freshly baked goods", "தகவல் அறியும் பகுதி • புதிதாகத் தயாரித்த உணவுகளை வாங்க அருகிலுள்ள கிளைக்கு வருக")}</>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* --- HERITAGE & STORY TIMELINE --- */}
          <section id="heritage" className="py-20 bg-[#FAF4E8] border-b border-[#E2D3B8]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center max-w-2xl mx-auto mb-16">
                <p className="text-[#6B1D1D] uppercase tracking-[0.2em] text-xs font-bold mb-2">
                  {tr("Our Legacy", "எங்கள் பாரம்பரியம்")}
                </p>
                <h2 className="font-serif-heritage text-3xl sm:text-4xl font-bold text-[#2C1810] mb-4">
                  {tr("Heritage & History", "வரலாறும் பாரம்பரியமும்")}
                </h2>
                <div className="w-20 h-[2px] bg-[#D4AF37] mx-auto mb-4" />
                <p className="text-sm text-[#5C4332] italic">
                  {tr(
                    "Note: Historical facts below are clearly labelled placeholders. Verified dates, founder details, and photographs can be updated by the bakery owner.",
                    "குறிப்பு: கீழே உள்ள வரலாற்றுத் தகவல்கள் மாதிரி உள்ளடக்கமாகும். சரிபார்க்கப்பட்ட ஆண்டுகள், நிறுவனர் விவரங்கள் மற்றும் புகைப்படங்களை பேக்கரி உரிமையாளர் பின்னர் சேர்க்கலாம்."
                  )}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {timeline.map((item, idx) => (
                  <div
                    key={idx}
                    className="bg-[#FFFDF9] p-7 rounded-2xl border border-[#DFCFAE] shadow-sm hover:shadow-md transition-shadow relative overflow-hidden"
                  >
                    <div className="w-10 h-1 bg-[#6B1D1D] mb-4 rounded-full" />
                    <span className="font-serif-heritage text-2xl font-bold text-[#D4AF37] block mb-2">
                      {isTamil && item.year === "[YEAR]" ? "[ஆண்டு]" : isTamil && item.year === "Today" ? "இன்று" : item.year}
                    </span>
                    <h3 className="font-serif-heritage text-lg font-bold text-[#2C1810] mb-2">
                      {isTamil ? (TAMIL_TIMELINE[idx]?.title || item.title) : item.title}
                    </h3>
                    <p className="text-sm text-[#5C4332] leading-relaxed">
                      {isTamil ? (TAMIL_TIMELINE[idx]?.description || item.description) : item.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* --- DIGITAL MENU CARD --- */}
          <section id="menu" className="py-20 bg-[#F3E9D2]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center max-w-2xl mx-auto mb-12">
                <p className="text-[#6B1D1D] uppercase tracking-[0.2em] text-xs font-bold mb-2">
                  {tr("Freshly Baked Daily", "தினமும் புதிதாகத் தயாரிக்கப்படும்")}
                </p>
                <h2 className="font-serif-heritage text-3xl sm:text-4xl font-bold text-[#2C1810] mb-4">
                  {tr("Digital Menu Card", "எங்கள் உணவுப் பட்டியல்")}
                </h2>
                <div className="w-20 h-[2px] bg-[#D4AF37] mx-auto mb-4" />
                <p className="text-sm text-[#5C4332]">
                  {tr(
                    "Browse our classic bakery offerings and transparent branch prices.",
                    "எங்கள் பேக்கரியின் உணவு வகைகளையும் கிளை வாரியான விலைகளையும் இங்கே பாருங்கள்."
                  )}
                  <span className="block text-xs italic mt-1 text-[#7A5C43]">
                    {tr("(Sample menu data shown for demonstration)", "(காட்சிக்காக வழங்கப்பட்ட மாதிரி உணவுப் பட்டியல்)")}
                  </span>
                </p>
              </div>

              {/* Database-backed branch selector */}
              <div className="bg-[#FFFDF9] p-5 rounded-2xl border border-[#DFCFAE] shadow-sm mb-6">
                <label
                  htmlFor="public-branch-selector"
                  className="block text-sm font-bold text-[#2C1810] mb-2"
                >
                  {tr("Choose Your Branch", "உங்கள் கிளையைத் தேர்ந்தெடுக்கவும்")}
                </label>
                <select
                  id="public-branch-selector"
                  value={selectedBranchId ?? ""}
                  onChange={(event) => {
                    setSelectedBranchId(event.target.value);
                    setSelectedCategory("All");
                    setSearchQuery("");
                  }}
                  disabled={branches.length === 0}
                  className="w-full sm:max-w-md px-4 py-3 rounded-xl border border-[#DFCFAE] bg-[#FAF4E8] text-sm text-[#2C1810] focus:outline-none focus:border-[#6B1D1D]"
                >
                  {branches.length === 0 && (
                    <option value="">
                      {tr("No branches available", "கிளைகள் கிடைக்கவில்லை")}
                    </option>
                  )}
                  {branches.map((branch) => (
                    <option key={branch.id} value={branch.id}>
                      {branch.name}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-[#7A5C43] mt-2">
                  {tr(
                    "Prices and availability are shown for the selected branch.",
                    "தேர்ந்தெடுத்த கிளைக்கான விலைகளும் கிடைக்கும் பொருட்களும் காட்டப்படும்."
                  )}
                </p>
              </div>

              {menuLoading && (
                <p className="text-center text-sm text-[#6B1D1D] mb-6">
                  {tr("Loading branch menu...", "கிளை உணவுப் பட்டியல் ஏற்றப்படுகிறது...")}
                </p>
              )}

              {!menuLoading && menuError && (
                <p role="alert" className="text-center text-sm text-[#9B1C1C] mb-6">
                  {menuError}
                </p>
              )}

              {!menuLoading && !menuError && selectedBranchId !== null && products.length === 0 && (
                <p className="text-center text-sm text-[#7A5C43] mb-6">
                  {tr(
                    "No products have been added to this branch yet.",
                    "இந்தக் கிளைக்கு இன்னும் பொருட்கள் சேர்க்கப்படவில்லை."
                  )}
                </p>
              )}

              {/* Search & Filter Controls */}
              <div className="bg-[#FFFDF9] p-4 sm:p-5 rounded-2xl border border-[#DFCFAE] shadow-sm mb-8 space-y-4">
                <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
                  <div className="relative w-full sm:max-w-md">
                    <Search className="w-4 h-4 text-[#8C7055] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder={tr("Search cakes, puffs, buns, biscuits...", "கேக், பஃப், பன், பிஸ்கட் போன்றவற்றைத் தேடுங்கள்...")}
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#DFCFAE] bg-[#FAF4E8]/50 text-sm focus:outline-none focus:border-[#6B1D1D]"
                    />
                  </div>
                  <label className="flex items-center gap-2 text-sm font-medium text-[#2C1810] cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={vegOnly}
                      onChange={(e) => setVegOnly(e.target.checked)}
                      className="w-4 h-4 accent-[#1B6B3A] rounded"
                    />
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3 h-3 border border-[#1B6B3A] flex items-center justify-center">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#1B6B3A]" />
                      </span>
                      {tr("Pure Veg Only", "சைவ உணவுகள் மட்டும்")}
                    </span>
                  </label>
                </div>

                {/* Category Pills */}
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {CATEGORIES.map(cat => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`whitespace-nowrap px-4 py-2 rounded-full text-xs font-semibold transition-all border ${
                        selectedCategory === cat
                          ? "bg-[#2C1810] text-[#FAF4E8] border-[#2C1810]"
                          : "bg-[#FAF4E8] text-[#5C4332] border-[#DFCFAE] hover:border-[#6B1D1D]"
                      }`}
                    >
                      {isTamil ? (TAMIL_CATEGORIES[cat] || cat) : cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Menu Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map(product => (
                  <div
                    key={product.id}
                    className={`bg-[#FFFDF9] rounded-2xl border border-[#DFCFAE] overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col ${
                      !product.available ? 'opacity-65 grayscale-[0.4]' : ''
                    }`}
                  >
                    <div className="relative h-48 overflow-hidden bg-[#2C1810]">
                      {product.image ? (
                        <img
                          src={product.image}
                          alt={product.name}
                          loading="lazy"
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-[#D4AF37] bg-gradient-to-br from-[#3A2118] to-[#6B1D1D]">
                          <ImageIcon className="w-10 h-10 mb-2 opacity-80" />
                          <span className="text-xs tracking-widest uppercase">Sundaram Bakery</span>
                        </div>
                      )}
                      {/* Veg / Non-Veg Badge */}
                      <div className="absolute top-3 left-3 bg-[#FFFDF9]/95 p-1.5 rounded shadow">
                        <div className={`w-3.5 h-3.5 border-2 flex items-center justify-center ${product.veg ? 'border-[#1B6B3A]' : 'border-[#9B1C1C]'}`}>
                          <div className={`w-1.5 h-1.5 rounded-full ${product.veg ? 'bg-[#1B6B3A]' : 'bg-[#9B1C1C]'}`} />
                        </div>
                      </div>
                      {/* Availability Badge */}
                      {!product.available && (
                        <div className="absolute inset-0 bg-[#2C1810]/60 flex items-center justify-center">
                          <span className="px-4 py-1.5 rounded-full bg-[#6B1D1D] text-[#FAF4E8] text-xs font-bold uppercase tracking-wider">
                            {tr("Currently Unavailable", "தற்போது கிடைக்கவில்லை")}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="p-5 flex-1 flex flex-col">
                      <div className="flex justify-between items-start gap-2 mb-2">
                        <span className="text-[11px] uppercase tracking-wider font-semibold text-[#6B1D1D]">
                          {isTamil ? (TAMIL_PRODUCTS[product.id]?.category || TAMIL_CATEGORIES[product.category] || product.category) : product.category}
                        </span>
                        <span className="font-serif-heritage text-xl font-bold text-[#2C1810]">
                          ₹{product.price}
                        </span>
                      </div>
                      <h3 className="font-serif-heritage text-lg font-bold text-[#2C1810] mb-2">
                        {isTamil ? (TAMIL_PRODUCTS[product.id]?.name || product.name) : product.name}
                      </h3>
                      <p className="text-sm text-[#5C4332] leading-relaxed mb-4 flex-1">
                        {isTamil ? (TAMIL_PRODUCTS[product.id]?.description || product.description) : product.description}
                      </p>

                      {/* CONDITIONAL: Only show Add to Cart if onlineOrderingEnabled === TRUE */}
                      {settings.onlineOrderingEnabled && product.available && (
                        <button
                          onClick={() => addToCart(product)}
                          className="w-full py-2.5 rounded-xl bg-[#6B1D1D] text-[#FAF4E8] text-sm font-semibold hover:bg-[#822424] transition-colors flex items-center justify-center gap-2 mt-auto"
                        >
                          <Plus className="w-4 h-4" /> {tr("Add to Basket", "கூடையில் சேர்க்கவும்")}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* --- MULTI-BRANCH MANAGEMENT DISPLAY --- */}
          <section id="branches" className="py-20 bg-[#FAF4E8]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center max-w-2xl mx-auto mb-14">
                <p className="text-[#6B1D1D] uppercase tracking-[0.2em] text-xs font-bold mb-2">
                  {tr("Visit Us In Person", "நேரில் வருகை தருங்கள்")}
                </p>
                <h2 className="font-serif-heritage text-3xl sm:text-4xl font-bold text-[#2C1810] mb-4">
                  {tr("Our Bakery Branches", "எங்கள் பேக்கரி கிளைகள்")}
                </h2>
                <div className="w-20 h-[2px] bg-[#D4AF37] mx-auto" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-7">
                {branches.map(branch => (
                  <div
                    key={branch.id}
                    className="bg-[#FFFDF9] rounded-2xl border border-[#DFCFAE] overflow-hidden shadow-sm hover:shadow-md transition-all"
                  >
                    <div className="h-44 overflow-hidden">
                      <img src={branch.image} alt={branch.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="p-6 space-y-3">
                      <h3 className="font-serif-heritage text-xl font-bold text-[#2C1810]">
                        {isTamil ? (TAMIL_BRANCHES[branch.id]?.name || branch.name) : branch.name}
                      </h3>
                      <p className="text-sm text-[#5C4332] flex items-start gap-2.5">
                        <MapPin className="w-4 h-4 text-[#6B1D1D] shrink-0 mt-0.5" />
                        <span>{branch.address}</span>
                      </p>
                      <p className="text-sm text-[#5C4332] flex items-center gap-2.5">
                        <Phone className="w-4 h-4 text-[#6B1D1D] shrink-0" />
                        <span>{branch.phone}</span>
                      </p>
                      <p className="text-sm text-[#5C4332] flex items-center gap-2.5">
                        <Clock className="w-4 h-4 text-[#6B1D1D] shrink-0" />
                        <span>{isTamil ? branch.hours.replace("(Daily)", "(தினமும்)") : branch.hours}</span>
                      </p>
                      <div className="pt-2 border-t border-[#EAE0C8]">
                        <p className="text-xs italic text-[#7A5C43] mb-4">{isTamil ? (TAMIL_BRANCHES[branch.id]?.note || branch.note) : branch.note}</p>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedBranchId(branch.id);
                            setSelectedCategory("All");
                            setSearchQuery("");
                            document.getElementById("menu")?.scrollIntoView({
                              behavior: "smooth",
                              block: "start"
                            });
                          }}
                          className="inline-flex items-center justify-center w-full py-2.5 mb-2 rounded-xl bg-[#6B1D1D] text-[#FAF4E8] text-xs font-bold uppercase tracking-wider hover:bg-[#822424] transition-colors"
                        >
                          {tr("View This Branch Menu", "இந்தக் கிளை உணவுப் பட்டியலைப் பார்க்க")}
                        </button>
                        <a
                          href={branch.mapUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center justify-center w-full py-2.5 rounded-xl border border-[#2C1810] text-[#2C1810] text-xs font-bold uppercase tracking-wider hover:bg-[#2C1810] hover:text-[#FAF4E8] transition-colors"
                        >
                          {tr("Open in Google Maps", "கூகுள் வரைபடத்தில் திறக்க")}
                        </a>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* --- PHOTO GALLERY --- */}
          <section id="gallery" className="py-16 bg-[#2C1810] text-[#FAF4E8]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
                <div>
                  <p className="text-[#D4AF37] uppercase tracking-[0.2em] text-xs font-bold mb-2">
                    {tr("Visual Storytelling", "எங்கள் சுவைப் பயணம்")}
                  </p>
                  <h2 className="font-serif-heritage text-3xl font-bold">{tr("From Our Ovens", "எங்கள் அடுப்பிலிருந்து உங்கள் இல்லம் வரை")}</h2>
                </div>
                <span className="text-xs text-[#C5A059] italic">{tr("Curated Bakery Highlights", "பேக்கரியின் சிறப்புத் தருணங்கள்")}</span>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {GALLERY_IMAGES.map((img, i) => (
                  <div key={i} className="group relative rounded-xl overflow-hidden aspect-square border border-[#D4AF37]/30">
                    <img src={img.url} alt={isTamil ? (TAMIL_GALLERY[i] || img.caption) : img.caption} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#2C1810]/90 via-transparent to-transparent flex items-end p-4">
                      <span className="text-xs font-medium text-[#FAF4E8]">{isTamil ? (TAMIL_GALLERY[i] || img.caption) : img.caption}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* --- HERITAGE FOOTER --- */}
          <footer id="contact" className="bg-[#1E100B] text-[#D4C5B0] pt-16 pb-8 border-t border-[#D4AF37]/30">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-10 pb-12 border-b border-[#3A241B]">

                {/* Bakery Information */}
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <HeritageEmblem className="w-10 h-10" />
                    <span className="font-serif-heritage text-xl font-bold text-[#FAF4E8]">
                      {settings.brandName}
                    </span>
                  </div>
                  <p className="text-sm italic text-[#E8D8B8] mb-4">
                    "{sloganText}"
                  </p>
                  <p className="text-xs text-[#A89378] leading-relaxed">
                    {tr(
                      "Traditional flavours, warm hospitality and a heritage of taste.",
                      "பாரம்பரியச் சுவை, அன்பான விருந்தோம்பல், தலைமுறைகள் போற்றும் சுவைப் பாரம்பரியம்."
                    )}
                  </p>
                </div>

                {/* Contact and Enquiry */}
                <div>
                  <h4 className="font-serif-heritage text-[#FAF4E8] font-bold mb-4">
                    {tr("Contact Us", "தொடர்புக்கு")}
                  </h4>

                  <p className="text-sm flex items-center gap-2 mb-3">
                    <Phone className="w-4 h-4 text-[#D4AF37]" />
                    <span>{settings.contactPhone}</span>
                  </p>

                  <p className="text-sm flex items-center gap-2 mb-4">
                    <Mail className="w-4 h-4 text-[#D4AF37]" />
                    <span>{settings.contactEmail}</span>
                  </p>

                  <button
                    type="button"
                    onClick={() => {
                      setEnquiryError("");
                      setEnquirySuccess("");
                      setEnquiryOpen(true);
                    }}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#D4AF37] text-[#2C1810] text-sm font-bold hover:bg-[#e5c158] transition-colors shadow-lg"
                  >
                    {tr("Send an Enquiry", "விசாரணை அனுப்புங்கள்")}
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <div className="flex gap-3 mt-5">
                    <a href="#contact" aria-label="Instagram"
                      className="p-2 rounded-full bg-[#2C1810] text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#2C1810] transition-colors">
                      <Instagram className="w-4 h-4" />
                    </a>
                    <a href="#contact" aria-label="Facebook"
                      className="p-2 rounded-full bg-[#2C1810] text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#2C1810] transition-colors">
                      <Facebook className="w-4 h-4" />
                    </a>
                  </div>
                </div>

                {/* Quick Controls */}
                <div>
                  <h4 className="font-serif-heritage text-[#FAF4E8] font-bold mb-4">
                    {tr("Quick Controls", "விரைவு வசதிகள்")}
                  </h4>

                  <button
                    onClick={() => {
                      setShowIntro(true);
                      setIntroFading(false);
                    }}
                    className="text-sm text-[#D4AF37] hover:underline block mb-3"
                  >
                    <Eye className="w-4 h-4 inline mr-1" />
                    {tr("Replay Heritage Intro Screen", "பாரம்பரிய அறிமுகத்தை மீண்டும் காண")}
                  </button>

                  <button
                    onClick={handleAdminAccess}
                    className="text-sm text-[#A89378] hover:text-[#D4AF37] flex items-center gap-2 mt-4 transition-colors"
                  >
                    <Lock className="w-4 h-4" />
                    {tr("Owner Login", "உரிமையாளர் உள்நுழைவு")}
                  </button>
                </div>
              </div>

              {/* Copyright and Developer Credit */}
              <div className="pt-7 text-center space-y-2">
                <p className="text-xs text-[#D4AF37] font-medium">
                  © 2026 Sundaram Bakery. {tr("All Rights Reserved.", "அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை.")}
                </p>
                <p className="text-xs text-[#A89378]">
                  {tr(
                    "Website Designed, Developed & Maintained by",
                    "இணையதள வடிவமைப்பு, உருவாக்கம் மற்றும் பராமரிப்பு:"
                  )}
                  {" "}
                  <span className="font-semibold text-[#D4AF37]">
                    Alfie Dev Studio
                  </span>
                </p>
              </div>
            </div>
          </footer>
        </main>
      )}

      {/* ========================================================= */}
      {/* VIEW 2: SECURE OWNER ADMIN DASHBOARD                      */}
      {/* ========================================================= */}
      {activeView === "admin" && isAdminAuthenticated && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#6B1D1D] mb-1">
                <ShieldCheck className="w-4 h-4" /> Role-Based Admin Panel
              </div>
              <h1 className="font-serif-heritage text-3xl font-bold text-[#2C1810]">
                {settings.brandName} Management
              </h1>
            </div>
            <div className="flex gap-2">
              {[
                { id: "settings", label: "Feature Toggles & Settings" },
                { id: "security", label: "Account Security" },
                { id: "products", label: "Manage Menu" },
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setAdminTab(tab.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
                    adminTab === tab.id
                      ? "bg-[#2C1810] text-[#FAF4E8] border-[#2C1810]"
                      : "bg-[#FFFDF9] text-[#5C4332] border-[#DFCFAE] hover:border-[#6B1D1D]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
              <button
                type="button"
                onClick={handleAdminLogout}
                className="px-4 py-2 rounded-xl text-xs font-bold border border-[#D4AF37] bg-[#D4AF37] text-[#2C1810] hover:bg-[#e5c158]"
              >
                <Lock className="w-3.5 h-3.5 inline mr-1" />
                Logout
              </button>
            </div>
          </div>

          {/* ADMIN TAB 1: FEATURE TOGGLES */}
          {adminTab === "settings" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Online Ordering Toggle */}
              <div className="bg-[#FFFDF9] p-6 rounded-2xl border-2 border-[#D4AF37]/60 shadow-sm">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div>
                    <h3 className="font-serif-heritage text-xl font-bold text-[#2C1810]">
                      Optional Online Ordering
                    </h3>
                    <p className="text-xs text-[#6B1D1D] font-semibold mt-1">
                      Default Setting: FALSE (Informational Website Only)
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      const next = !settings.onlineOrderingEnabled;
                      setSettings({ ...settings, onlineOrderingEnabled: next });
                      showToast(`Online Ordering is now ${next ? "ENABLED" : "DISABLED"}`);
                    }}
                    className={`w-14 h-8 rounded-full p-1 transition-colors ${
                      settings.onlineOrderingEnabled ? "bg-[#1B6B3A]" : "bg-[#8C7055]"
                    }`}
                  >
                    <div className={`w-6 h-6 rounded-full bg-white shadow transform transition-transform ${
                      settings.onlineOrderingEnabled ? "translate-x-6" : "translate-x-0"
                    }`} />
                  </button>
                </div>
                <p className="text-sm text-[#5C4332] leading-relaxed">
                  {settings.onlineOrderingEnabled
                    ? "ACTIVE: Add to Cart buttons, Basket Drawer, and Checkout options are now visible across the website."
                    : "OFF: Shopping cart, checkout, and order buttons are completely hidden. Visitors see the heritage website and digital menu card only."}
                </p>
              </div>

              {/* Heritage Intro Toggle */}
              <div className="bg-[#FFFDF9] p-6 rounded-2xl border border-[#DFCFAE] shadow-sm">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div>
                    <h3 className="font-serif-heritage text-xl font-bold text-[#2C1810]">
                      Cinematic Heritage Intro
                    </h3>
                    <p className="text-xs text-[#5C4332] mt-1">
                      5-second opening screen with logo & slogan
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      const next = !settings.heritageIntroEnabled;
                      setSettings({ ...settings, heritageIntroEnabled: next });
                      showToast(`Heritage Intro ${next ? "enabled" : "disabled"}`);
                    }}
                    className={`w-14 h-8 rounded-full p-1 transition-colors ${
                      settings.heritageIntroEnabled ? "bg-[#1B6B3A]" : "bg-[#8C7055]"
                    }`}
                  >
                    <div className={`w-6 h-6 rounded-full bg-white shadow transform transition-transform ${
                      settings.heritageIntroEnabled ? "translate-x-6" : "translate-x-0"
                    }`} />
                  </button>
                </div>
                <button
                  onClick={() => { setShowIntro(true); setIntroFading(false); }}
                  className="text-xs font-bold text-[#6B1D1D] hover:underline flex items-center gap-1"
                >
                  <Eye className="w-3.5 h-3.5" /> Preview Opening Experience Now
                </button>
              </div>

              {/* Persistent Bilingual Festival Announcement Editor */}
              <form
                onSubmit={handleSaveAnnouncement}
                className="bg-[#FFFDF9] p-6 rounded-2xl border border-[#DFCFAE] shadow-sm md:col-span-2 space-y-5"
              >
                <div>
                  <h3 className="font-serif-heritage text-lg font-bold text-[#2C1810] mb-1">
                    Festival Announcement Banner
                  </h3>
                  <p className="text-xs text-[#7A5C43]">
                    Edit the public homepage banner in English and Tamil. Changes are saved permanently in MySQL.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#5C4332] mb-2">
                    English Announcement
                  </label>
                  <textarea
                    value={siteAnnouncement.announcement_en}
                    onChange={(e) => setSiteAnnouncement(prev => ({
                      ...prev,
                      announcement_en: e.target.value
                    }))}
                    maxLength={1000}
                    rows={3}
                    placeholder="Enter English festival announcement..."
                    className="w-full px-4 py-3 rounded-xl border border-[#DFCFAE] text-sm focus:outline-none focus:border-[#6B1D1D]"
                  />
                  <p className="text-right text-xs text-[#8C7055]">
                    {siteAnnouncement.announcement_en.length}/1000
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#5C4332] mb-2">
                    தமிழ் அறிவிப்பு
                  </label>
                  <textarea
                    value={siteAnnouncement.announcement_ta}
                    onChange={(e) => setSiteAnnouncement(prev => ({
                      ...prev,
                      announcement_ta: e.target.value
                    }))}
                    maxLength={1000}
                    rows={3}
                    placeholder="தமிழ் விழா அறிவிப்பை உள்ளிடவும்..."
                    className="w-full px-4 py-3 rounded-xl border border-[#DFCFAE] text-sm focus:outline-none focus:border-[#6B1D1D]"
                  />
                  <p className="text-right text-xs text-[#8C7055]">
                    {siteAnnouncement.announcement_ta.length}/1000
                  </p>
                </div>

                <label className="flex items-center gap-3 text-sm font-medium text-[#2C1810]">
                  <input
                    type="checkbox"
                    checked={siteAnnouncement.announcement_enabled}
                    onChange={(e) => setSiteAnnouncement(prev => ({
                      ...prev,
                      announcement_enabled: e.target.checked
                    }))}
                    className="w-4 h-4 accent-[#6B1D1D]"
                  />
                  Show announcement banner on the public website
                </label>

                {announcementError && (
                  <p className="text-sm text-[#9B1C1C]" role="alert">
                    {announcementError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={announcementSaving || !adminAccessToken}
                  className="px-6 py-3 rounded-xl bg-[#2C1810] text-[#FAF4E8] text-sm font-bold hover:bg-[#42261a] disabled:opacity-50 transition-colors"
                >
                  {announcementSaving ? "Saving..." : "Save Announcement"}
                </button>
              </form>
            </div>
          )}

          {/* ADMIN TAB: ACCOUNT SECURITY */}
          {adminTab === "security" && (
            <div className="max-w-2xl">
              <form
                onSubmit={handleChangePassword}
                className="bg-[#FFFDF9] p-6 sm:p-8 rounded-2xl border border-[#DFCFAE] shadow-sm space-y-5"
              >
                <div>
                  <h3 className="font-serif-heritage text-xl font-bold text-[#2C1810]">
                    Account Security
                  </h3>
                  <p className="text-sm text-[#5C4332] mt-2">
                    Change the password for your signed-in admin account.
                  </p>
                  <p className="text-xs text-[#7A5C43] mt-1">
                    Signed-in role: {adminRole || "Admin"}
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#5C4332] mb-1.5">
                    Current Password
                  </label>
                  <input
                    type="password"
                    autoComplete="current-password"
                    value={changePasswordForm.currentPassword}
                    onChange={(e) => setChangePasswordForm({
                      ...changePasswordForm,
                      currentPassword: e.target.value
                    })}
                    className="w-full px-4 py-2.5 rounded-xl border border-[#DFCFAE] text-sm focus:outline-none focus:border-[#6B1D1D]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#5C4332] mb-1.5">
                    New Password
                  </label>
                  <input
                    type="password"
                    autoComplete="new-password"
                    minLength={12}
                    maxLength={128}
                    value={changePasswordForm.newPassword}
                    onChange={(e) => setChangePasswordForm({
                      ...changePasswordForm,
                      newPassword: e.target.value
                    })}
                    className="w-full px-4 py-2.5 rounded-xl border border-[#DFCFAE] text-sm focus:outline-none focus:border-[#6B1D1D]"
                    required
                  />
                  <p className="text-xs text-[#7A5C43] mt-1">
                    Use at least 12 characters.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#5C4332] mb-1.5">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    autoComplete="new-password"
                    minLength={12}
                    maxLength={128}
                    value={changePasswordForm.confirmPassword}
                    onChange={(e) => setChangePasswordForm({
                      ...changePasswordForm,
                      confirmPassword: e.target.value
                    })}
                    className="w-full px-4 py-2.5 rounded-xl border border-[#DFCFAE] text-sm focus:outline-none focus:border-[#6B1D1D]"
                    required
                  />
                </div>

                {passwordError && (
                  <p className="text-sm text-[#9B1C1C] font-medium" role="alert">
                    {passwordError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={passwordBusy}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#2C1810] text-[#FAF4E8] text-sm font-bold hover:bg-[#42261a] disabled:opacity-60 transition-colors"
                >
                  {passwordBusy ? "Updating..." : "Update Password"}
                </button>
              </form>
            </div>
          )}

          {/* ADMIN TAB 2: MANAGE PRODUCTS */}
          {adminTab === "products" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Add Product Form */}
              <form onSubmit={handleAddProduct} className="bg-[#FFFDF9] p-6 rounded-2xl border border-[#DFCFAE] shadow-sm space-y-4 h-fit">
                <h3 className="font-serif-heritage text-xl font-bold text-[#2C1810]">Add Menu Item</h3>
                <input
                  type="text"
                  placeholder="Product Name"
                  value={newProduct.name}
                  onChange={e => setNewProduct({ ...newProduct, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#DFCFAE] text-sm"
                  required
                />
                <select
                  value={newProduct.category}
                  onChange={e => setNewProduct({ ...newProduct, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#DFCFAE] text-sm"
                >
                  {CATEGORIES.filter(c => c !== "All").map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <input
                  type="number"
                  placeholder="Price (₹)"
                  value={newProduct.price}
                  onChange={e => setNewProduct({ ...newProduct, price: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#DFCFAE] text-sm"
                  required
                />
                <textarea
                  placeholder="Short description..."
                  value={newProduct.description}
                  onChange={e => setNewProduct({ ...newProduct, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#DFCFAE] text-sm"
                  rows={2}
                />

                {/* Photo Upload / URL Input */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-[#5C4332] uppercase tracking-wider">
                    Product Photo (Optional)
                  </label>
                  <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-[#DFCFAE] rounded-xl cursor-pointer bg-[#FAF4E8]/50 hover:bg-[#F3E9D2]/60 transition-colors overflow-hidden relative">
                    {newProduct.image ? (
                      <img src={newProduct.image} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <div className="flex flex-col items-center text-[#7A5C43]">
                        <ImageIcon className="w-5 h-5 mb-1" />
                        <span className="text-xs font-medium">Click to pick photo (optional)</span>
                        <span className="text-[10px] mt-1">Skip this to use the bakery placeholder</span>
                      </div>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                  <input
                    type="url"
                    placeholder="Or paste image URL..."
                    value={newProduct.image.startsWith("blob:") ? "" : newProduct.image}
                    onChange={e => { setProductImageFile(null); setNewProduct({ ...newProduct, image: e.target.value }); }}
                    className="w-full px-3 py-1.5 rounded-lg border border-[#DFCFAE] text-xs"
                  />
                  {newProduct.image && (
                    <button
                      type="button"
                      onClick={() => { setProductImageFile(null); setRemoveProductImage(true); setNewProduct({ ...newProduct, image: "" }); }}
                      className="text-xs text-[#9B1C1C] hover:underline"
                    >
                      Remove photo
                    </button>
                  )}
                </div>

                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={newProduct.veg}
                    onChange={e => setNewProduct({ ...newProduct, veg: e.target.checked })}
                  />
                  Vegetarian Item
                </label>
                {productError && <p role="alert" className="text-sm text-[#9B1C1C] bg-red-50 border border-red-200 rounded-lg p-3">{productError}</p>}
                <button type="submit" disabled={productSaving} className="w-full py-2.5 rounded-xl bg-[#2C1810] text-[#FAF4E8] text-sm font-bold hover:bg-[#42261a] disabled:opacity-60">
                  {productSaving ? "Saving..." : editingProduct ? "Update Product" : "+ Save Product"}
                </button>
                {editingProduct && <button type="button" onClick={resetProductForm} className="w-full text-sm text-[#6B1D1D]">Cancel editing</button>}
              </form>

              {/* Product List */}
              <div className="lg:col-span-2 bg-[#FFFDF9] rounded-2xl border border-[#DFCFAE] overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[#F3E9D2] text-[#2C1810] font-serif-heritage">
                      <tr>
                        <th className="p-4">Product</th>
                        <th className="p-4">Category</th>
                        <th className="p-4">Price</th>
                        <th className="p-4">Status</th>
                        <th className="p-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EAE0C8]">
                      {products.map(p => (
                        <tr key={p.id}>
                          <td className="p-4 font-medium">{p.name}</td>
                          <td className="p-4 text-xs text-[#5C4332]">{p.category}</td>
                          <td className="p-4 font-bold">₹{p.price}</td>
                          <td className="p-4">
                            <button
                              onClick={() => toggleProductAvailability(p)}
                              className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                                p.available ? "bg-[#E6F4EA] text-[#1B6B3A]" : "bg-[#FCE8E6] text-[#9B1C1C]"
                              }`}
                            >
                              {p.available ? "Available" : "Out of Stock"}
                            </button>
                          </td>
                          <td className="p-4 text-right whitespace-nowrap">
                            <button type="button" onClick={() => handleEditProduct(p)} className="text-[#2C1810] hover:underline mr-3" aria-label={`Edit ${p.name}`}>
                              <Edit3 className="w-4 h-4 inline" />
                            </button>
                            <button type="button" onClick={() => handleDeleteProduct(p.id)} className="text-[#9B1C1C] hover:underline" aria-label={`Delete ${p.name}`}>
                              <Trash2 className="w-4 h-4 inline" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

        </section>
      )}

      {/* --- ADMIN LOGIN MODAL (PROTECTS CONTROL PANEL FROM CUSTOMERS) --- */}
      {showAdminLogin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-[#FFFDF9] w-full max-w-md rounded-2xl border-2 border-[#D4AF37] shadow-2xl p-6 sm:p-8 animate-heritage-in">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-full bg-[#2C1810] text-[#D4AF37]">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-serif-heritage text-xl font-bold text-[#2C1810]">
                    Admin Account Login
                  </h3>
                  <p className="text-xs text-[#7A5C43]">Authorized Personnel Login</p>
                </div>
              </div>
              <button
                onClick={() => { if (isAdminPage) window.location.assign("/"); else setShowAdminLogin(false); }}
                className="text-[#8C7055] hover:text-[#2C1810]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAdminLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C4332] mb-1.5">
                  Admin Username
                </label>
                <input
                  type="text"
                  value={adminUsername}
                  onChange={(e) => setAdminUsername(e.target.value)}
                  autoComplete="username"
                  autoFocus
                  className="w-full px-4 py-2.5 rounded-xl border border-[#DFCFAE] bg-[#FAF4E8]/50 text-sm focus:outline-none focus:border-[#6B1D1D]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C4332] mb-1.5">
                  Password
                </label>
                <input
                  type="password"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  autoComplete="current-password"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#DFCFAE] bg-[#FAF4E8]/50 text-sm focus:outline-none focus:border-[#6B1D1D]"
                  required
                />
                {loginError && (
                  <p className="text-xs text-[#9B1C1C] font-medium mt-1.5" role="alert">
                    {loginError}
                  </p>
                )}
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#2C1810] text-[#FAF4E8] font-bold text-sm hover:bg-[#42261a] transition-colors flex items-center justify-center gap-2"
              >
                <Unlock className="w-4 h-4 text-[#D4AF37]" /> Sign In
              </button>
            </form>
          </div>
        </div>
      )}

      {/* --- CUSTOMER ENQUIRY MODAL --- */}
      {!isAdminPage && enquiryOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm"
          role="presentation"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !enquiryBusy) {
              setEnquiryOpen(false);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="enquiry-title"
            className="bg-[#FFFDF9] w-full max-w-lg rounded-2xl border-2 border-[#D4AF37] shadow-2xl p-6 sm:p-8"
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 id="enquiry-title" className="font-serif-heritage text-xl font-bold text-[#2C1810]">
                  {tr("Customer Enquiry", "வாடிக்கையாளர் விசாரணை")}
                </h3>
                <p className="text-xs text-[#7A5C43] mt-1">
                  {tr("Send a message to Sundaram Bakery.", "சுந்தரம் பேக்கரிக்கு உங்கள் செய்தியை அனுப்புங்கள்.")}
                </p>
              </div>
              <button
                type="button"
                disabled={enquiryBusy}
                onClick={() => setEnquiryOpen(false)}
                aria-label="Close enquiry form"
                className="text-[#8C7055] hover:text-[#2C1810] disabled:opacity-50"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {enquirySuccess ? (
              <div className="rounded-xl bg-[#E6F4EA] text-[#1B6B3A] p-5 text-sm">
                <CheckCircle2 className="w-6 h-6 mb-2" />
                {enquirySuccess}
                <button
                  type="button"
                  onClick={() => {
                    setEnquirySuccess("");
                    setEnquiryOpen(false);
                  }}
                  className="block mt-4 font-bold underline"
                >
                  {tr("Close", "மூடுக")}
                </button>
              </div>
            ) : (
              <form onSubmit={handleEnquirySubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[#5C4332] mb-1.5">
                    {tr("Your Name (Optional)", "உங்கள் பெயர் (விருப்பமானது)")}
                  </label>
                  <input
                    type="text"
                    maxLength={100}
                    value={enquiryForm.customer_name}
                    onChange={(e) => setEnquiryForm({
                      ...enquiryForm,
                      customer_name: e.target.value
                    })}
                    className="w-full px-4 py-3 rounded-xl border border-[#DFCFAE] text-sm focus:outline-none focus:border-[#6B1D1D]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#5C4332] mb-1.5">
                    {tr("Phone Number (Optional)", "தொலைபேசி எண் (விருப்பமானது)")}
                  </label>
                  <input
                    type="tel"
                    maxLength={30}
                    value={enquiryForm.phone}
                    onChange={(e) => setEnquiryForm({
                      ...enquiryForm,
                      phone: e.target.value
                    })}
                    className="w-full px-4 py-3 rounded-xl border border-[#DFCFAE] text-sm focus:outline-none focus:border-[#6B1D1D]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#5C4332] mb-1.5">
                    {tr("Your Enquiry", "உங்கள் விசாரணை")}
                  </label>
                  <textarea
                    required
                    maxLength={1500}
                    rows={4}
                    value={enquiryForm.message}
                    onChange={(e) => setEnquiryForm({
                      ...enquiryForm,
                      message: e.target.value
                    })}
                    placeholder={tr("How can we help you?", "உங்களுக்கு எவ்வாறு உதவலாம்?")}
                    className="w-full px-4 py-3 rounded-xl border border-[#DFCFAE] text-sm focus:outline-none focus:border-[#6B1D1D]"
                  />
                </div>

                {enquiryError && (
                  <p className="text-sm text-[#9B1C1C]" role="alert">
                    {enquiryError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={enquiryBusy || !enquiryForm.message.trim()}
                  className="w-full py-3 rounded-xl bg-[#2C1810] text-[#FAF4E8] font-bold text-sm hover:bg-[#42261a] disabled:opacity-50 transition-colors"
                >
                  {enquiryBusy
                    ? tr("Sending...", "அனுப்பப்படுகிறது...")
                    : tr("Submit Enquiry", "விசாரணையை அனுப்பவும்")}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* --- OPTIONAL CART DRAWER --- */}
      {settings.onlineOrderingEnabled && cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#FAF4E8] h-full shadow-2xl flex flex-col">
            <div className="p-5 bg-[#2C1810] text-[#FAF4E8] flex items-center justify-between">
              <h3 className="font-serif-heritage text-xl font-bold flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-[#D4AF37]" /> {tr("Your Basket", "உங்கள் கூடை")}
              </h3>
              <button onClick={() => setCartOpen(false)}><X className="w-6 h-6" /></button>
            </div>
            <div className="p-5 flex-1 overflow-y-auto space-y-4">
              {cart.length === 0 ? (
                <p className="text-center text-sm text-[#7A5C43] mt-10">{tr("Your basket is empty.", "உங்கள் கூடை காலியாக உள்ளது.")}</p>
              ) : (
                cart.map(item => (
                  <div key={item.id} className="bg-[#FFFDF9] p-4 rounded-xl border border-[#DFCFAE] flex justify-between items-center">
                    <div>
                      <p className="font-serif-heritage font-bold text-sm">{item.name}</p>
                      <p className="text-xs text-[#6B1D1D] font-semibold">₹{item.price} each</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => updateCartQty(item.id, -1)} className="w-7 h-7 rounded-full border border-[#DFCFAE] flex items-center justify-center"><Minus className="w-3 h-3" /></button>
                      <span className="text-sm font-bold w-5 text-center">{item.qty}</span>
                      <button onClick={() => updateCartQty(item.id, 1)} className="w-7 h-7 rounded-full border border-[#DFCFAE] flex items-center justify-center"><Plus className="w-3 h-3" /></button>
                    </div>
                  </div>
                ))
              )}
            </div>
            {cart.length > 0 && (
              <div className="p-5 bg-[#FFFDF9] border-t border-[#DFCFAE]">
                <div className="flex justify-between font-serif-heritage text-lg font-bold mb-4">
                  <span>{tr("Total", "மொத்தம்")}</span>
                  <span>₹{cartTotal}</span>
                </div>
                <button
                  onClick={() => {
                    showToast(tr("Order placed successfully (Demo mode)!", "உங்கள் மாதிரி ஆர்டர் வெற்றிகரமாகப் பதிவு செய்யப்பட்டது!"));
                    setCart([]);
                    setCartOpen(false);
                  }}
                  className="w-full py-3 rounded-xl bg-[#6B1D1D] text-[#FAF4E8] font-bold text-sm hover:bg-[#822424]"
                >
                  {tr("Place Pickup Order (Demo)", "கிளையில் பெற்றுக்கொள்ள ஆர்டர் செய்யவும் (மாதிரி)")}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}