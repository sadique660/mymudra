"use client";
import Link from 'next/link';
import { useState, useEffect } from 'react';

const rotatingWords = ["Simple", "Fast", "Secure", "Smart", "Reliable"];

export default function HeroVariant3() {
    const [currentWord, setCurrentWord] = useState(0);
    const [displayText, setDisplayText] = useState("");
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        const word = rotatingWords[currentWord];
        const timeout = setTimeout(() => {
            if (!isDeleting) {
                if (displayText.length === word.length) {
                    setTimeout(() => setIsDeleting(true), 2000);
                } else {
                    setDisplayText(word.slice(0, displayText.length + 1));
                }
            } else {
                if (displayText.length === 0) {
                    setIsDeleting(false);
                    setCurrentWord((prev) => (prev + 1) % rotatingWords.length);
                } else {
                    setDisplayText(word.slice(0, displayText.length - 1));
                }
            }
        }, isDeleting ? 50 : 100);

        return () => clearTimeout(timeout);
    }, [displayText, isDeleting, currentWord]);

    return (
        <section id="home" className="py-24 min-h-screen flex items-center justify-center bg-white relative overflow-hidden">
            {/* Minimal Background Elements */}
            <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-blue-50 rounded-full blur-3xl opacity-50 animate-pulse"></div>
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-gray-50 rounded-full blur-3xl opacity-30"></div>

            <div className="relative z-10 max-w-4xl mx-auto px-6 text-center">
                {/* Elegant Badge */}
                <div className="inline-flex items-center gap-3 mb-12">
                    <div className="w-16 h-px bg-gray-300"></div>
                    <span className="text-gray-500 font-light tracking-widest text-sm uppercase">Premium Financial Services</span>
                    <div className="w-16 h-px bg-gray-300"></div>
                </div>

                {/* Main Heading with Typography Animation */}
                <h1 className="text-4xl md:text-6xl lg:text-7xl font-light text-gray-900 mb-8 leading-tight tracking-tight">
                    Loans Made
                    <br />
                    <span className="relative">
                        <span className="text-blue-600 font-normal">
                            {displayText}
                            <span className="animate-pulse">|</span>
                        </span>
                    </span>
                </h1>

                {/* Subheading */}
                <p className="text-xl md:text-2xl text-gray-600 mb-12 max-w-2xl mx-auto leading-relaxed font-light">
                    Experience financial services reimagined with cutting-edge technology
                    and personalized customer care.
                </p>

                {/* CTA Buttons - Minimal Style */}
                <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-20">
                    <Link href="#contact">
                        <button className="group relative bg-gray-900 hover:bg-gray-800 text-white font-light py-4 px-12 rounded-lg text-lg transition-all duration-500 overflow-hidden">
                            <span className="relative z-10">Begin Your Journey</span>
                            <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-blue-400 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left"></div>
                        </button>
                    </Link>
                    <Link href="#services">
                        <button className="text-gray-600 hover:text-blue-600 font-light py-4 px-8 rounded-lg text-lg transition-all duration-300 border-b-2 border-transparent hover:border-blue-600">
                            Explore Services →
                        </button>
                    </Link>
                </div>

                {/* Minimal Stats */}
                <div className="grid grid-cols-3 gap-8 max-w-2xl mx-auto border-t border-gray-200 pt-12">
                    {[
                        { number: "10K+", label: "Customers" },
                        { number: "₹500Cr+", label: "Loan Volume" },
                        { number: "4.9/5", label: "Rating" }
                    ].map((stat, index) => (
                        <div key={stat.label} className="text-center">
                            <div className="text-2xl font-light text-gray-900 mb-2">{stat.number}</div>
                            <div className="text-gray-500 text-sm font-light">{stat.label}</div>
                        </div>
                    ))}
                </div>

                {/* Scroll Cue */}
                <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2">
                    <div className="flex flex-col items-center gap-2">
                        <span className="text-gray-400 text-sm font-light">Scroll to explore</span>
                        <div className="w-px h-8 bg-gray-300 animate-bounce"></div>
                    </div>
                </div>
            </div>

            {/* Decorative Elements */}
            <div className="absolute top-20 right-20 w-2 h-2 bg-blue-400 rounded-full animate-ping"></div>
            <div className="absolute bottom-32 left-32 w-1 h-1 bg-blue-300 rounded-full animate-pulse"></div>
        </section>
    );
}