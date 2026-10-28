'use client'

import { useState, useEffect } from 'react'
import { Star, Quote, ChevronLeft, ChevronRight } from 'lucide-react'

export default function Testimonials() {
  const [currentIndex, setCurrentIndex] = useState(0)

  const testimonials = [
    {
      name: 'Priya Sharma',
      role: 'Business Owner',
      rating: 5,
      text: 'Excellent service and quick disbursal! My business loan was approved within 24 hours. The team was very supportive throughout the process.',
      avatar: 'PS',
      color: 'from-teal-500 to-teal-600',
    },
    {
      name: 'Rajesh Kumar',
      role: 'Doctor',
      rating: 5,
      text: 'I got my professional loan with minimal documentation. The interest rates are competitive and the process was completely hassle-free.',
      avatar: 'RK',
      color: 'from-blue-500 to-blue-600',
    },
    {
      name: 'Anita Verma',
      role: 'Software Engineer',
      rating: 5,
      text: 'My home loan journey with Multico Financial Services was smooth. They helped me fulfill my dream of owning a house with great EMI options.',
      avatar: 'AV',
      color: 'from-purple-500 to-purple-600',
    },
    {
      name: 'Suresh Patel',
      role: 'Chartered Accountant',
      rating: 5,
      text: 'Professional and transparent service. The team understood my requirements perfectly and provided the best loan solution.',
      avatar: 'SP',
      color: 'from-orange-500 to-orange-600',
    },
  ]

  const nextTestimonial = () => {
    setCurrentIndex((prev) => (prev + 1) % testimonials.length)
  }

  const prevTestimonial = () => {
    setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length)
  }

  useEffect(() => {
    const timer = setInterval(nextTestimonial, 5000)
    return () => clearInterval(timer)
  }, [])

  return (
    <section id="testimonials" className="bg-gradient-to-b from-gray-50 to-white py-20">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-blue-900 mb-4">
            Testimonials
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto text-lg">
            Don't just take our word for it - hear what our satisfied customers have to say
          </p>
        </div>

        {/* Desktop View - Grid */}
        <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {testimonials.map((testimonial, index) => (
            <div key={index} className="card p-6 hover:shadow-2xl transition-all duration-300">
              <div className="mb-4">
                <Quote className="text-teal-500 opacity-20" size={40} />
              </div>

              {/* Stars */}
              <div className="flex gap-1 mb-4">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} size={16} fill="#14B8A6" className="text-teal-500" />
                ))}
              </div>

              {/* Text */}
              <p className="text-gray-600 text-sm leading-relaxed mb-6">
                "{testimonial.text}"
              </p>

              {/* Author */}
              <div className="flex items-center gap-3 pt-4 border-t border-gray-100">
                <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${testimonial.color} flex items-center justify-center text-white font-bold`}>
                  {testimonial.avatar}
                </div>
                <div>
                  <div className="font-bold text-gray-900">{testimonial.name}</div>
                  <div className="text-sm text-gray-600">{testimonial.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Mobile View - Carousel */}
        <div className="md:hidden relative">
          <div className="card p-8">
            <div className="mb-4">
              <Quote className="text-teal-500 opacity-20" size={48} />
            </div>

            {/* Stars */}
            <div className="flex gap-1 mb-6">
              {[...Array(testimonials[currentIndex].rating)].map((_, i) => (
                <Star key={i} size={20} fill="#14B8A6" className="text-teal-500" />
              ))}
            </div>

            {/* Text */}
            <p className="text-gray-600 leading-relaxed mb-8 text-lg">
              "{testimonials[currentIndex].text}"
            </p>

            {/* Author */}
            <div className="flex items-center gap-4">
              <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${testimonials[currentIndex].color} flex items-center justify-center text-white font-bold text-xl`}>
                {testimonials[currentIndex].avatar}
              </div>
              <div>
                <div className="font-bold text-gray-900 text-lg">{testimonials[currentIndex].name}</div>
                <div className="text-gray-600">{testimonials[currentIndex].role}</div>
              </div>
            </div>
          </div>

          {/* Navigation Buttons */}
          <div className="flex justify-center gap-4 mt-8">
            <button
              onClick={prevTestimonial}
              className="bg-white border-2 border-gray-200 hover:border-teal-500 p-3 rounded-full hover:shadow-lg transition-all"
              aria-label="Previous testimonial"
            >
              <ChevronLeft className="text-gray-700" size={24} />
            </button>
            <button
              onClick={nextTestimonial}
              className="bg-white border-2 border-gray-200 hover:border-teal-500 p-3 rounded-full hover:shadow-lg transition-all"
              aria-label="Next testimonial"
            >
              <ChevronRight className="text-gray-700" size={24} />
            </button>
          </div>

          {/* Indicators */}
          <div className="flex justify-center gap-2 mt-6">
            {testimonials.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(index)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  currentIndex === index ? 'w-8 bg-teal-600' : 'w-2 bg-gray-300'
                }`}
                aria-label={`Go to testimonial ${index + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
