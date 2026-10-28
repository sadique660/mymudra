'use client'

import PartnersCarousel from '@/shared/ui/partner-carousel/PartnerCarousel'
import { ChevronRight } from 'lucide-react'

export default function BankPartners() {
  return (
    <section className="bg-gradient-to-b from-white to-gray-50 py-20 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-3">
        <div className="absolute top-0 left-0 w-96 h-96 bg-teal-500 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-500 rounded-full blur-3xl"></div>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-3 mb-6">
            <div className="w-12 h-px bg-gradient-to-r from-transparent to-teal-500"></div>
            <div className="text-teal-600">ðŸ¦</div>
            <div className="w-12 h-px bg-gradient-to-l from-transparent to-teal-500"></div>
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-blue-900 mb-4">
            Multico Financial Services has a Strategic Association with{' '}
            <span className="text-teal-600">Top Banks and NBFCs</span>
          </h2>
          <p className="text-gray-600 max-w-3xl mx-auto text-lg">
            We are bridging the gap between you and top financial institutions to provide the best loan options
          </p>
        </div>

        <PartnersCarousel />

        {/* CTA */}
        <div className="text-center mt-16">
          <div className="bg-gradient-to-r from-teal-500 to-blue-600 rounded-3xl p-8 text-white shadow-xl">
            <h3 className="text-2xl font-bold mb-4">Trusted by Leading Financial Institutions</h3>
            <p className="text-lg mb-6 opacity-90">And many more trusted partners across India...</p>
            <a href="/contact-us" className="bg-white text-teal-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors inline-flex items-center gap-2">
              Partner With Us
              <ChevronRight size={18} />
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
