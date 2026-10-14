'use client'

import Link from 'next/link'
import { useState, useEffect } from 'react'
import { Menu, X, Phone, Mail } from 'lucide-react'
import Image from 'next/image'

export default function Header() {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const navLinks = [
    { href: '/#loan-types', label: 'Loan Types' },
    { href: '/#loan-provision', label: 'How It Works' },
    { href: '/#why-choose', label: 'Why Choose Us' },
    { href: '/#testimonials', label: 'Testimonials' },
    { href: '/about-us', label: 'About' },
    { href: '/contact-us', label: 'Contact' },
  ]

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-white shadow-md py-3' : 'bg-white py-4'
        }`}
    >
      {/* Top Bar */}
      <div className="bg-blue-900 text-white py-2">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center text-sm">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4">
            <a href="tel:+919876543210" className="flex items-center gap-2 hover:text-teal-300 transition">
              <Phone size={16} />
              <span>+91 {process.env.NEXT_PUBLIC_CONTACT_MOBILE}</span>
            </a>
            <a href="mailto:info@mymudrajharkhand.org" className="flex items-center gap-2 hover:text-teal-300 transition">
              <Mail size={16} />
              <span>{process.env.NEXT_PUBLIC_CONTACT_EMAIL}</span>
            </a>
          </div>
          <div className="text-xs">
            <span className="hidden md:inline">Licensed NBFC | Quick Approval | Hassle-Free Process</span>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <div className="max-w-[1440px] mt-2 mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <Image src="/logo.webp" alt="Logo" width={200} height={100} />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-gray-700 hover:text-teal-600 font-medium transition-colors relative group"
              >
                {link.label}
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-teal-600 group-hover:w-full transition-all duration-300"></span>
              </Link>
            ))}
            {/* <Link href="#apply" className="btn-primary">
              Apply Now
            </Link> */}
          </nav>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden text-gray-700 hover:text-teal-600 transition"
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <nav className="lg:hidden pt-4 pb-6 border-t mt-4">
            <div className="flex flex-col gap-4">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="text-gray-700 hover:text-teal-600 font-medium transition-colors py-2"
                >
                  {link.label}
                </Link>
              ))}
              {/* <Link href="#apply" className="btn-primary text-center" onClick={() => setIsMobileMenuOpen(false)}>
                Apply Now
              </Link> */}
            </div>
          </nav>
        )}
      </div>
    </header>
  )
}
