/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';

export default function Hero() {
  return (
    <section id="hero-section" className="relative h-screen flex items-center overflow-hidden">
      {/* Background Image Placeholder with Overlay */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-950 via-emerald-900/80 to-transparent z-10" />
        <img 
          src="https://images.unsplash.com/photo-1544717305-27a734ef1904?q=80&w=2070&auto=format&fit=crop" 
          alt="School environment"
          className="w-full h-full object-cover"
        />
      </div>

      <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full mt-20">
        <div className="max-w-2xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <span className="inline-block px-4 py-1.5 mb-6 text-sm font-bold tracking-wider text-yellow-400 uppercase bg-yellow-400/10 border border-yellow-400/20 rounded-full">
              Excellence in Faith & Academics
            </span>
            <h1 className="text-5xl md:text-7xl font-extrabold text-white leading-tight mb-6">
              Nurturing <span className="text-yellow-400 italic">Knowledge</span> <br /> 
              and Faith
            </h1>
            <p className="text-lg md:text-xl text-emerald-50 mb-10 leading-relaxed max-w-lg">
              Empowering the next generation with a strong foundation in Islamic values and academic excellence. Join our community of learners.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <button 
                id="hero-pay-fees"
                className="px-8 py-4 bg-yellow-400 text-emerald-950 rounded-xl font-bold text-lg hover:bg-yellow-500 transition-all transform hover:scale-105 shadow-xl shadow-yellow-400/20"
              >
                Pay School Fees
              </button>
              <button 
                id="hero-view-gallery"
                className="px-8 py-4 bg-transparent border-2 border-white text-white rounded-xl font-bold text-lg hover:bg-white/10 transition-all"
              >
                Our Gallery
              </button>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Decorative Islamic Pattern Overlay (Simple placeholder) */}
      <div className="absolute bottom-0 right-0 w-1/3 h-1/3 opacity-10 pointer-events-none overflow-hidden hidden lg:block">
        <svg viewBox="0 0 100 100" className="w-full h-full text-white fill-current">
          <path d="M50 0 L100 50 L50 100 L0 50 Z" />
          <path d="M25 25 L75 25 L75 75 L25 75 Z" opacity="0.5" />
        </svg>
      </div>
    </section>
  );
}
