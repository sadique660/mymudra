import { MousePointerClick, FileText, CheckCircle, Zap } from 'lucide-react'

export default function LoanProvision() {
  const steps = [
    {
      icon: MousePointerClick,
      title: 'Easy Apply',
      description: 'Fill out our simple application form in just a few minutes',
      number: '01',
      color: 'from-teal-500 to-teal-600',
      bgColor: 'bg-teal-50',
    },
    {
      icon: FileText,
      title: 'Document Verification',
      description: 'Easy document verification process',
      number: '02',
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      icon: CheckCircle,
      title: 'Quick Approval & Disbursal',
      description: 'Get instant approval notification and loan amount disbursed directly to your account',
      number: '03',
      color: 'from-purple-500 to-purple-600',
      bgColor: 'bg-purple-50',
    },
  ]

  return (
    <section id="loan-provision" className="bg-gradient-to-b from-gray-50 to-white py-20">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-blue-900 mb-4">
            Loan Provision Walkthrough - How it Works!
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto text-lg">
            Get your loan approved in just 3 simple steps. Fast, secure, and completely hassle-free
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 relative">
          {/* Connection Lines */}
          <div className="hidden md:block absolute top-24 left-1/4 right-1/4 h-0.5 bg-gradient-to-r from-teal-500 via-blue-500 to-purple-500"></div>

          {steps.map((step, index) => {
            const Icon = step.icon
            return (
              <div
                key={index}
                className="relative group"
              >
                <div className="card p-8 text-center h-full relative overflow-hidden">
                  {/* Number Badge */}
                  <div className="absolute top-4 right-4 w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center font-bold text-gray-400 text-lg">
                    {step.number}
                  </div>

                  {/* Icon */}
                  <div className="flex justify-center mb-6">
                    <div className={`${step.bgColor} w-20 h-20 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                      <div className={`bg-gradient-to-br ${step.color} w-16 h-16 rounded-full flex items-center justify-center`}>
                        <Icon className="text-white" size={32} />
                      </div>
                    </div>
                  </div>

                  {/* Content */}
                  <h3 className="text-xl font-bold text-gray-900 mb-4">
                    {step.title}
                  </h3>
                  <p className="text-gray-600 leading-relaxed">
                    {step.description}
                  </p>

                  {/* Hover Effect */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${step.color} opacity-0 group-hover:opacity-5 transition-opacity duration-300`}></div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Speed Indicator */}
        <div className="mt-16 text-center">
          <div className="inline-block bg-gradient-to-r from-teal-500 to-blue-600 rounded-full px-8 py-4 shadow-lg">
            <div className="flex items-center gap-3 text-white">
              <Zap size={24} fill="currentColor" />
              <div className="text-left">
                <div className="font-bold text-lg">Lightning Fast Process</div>
                <div className="text-sm opacity-90">Average approval time: 1-2 business days</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
