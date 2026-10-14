import { CheckCircle, Shield, Zap, TrendingUp, Clock, Briefcase, User, Home, Building2, Car } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

export default function LoanDetails() {
  const loanSections = [
    {
      id: 'personal-loan',
      title: 'Personal Loan',
      description: 'Whether it be debt forgiveness or big day assistance, a personal loan can do the honors for you immediately. We offer loans for emergencies like medical bills, education expenses, and more. With minimal documentation and quick processing, we prioritize your financial needs with flexible repayment options. Our team is dedicated to helping you sail through smoothly and quickly with your personal financial goals.',
      icon: User,
      gradient: 'from-blue-500 to-blue-600',
      features: ['Instant approval', 'No hidden charges', 'Minimal documentation', 'Flexible tenure'],
      imagePosition: 'left',
      imgSource: "/loan/hero_slide_2.jpg"
    },
    {
      id: 'professional-loan',
      title: 'Professional Loan',
      description: 'A professional loan is a type of funding meant for professionals such as accountants and attorneys. It also offers special perks with accelerated disbursement, unsecured borrowing, and amazing interest rates which facilitate growth and flexibility. By easily funding equipment purchases, practice expansion, and working capital, professional loans help you concentrate on your calling while enjoying financial peace of mind.',
      icon: Briefcase,
      gradient: 'from-teal-500 to-teal-600',
      features: ['No collateral required', 'Quick disbursement', 'Flexible repayment', 'Competitive rates'],
      imagePosition: 'right',
      imgSource: "/loan/hero_slide_7.jpg"
    },
    {
      id: 'home-loan',
      title: 'Home Loan',
      description: 'Turn your dream home into reality with our competitive home loan options. We offer flexible repayment terms, competitive interest rates, and comprehensive support throughout your home buying journey. Whether you\'re purchasing your first home or looking to refinance, our home loans are designed to make homeownership accessible and affordable.',
      icon: Home,
      gradient: 'from-green-500 to-green-600',
      features: ['Competitive rates', 'Long tenure options', 'Tax benefits', 'Flexible repayment'],
      imagePosition: 'left',
      imgSource: "/loan/hero_slide_12.jpg"
    },
    {
      id: 'lap',
      title: 'Loan Against Property',
      description: 'Unlock the value of your property with our Loan Against Property (LAP) solutions. Get funds against your residential or commercial property with attractive interest rates and flexible repayment options. Ideal for business expansion, education, or personal needs, LAP provides higher loan amounts with the security of your property.',
      icon: Building2,
      gradient: 'from-purple-500 to-purple-600',
      features: ['High loan amounts', 'Lower interest rates', 'Long tenure', 'Property-backed security'],
      imagePosition: 'right',
      imgSource: "/loan/hero_slide_10.jpg"
    },
    {
      id: 'auto-loan',
      title: 'Auto Loan',
      description: 'Drive your dream car with our hassle-free auto loan solutions. Whether you\'re buying a new or used vehicle, our auto loans offer competitive interest rates, flexible repayment options, and quick processing. Get on the road faster with minimal documentation and transparent terms.',
      icon: Car,
      gradient: 'from-orange-500 to-orange-600',
      features: ['Quick approval', 'Competitive rates', 'Flexible tenure', 'Used car financing'],
      imagePosition: 'left',
      imgSource: "/loan/hero_slide_6.jpg"
    },
  ]

  return (
    <section className="bg-gradient-to-b from-white to-gray-50 py-20">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        {loanSections.map((section, index) => {
          const Icon = section.icon
          return (
            <div
              key={section.id}
              id={section.id}
              className={`mb-24 last:mb-0 ${index % 2 === 0 ? '' : ''}`}
            >
              <div className={`grid lg:grid-cols-2 gap-12 items-center ${section.imagePosition === 'right' ? 'lg:grid-flow-dense' : ''}`}>
                {/* Content */}
                <div className={section.imagePosition === 'right' ? 'lg:col-start-1' : ''}>
                  <div className="space-y-6">
                    <div className={`inline-block bg-gradient-to-r ${section.gradient} p-3 rounded-xl`}>
                      <Icon className="text-white" size={32} />
                    </div>

                    <h2 className="text-3xl md:text-4xl font-bold text-blue-900">
                      {section.title}
                    </h2>

                    <p className="text-gray-600 leading-relaxed text-lg">
                      {section.description}
                    </p>

                    <div className="grid grid-cols-2 gap-4 pt-4">
                      {section.features.map((feature, idx) => (
                        <div key={idx} className="flex items-start gap-2">
                          <CheckCircle className="text-teal-600 flex-shrink-0 mt-0.5" size={20} />
                          <span className="text-sm text-gray-700">{feature}</span>
                        </div>
                      ))}
                    </div>

                    <Link href="#apply" className="btn-primary inline-block mt-6">
                      Apply Now
                    </Link>
                  </div>
                </div>

                {/* Illustration */}
                <div className={`relative ${section.imagePosition === 'right' ? 'lg:col-start-2' : ''}`}>
                  <div className={`relative bg-gradient-to-br ${section.gradient} rounded-3xl p-12 shadow-xl`}>
                    <div className="absolute inset-0 bg-white/10 rounded-3xl"></div>
                    <div className="relative w-full h-64">
                      <Image src={section.imgSource} alt='' fill className='object-cover h-full w-full' />
                      {/* <svg className="w-full h-64" viewBox="0 0 400 300" fill="none" xmlns="http://www.w3.org/2000/svg"> */}
                      {/* Placeholder illustration */}
                      {/* <rect x="50" y="50" width="300" height="200" rx="20" fill="white" opacity="0.2" /> */}
                      {/* <circle cx="200" cy="120" r="40" fill="white" opacity="0.3" /> */}
                      {/* <rect x="150" y="180" width="100" height="40" rx="20" fill="white" opacity="0.3" /> */}
                      {/* </svg> */}
                    </div>
                  </div>

                  {/* Floating Card */}
                  <div className="absolute -bottom-6 -right-6 bg-white p-6 rounded-xl shadow-xl hidden md:block">
                    <div className="flex items-center gap-4">
                      <div className={`bg-gradient-to-br ${section.gradient} p-3 rounded-lg`}>
                        <TrendingUp className="text-white" size={24} />
                      </div>
                      <div>
                        <div className="text-2xl font-bold text-gray-900">Minimun</div>
                        <div className="text-sm text-gray-600">Interest Rate</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
