/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { BookOpen, Shield, Heart } from 'lucide-react';

const values = [
  {
    title: "Faith First",
    description: "Integrating Islamic teachings and values into every aspect of our daily curriculum.",
    icon: <Shield className="w-8 h-8" />,
    color: "bg-emerald-50 text-emerald-700"
  },
  {
    title: "Academic Excellence",
    description: "Preparing students with high-quality education and critical thinking skills for the future.",
    icon: <BookOpen className="w-8 h-8" />,
    color: "bg-emerald-50 text-emerald-700"
  },
  {
    title: "Compassionate Care",
    description: "Providing a nurturing environment where every child feels loved, safe, and valued.",
    icon: <Heart className="w-8 h-8" />,
    color: "bg-emerald-50 text-emerald-700"
  }
];

export default function SchoolValues() {
  return (
    <section id="school-values" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-emerald-950 mb-4">Our Core Values</h2>
          <div className="w-20 h-1.5 bg-yellow-400 mx-auto rounded-full" />
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {values.map((value, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.2, duration: 0.5 }}
              className="p-8 rounded-2xl bg-white border border-emerald-100 shadow-sm hover:shadow-xl transition-all group"
            >
              <div className={`w-16 h-16 rounded-2xl ${value.color} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                {value.icon}
              </div>
              <h3 className="text-xl font-bold text-emerald-950 mb-3">{value.title}</h3>
              <p className="text-emerald-800 leading-relaxed">
                {value.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
