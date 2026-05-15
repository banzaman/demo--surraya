/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { CreditCard, Milestone, Users } from 'lucide-react';

const funds = [
  {
    title: "Tuition Fees",
    description: "Secure and easy online payment for school tuition and academic services.",
    icon: <CreditCard className="w-6 h-6" />,
    buttonText: "Make Payment",
    theme: "emerald"
  },
  {
    title: "Development Fund",
    description: "Support our new building projects and facility upgrades for the students.",
    icon: <Milestone className="w-6 h-6" />,
    buttonText: "Contribute Now",
    theme: "yellow"
  },
  {
    title: "Alumni Support",
    description: "A way for past students to give back and help nurture future generations.",
    icon: <Users className="w-6 h-6" />,
    buttonText: "Support Us",
    theme: "dark"
  }
];

export default function PaymentHub() {
  return (
    <section id="payment-hub" className="py-24 bg-emerald-950 relative overflow-hidden">
      {/* Subtle Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-0 right-0 w-96 h-96 bg-yellow-400 rounded-full blur-[100px] -mr-48 -mt-48" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-emerald-400 rounded-full blur-[100px] -ml-48 -mb-48" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Payment & Donation Hub</h2>
          <p className="text-emerald-100 max-w-2xl mx-auto">
            Your contributions directly support the quality of education and spiritual growth of our children.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {funds.map((fund, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-3xl p-8 flex flex-col items-center text-center group hover:bg-white/10 transition-colors"
            >
              <div className="w-14 h-14 rounded-full bg-emerald-800/50 flex items-center justify-center text-yellow-400 mb-6">
                {fund.icon}
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">{fund.title}</h3>
              <p className="text-emerald-200 mb-8 flex-grow">
                {fund.description}
              </p>
              <button 
                className={`w-full py-4 rounded-xl font-bold transition-all transform hover:scale-105 ${
                  fund.theme === 'yellow' 
                    ? 'bg-yellow-400 text-emerald-950' 
                    : 'bg-white text-emerald-950 hover:bg-emerald-50'
                }`}
              >
                {fund.buttonText}
              </button>
            </motion.div>
          ))}
        </div>

        <div className="mt-16 flex justify-center items-center gap-2 text-emerald-200 text-sm">
          <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
          Secure SSL Encrypted Payments
        </div>
      </div>
    </section>
  );
}
