import React, { useState, useEffect, useMemo } from 'react';
import { MapPin, Phone, Clock, Search, Menu, X, ShoppingBag, Settings, ShieldCheck, ChevronRight, Plus, Minus, Trash2, Edit3, Eye, Sparkles, Calendar, Award, Image as ImageIcon, CheckCircle2, Lock, Unlock, Database, Server, Code, ArrowRight, Mail, UtensilsCrossed, Coffee, Croissant, Cake } from 'lucide-react';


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
export default function App() {
  // Core App State
  const [settings, setSettings] = useState(INITIAL_SETTINGS);
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [branches, setBranches] = useState(INITIAL_BRANCHES);
  const [timeline, setTimeline] = useState(INITIAL_TIMELINE);

  // Navigation & Intro State
  const [showIntro, setShowIntro] = useState(INITIAL_SETTINGS.heritageIntroEnabled);
  const [introFading, setIntroFading] = useState(false);
  const [activeView, setActiveView] = useState("home"); // 'home' | 'admin'
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Menu Filter State
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [vegOnly, setVegOnly] = useState(false);

  // Optional Cart State (only active when onlineOrderingEnabled === true)
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState(null);

  // Admin State
  const [adminTab, setAdminTab] = useState("settings"); // 'settings' | 'products' | 'blueprint'
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [adminPin, setAdminPin] = useState("");
  const [loginError, setLoginError] = useState("");
  const [editingProduct, setEditingProduct] = useState(null);
  const [newProduct, setNewProduct] = useState({
    name: "", category: "Cakes and Pastries", price: "", description: "", veg: true, available: true, image: ""
  });

  // Handle Admin Access Request
  const handleAdminAccess = () => {
    if (activeView === "admin") {
      setActiveView("home");
      return;
    }
    if (isAdminAuthenticated) {
      setActiveView("admin");
    } else {
      setLoginError("");
      setAdminPin("");
      setShowAdminLogin(true);
    }
  };

  // Handle Admin Login Submission (Demo PIN: sundaram123)
  const handleAdminLogin = (e) => {
    e.preventDefault();
    if (adminPin === "sundaram123") {
      setIsAdminAuthenticated(true);
      setShowAdminLogin(false);
      setActiveView("admin");
      setAdminPin("");
      setLoginError("");
      showToast("Owner Admin authenticated successfully.");
    } else {
      setLoginError("Invalid Owner PIN. Access denied.");
    }
  };

  // Handle Admin Logout
  const handleAdminLogout = () => {
    setIsAdminAuthenticated(false);
    setActiveView("home");
    showToast("Logged out of Admin Panel.");
  };

  // Handle Photo File Selection (converts to Data URL for preview & local state)
  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setNewProduct(prev => ({ ...prev, image: reader.result }));
    };
    reader.readAsDataURL(file);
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
    showToast(`Added ${product.name} to basket`);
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

  // Admin Product Actions
  const handleAddProduct = (e) => {
    e.preventDefault();
    if (!newProduct.name || !newProduct.price) return;
    const item = {
      ...newProduct,
      id: Date.now(),
      price: Number(newProduct.price),
      featured: false,
      image: newProduct.image || "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=600&q=80"
    };
    setProducts([item, ...products]);
    setNewProduct({ name: "", category: "Cakes and Pastries", price: "", description: "", veg: true, available: true, image: "" });
    showToast("New product added to Digital Menu!");
  };

  const handleDeleteProduct = (id) => {
    setProducts(products.filter(p => p.id !== id));
    showToast("Product removed from menu.");
  };

  const toggleProductAvailability = (id) => {
    setProducts(products.map(p => p.id === id ? { ...p, available: !p.available } : p));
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
      {showIntro && (
        <div
          onClick={skipIntro}
          className={`fixed inset-0 z-50 flex flex-col items-center justify-center p-6 text-center cursor-pointer transition-opacity duration-700 bg-kolam-pattern ${
            introFading ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
        >
          <div className="max-w-lg w-full p-8 sm:p-12 rounded-2xl bg-[#2C1810]/95 border-vintage-double shadow-2xl animate-heritage-in">
            <HeritageEmblem className="w-24 h-24 mx-auto mb-6 animate-pulse" />
            <p className="text-[#D4AF37] uppercase tracking-[0.25em] text-xs font-semibold mb-3">
              Official Digital Heritage
            </p>
            <h1 className="font-serif-heritage text-4xl sm:text-5xl text-[#FAF4E8] font-bold mb-4">
              {settings.brandName}
            </h1>
            <div className="w-24 h-[1px] bg-[#D4AF37] mx-auto mb-5" />
            <p className="font-body-heritage italic text-lg text-[#E8D8B8] mb-8">
              "{settings.slogan}"
            </p>
            <button
              onClick={(e) => { e.stopPropagation(); skipIntro(); }}
              className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#D4AF37] text-[#2C1810] font-semibold text-sm tracking-wide hover:bg-[#e5c158] transition-all shadow-lg"
            >
              Enter Website <ArrowRight className="w-4 h-4" />
            </button>
            <p className="text-[#A89378] text-xs mt-5">
              Tap anywhere to skip • Entering automatically in 5s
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
      {settings.announcement && (
        <div className="bg-[#6B1D1D] text-[#FAF4E8] text-xs sm:text-sm py-2 px-4 text-center font-medium tracking-wide border-b border-[#D4AF37]/40">
          <span className="inline-flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
            {settings.announcement}
          </span>
        </div>
      )}

      {/* --- NAVIGATION BAR --- */}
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
                <a href="#heritage" className="hover:text-[#D4AF37] transition-colors">Our Heritage</a>
                <a href="#menu" className="hover:text-[#D4AF37] transition-colors">Digital Menu</a>
                <a href="#branches" className="hover:text-[#D4AF37] transition-colors">Branches</a>
                <a href="#gallery" className="hover:text-[#D4AF37] transition-colors">Gallery</a>
                <a href="#contact" className="hover:text-[#D4AF37] transition-colors">Contact</a>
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
            {/* Optional Shopping Cart (ONLY visible when ONLINE_ORDERING = TRUE) */}
            {settings.onlineOrderingEnabled && activeView === "home" && (
              <button
                onClick={() => setCartOpen(true)}
                className="relative flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#6B1D1D] border border-[#D4AF37]/60 text-[#FAF4E8] text-xs font-semibold hover:bg-[#822424] transition-colors"
              >
                <ShoppingBag className="w-4 h-4 text-[#D4AF37]" />
                <span className="hidden sm:inline">Basket</span>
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
            <a href="#heritage" onClick={() => { setActiveView("home"); setMobileMenuOpen(false); }} className="block py-1 text-[#E8D8B8]">Our Heritage</a>
            <a href="#menu" onClick={() => { setActiveView("home"); setMobileMenuOpen(false); }} className="block py-1 text-[#E8D8B8]">Digital Menu</a>
            <a href="#branches" onClick={() => { setActiveView("home"); setMobileMenuOpen(false); }} className="block py-1 text-[#E8D8B8]">Branches</a>
            <a href="#gallery" onClick={() => { setActiveView("home"); setMobileMenuOpen(false); }} className="block py-1 text-[#E8D8B8]">Gallery</a>
            <a href="#contact" onClick={() => { setActiveView("home"); setMobileMenuOpen(false); }} className="block py-1 text-[#E8D8B8]">Contact</a>
          </div>
        )}
      </header>

      {/* ========================================================= */}
      {/* VIEW 1: PUBLIC DIGITAL HERITAGE WEBSITE                   */}
      {/* ========================================================= */}
      {activeView === "home" && (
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
                  <Award className="w-3.5 h-3.5" /> Official Digital Home
                </div>
                <h1 className="font-serif-heritage text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-5">
                  {settings.brandName}
                </h1>
                <p className="font-body-heritage italic text-xl sm:text-2xl text-[#E8D8B8] mb-6">
                  "{settings.slogan}"
                </p>
                <p className="text-[#D4C5B0] text-base sm:text-lg leading-relaxed mb-9 max-w-xl">
                  Welcome to our digital heritage experience. Explore our traditional recipes,
                  crafted fresh daily with warmth, authenticity, and timeless flavors across
                  all our neighborhood branches.
                </p>

                <div className="flex flex-wrap gap-4">
                  <a
                    href="#menu"
                    className="px-7 py-3.5 rounded-full bg-[#D4AF37] text-[#2C1810] font-semibold text-sm tracking-wide hover:bg-[#e5c158] transition-all shadow-lg inline-flex items-center gap-2"
                  >
                    <UtensilsCrossed className="w-4 h-4" /> View Digital Menu
                  </a>
                  <a
                    href="#branches"
                    className="px-7 py-3.5 rounded-full border border-[#FAF4E8]/40 text-[#FAF4E8] font-semibold text-sm tracking-wide hover:bg-[#FAF4E8]/10 transition-all inline-flex items-center gap-2"
                  >
                    <MapPin className="w-4 h-4 text-[#D4AF37]" /> Find Our Branches
                  </a>
                </div>

                {/* Subtle status indicator for ordering mode */}
                <div className="mt-8 inline-flex items-center gap-2 text-xs text-[#C5A059] bg-[#2C1810]/80 px-3.5 py-1.5 rounded-lg border border-[#D4AF37]/30">
                  {settings.onlineOrderingEnabled ? (
                    <><Unlock className="w-3.5 h-3.5" /> Online Ordering is currently ENABLED by Owner</>
                  ) : (
                    <><Lock className="w-3.5 h-3.5" /> Informational Mode • Visit any branch to purchase freshly baked goods</>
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
                  Our Legacy
                </p>
                <h2 className="font-serif-heritage text-3xl sm:text-4xl font-bold text-[#2C1810] mb-4">
                  Heritage & History
                </h2>
                <div className="w-20 h-[2px] bg-[#D4AF37] mx-auto mb-4" />
                <p className="text-sm text-[#5C4332] italic">
                  Note: Historical facts below are clearly labelled placeholders. Verified dates,
                  founder details, and photographs can be updated by the bakery owner.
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
                      {item.year}
                    </span>
                    <h3 className="font-serif-heritage text-lg font-bold text-[#2C1810] mb-2">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#5C4332] leading-relaxed">
                      {item.description}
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
                  Freshly Baked Daily
                </p>
                <h2 className="font-serif-heritage text-3xl sm:text-4xl font-bold text-[#2C1810] mb-4">
                  Digital Menu Card
                </h2>
                <div className="w-20 h-[2px] bg-[#D4AF37] mx-auto mb-4" />
                <p className="text-sm text-[#5C4332]">
                  Browse our classic bakery offerings and transparent branch prices.
                  <span className="block text-xs italic mt-1 text-[#7A5C43]">
                    (Sample menu data shown for demonstration)
                  </span>
                </p>
              </div>

              {/* Search & Filter Controls */}
              <div className="bg-[#FFFDF9] p-4 sm:p-5 rounded-2xl border border-[#DFCFAE] shadow-sm mb-8 space-y-4">
                <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
                  <div className="relative w-full sm:max-w-md">
                    <Search className="w-4 h-4 text-[#8C7055] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Search cakes, puffs, buns, biscuits..."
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
                      Pure Veg Only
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
                      {cat}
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
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                      />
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
                            Currently Unavailable
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="p-5 flex-1 flex flex-col">
                      <div className="flex justify-between items-start gap-2 mb-2">
                        <span className="text-[11px] uppercase tracking-wider font-semibold text-[#6B1D1D]">
                          {product.category}
                        </span>
                        <span className="font-serif-heritage text-xl font-bold text-[#2C1810]">
                          ₹{product.price}
                        </span>
                      </div>
                      <h3 className="font-serif-heritage text-lg font-bold text-[#2C1810] mb-2">
                        {product.name}
                      </h3>
                      <p className="text-sm text-[#5C4332] leading-relaxed mb-4 flex-1">
                        {product.description}
                      </p>

                      {/* CONDITIONAL: Only show Add to Cart if onlineOrderingEnabled === TRUE */}
                      {settings.onlineOrderingEnabled && product.available && (
                        <button
                          onClick={() => addToCart(product)}
                          className="w-full py-2.5 rounded-xl bg-[#6B1D1D] text-[#FAF4E8] text-sm font-semibold hover:bg-[#822424] transition-colors flex items-center justify-center gap-2 mt-auto"
                        >
                          <Plus className="w-4 h-4" /> Add to Basket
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
                  Visit Us In Person
                </p>
                <h2 className="font-serif-heritage text-3xl sm:text-4xl font-bold text-[#2C1810] mb-4">
                  Our Bakery Branches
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
                        {branch.name}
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
                        <span>{branch.hours}</span>
                      </p>
                      <div className="pt-2 border-t border-[#EAE0C8]">
                        <p className="text-xs italic text-[#7A5C43] mb-4">{branch.note}</p>
                        <a
                          href={branch.mapUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center justify-center w-full py-2.5 rounded-xl border border-[#2C1810] text-[#2C1810] text-xs font-bold uppercase tracking-wider hover:bg-[#2C1810] hover:text-[#FAF4E8] transition-colors"
                        >
                          Open in Google Maps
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
                    Visual Storytelling
                  </p>
                  <h2 className="font-serif-heritage text-3xl font-bold">From Our Ovens</h2>
                </div>
                <span className="text-xs text-[#C5A059] italic">Curated Bakery Highlights</span>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {GALLERY_IMAGES.map((img, i) => (
                  <div key={i} className="group relative rounded-xl overflow-hidden aspect-square border border-[#D4AF37]/30">
                    <img src={img.url} alt={img.caption} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#2C1810]/90 via-transparent to-transparent flex items-end p-4">
                      <span className="text-xs font-medium text-[#FAF4E8]">{img.caption}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* --- FOOTER --- */}
          <footer id="contact" className="bg-[#1E100B] text-[#D4C5B0] pt-16 pb-8 border-t border-[#D4AF37]/30">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-10 pb-12 border-b border-[#3A241B]">
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <HeritageEmblem className="w-10 h-10" />
                    <span className="font-serif-heritage text-xl font-bold text-[#FAF4E8]">
                      {settings.brandName}
                    </span>
                  </div>
                  <p className="text-sm italic text-[#E8D8B8] mb-4">"{settings.slogan}"</p>
                  <p className="text-xs text-[#A89378] leading-relaxed">
                    Official Digital Heritage Website. Committed to traditional recipes, warm hospitality,
                    and transparent pricing across all branches.
                  </p>
                </div>
                <div>
                  <h4 className="font-serif-heritage text-[#FAF4E8] font-bold mb-4">Contact Us</h4>
                  <p className="text-sm flex items-center gap-2 mb-2"><Phone className="w-4 h-4 text-[#D4AF37]" /> {settings.contactPhone}</p>
                  <p className="text-sm flex items-center gap-2 mb-4"><Mail className="w-4 h-4 text-[#D4AF37]" /> {settings.contactEmail}</p>
                  <div className="flex gap-3">
                    <a href="#contact" className="p-2 rounded-full bg-[#2C1810] text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#2C1810] transition-colors"><Instagram className="w-4 h-4" /></a>
                    <a href="#contact" className="p-2 rounded-full bg-[#2C1810] text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#2C1810] transition-colors"><Facebook className="w-4 h-4" /></a>
                  </div>
                </div>
                <div>
                  <h4 className="font-serif-heritage text-[#FAF4E8] font-bold mb-4">Quick Controls</h4>
                  <button
                    onClick={() => { setShowIntro(true); setIntroFading(false); }}
                    className="text-sm text-[#D4AF37] hover:underline block mb-2"
                  >
                    Replay Heritage Intro Screen
                  </button>
                  <button
                    onClick={handleAdminAccess}
                    className="text-xs text-[#8C7055] hover:text-[#D4AF37] flex items-center gap-1.5 mt-4 transition-colors"
                  >
                    <Lock className="w-3.5 h-3.5" /> Owner Login
                  </button>
                </div>
              </div>
              <div className="pt-6 text-center text-xs text-[#8C7055]">
                © {new Date().getFullYear()} {settings.brandName}. All rights reserved. Sample data displayed for demonstration.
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
                { id: "products", label: "Manage Menu" },
                { id: "blueprint", label: "Full-Stack Blueprint (Flask/MySQL)" }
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

              {/* Announcement Banner Editor */}
              <div className="bg-[#FFFDF9] p-6 rounded-2xl border border-[#DFCFAE] shadow-sm md:col-span-2">
                <h3 className="font-serif-heritage text-lg font-bold text-[#2C1810] mb-3">
                  Festival Announcement Banner
                </h3>
                <input
                  type="text"
                  value={settings.announcement}
                  onChange={(e) => setSettings({ ...settings, announcement: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#DFCFAE] text-sm focus:outline-none focus:border-[#6B1D1D]"
                  placeholder="Enter festival announcement..."
                />
              </div>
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
                    Product Photo
                  </label>
                  <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-[#DFCFAE] rounded-xl cursor-pointer bg-[#FAF4E8]/50 hover:bg-[#F3E9D2]/60 transition-colors overflow-hidden relative">
                    {newProduct.image ? (
                      <img src={newProduct.image} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <div className="flex flex-col items-center text-[#7A5C43]">
                        <ImageIcon className="w-5 h-5 mb-1" />
                        <span className="text-xs font-medium">Click to pick photo</span>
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
                    value={newProduct.image.startsWith("data:") ? "" : newProduct.image}
                    onChange={e => setNewProduct({ ...newProduct, image: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-lg border border-[#DFCFAE] text-xs"
                  />
                  {newProduct.image && (
                    <button
                      type="button"
                      onClick={() => setNewProduct({ ...newProduct, image: "" })}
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
                <button type="submit" className="w-full py-2.5 rounded-xl bg-[#2C1810] text-[#FAF4E8] text-sm font-bold hover:bg-[#42261a]">
                  + Add to Digital Menu
                </button>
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
                              onClick={() => toggleProductAvailability(p.id)}
                              className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                                p.available ? "bg-[#E6F4EA] text-[#1B6B3A]" : "bg-[#FCE8E6] text-[#9B1C1C]"
                              }`}
                            >
                              {p.available ? "Available" : "Out of Stock"}
                            </button>
                          </td>
                          <td className="p-4 text-right">
                            <button onClick={() => handleDeleteProduct(p.id)} className="text-[#9B1C1C] hover:underline">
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

          {/* ADMIN TAB 3: FULL-STACK BLUEPRINT */}
          {adminTab === "blueprint" && (
            <div className="space-y-6">
              <div className="bg-[#2C1810] text-[#FAF4E8] p-6 rounded-2xl border border-[#D4AF37]/40 font-mono text-xs overflow-x-auto">
                <h3 className="font-serif-heritage text-lg text-[#D4AF37] mb-3 font-sans flex items-center gap-2">
                  <Server className="w-5 h-5" /> Recommended Project Structure (React + Flask + MySQL)
                </h3>
                <pre>{`sundaram-bakery/
├── frontend/                     # React.js + Vite + Tailwind CSS
│   ├── src/
│   │   ├── components/           # HeritageIntro, MenuCard, BranchLocator, CartDrawer
│   │   ├── pages/                # Home.jsx, AdminDashboard.jsx
│   │   └── services/api.js       # Axios client communicating with Flask REST API
└── backend/                      # Python Flask REST API
    ├── app.py                    # Application factory & route registration
    ├── config.py                 # MySQL URI, JWT secrets, upload paths
    ├── models.py                 # SQLAlchemy models (Settings, Products, Branches, Users)
    ├── routes/
    │   ├── public_routes.py      # GET /api/settings, /api/menu, /api/branches
    │   └── admin_routes.py       # Protected JWT endpoints (POST/PUT/DELETE)`}</pre>
              </div>

              <div className="bg-[#2C1810] text-[#FAF4E8] p-6 rounded-2xl border border-[#D4AF37]/40 font-mono text-xs overflow-x-auto">
                <h3 className="font-serif-heritage text-lg text-[#D4AF37] mb-3 font-sans flex items-center gap-2">
                  <Database className="w-5 h-5" /> Core MySQL Schema (Feature Toggle Controlled Securely)
                </h3>
                <pre>{`CREATE TABLE site_settings (
  setting_key VARCHAR(64) PRIMARY KEY,
  setting_value VARCHAR(255) NOT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
-- Default values:
INSERT INTO site_settings (setting_key, setting_value) VALUES
  ('ONLINE_ORDERING', 'FALSE'),
  ('HERITAGE_INTRO_ENABLED', 'TRUE');

CREATE TABLE products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  category VARCHAR(100) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  is_veg BOOLEAN DEFAULT TRUE,
  is_available BOOLEAN DEFAULT TRUE,
  image_url VARCHAR(255)
);`}</pre>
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
                    Owner Access Only
                  </h3>
                  <p className="text-xs text-[#7A5C43]">Authorized Personnel Login</p>
                </div>
              </div>
              <button
                onClick={() => setShowAdminLogin(false)}
                className="text-[#8C7055] hover:text-[#2C1810]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAdminLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5C4332] mb-1.5">
                  Enter Owner PIN
                </label>
                <input
                  type="password"
                  value={adminPin}
                  onChange={(e) => setAdminPin(e.target.value)}
                  placeholder="Enter admin PIN..."
                  autoFocus
                  className="w-full px-4 py-2.5 rounded-xl border border-[#DFCFAE] bg-[#FAF4E8]/50 text-sm focus:outline-none focus:border-[#6B1D1D]"
                  required
                />
                {loginError && (
                  <p className="text-xs text-[#9B1C1C] font-medium mt-1.5">{loginError}</p>
                )}
              </div>

              <p className="text-[11px] text-[#8C7055] italic bg-[#F3E9D2]/60 p-2.5 rounded-lg border border-[#DFCFAE]">
                Demo Note: Customers cannot view or enter the admin panel. Use PIN{" "}
                <strong className="text-[#2C1810]">sundaram123</strong> to unlock.
              </p>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#2C1810] text-[#FAF4E8] font-bold text-sm hover:bg-[#42261a] transition-colors flex items-center justify-center gap-2"
              >
                <Unlock className="w-4 h-4 text-[#D4AF37]" /> Unlock Admin Panel
              </button>
            </form>
          </div>
        </div>
      )}

      {/* --- OPTIONAL CART DRAWER --- */}
      {settings.onlineOrderingEnabled && cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#FAF4E8] h-full shadow-2xl flex flex-col">
            <div className="p-5 bg-[#2C1810] text-[#FAF4E8] flex items-center justify-between">
              <h3 className="font-serif-heritage text-xl font-bold flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-[#D4AF37]" /> Your Basket
              </h3>
              <button onClick={() => setCartOpen(false)}><X className="w-6 h-6" /></button>
            </div>
            <div className="p-5 flex-1 overflow-y-auto space-y-4">
              {cart.length === 0 ? (
                <p className="text-center text-sm text-[#7A5C43] mt-10">Your basket is empty.</p>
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
                  <span>Total</span>
                  <span>₹{cartTotal}</span>
                </div>
                <button
                  onClick={() => {
                    showToast("Order placed successfully (Demo mode)!");
                    setCart([]);
                    setCartOpen(false);
                  }}
                  className="w-full py-3 rounded-xl bg-[#6B1D1D] text-[#FAF4E8] font-bold text-sm hover:bg-[#822424]"
                >
                  Place Pickup Order (Demo)
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}