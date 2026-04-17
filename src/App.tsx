import { useState, useEffect, useRef } from 'react';
import { 
  collection, 
  query, 
  onSnapshot, 
  addDoc, 
  serverTimestamp,
  deleteDoc,
  doc,
  updateDoc,
  setDoc,
  getDoc,
  orderBy
} from 'firebase/firestore';
import { db } from './firebase';
import { 
  ShoppingBag, 
  MapPin, 
  Star, 
  Plus, 
  Trash2, 
  Settings, 
  Shield, 
  X, 
  ArrowRight,
  Phone,
  MessageCircle,
  Camera,
  Search,
  ChevronRight,
  Heart,
  Loader2 as Loader2Icon,
  Store,
  Save,
  Navigation,
  ExternalLink
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Types ---
interface Product {
  id: string;
  name: string;
  description: string;
  price: string;
  imageUrl: string;
  category: string;
  createdAt: any;
}

interface Review {
  id: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: any;
}

interface ShopSettings {
    shopName: string;
    shopDescription: string;
    heroImageUrl: string;
    mapEmbedUrl: string;
    address: string;
}

// --- App Component ---

export default function App() {
  const [activeTab, setActiveTab] = useState<'home' | 'shop' | 'reviews' | 'map'>('home');
  const [products, setProducts] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [password, setPassword] = useState("");
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [adminTab, setAdminTab] = useState<'products' | 'settings'>('products');

  const [settings, setSettings] = useState<ShopSettings>({
      shopName: "THRIUMALAI & CO",
      shopDescription: "Your Trusted Neighborhood Shop. Quality items, friendly service.",
      heroImageUrl: "https://picsum.photos/seed/shop/800/600",
      mapEmbedUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d14008.114827184284!2d77.2065172!3d28.6289017!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x390cfd5b347eb62d%3A0x37205b7187014b44!2sConnaught%20Place%2C%20New%20Delhi%2C%20Delhi!5e0!3m2!1sen!2sin!4v1713368291234!5m2!1sen!2sin",
      address: "Main Bazaar, Tirumalai City, Pin: 600001"
  });

  // Listeners
  useEffect(() => {
    const q = query(collection(db, 'products'), orderBy('createdAt', 'desc'));
    return onSnapshot(q, (snapshot) => {
        setProducts(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Product)));
    });
  }, []);

  useEffect(() => {
    const q = query(collection(db, 'reviews'), orderBy('createdAt', 'desc'));
    return onSnapshot(q, (snapshot) => {
        setReviews(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Review)));
    });
  }, []);

  useEffect(() => {
    return onSnapshot(doc(db, 'settings', 'general'), (doc) => {
        if (doc.exists()) {
            setSettings(doc.data() as ShopSettings);
        }
    });
  }, []);

  const handleAdminVerify = () => {
    if (password === "2001") {
        setIsAdmin(true);
        setShowAdminModal(false);
        setPassword("");
    } else {
        alert("Incorrect Password");
    }
  };

  const deleteProduct = async (id: string) => {
    if (confirm("Delete this product permanently?")) {
        await deleteDoc(doc(db, 'products', id));
    }
  };

  const updateSettings = async (newSettings: ShopSettings) => {
      await setDoc(doc(db, 'settings', 'general'), newSettings);
      alert("Settings Saved!");
  };

  // Helper to reorder header name parts
  const getHeaderParts = () => {
    const parts = settings.shopName.split(' ');
    if (parts.length === 1) return { first: parts[0], rest: '' };
    return { first: parts[0], rest: parts.slice(1).join(' ') };
  };

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 font-sans max-w-md mx-auto shadow-2xl relative flex flex-col overflow-x-hidden border-x border-zinc-200">
      
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 max-w-md mx-auto z-40 bg-white/90 backdrop-blur-md border-b border-zinc-100 px-6 py-4 flex items-center justify-between shadow-sm">
        <div className="flex flex-col">
            <h1 className="text-xl font-black tracking-tighter text-indigo-600 uppercase italic">
                {getHeaderParts().first} <span className="text-zinc-400">{getHeaderParts().rest}</span>
            </h1>
            <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Premium Store</p>
        </div>
        <div className="flex items-center gap-3">
            <button 
                onClick={() => isAdmin ? setIsAdmin(false) : setShowAdminModal(true)}
                className={`p-2 rounded-full border transition-all ${isAdmin ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg' : 'border-zinc-200 text-zinc-400 hover:text-indigo-600'}`}
            >
                <Shield size={20} />
            </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 pt-24 pb-40">
        <AnimatePresence mode="wait">
            {!isAdmin ? (
                <>
                {/* HOME TAB - The Portal View */}
                {activeTab === 'home' && (
                    <motion.div 
                        key="home"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        className="px-6 space-y-12"
                    >
                        {/* 1. IMAGES FEED (Visual Catalog) */}
                        <section className="space-y-4 pt-4">
                            <div className="flex items-center justify-between">
                                <h3 className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Visual Catalog</h3>
                                <button onClick={() => setActiveTab('shop')} className="text-[10px] font-black uppercase text-indigo-600">Explore All</button>
                            </div>
                            <div className="flex gap-4 overflow-x-auto scrollbar-hide py-2 snap-x">
                                {products.length > 0 ? (
                                    products.slice(0, 5).map(p => (
                                        <div key={p.id} className="min-w-[280px] h-48 rounded-[32px] overflow-hidden snap-center shadow-lg relative shrink-0">
                                            <img src={p.imageUrl} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                                            <p className="absolute bottom-5 left-6 text-white font-bold text-sm tracking-tight">{p.name}</p>
                                        </div>
                                    ))
                                ) : (
                                    <div className="min-w-[280px] h-48 rounded-[32px] bg-zinc-100 flex flex-col items-center justify-center text-zinc-400 border-2 border-dashed border-zinc-200 gap-2">
                                        <Camera size={24} />
                                        <p className="text-[10px] uppercase font-black">No visuals yet</p>
                                    </div>
                                )}
                            </div>
                        </section>

                        {/* 2. REVIEWS FEED */}
                        <section className="space-y-4">
                            <div className="flex items-center justify-between">
                                <h3 className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Customer Feed</h3>
                                <button onClick={() => setActiveTab('reviews')} className="text-[10px] font-black uppercase text-indigo-600">See All</button>
                            </div>
                            <div className="space-y-4">
                                {reviews.slice(0, 2).map((review, i) => (
                                    <div key={review.id} className={`bg-white p-6 rounded-[32px] border border-zinc-100 shadow-sm transition-all ${i === 0 ? 'scale-105 shadow-md border-indigo-100' : 'opacity-80'}`}>
                                        <div className="flex items-center gap-3 mb-3">
                                            <div className="w-8 h-8 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center text-[10px] font-black">
                                                {review.userName[0].toUpperCase()}
                                            </div>
                                            <div>
                                                <p className="font-bold text-xs">{review.userName}</p>
                                                <div className="flex gap-0.5 text-orange-400">
                                                    {[...Array(5)].map((_, idx) => (
                                                        <Star key={idx} size={8} fill={idx < review.rating ? "currentColor" : "none"} className={idx < review.rating ? "" : "text-zinc-200"} />
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                        <p className="text-xs text-zinc-600 leading-relaxed italic">"{review.comment}"</p>
                                    </div>
                                ))}
                                {reviews.length === 0 && (
                                    <div className="p-8 text-center bg-white rounded-3xl border border-dashed border-zinc-200">
                                        <p className="text-[10px] font-black uppercase text-zinc-400">Be the first to leave a review</p>
                                    </div>
                                )}
                            </div>
                        </section>

                        {/* 3. SHOP INFO PANEL (Description, Map, Address) */}
                        <section className="space-y-6 pb-20">
                            <h3 className="text-[10px] font-black uppercase tracking-widest text-zinc-400 ml-1">About the Shop</h3>
                            <div className="bg-white p-8 rounded-[48px] border border-zinc-100 shadow-sm space-y-6">
                                <div className="space-y-2">
                                    <h3 className="text-2xl font-black tracking-tight">{settings.shopName}</h3>
                                    <p className="text-sm text-zinc-500 leading-relaxed font-medium">{settings.shopDescription}</p>
                                </div>

                                <div className="h-px bg-zinc-100" />

                                <div className="space-y-4">
                                    <div className="flex items-start gap-4">
                                        <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                                            <MapPin size={20} />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-1">Our Base</p>
                                            <p className="text-sm font-bold text-zinc-800">{settings.address}</p>
                                        </div>
                                    </div>

                                    <div className="h-48 rounded-[32px] overflow-hidden border-2 border-zinc-50 relative bg-zinc-100 group shadow-inner">
                                        <iframe 
                                            src={settings.mapEmbedUrl} 
                                            className="w-full h-full border-none"
                                            allowFullScreen
                                            loading="lazy"
                                            referrerPolicy="no-referrer-when-downgrade"
                                        />
                                        <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/20 to-transparent flex justify-end">
                                            <button onClick={() => setActiveTab('map')} className="bg-white/90 backdrop-blur-md p-2 rounded-xl text-indigo-600 shadow-xl border border-white hover:scale-110 active:scale-95 transition-all">
                                                <Navigation size={18} />
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-4 flex gap-2 overflow-x-auto scrollbar-hide py-1">
                                    <ContactPill icon={<Phone size={14} />} label="Call Us" href="tel:+919876543210" />
                                    <ContactPill icon={<MessageCircle size={14} />} label="WhatsApp" href="https://wa.me/919876543210" />
                                </div>
                            </div>
                        </section>
                    </motion.div>
                )}

                {/* SHOP TAB */}
                {activeTab === 'shop' && (
                    <motion.div 
                        key="shop"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="px-6 space-y-6"
                    >
                        <div className="flex items-center justify-between">
                            <h2 className="text-2xl font-black tracking-tight tracking-tighter uppercase italic">Catalog</h2>
                        </div>
                        <div className="relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                            <input 
                                type="text" 
                                placeholder="Search products..."
                                className="w-full bg-white border border-zinc-100 rounded-3xl py-4 pl-12 pr-6 text-sm font-bold shadow-sm focus:ring-2 focus:ring-indigo-600 transition-all outline-none"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4 pb-20">
                            {products
                            .filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()))
                            .map(product => (
                                <div key={product.id} className="bg-white rounded-[32px] border border-zinc-100 overflow-hidden shadow-sm group active:scale-95 transition-all">
                                    <div className="aspect-square bg-zinc-100 relative overflow-hidden">
                                        <img 
                                            src={product.imageUrl} 
                                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
                                            alt={product.name}
                                            referrerPolicy="no-referrer"
                                        />
                                    </div>
                                    <div className="p-4 space-y-1">
                                        <div className="flex items-center justify-between">
                                            <p className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest">{product.category || 'Quality'}</p>
                                            <Heart size={14} className="text-zinc-200" />
                                        </div>
                                        <h3 className="font-bold text-xs truncate">{product.name}</h3>
                                        <p className="text-lg font-black text-zinc-900">{product.price}</p>
                                    </div>
                                </div>
                            ))}
                            {products.length === 0 && (
                                <div className="col-span-2 py-20 text-center opacity-40">
                                    <ShoppingBag size={48} className="mx-auto mb-4" />
                                    <p className="text-xs font-black uppercase">Inventory empty</p>
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}

                {/* REVIEWS TAB */}
                {activeTab === 'reviews' && (
                    <motion.div 
                        key="reviews"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="px-6 space-y-6"
                    >
                        <div className="flex items-center justify-between">
                            <h2 className="text-2xl font-black tracking-tight tracking-tighter uppercase italic">Reviews</h2>
                        </div>
                        <div className="space-y-4 pb-10">
                            {reviews.map(review => (
                                <div key={review.id} className="bg-white p-6 rounded-[32px] border border-zinc-100 shadow-sm space-y-4">
                                    <div className="flex items-start justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center text-white font-bold">
                                                {review.userName[0].toUpperCase()}
                                            </div>
                                            <div>
                                                <p className="font-bold text-sm">{review.userName}</p>
                                                <div className="flex gap-0.5 text-orange-400">
                                                    {[...Array(5)].map((_, i) => (
                                                        <Star key={i} size={10} fill={i < review.rating ? "currentColor" : "none"} className={i < review.rating ? "" : "text-zinc-200"} />
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <p className="text-sm text-zinc-600 leading-relaxed italic">"{review.comment}"</p>
                                </div>
                            ))}
                            <AddReviewCard />
                        </div>
                    </motion.div>
                )}

                {/* MAP TAB */}
                {activeTab === 'map' && (
                    <motion.div 
                        key="map"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="px-6 space-y-6"
                    >
                        <div className="flex items-center justify-between">
                            <h2 className="text-2xl font-black tracking-tight tracking-tighter uppercase italic">Location</h2>
                        </div>
                        <div className="h-[450px] rounded-[40px] overflow-hidden border-4 border-white shadow-2xl relative bg-zinc-100">
                            <iframe 
                                src={settings.mapEmbedUrl} 
                                className="w-full h-full border-none"
                                allowFullScreen
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                            />
                        </div>
                        <div className="bg-indigo-600 p-8 rounded-[40px] text-white space-y-6 shadow-xl shadow-indigo-600/20">
                            <div className="space-y-2">
                                <h3 className="text-xl font-bold tracking-tight mb-2">Direction Guide</h3>
                                <div className="flex items-center gap-3 text-sm opacity-80">
                                    <MapPin size={16} />
                                    <span>{settings.address}</span>
                                </div>
                            </div>
                            <div className="flex gap-3">
                                <a 
                                    href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(settings.address)}`} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="flex-1 bg-white text-indigo-600 py-4 rounded-[20px] text-center font-black text-xs uppercase tracking-widest shadow-lg flex items-center justify-center gap-2"
                                >
                                    Launch Maps <ExternalLink size={14} />
                                </a>
                            </div>
                        </div>
                    </motion.div>
                )}
                </>
            ) : (
                /* ADMIN VIEW */
                <motion.div 
                    key="admin"
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="px-6 space-y-6"
                >
                    <div className="flex flex-col gap-6">
                        <div className="flex items-center justify-between">
                            <div className="space-y-1">
                                <h2 className="text-3xl font-black tracking-tighter uppercase italic text-indigo-600">Admin</h2>
                                <p className="text-[10px] font-black uppercase text-zinc-400 tracking-widest">Management Suite</p>
                            </div>
                            <div className="flex bg-zinc-100 p-1.5 rounded-[24px] border border-zinc-200">
                                <button 
                                    onClick={() => setAdminTab('products')} 
                                    className={`px-4 py-2.5 rounded-[18px] text-[10px] font-black uppercase tracking-widest transition-all ${adminTab === 'products' ? 'bg-white shadow-md text-indigo-600' : 'text-zinc-400'}`}
                                >
                                    Storage
                                </button>
                                <button 
                                    onClick={() => setAdminTab('settings')} 
                                    className={`px-4 py-2.5 rounded-[18px] text-[10px] font-black uppercase tracking-widest transition-all ${adminTab === 'settings' ? 'bg-white shadow-md text-indigo-600' : 'text-zinc-400'}`}
                                >
                                    Prefs
                                </button>
                            </div>
                        </div>

                        {adminTab === 'products' ? (
                            <div className="space-y-6">
                                <button 
                                    onClick={() => setShowAddProduct(true)}
                                    className="group w-full py-8 bg-white border-2 border-dashed border-indigo-200 text-indigo-600 rounded-[40px] font-black text-sm uppercase tracking-widest flex flex-col items-center justify-center gap-2 hover:border-indigo-600 hover:bg-indigo-50 transition-all shadow-sm"
                                >
                                    <div className="w-12 h-12 rounded-2xl bg-indigo-100 flex items-center justify-center group-hover:scale-110 transition-all">
                                        <Plus size={28} />
                                    </div>
                                    Add New Item
                                </button>
                                <div className="grid grid-cols-2 gap-4 pb-32">
                                    {products.map(p => (
                                        <div key={p.id} className="relative aspect-square rounded-[36px] overflow-hidden border border-zinc-100 group shadow-sm bg-white">
                                            <img src={p.imageUrl} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                                            <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity p-4 text-center">
                                                <p className="text-white font-bold text-[10px] uppercase tracking-widest mb-3">{p.name}</p>
                                                <button 
                                                    onClick={() => deleteProduct(p.id)}
                                                    className="w-12 h-12 bg-red-500 text-white rounded-2xl flex items-center justify-center hover:bg-red-600 active:scale-90 transition-all shadow-xl"
                                                >
                                                    <Trash2 size={24} />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-6 pb-40">
                                <SettingsForm initialSettings={settings} onSave={updateSettings} />
                            </div>
                        )}
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
      </main>

      {/* Navigation Bar */}
      {!isAdmin && (
        <nav className="fixed bottom-6 left-6 right-6 max-w-md mx-auto z-40">
            <div className="bg-white/95 backdrop-blur-2xl border border-zinc-100 rounded-[32px] p-2 flex justify-between items-center shadow-[0_20px_50px_rgba(0,0,0,0.1)]">
                <NavIcon active={activeTab === 'home'} icon={<Store size={22}/>} label="Home" onClick={() => setActiveTab('home')} />
                <NavIcon active={activeTab === 'shop'} icon={<Search size={22}/>} label="Shop" onClick={() => setActiveTab('shop')} />
                <NavIcon active={activeTab === 'reviews'} icon={<Star size={22}/>} label="Vibe" onClick={() => setActiveTab('reviews')} />
                <NavIcon active={activeTab === 'map'} icon={<MapPin size={22}/>} label="Visit" onClick={() => setActiveTab('map')} />
            </div>
        </nav>
      )}

      {/* Admin Auth Modal */}
      <AnimatePresence>
        {showAdminModal && (
            <div className="fixed inset-0 z-50 flex items-end justify-center p-4">
                <motion.div 
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} 
                    className="absolute inset-0 bg-zinc-900/60 backdrop-blur-md" 
                    onClick={() => setShowAdminModal(false)} 
                />
                <motion.div 
                    initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
                    transition={{ type: "spring", damping: 25, stiffness: 200 }}
                    className="relative bg-white w-full max-w-sm rounded-t-[50px] rounded-b-[40px] p-10 space-y-8 shadow-3xl overflow-hidden"
                >
                    <div className="w-12 h-1.5 bg-zinc-100 rounded-full mx-auto" />
                    <div className="text-center space-y-3">
                        <div className="w-20 h-20 bg-indigo-600 text-white rounded-[32px] mx-auto flex items-center justify-center shadow-xl rotate-3 mb-4">
                            <Shield size={40} />
                        </div>
                        <h3 className="text-3xl font-black tracking-tighter uppercase italic">Secure Login</h3>
                        <p className="text-[10px] font-black text-zinc-400 tracking-widest uppercase">Admin Terminal Access</p>
                    </div>
                    
                    <div className="relative">
                        <input 
                            type="password" 
                            placeholder="PIN CODE"
                            className="w-full bg-zinc-50 border-2 border-zinc-100 rounded-[30px] px-6 py-5 outline-none text-center font-black tracking-[0.5em] text-indigo-600 text-2xl placeholder:text-zinc-200 placeholder:tracking-normal focus:bg-white focus:border-indigo-600 transition-all"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleAdminVerify()}
                        />
                    </div>

                    <button 
                        onClick={handleAdminVerify}
                        className="w-full bg-indigo-600 text-white font-black py-5 rounded-[30px] shadow-[0_15px_30px_rgba(79,70,229,0.3)] active:scale-95 transition-all text-sm uppercase tracking-[0.2em]"
                    >
                        Authenticate
                    </button>
                    
                    <button 
                        onClick={() => setShowAdminModal(false)} 
                        className="w-full text-zinc-400 text-[10px] font-black uppercase tracking-widest py-2"
                    >
                        Terminate Attempt
                    </button>
                </motion.div>
            </div>
        )}
      </AnimatePresence>

      {/* Add Product Drawer */}
      <AnimatePresence>
        {showAddProduct && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                <motion.div 
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} 
                    className="absolute inset-0 bg-indigo-950/60 backdrop-blur-xl" 
                    onClick={() => setShowAddProduct(false)} 
                />
                <motion.div 
                    initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0, y: 20 }}
                    className="relative bg-white w-full max-w-sm rounded-[48px] p-8 shadow-3xl overflow-hidden"
                >
                    <header className="flex items-center justify-between mb-8">
                        <div>
                            <h3 className="text-2xl font-black uppercase tracking-tighter italic text-indigo-600">New Arrival</h3>
                            <p className="text-[10px] font-black uppercase text-zinc-400 tracking-widest">Expansion Suite</p>
                        </div>
                        <button onClick={() => setShowAddProduct(false)} className="w-10 h-10 flex items-center justify-center rounded-2xl bg-zinc-50 border border-zinc-100 text-zinc-400 hover:text-red-500 transition-colors">
                            <X size={20}/>
                        </button>
                    </header>
                    <AddProductForm onComplete={() => setShowAddProduct(false)} />
                </motion.div>
            </div>
        )}
      </AnimatePresence>
    </div>
  );
}

// --- Helper Components ---

function NavIcon({ active, icon, label, onClick }: any) {
  return (
    <button 
        onClick={onClick}
        className={`flex-1 flex flex-col items-center justify-center py-3 transition-all rounded-[24px] group ${active ? 'bg-indigo-600 text-white shadow-lg' : 'text-zinc-400 hover:text-indigo-600'}`}
    >
        <div className="relative group-active:scale-90 transition-transform">
            {icon}
            {active && (
                <motion.div 
                    layoutId="active-pill" 
                    className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-white border-2 border-indigo-600 rounded-full" 
                />
            )}
        </div>
        <span className="text-[9px] font-black mt-1.5 uppercase tracking-tighter">{label}</span>
    </button>
  );
}

function ContactPill({ icon, label, href }: any) {
    return (
        <a 
            href={href}
            className="flex items-center gap-2 bg-white border border-zinc-100 px-6 py-4 rounded-[20px] shadow-sm whitespace-nowrap active:scale-95 transition-all text-xs font-black uppercase tracking-tighter"
        >
            <div className="text-indigo-600">{icon}</div>
            {label}
        </a>
    );
}

function SettingsForm({ initialSettings, onSave }: { initialSettings: ShopSettings, onSave: (s: ShopSettings) => void }) {
    const [form, setForm] = useState(initialSettings);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(form);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="bg-white p-8 rounded-[40px] border border-zinc-100 shadow-sm space-y-6">
                <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase text-zinc-400 ml-2 tracking-widest">Brand Label</label>
                    <input 
                        className="w-full bg-zinc-50 border-2 border-zinc-50 rounded-[24px] px-6 py-4 outline-none font-black text-indigo-600 focus:bg-white focus:border-indigo-100 transition-all uppercase italic tracking-tighter" 
                        value={form.shopName} 
                        onChange={e => setForm({...form, shopName: e.target.value})} 
                    />
                </div>
                <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase text-zinc-400 ml-2 tracking-widest">System Bio</label>
                    <textarea 
                        className="w-full bg-zinc-50 border-2 border-zinc-50 rounded-[24px] px-6 py-4 outline-none h-32 resize-none font-medium text-sm focus:bg-white focus:border-indigo-100 transition-all" 
                        value={form.shopDescription} 
                        onChange={e => setForm({...form, shopDescription: e.target.value})} 
                    />
                </div>
                <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase text-zinc-400 ml-2 tracking-widest">HQ Address</label>
                    <input 
                        className="w-full bg-zinc-50 border-2 border-zinc-50 rounded-[24px] px-6 py-4 outline-none font-bold text-sm focus:bg-white focus:border-indigo-100 transition-all" 
                        value={form.address} 
                        onChange={e => setForm({...form, address: e.target.value})} 
                    />
                </div>
                <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase text-zinc-400 ml-2 tracking-widest">Static Map SRC</label>
                    <input 
                        className="w-full bg-zinc-50 border-2 border-zinc-50 rounded-[24px] px-6 py-4 outline-none text-[10px] font-mono focus:bg-white focus:border-indigo-100 transition-all" 
                        value={form.mapEmbedUrl} 
                        onChange={e => setForm({...form, mapEmbedUrl: e.target.value})} 
                    />
                    <p className="text-[8px] text-zinc-400 font-bold uppercase tracking-widest mt-1 text-center">Copy 'src' from Google Maps Embed HTML</p>
                </div>
            </div>
            
            <button 
                type="submit"
                className="w-full py-7 bg-indigo-600 text-white rounded-[40px] font-black text-sm uppercase tracking-[0.2em] flex items-center justify-center gap-3 shadow-[0_20px_40px_rgba(79,70,229,0.3)] active:scale-[0.98] transition-all"
            >
                <Save size={20} /> Update Master Config
            </button>
        </form>
    );
}

function AddProductForm({ onComplete }: any) {
    const [form, setForm] = useState({ name: '', price: '', category: '', imageSeed: 'product' });
    const [loading, setLoading] = useState(false);

    const submit = async () => {
        if (!form.name || !form.price) return;
        setLoading(true);
        try {
            await addDoc(collection(db, 'products'), {
                ...form,
                imageUrl: `https://picsum.photos/seed/${form.imageSeed + Math.random()}/500/500`,
                createdAt: serverTimestamp()
            });
            onComplete();
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase text-zinc-400 ml-2 tracking-widest">Designation</label>
                <input 
                    className="w-full bg-zinc-50 border-2 border-zinc-50 rounded-[24px] px-6 py-4 outline-none font-bold focus:bg-white focus:border-indigo-100 transition-all" 
                    placeholder="Product Designation" 
                    onChange={e => setForm({...form, name: e.target.value})} 
                />
            </div>
            <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase text-zinc-400 ml-2 tracking-widest">Market Value</label>
                <input 
                    className="w-full bg-zinc-50 border-2 border-zinc-50 rounded-[24px] px-6 py-4 outline-none font-black text-indigo-600 text-xl focus:bg-white focus:border-indigo-100 transition-all" 
                    placeholder="e.g. ₹500" 
                    onChange={e => setForm({...form, price: e.target.value})} 
                />
            </div>
            <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase text-zinc-400 ml-2 tracking-widest">Aesthetic Keyword</label>
                <input 
                    className="w-full bg-zinc-50 border-2 border-zinc-50 rounded-[24px] px-6 py-4 outline-none focus:bg-white focus:border-indigo-100 transition-all" 
                    placeholder="e.g. fruit, tech, plant" 
                    onChange={e => setForm({...form, imageSeed: e.target.value})} 
                />
            </div>
            <button 
                onClick={submit} 
                disabled={loading}
                className="w-full bg-indigo-600 text-white font-black py-6 rounded-[32px] mt-4 disabled:opacity-50 flex items-center justify-center gap-3 shadow-xl active:scale-[0.98] transition-all tracking-widest uppercase text-xs"
            >
                {loading ? <Loader2Icon size={20} className="animate-spin" /> : <Plus size={20} />}
                Deploy Item
            </button>
        </div>
    );
}

function AddReviewCard() {
    const [name, setName] = useState("");
    const [comment, setComment] = useState("");
    const [rating, setRating] = useState(5);
    const [loading, setLoading] = useState(false);

    const submit = async () => {
        if (!name || !comment) return;
        setLoading(true);
        try {
            await addDoc(collection(db, 'reviews'), {
                userName: name,
                comment,
                rating,
                createdAt: serverTimestamp()
            });
            setName("");
            setComment("");
            setRating(5);
            alert("Vibe shared successfully!");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-indigo-600 p-10 rounded-[50px] text-white space-y-8 shadow-[0_30px_60px_rgba(79,70,229,0.3)] mt-12 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
                <Star size={120} fill="currentColor" />
            </div>
            <div className="space-y-2 relative">
                <h3 className="text-3xl font-black tracking-tight italic uppercase tracking-tighter text-white">Share Vibe</h3>
                <p className="text-[10px] text-indigo-200 font-black uppercase tracking-[0.2em]">Community Feedback Suite</p>
            </div>
            <div className="space-y-5 relative">
                <input 
                    className="w-full bg-white/10 border-2 border-white/10 rounded-[24px] px-6 py-4 outline-none placeholder:text-white/30 text-sm font-bold focus:bg-white/20 focus:border-white/30 transition-all" 
                    placeholder="Signature / Identifier" 
                    value={name} 
                    onChange={e => setName(e.target.value)} 
                />
                <textarea 
                    className="w-full bg-white/10 border-2 border-white/10 rounded-[24px] px-6 py-5 outline-none placeholder:text-white/30 text-sm font-medium h-32 resize-none focus:bg-white/20 focus:border-white/30 transition-all" 
                    placeholder="Transcription of Experience..." 
                    value={comment} 
                    onChange={e => setComment(e.target.value)} 
                />
                <div className="flex justify-center gap-4 py-2">
                    {[1,2,3,4,5].map(r => (
                        <button key={r} onClick={() => setRating(r)} className={`transition-all duration-300 ${rating >= r ? 'text-white scale-125' : 'text-white/20'}`}>
                            <Star size={32} fill={rating >= r ? "currentColor" : "none"} />
                        </button>
                    ))}
                </div>
                <button 
                    onClick={submit} 
                    disabled={loading}
                    className="w-full bg-white text-indigo-600 font-black py-6 rounded-[30px] shadow-2xl active:scale-[0.98] transition-all text-xs uppercase tracking-[0.3em] disabled:opacity-50"
                >
                    {loading ? "DATA SYNC..." : "DEPLOY FEEDBACK"}
                </button>
            </div>
        </div>
    );
}
