"use client";
import Link from 'next/link';
import { motion } from 'framer-motion';

export default function HeroVariant2() {
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.2
            }
        }
    };

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: {
            y: 0,
            opacity: 1,
            transition: {
                duration: 0.5
            }
        }
    };

    return (
        <section id="home" className="pt-24 min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-blue-50/30">
            <div className="max-w-7xl mx-auto px-6">
                <motion.div
                    className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center"
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                >
                    {/* Text Content */}
                    <motion.div variants={itemVariants} className="space-y-8">
                        <div>
                            <div className="inline-flex items-center gap-2 bg-white rounded-full px-4 py-2 shadow-sm border border-gray-200 mb-6">
                                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                <span className="text-gray-700 font-medium text-sm">Fast & Secure Loan Processing</span>
                            </div>

                            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 leading-tight">
                                Smart Loans
                                <span className="block text-blue-600">For Smart People</span>
                            </h1>
                        </div>

                        <p className="text-xl text-gray-600 leading-relaxed">
                            Experience the future of financial services with our AI-powered loan solutions.
                            Get personalized offers, real-time tracking, and expert guidance every step of the way.
                        </p>

                        <div className="flex flex-col sm:flex-row gap-4">
                            <Link href="#contact">
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-4 px-8 rounded-xl text-lg transition-colors duration-300 shadow-lg w-full sm:w-auto"
                                >
                                    Get Started Today
                                </motion.button>
                            </Link>
                            <Link href="#services">
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    className="bg-white hover:bg-gray-50 text-gray-700 font-medium py-4 px-8 rounded-xl text-lg border border-gray-300 transition-colors duration-300 w-full sm:w-auto"
                                >
                                    View Services
                                </motion.button>
                            </Link>
                        </div>

                        {/* Trust Indicators */}
                        <motion.div variants={itemVariants} className="flex items-center gap-6 pt-8">
                            <div className="flex -space-x-3">
                                {[1, 2, 3, 4].map((i) => (
                                    <div key={i} className="w-10 h-10 bg-gradient-to-r from-blue-400 to-blue-600 rounded-full border-2 border-white flex items-center justify-center text-white text-xs font-bold">
                                        {i}
                                    </div>
                                ))}
                            </div>
                            <div className="text-gray-600">
                                <div className="font-semibold">10,000+ Happy Customers</div>
                                <div className="text-sm">Trusted across India</div>
                            </div>
                        </motion.div>
                    </motion.div>

                    {/* Illustration Card */}
                    <motion.div variants={itemVariants} className="relative">
                        <div className="bg-white rounded-3xl p-8 shadow-2xl border border-gray-100">
                            {/* Card Header */}
                            <div className="flex items-center gap-4 mb-8">
                                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center">
                                    <span className="text-white text-2xl">💰</span>
                                </div>
                                <div>
                                    <h3 className="font-semibold text-gray-900">Instant Loan Approval</h3>
                                    <p className="text-gray-600 text-sm">Get approved in minutes</p>
                                </div>
                            </div>

                            {/* Progress Bar */}
                            <div className="mb-6">
                                <div className="flex justify-between text-sm text-gray-600 mb-2">
                                    <span>Application Progress</span>
                                    <span>85%</span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-2">
                                    <div className="bg-green-500 h-2 rounded-full w-4/5"></div>
                                </div>
                            </div>

                            {/* Features List */}
                            <div className="space-y-4 mb-8">
                                {[
                                    "✓ No hidden charges",
                                    "✓ Digital documentation",
                                    "✓ 24/7 customer support",
                                    "✓ Flexible repayment options"
                                ].map((feature, index) => (
                                    <div key={index} className="flex items-center gap-3 text-gray-700">
                                        {feature}
                                    </div>
                                ))}
                            </div>

                            {/* CTA Button inside card */}
                            <button className="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-medium py-3 px-6 rounded-xl transition-all duration-300 transform hover:scale-105">
                                Check Eligibility
                            </button>
                        </div>

                        {/* Floating Elements */}
                        <div className="absolute -top-4 -right-4 bg-yellow-100 border border-yellow-200 rounded-2xl p-4 shadow-lg">
                            <div className="text-yellow-800 font-semibold text-sm">Lowest Rates</div>
                            <div className="text-yellow-600 text-xs">Starting at 8.5%</div>
                        </div>

                        <div className="absolute -bottom-4 -left-4 bg-blue-100 border border-blue-200 rounded-2xl p-4 shadow-lg">
                            <div className="text-blue-800 font-semibold text-sm">Quick Disbursal</div>
                            <div className="text-blue-600 text-xs">Within 24 hours</div>
                        </div>
                    </motion.div>
                </motion.div>
            </div>
        </section>
    );
}