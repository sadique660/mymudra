'use client'

import { useState, useEffect } from 'react'
import { ArrowRight, Shield, Clock, CheckCircle } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'

export default function Hero() {
  const [currentSlide, setCurrentSlide] = useState(0)

  const slides = [
    {
      title: 'Seeking a Professional Loan?',
      subtitle: 'Loans for Practice! Apply for a professional loan with Multico Financial Services. Get enhanced and secure process makes borrowing convenient and funding your pursuits rewarding.',
    },
    {
      title: 'Get Your Dream Home Loan',
      subtitle: 'Competitive rates and flexible repayment options to help you own your dream home with ease.',
    },
    {
      title: 'Quick Auto Loan Approval',
      subtitle: 'Drive your dream car today with our hassle-free auto loan process and instant approval.',
    },
  ]

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [])

  return (
    <section className="relative bg-gradient-to-br from-blue-50 via-teal-50 to-white pt-40 pb-20 overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-0 left-0 w-96 h-96 bg-teal-500 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-500 rounded-full blur-3xl"></div>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <div className="space-y-6 animate-fade-in">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-blue-900 leading-tight">
              {slides[currentSlide].title}
            </h1>
            <p className="text-lg text-gray-600 leading-relaxed max-w-xl">
              {slides[currentSlide].subtitle}
            </p>

            <div className="flex flex-wrap gap-4 pt-4">
              <Link href="/contact-us" target='_blank' className="btn-primary bg-teal-500 text-white border rounded-lg px-4 py-2 flex items-center gap-2 group">
                Apply Now
                <ArrowRight size={20} className="group-hover:translate-x-1 transition" />
              </Link>
              <Link href="#loan-types" className="btn-secondary px-4 py-2">
                Explore Loans
              </Link>
            </div>

            {/* Trust Indicators */}
            <div className="grid grid-cols-3 gap-4 pt-8">
              <div className="flex items-center gap-2">
                <Shield className="text-teal-600" size={24} />
                <div>
                  <div className="font-bold text-sm">Secure</div>
                  <div className="text-xs text-gray-600">100% Safe</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="text-teal-600" size={24} />
                <div>
                  <div className="font-bold text-sm">Quick</div>
                  <div className="text-xs text-gray-600">Fast Process</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="text-teal-600" size={24} />
                <div>
                  <div className="font-bold text-sm">Approved</div>
                  <div className="text-xs text-gray-600">High Success</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Illustration */}
          <div className="relative lg:block">
            <div className="relative z-10 bg-white rounded-3xl shadow-2xl p-8">
              <div className="space-y-6">
                <div className="flex items-center justify-center relative">
                  <svg className="w-full h-64" viewBox="0 0 400 300" fill="none" xmlns="http://www.w3.org/2000/svg">
                    {/* Illustration: Family with house */}
                    <circle cx="300" cy="150" r="80" fill="#E0F2FE" />
                    <rect x="250" y="100" width="100" height="80" fill="#14B8A6" rx="8" />
                    <polygon points="300,60 250,100 350,100" fill="#0EA5E9" />
                    <rect x="270" y="130" width="20" height="30" fill="#FFF" rx="2" />
                    <rect x="310" y="130" width="20" height="20" fill="#FFF" rx="2" />

                    {/* People */}
                    <circle cx="120" cy="120" r="25" fill="#FCD34D" />
                    <rect x="100" y="145" width="40" height="60" fill="#0EA5E9" rx="20" />

                    <circle cx="180" cy="130" r="20" fill="#FCD34D" />
                    <rect x="165" y="150" width="30" height="50" fill="#14B8A6" rx="15" />

                    <circle cx="80" cy="140" r="15" fill="#FCD34D" />
                    <rect x="70" y="155" width="20" height="35" fill="#EC4899" rx="10" />
                  </svg>
                </div>
                <Image src={"/loan/hero_slide_1.jpg"} alt='' fill className='object-cover' />
              </div>
            </div>

            {/* Floating Elements */}
            <div className="absolute -top-4 -left-4 bg-teal-500 text-white p-4 rounded-lg shadow-lg animate-float">
              <div className="text-2xl font-bold">10K+</div>
              <div className="text-xs">Happy Customers</div>
            </div>
            <div className="absolute -bottom-4 -right-4 bg-blue-600 text-white p-4 rounded-lg shadow-lg animate-float-delayed">
              <div className="text-2xl font-bold">20+</div>
              <div className="text-xs">Bank Partners</div>
            </div>
          </div>
        </div>

        {/* Slide Indicators */}
        <div className="flex justify-center gap-2 mt-12">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`h-2 rounded-full transition-all duration-300 ${currentSlide === index ? 'w-8 bg-teal-600' : 'w-2 bg-gray-300'
                }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
