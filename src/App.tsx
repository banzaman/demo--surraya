/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, Suspense, lazy, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Menu, X, BookOpen, Shield, Heart, 
  CreditCard, Milestone, Users, 
  MapPin, Phone, Mail, ChevronRight,
  ArrowRight, CheckCircle2,
  Facebook, Twitter, Instagram, LayoutGrid, LogIn, LogOut
} from 'lucide-react';
import { GalleryPage } from './components/GalleryPage';
import { auth, db } from './lib/firebase';
import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut, User } from 'firebase/auth';
import { doc, getDocFromServer } from 'firebase/firestore';

// --- Logo Component (CSS-based recreation) ---
const SchoolLogo = ({ className = "h-14 w-14", onLongPress }: { className?: string, onLongPress?: () => void }) => {
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const startPress = () => {
    timerRef.current = setTimeout(() => {
      if (onLongPress) onLongPress();
    }, 1500); // 1.5 seconds long press
  };

  const endPress = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  };

  return (
    <div 
      onMouseDown={startPress}
      onMouseUp={endPress}
      onMouseLeave={endPress}
      onTouchStart={startPress}
      onTouchEnd={endPress}
      className={`${className} bg-emerald-700 rounded-full flex items-center justify-center relative overflow-hidden shadow-xl border-2 border-yellow-400 group-hover:scale-110 transition-all duration-500 cursor-help`}
    >
      <div className="absolute inset-0 bg-gradient-to-tr from-emerald-900 to-transparent opacity-60" />
      <svg viewBox="0 0 100 100" className="w-10 h-10 fill-yellow-400 drop-shadow-lg z-10" xmlns="http://www.w3.org/2000/svg">
        {/* Mosque Dome */}
        <path d="M50 20c-8 0-14 10-14 18v4h28v-4c0-8-6-18-14-18z" />
        {/* Mosque Base */}
        <path d="M30 45v30h40V45H30z" />
        {/* Details */}
        <rect x="46" y="55" width="8" height="12" rx="1" className="fill-emerald-800" />
        {/* Crescent */}
        <path d="M52 8a5 5 0 0 1 0 10 5 5 0 0 0 0-10" />
      </svg>
      <div className="absolute inset-0 border-4 border-emerald-500/20 rounded-full animate-pulse-slow" />
    </div>
  );
};

// --- Navbar Component ---
const Navbar = ({ onOpenGallery, onLogoLongPress }: { onOpenGallery: () => void, onLogoLongPress: () => void }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Home', href: '#' },
    { name: 'Gallery', href: '#', onClick: onOpenGallery },
    { name: 'Admissions', href: '#' },
    { name: 'Support Us', href: '#' },
  ];

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
      isScrolled ? 'bg-emerald-950/95 backdrop-blur-lg py-3 shadow-2xl' : 'bg-transparent py-6'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center">
          <div className="flex items-center group cursor-pointer" onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}>
            <SchoolLogo className="h-14 w-14 mr-4" onLongPress={onLogoLongPress} />
            <div className="flex flex-col">
              <span className="text-xl font-bold tracking-tight text-white leading-none">
                Surraya <span className="text-yellow-400">Islamic</span>
              </span>
              <span className="text-[10px] uppercase tracking-[0.2em] text-emerald-400 font-bold mt-1">Nursery School</span>
            </div>
          </div>
          
          <div className="hidden md:flex space-x-10 items-center">
            {navLinks.map((link) => (
              <a 
                key={link.name} 
                href={link.href}
                onClick={(e) => {
                  if (link.onClick) {
                    e.preventDefault();
                    link.onClick();
                  }
                }}
                className="text-emerald-50 hover:text-yellow-400 transition-colors font-semibold text-sm uppercase tracking-wider relative group"
              >
                {link.name}
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-yellow-400 transition-all group-hover:w-full" />
              </a>
            ))}
            <button className="bg-yellow-400 text-emerald-950 px-7 py-2.5 rounded-full font-bold hover:bg-yellow-300 hover:shadow-lg hover:shadow-yellow-400/20 transition-all active:scale-95">
              Enroll Today
            </button>
          </div>

          <div className="md:hidden">
            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} 
              className="text-white p-2 hover:bg-white/10 rounded-lg transition-colors"
            >
              {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-emerald-950 border-t border-emerald-800 absolute w-full overflow-hidden"
          >
            <div className="px-6 py-8 space-y-6">
              {navLinks.map((link) => (
                <a 
                  key={link.name} 
                  href={link.href}
                  onClick={(e) => {
                    if (link.onClick) {
                      e.preventDefault();
                      link.onClick();
                      setIsMobileMenuOpen(false);
                    }
                  }}
                  className="block text-white hover:text-yellow-400 text-lg font-bold"
                >
                  {link.name}
                </a>
              ))}
              <button className="w-full bg-yellow-400 text-emerald-950 px-6 py-4 rounded-xl font-bold text-lg">
                Enroll Today
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

// --- Hero Component ---
const Hero = () => (
  <section className="relative min-h-[600px] lg:h-[calc(100vh-80px)] flex items-center overflow-hidden bg-emerald-950 lg:mt-20">
    <div className="absolute inset-0 z-0">
      <div className="absolute inset-0 bg-gradient-to-r from-emerald-950/90 via-emerald-950/60 to-transparent z-10" />
      <img 
        src="https://images.unsplash.com/photo-1544717297-fa95b3ee21f3?w=1600&q=80" 
        alt="Students at Surraya Islamic"
        className="w-full h-full object-cover scale-105 animate-slow-zoom"
        referrerPolicy="no-referrer"
      />
    </div>
    <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
      <div className="max-w-3xl">
        <motion.div 
          initial={{ opacity: 0, x: -50 }} 
          animate={{ opacity: 1, x: 0 }} 
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        >
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-black text-white leading-[1] mb-8 tracking-tighter">
            Nurturing <span className="text-yellow-400 italic">Faith &</span> <br /> 
            Knowledge
          </h1>
          <p className="text-lg md:text-xl text-emerald-100/90 mb-12 leading-relaxed max-w-xl font-medium">
            Building a strong spiritual and academic foundation for the future leaders of our community. 
          </p>
          <div className="flex flex-col sm:flex-row gap-5">
            <button className="group px-8 py-4 bg-yellow-400 text-emerald-950 rounded-2xl font-black text-lg hover:bg-yellow-300 transition-all flex items-center justify-center gap-2 shadow-2xl shadow-yellow-400/30 active:scale-95">
              Payments & Fees <ArrowRight className="group-hover:translate-x-1 transition-transform" />
            </button>
            <button className="px-8 py-4 bg-white/10 backdrop-blur-md border border-white/20 text-white rounded-2xl font-black text-lg hover:bg-white/20 transition-all text-center">
              Our Journey
            </button>
          </div>
        </motion.div>
      </div>
    </div>
    
    {/* Scroll Indicator */}
    <motion.div 
      animate={{ y: [0, 10, 0] }} 
      transition={{ repeat: Infinity, duration: 2 }}
      className="absolute bottom-10 left-1/2 -translate-x-1/2 z-30"
    >
      <div className="w-6 h-10 border-2 border-white/30 rounded-full flex justify-center p-1">
        <div className="w-1.5 h-3 bg-yellow-400 rounded-full" />
      </div>
    </motion.div>
  </section>
);


// --- Values Component ---
const SchoolValues = () => (
  <section className="py-32 bg-white relative">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col md:flex-row justify-between items-end mb-20 gap-8">
        <div className="max-w-2xl">
          <h2 className="text-white text-sm bg-emerald-900 inline-block px-4 py-1 rounded-full font-bold uppercase tracking-widest mb-6">Our Mission</h2>
          <h3 className="text-5xl md:text-6xl font-black text-emerald-950 leading-tight">Values that <span className="text-emerald-700 underline decoration-yellow-400 underline-offset-8">define</span> our school.</h3>
        </div>
        <p className="text-emerald-800 text-xl max-w-sm">We provide an environment where every child discovers their unique potential.</p>
      </div>
      
      <div className="grid md:grid-cols-3 gap-10">
        {[
          { title: "Islamic Core", desc: "Our curriculum is woven with prayers, stories of prophets, and ethical teachings that stick for life.", icon: <Shield className="w-10 h-10" /> },
          { title: "Active Learning", desc: "We move beyond books. Science experiments, garden projects, and interactive storytelling.", icon: <BookOpen className="w-10 h-10" /> },
          { title: "Safety & Love", desc: "A home away from home where every child is protected, heard, and deeply cared for.", icon: <Heart className="w-10 h-10" /> }
        ].map((v, i) => (
          <motion.div 
            key={i} 
            initial={{ opacity: 0, y: 30 }} 
            whileInView={{ opacity: 1, y: 0 }} 
            viewport={{ once: true }} 
            transition={{ delay: i * 0.2 }}
            className="group p-10 rounded-[2.5rem] bg-emerald-50 hover:bg-emerald-900 transition-all duration-500 cursor-default"
          >
            <div className="w-20 h-20 rounded-3xl bg-white text-emerald-700 flex items-center justify-center mb-8 shadow-sm group-hover:bg-yellow-400 group-hover:text-emerald-950 transition-colors duration-500">
              {v.icon}
            </div>
            <h4 className="text-2xl font-black text-emerald-950 mb-4 group-hover:text-white transition-colors duration-500">{v.title}</h4>
            <p className="text-emerald-800 leading-relaxed text-lg group-hover:text-emerald-100 transition-colors duration-500">{v.desc}</p>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

// --- Payment Hub ---
const PaymentHub = () => (
  <section className="py-32 bg-emerald-950 relative overflow-hidden">
    <div className="absolute top-0 right-0 w-1/2 h-full bg-yellow-400/5 -skew-x-12 translate-x-20" />
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
      <div className="grid lg:grid-cols-2 gap-20 items-center">
        <div>
          <h2 className="text-5xl md:text-7xl font-black text-white mb-8 leading-[0.9]">Support & <br /> <span className="text-yellow-400">Excellence.</span></h2>
          <p className="text-xl text-emerald-100/80 mb-12 max-w-md leading-relaxed">Your financial commitment ensures the continuous growth of our facilities and educational tools.</p>
          <div className="space-y-6">
            {['Secure Online Banking', 'Global Alumni Network', 'Transparent Funding'].map(item => (
              <div key={item} className="flex items-center gap-4 text-white font-bold">
                <CheckCircle2 className="text-yellow-400" />
                {item}
              </div>
            ))}
          </div>
        </div>
        
        <div className="grid sm:grid-cols-2 gap-6">
          {[
            { title: "Tuition Fees", icon: <CreditCard />, col: "col-span-full" },
            { title: "Building Fund", icon: <Milestone />, col: "" },
            { title: "Scholarship", icon: <Users />, col: "" }
          ].map((f, i) => (
            <motion.div 
              key={i}
              whileHover={{ y: -10 }}
              className={`bg-white/5 backdrop-blur-2xl border border-white/10 rounded-[2rem] p-8 flex flex-col items-center group transition-colors hover:border-yellow-400/50 ${f.col}`}
            >
              <div className="w-16 h-16 rounded-full bg-emerald-800/50 flex items-center justify-center text-yellow-400 mb-6 group-hover:bg-yellow-400 group-hover:text-emerald-950 transition-all">
                {f.icon}
              </div>
              <h3 className="text-2xl font-black text-white mb-8">{f.title}</h3>
              <button className="w-full py-4 bg-white text-emerald-950 rounded-2xl font-black hover:bg-yellow-400 transition-colors">
                Pay Securely
              </button>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  </section>
);

// --- Gallery Preview ---
const GalleryPreview = ({ onOpenGallery }: { onOpenGallery: () => void }) => (
  <section className="py-32 bg-white">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col md:flex-row justify-between items-end mb-20 gap-8">
        <div>
          <h2 className="text-5xl md:text-6xl font-black text-emerald-950 mb-6">Our School Life.</h2>
          <p className="text-emerald-800 text-xl font-medium">A glimpse into the daily joy of learning.</p>
        </div>
        <button 
          onClick={onOpenGallery}
          className="flex items-center gap-2 font-black text-emerald-950 hover:text-emerald-700 transition-colors group text-lg"
        >
          View Full Gallery <ArrowRight className="group-hover:translate-x-1 transition-transform" />
        </button>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-12 gap-4">
        <div className="col-span-2 md:col-span-4 rounded-[2rem] overflow-hidden group relative h-64 md:h-[400px]">
          <img src="https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800&q=80" className="w-full h-full object-cover group-hover:scale-110 duration-700" alt="Student reading" referrerPolicy="no-referrer" />
          <div className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-emerald-950/80 to-transparent">
            <span className="text-white font-bold tracking-widest text-xs uppercase">Classroom Learning</span>
          </div>
        </div>
        <div className="col-span-2 md:col-span-8 rounded-[2rem] overflow-hidden group relative h-64 md:h-[400px]">
          <img src="https://images.unsplash.com/photo-1594608661623-aa0bd3a69d98?w=800&q=80" className="w-full h-full object-cover group-hover:scale-110 duration-700" alt="Students sharing a meal" referrerPolicy="no-referrer" />
          <div className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-emerald-950/80 to-transparent">
            <span className="text-white font-bold tracking-widest text-xs uppercase">Community Meals</span>
          </div>
        </div>
      </div>
    </div>
  </section>
);

// --- Footer ---
const Footer = () => {
  const [formStatus, setFormStatus] = useState<'idle' | 'sending' | 'success'>('idle');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormStatus('sending');
    setTimeout(() => setFormStatus('success'), 2000);
  };

  return (
    <footer className="bg-emerald-950 text-white pt-24 pb-12 border-t border-emerald-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-16 mb-20">
          {/* Contact Form Section */}
          <div className="space-y-8">
            <div>
              <h3 className="text-3xl font-black mb-4">Connect With Us</h3>
              <p className="text-emerald-300 text-lg">Have questions? We'd love to hear from you. Send us a message and we'll get back to you as soon as possible.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 max-w-lg">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input 
                  required
                  type="text" 
                  placeholder="Your Name" 
                  className="w-full bg-emerald-900 border border-emerald-800 rounded-xl px-5 py-3 focus:ring-2 focus:ring-yellow-400 outline-none transition-all placeholder:text-emerald-700"
                />
                <input 
                  required
                  type="email" 
                  placeholder="Email Address" 
                  className="w-full bg-emerald-900 border border-emerald-800 rounded-xl px-5 py-3 focus:ring-2 focus:ring-yellow-400 outline-none transition-all placeholder:text-emerald-700"
                />
              </div>
              <textarea 
                required
                rows={4} 
                placeholder="Message" 
                className="w-full bg-emerald-900 border border-emerald-800 rounded-xl px-5 py-3 focus:ring-2 focus:ring-yellow-400 outline-none transition-all placeholder:text-emerald-700 resize-none"
              />
              <button 
                type="submit"
                disabled={formStatus !== 'idle'}
                className="w-full bg-yellow-400 text-emerald-950 font-black py-4 rounded-xl hover:bg-yellow-300 transition-all active:scale-[0.98] disabled:opacity-50"
              >
                {formStatus === 'idle' && 'Send Message'}
                {formStatus === 'sending' && 'Sending...'}
                {formStatus === 'success' && 'Message Sent Successfully!'}
              </button>
            </form>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-8">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-emerald-900 rounded-2xl flex items-center justify-center text-yellow-400 shrink-0">
                  <MapPin size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-lg mb-1">Our Location</h4>
                  <p className="text-emerald-400 text-sm">Plot 45, Islamic Street, Gombe, Nigeria</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-emerald-900 rounded-2xl flex items-center justify-center text-yellow-400 shrink-0">
                  <Phone size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-lg mb-1">Call Us</h4>
                  <p className="text-emerald-400 text-sm">+234 800 123 4567</p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-16">
            <div>
              <h4 className="font-black text-xl mb-8 uppercase tracking-widest text-emerald-400">Academy</h4>
              <ul className="space-y-4 text-emerald-100 font-medium">
                <li><a href="#" className="hover:text-yellow-400 transition-colors">Our Curriculum</a></li>
                <li><a href="#" className="hover:text-yellow-400 transition-colors">Admissions 2024</a></li>
                <li><a href="#" className="hover:text-yellow-400 transition-colors">School Calendar</a></li>
                <li><a href="#" className="hover:text-yellow-400 transition-colors">Student Portal</a></li>
              </ul>
            </div>
            
            <div className="space-y-8">
              <div>
                <h4 className="font-black text-xl mb-8 uppercase tracking-widest text-emerald-400">Socials</h4>
                <div className="flex gap-4">
                  {[Facebook, Twitter, Instagram].map((Icon, i) => (
                    <a key={i} href="#" className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center hover:bg-yellow-400 hover:text-emerald-950 transition-all border border-white/10">
                      <Icon size={20} />
                    </a>
                  ))}
                </div>
              </div>
              
              <div className="p-8 bg-emerald-900/30 rounded-[2rem] border border-emerald-900">
                <h4 className="text-xl font-bold mb-4 italic">Surraya Islamic</h4>
                <p className="text-emerald-400 text-sm leading-relaxed">Dedicated to providing excellence in both secular and Islamic education since 1998.</p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="pt-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6 text-emerald-500 font-bold text-sm">
          <p>© {new Date().getFullYear()} Surraya Islamic Nursery School.</p>
          <div className="flex gap-8">
            <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default function App() {
  const [view, setView] = useState<'home' | 'gallery'>('home');
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showLoginTrigger, setShowLoginTrigger] = useState(false);

  useEffect(() => {
    // Initial connection test
    const testConnection = async () => {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
      } catch (error) {
        // Expected error if collection doesn't exist, but tests connectivity
      }
    };
    testConnection();

    return onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        setShowLoginTrigger(true); // Always show if already logged in
        // For security, checking email and mandatory collection check
        const isBootstrapped = u.email === 'markrubanza10@gmail.com';
        const adminDoc = await getDocFromServer(doc(db, 'admins', u.uid));
        setIsAdmin(isBootstrapped || adminDoc.exists());
      } else {
        setIsAdmin(false);
      }
    });
  }, []);

  const handleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error('Login Error:', error);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    setShowLoginTrigger(false);
  };

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view]);

  if (view === 'gallery') {
    return <GalleryPage onBack={() => setView('home')} isAdmin={isAdmin} />;
  }

  return (
    <div className="min-h-screen bg-white font-sans text-emerald-950 selection:bg-yellow-100 selection:text-emerald-900 overflow-x-hidden">
      <AnimatePresence>
        {showLoginTrigger && (
          <motion.div 
            initial={{ opacity: 0, y: -20, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="fixed top-4 right-4 z-[100]"
          >
            {user ? (
              <div className="flex items-center gap-3">
                <button 
                  onClick={handleLogout}
                  className="px-4 py-2 bg-emerald-950/90 backdrop-blur text-white text-xs font-bold rounded-full border border-emerald-800 hover:bg-emerald-900 flex items-center gap-2 shadow-2xl"
                >
                  <LogOut size={14} /> Sign Out
                </button>
                {user.photoURL && <img src={user.photoURL} className="w-10 h-10 rounded-full border-2 border-yellow-400 shadow-xl" alt="Profile" />}
              </div>
            ) : (
              <button 
                onClick={handleLogin}
                className="px-6 py-3 bg-yellow-400 text-emerald-950 text-sm font-black rounded-full border-2 border-emerald-950 hover:bg-yellow-300 flex items-center gap-2 shadow-2xl"
              >
                <LogIn size={18} /> Admin Login
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      <Navbar 
        onOpenGallery={() => setView('gallery')} 
        onLogoLongPress={() => setShowLoginTrigger(!showLoginTrigger)}
      />
      <main>
        <Hero />
        <SchoolValues />
        <PaymentHub />
        <GalleryPreview onOpenGallery={() => setView('gallery')} />
      </main>
      <Footer />
      
      {/* Global Styles */}
      <style>{`
        @keyframes slow-zoom {
          0% { transform: scale(1); }
          100% { transform: scale(1.1); }
        }
        .animate-slow-zoom {
          animation: slow-zoom 20s ease-out infinite alternate;
        }
        @keyframes pulse-slow {
          0%, 100% { opacity: 0.2; transform: scale(1); }
          50% { opacity: 0.1; transform: scale(1.05); }
        }
        .animate-pulse-slow {
          animation: pulse-slow 4s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
