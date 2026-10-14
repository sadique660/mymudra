"use client";
import Link from 'next/link';
import { useEffect, useState } from 'react';

export default function HeroVariant1() {
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

    useEffect(() => {
        const handleMouseMove = (e: any) => {
            setMousePosition({
                x: (e.clientX / window.innerWidth) * 100,
                y: (e.clientY / window.innerHeight) * 100
            });
        };

        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    return (
        <section id="home" className="pt-24 min-h-screen flex items-center justify-center relative overflow-hidden bg-white">
            {/* Animated Background */}
            <div
                className="absolute inset-0 opacity-5 transition-all duration-1000"
                style={{
                    background: `radial-gradient(circle at ${mousePosition.x}% ${mousePosition.y}%, rgba(59, 130, 246, 0.1) 0%, transparent 50%)`
                }}
            />

            {/* Grid Pattern */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(59,130,246,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(59,130,246,0.03)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_50%,black,transparent)]" />

            <div className="relative z-10 max-w-6xl mx-auto px-6 text-center">
                {/* Badge */}
                <div className="inline-flex items-center gap-2 bg-blue-50 border border-blue-200 rounded-full px-4 py-2 mb-8">
                    <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                    <span className="text-blue-700 font-medium text-sm">Trusted by 10,000+ Customers</span>
                </div>

                <h1 className="text-5xl md:text-7xl font-bold text-gray-900 mb-8 leading-tight">
                    Your Financial
                    <span className="block bg-gradient-to-r from-blue-600 to-blue-400 bg-clip-text text-transparent">
                        Freedom Starts Here
                    </span>
                </h1>

                <p className="text-xl md:text-2xl text-gray-600 mb-12 max-w-3xl mx-auto leading-relaxed">
                    Premium loan solutions with <span className="font-semibold text-blue-600">instant approval</span>,
                    competitive rates, and personalized service for your financial journey.
                </p>

                <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16">
                    <Link href="#contact">
                        <button className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-4 px-12 rounded-lg text-lg transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl">
                            Apply for Loan
                        </button>
                    </Link>
                    <Link href="#services">
                        <button className="border border-gray-300 hover:border-blue-300 text-gray-700 hover:text-blue-600 font-medium py-4 px-12 rounded-lg text-lg transition-all duration-300 transform hover:scale-105 bg-white/80 backdrop-blur-sm">
                            Learn More
                        </button>
                    </Link>
                </div>

                {/* Floating Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto">
                    {[
                        { number: "500+", label: "Loans Processed" },
                        { number: "12+", label: "Partner Banks" },
                        { number: "24h", label: "Quick Approval" },
                        { number: "99%", label: "Satisfaction" }
                    ].map((stat, index) => (
                        <div
                            key={stat.label}
                            className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-500 hover:-translate-y-2"
                            style={{ animationDelay: `${index * 200}ms` }}
                        >
                            <div className="text-2xl font-bold text-gray-900 mb-2">{stat.number}</div>
                            <div className="text-gray-600 text-sm">{stat.label}</div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Scroll Indicator */}
            <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
                <div className="w-6 h-10 border-2 border-gray-300 rounded-full flex justify-center">
                    <div className="w-1 h-3 bg-gray-400 rounded-full mt-2"></div>
                </div>
            </div>
        </section>
    );
}