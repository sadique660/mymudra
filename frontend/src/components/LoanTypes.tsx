import { Briefcase, User, Home, Building, Car, ArrowRight, TrendingUp, Star, Zap } from 'lucide-react'
import Link from 'next/link'

export default function LoanTypes() {
  const loans = [
    {
      icon: Briefcase,
      title: 'Professional Loan',
      description: 'Specialized loans for doctors, CAs, architects, and other professionals to grow their practice.',
      color: 'from-teal-500 to-teal-600',
      bgColor: 'bg-gradient-to-br from-teal-50 to-teal-100',
      trending: true,
      offer: 'Low Interest Rate',
      badge: 'Popular',
    },
    {
      icon: User,
      title: 'Personal Loan',
      description: 'Quick personal loans for medical emergencies, education, travel, or any personal needs.',
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-gradient-to-br from-blue-50 to-blue-100',
      trending: false,
      offer: 'Instant Approval',
      badge: 'Fast',
    },
    {
      icon: Home,
      title: 'Home Loan',
      description: 'Realize your dream of owning a home with our competitive home loan rates and flexible tenure.',
      color: 'from-green-500 to-green-600',
      bgColor: 'bg-gradient-to-br from-green-50 to-green-100',
      trending: true,
      offer: 'Tax Benefits',
      badge: 'Trending',
    },
    {
      icon: Building,
      title: 'Loan Against Property',
      description: 'Unlock the value of your property with LAP for business expansion or personal requirements.',
      color: 'from-purple-500 to-purple-600',
      bgColor: 'bg-gradient-to-br from-purple-50 to-purple-100',
      trending: false,
      offer: 'High Amount',
      badge: 'Secure',
    },
    {
      icon: Car,
      title: 'Auto Loan',
      description: 'Drive your dream car today with our hassle-free auto loans and attractive interest rates.',
      color: 'from-orange-500 to-orange-600',
      bgColor: 'bg-gradient-to-br from-orange-50 to-orange-100',
      trending: true,
      offer: 'Buy New',
      badge: 'Hot Deal',
    },
  ]

  return (
    <section id="loan-types" className="bg-gradient-to-b from-gray-50 to-white py-20 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-3">
        <div className="absolute top-0 left-0 w-96 h-96 bg-teal-500 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-500 rounded-full blur-3xl"></div>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-3 mb-6">
            <div className="w-12 h-px bg-gradient-to-r from-transparent to-teal-500"></div>
            <TrendingUp className="text-teal-600" size={24} />
            <div className="w-12 h-px bg-gradient-to-l from-transparent to-teal-500"></div>
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-blue-900 mb-4">
            Trending Loans & Exclusive Offers
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto text-lg">
            Discover our most popular loan products with special offers and competitive rates tailored for your financial success
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {loans.map((loan, index) => {
            const Icon = loan.icon
            return (
              <Link
                key={index}
                href={`/contact-us?loan=${loan.title.toLowerCase().replace(/\s+/g, '-')}`}
                className={`${loan.bgColor} rounded-2xl p-8 group cursor-pointer border border-gray-200 hover:border-gray-300 hover:shadow-2xl hover:shadow-teal-500/25 transition-all duration-300 transform hover:-translate-y-2 hover:scale-105 relative overflow-hidden block`}
              >
                {/* Background Pattern */}
                <div className="absolute inset-0 opacity-5">
                  <div className={`absolute top-0 right-0 w-20 h-20 bg-gradient-to-bl ${loan.color} rounded-full blur-xl`}></div>
                </div>

                <div className="relative z-10">
                  {/* Badge */}
                  <div className="flex justify-between items-start mb-4">
                    <div className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${
                      loan.trending ? 'bg-teal-100 text-teal-800' : 'bg-orange-100 text-orange-800'
                    }`}>
                      {loan.trending ? <Star size={12} /> : <Zap size={12} />}
                      {loan.badge}
                    </div>
                    {loan.trending && (
                      <div className="bg-red-500 text-white text-xs px-2 py-1 rounded-full font-bold animate-pulse">
                        HOT
                      </div>
                    )}
                  </div>

                  <div className={`w-16 h-16 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 bg-gradient-to-br ${loan.color}`}>
                    <Icon className="text-white" size={32} />
                  </div>

                  <h3 className="text-xl font-bold text-gray-900 mb-3">
                    {loan.title}
                  </h3>

                  <p className="text-gray-600 mb-4 leading-relaxed">
                    {loan.description}
                  </p>

                  {/* Offer */}
                  <div className="bg-white/60 backdrop-blur-sm rounded-lg p-3 mb-6">
                    <div className="flex items-center gap-2 text-sm font-semibold text-gray-800">
                      <TrendingUp size={16} className="text-teal-600" />
                      {loan.offer}
                    </div>
                  </div>

                  <div
                    className="inline-flex items-center gap-2 text-teal-600 font-semibold group-hover:gap-3 transition-all duration-300 hover:text-teal-800"
                  >
                    Apply Now
                    <ArrowRight size={18} />
                  </div>
                </div>
              </Link>
            )
          })}
        </div>

        {/* Call to Action */}
        <div className="text-center mt-16">
          <div className="bg-gradient-to-r from-teal-500 to-blue-600 rounded-3xl p-8 text-white shadow-xl">
            <h3 className="text-2xl font-bold mb-4">Not Sure Which Loan is Right for You?</h3>
            <p className="text-lg mb-6 opacity-90">Our loan experts are here to help you choose the perfect financial solution.</p>
            <Link href="/contact-us" className="bg-white text-teal-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors inline-flex items-center gap-2">
              Get Expert Advice
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
