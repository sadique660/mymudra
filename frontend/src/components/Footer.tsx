import Link from 'next/link'
import { Phone, Mail, MapPin, Facebook, Twitter, Linkedin, Instagram, Youtube } from 'lucide-react'
import Image from 'next/image'

export default function Footer() {
  const currentYear = new Date().getFullYear()

  const quickLinks = [
    { name: 'About Us', href: '/about-us' },
    { name: 'Terms & Conditions', href: '/terms-conditions' },
    { name: 'Privacy Policy', href: '/privacy-policy' },
  ]

  const loanTypes = [
    { name: 'Personal Loan', href: '/#personal-loan' },
    { name: 'Professional Loan', href: '/#professional-loan' },
    { name: 'Home Loan', href: '/#home-loan' },
    { name: 'Loan Against Property', href: '/#lap' },
    { name: 'Auto Loan', href: '/#auto-loan' },
  ]

  const support = [
    { name: 'Download Android App', href: '/app-release.apk', download: true },
    // { name: 'Download Desktop App', href: '/Multico Financial Services Desktop Application.zip', download: true },
    { name: 'Admin', href: '/login', target: '_blank' },
    { name: 'Staff Login', href: '/client-login', target: '_blank' },
    { name: 'Official Mail', href: 'https://webmail.mymudrajharkhand.org', target: '_blank' },
  ]

  return (
    <footer className="bg-gradient-to-br from-blue-900 via-blue-800 to-teal-900 text-white">
      {/* Main Footer */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Company Info */}
          <div>
            {/* <Link href="/" className="flex items-center gap-3 mb-6 group">
              <div className="bg-gradient-to-br from-teal-500 to-blue-600 p-2 rounded-lg group-hover:shadow-lg transition">
                <div className="text-white font-bold text-xl">MM</div>
              </div>
              <div>
                <div className="font-bold text-xl">MULTICO FINANCIAL SERVICES</div>
                <div className="text-xs text-teal-300">Fincorp Limited</div>
              </div>
            </Link> */}

            <Link href="/" className="flex items-center gap-3 group h-[60px] w-[210px] rounded justify-center bg-white">
              <Image src="/logo.jpg" alt="Logo" width={200} height={100} />
            </Link>


            <p className="text-gray-300 mb-6 leading-relaxed">
              {process.env.NEXT_PUBLIC_CONTACT_ADDRESS}
            </p>

            <div className="space-y-3">
              <a href="tel:+917026733811" className="flex items-center gap-3 text-gray-300 hover:text-teal-300 transition">
                <Phone size={18} />
                <span>+91 {process.env.NEXT_PUBLIC_CONTACT_MOBILE}</span>
              </a>
              <a href="mailto:info@multicofinance.in" className="flex items-center gap-3 text-gray-300 hover:text-teal-300 transition">
                <Mail size={18} />
                <span>{process.env.NEXT_PUBLIC_CONTACT_EMAIL}</span>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-bold text-lg mb-6 text-teal-300">Quick Links</h3>
            <ul className="space-y-3">
              {quickLinks.map((link, index) => (
                <li key={index}>
                  <Link href={link.href} className="text-gray-300 hover:text-teal-300 transition-colors hover:translate-x-1 inline-block">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Loan Types */}
          <div>
            <h3 className="font-bold text-lg mb-6 text-teal-300">Loan Types</h3>
            <ul className="space-y-3">
              {loanTypes.map((link, index) => (
                <li key={index}>
                  <Link href={link.href} className="text-gray-300 hover:text-teal-300 transition-colors hover:translate-x-1 inline-block">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="font-bold text-lg mb-6 text-teal-300">Support</h3>
            <ul className="space-y-3">
              {support.map((link, index) => (
                <li key={index}>
                  {link.download ? (
                    <a href={link.href} download className="text-gray-300 hover:text-teal-300 transition-colors hover:translate-x-1 inline-block">
                      {link.name}
                    </a>
                  ) : (
                    <Link href={link.href} target={link.target} className="text-gray-300 hover:text-teal-300 transition-colors hover:translate-x-1 inline-block">
                      {link.name}
                    </Link>
                  )}
                </li>
              ))}
            </ul>

            {/* Social Links */}
            {/* <div className="mt-8">
              <h4 className="font-semibold mb-4">Follow Us On:</h4>
              <div className="flex gap-3">
                <a href="#" className="bg-white/10 hover:bg-teal-500 p-2 rounded-lg transition-all hover:scale-110" aria-label="Facebook">
                  <Facebook size={20} />
                </a>
                <a href="#" className="bg-white/10 hover:bg-teal-500 p-2 rounded-lg transition-all hover:scale-110" aria-label="Twitter">
                  <Twitter size={20} />
                </a>
                <a href="#" className="bg-white/10 hover:bg-teal-500 p-2 rounded-lg transition-all hover:scale-110" aria-label="LinkedIn">
                  <Linkedin size={20} />
                </a>
                <a href="#" className="bg-white/10 hover:bg-teal-500 p-2 rounded-lg transition-all hover:scale-110" aria-label="Instagram">
                  <Instagram size={20} />
                </a>
                <a href="#" className="bg-white/10 hover:bg-teal-500 p-2 rounded-lg transition-all hover:scale-110" aria-label="YouTube">
                  <Youtube size={20} />
                </a>
              </div>
            </div> */}
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-gray-300">
            <div>
              © {currentYear} Multico Financial Services. All rights reserved. <Link href="https://artisanssquarepvtltd.com/" target="_blank" className="hover:text-teal-300 transition">ASPL</Link>
            </div>
            <div className="flex gap-6">
              <Link href="/privacy-policy" className="hover:text-teal-300 transition">Privacy Policy</Link>
              <Link href="/terms-conditions" className="hover:text-teal-300 transition">Terms of Service</Link>
              {/* <Link href="#cookies" className="hover:text-teal-300 transition">Cookie Policy</Link> */}
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
