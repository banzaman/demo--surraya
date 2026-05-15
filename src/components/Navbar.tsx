/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Home', href: '#' },
    { name: 'Academics', href: '#' },
    { name: 'Admissions', href: '#' },
    { name: 'Donate', href: '#' },
  ];

  return (
    <nav 
      id="main-navbar"
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled 
          ? 'bg-emerald-900/80 backdrop-blur-md py-3 shadow-lg' 
          : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center">
          {/* Logo Placeholder */}
          <div className="flex items-center">
            <div id="logo-placeholder" className="h-10 w-10 bg-yellow-400 rounded-full flex items-center justify-center mr-3">
              <span className="text-emerald-900 font-bold text-xl">S</span>
            </div>
            <span className={`text-xl font-bold tracking-tight ${isScrolled ? 'text-white' : 'text-white'}`}>
              Surraya <span className="text-yellow-400">Islamic</span>
            </span>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex space-x-8 items-center">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                className="text-white hover:text-yellow-400 transition-colors font-medium"
              >
                {link.name}
              </a>
            ))}
            <button id="cta-enroll" className="bg-yellow-400 text-emerald-900 px-6 py-2 rounded-full font-bold hover:bg-yellow-500 transition-all transform hover:scale-105">
              Enroll Now
            </button>
          </div>

          {/* Mobile Menu Toggle */}
          <div className="md:hidden">
            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-white p-2"
            >
              {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-emerald-950 border-t border-emerald-800 animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="px-4 pt-2 pb-6 space-y-1 sm:px-3">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                className="block text-white hover:text-yellow-400 px-3 py-3 rounded-md text-base font-medium"
              >
                {link.name}
              </a>
            ))}
            <div className="pt-4">
              <button id="mobile-cta-enroll" className="w-full bg-yellow-400 text-emerald-900 px-6 py-3 rounded-lg font-bold">
                Enroll Now
              </button>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
