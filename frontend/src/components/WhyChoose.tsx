import { Shield, ThumbsUp, TrendingDown, Clock, Users, Award } from 'lucide-react'
import Link from 'next/link'

export default function WhyChoose() {
  const reasons = [
    {
      icon: Shield,
      title: 'Personalized Process Loan',
      description: 'Tailored loan solutions designed specifically for your unique financial needs and goals',
      gradient: 'from-teal-500 to-teal-600',
    },
    {
      icon: ThumbsUp,
      title: 'One-day Approval and Disbursal',
      description: 'Get your loan approved and disbursed within 24 hours with our streamlined process',
      gradient: 'from-blue-500 to-blue-600',
    },
    {
      icon: TrendingDown,
      title: 'Interest Standard',
      description: 'Competitive and transparent interest rates with no hidden charges or surprises',
      gradient: 'from-purple-500 to-purple-600',
    },
    {
      icon: Clock,
      title: 'Minimal Documents',
      description: 'Simple documentation process with minimal paperwork to save your valuable time',
      gradient: 'from-orange-500 to-orange-600',
    },
    {
      icon: Users,
      title: 'Expert Friendly Experience',
      description: 'Dedicated relationship managers to guide you through every step of the loan journey',
      gradient: 'from-pink-500 to-pink-600',
    },
    {
      icon: Award,
      title: 'Lowest Interest Rate',
      description: 'Industry-leading low interest rates starting minimum interest rate with flexible tenure',
      gradient: 'from-indigo-500 to-indigo-600',
    },
  ]

  return (
    <section id="why-choose" className="bg-white py-16">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-blue-900 mb-4">
            Why Choose <span className="text-teal-600">Multico Financial Services</span>
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto text-lg">
            We are committed to providing you with the best loan experience through our customer-first approach
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {reasons.map((reason, index) => {
            const Icon = reason.icon
            return (
              <div
                key={index}
                className="group relative"
              >
                <div className="card p-8 h-full border border-gray-100 hover:border-transparent relative overflow-hidden">
                  {/* Background Gradient on Hover */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${reason.gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-300`}></div>

                  <div className="relative z-10">
                    {/* Icon */}
                    <div className={`inline-block bg-gradient-to-br ${reason.gradient} p-4 rounded-xl mb-6 group-hover:scale-110 transition-transform duration-300`}>
                      <Icon className="text-white" size={32} />
                    </div>

                    {/* Content */}
                    <h3 className="text-xl font-bold text-gray-900 mb-3">
                      {reason.title}
                    </h3>
                    <p className="text-gray-600 leading-relaxed">
                      {reason.description}
                    </p>
                  </div>

                  {/* Corner Accent */}
                  <div className={`absolute -bottom-2 -right-2 w-20 h-20 bg-gradient-to-br ${reason.gradient} opacity-10 rounded-tl-full group-hover:scale-150 transition-transform duration-500`}></div>
                </div>
              </div>
            )
          })}
        </div>

        {/* CTA Banner */}
        <div className="mt-16 bg-gradient-to-r from-teal-500 to-blue-600 rounded-3xl p-12 text-center text-white shadow-xl">
          <h3 className="text-3xl font-bold mb-4">Ready to Get Started?</h3>
          <p className="text-lg mb-8 opacity-90 max-w-2xl mx-auto">
            Join thousands of satisfied customers who have achieved their financial goals with Multico Financial Services
          </p>
          <Link href="/contact-us" target='_blank' className="inline-block bg-white text-teal-600 px-8 py-4 rounded-lg font-semibold hover:shadow-xl hover:scale-105 transition-all duration-300">
            Apply for Loan Now
          </Link>
        </div>
      </div>
    </section>
  )
}
