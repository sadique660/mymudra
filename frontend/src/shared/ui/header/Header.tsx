// "use client";
// import { useState } from 'react';
// import Link from 'next/link';
// import { config } from '@/shared/data/data';

// export default function Header() {
//     const [isMenuOpen, setIsMenuOpen] = useState(false);

//     return (
//         <nav className="fixed top-0 w-full bg-white/80 backdrop-blur-md border-b border-gray-200 z-50">
//             <div className="max-w-7xl mx-auto px-6">
//                 <div className="flex justify-between items-center py-4">
//                     <div className="text-2xl font-semibold text-gray-900">
//                         {config.company.name}
//                     </div>

//                     {/* Desktop Menu */}
//                     <div className="hidden md:flex space-x-10">
//                         <Link href="#home" className="text-gray-700 hover:text-blue-600 transition-colors text-lg font-medium">
//                             Home
//                         </Link>
//                         <Link href="#services" className="text-gray-700 hover:text-blue-600 transition-colors text-lg font-medium">
//                             Services
//                         </Link>
//                         <Link href="#about" className="text-gray-700 hover:text-blue-600 transition-colors text-lg font-medium">
//                             About
//                         </Link>
//                         <Link href="#contact" className="text-gray-700 hover:text-blue-600 transition-colors text-lg font-medium">
//                             Contact
//                         </Link>
//                     </div>

//                     {/* Mobile Menu Button */}
//                     <button
//                         className="md:hidden flex flex-col space-y-1.5"
//                         onClick={() => setIsMenuOpen(!isMenuOpen)}
//                     >
//                         <span className="w-6 h-0.5 bg-gray-700 transition-transform duration-300"></span>
//                         <span className="w-6 h-0.5 bg-gray-700 transition-opacity duration-300"></span>
//                         <span className="w-6 h-0.5 bg-gray-700 transition-transform duration-300"></span>
//                     </button>
//                 </div>

//                 {/* Mobile Menu */}
//                 {isMenuOpen && (
//                     <div className="md:hidden absolute top-full left-0 w-full bg-white/95 backdrop-blur-md border-b border-gray-200 py-4">
//                         <div className="flex flex-col space-y-4 px-6">
//                             <Link href="#home" className="text-gray-700 hover:text-blue-600 transition-colors text-lg font-medium">
//                                 Home
//                             </Link>
//                             <Link href="#services" className="text-gray-700 hover:text-blue-600 transition-colors text-lg font-medium">
//                                 Services
//                             </Link>
//                             <Link href="#about" className="text-gray-700 hover:text-blue-600 transition-colors text-lg font-medium">
//                                 About
//                             </Link>
//                             <Link href="#contact" className="text-gray-700 hover:text-blue-600 transition-colors text-lg font-medium">
//                                 Contact
//                             </Link>
//                         </div>
//                     </div>
//                 )}
//             </div>
//         </nav>
//     );
// }

"use client";
import { useState } from 'react';
import Link from 'next/link';
import { config } from '@/shared/data/data';

export default function Header() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    return (
        <nav className="fixed top-0 w-full bg-white/80 backdrop-blur-md border-b border-gray-200 z-50">
            <div className="max-w-7xl mx-auto px-6">
                <div className="flex justify-between items-center py-6">
                    <div className="text-2xl font-light text-gray-900 tracking-tight">
                        {config.company.name}
                    </div>

                    {/* Desktop Menu */}
                    <div className="hidden md:flex space-x-10">
                        <Link href="#home" className="text-gray-700 hover:text-blue-600 transition-colors text-lg font-light">
                            Home
                        </Link>
                        <Link href="#services" className="text-gray-700 hover:text-blue-600 transition-colors text-lg font-light">
                            Services
                        </Link>
                        <Link href="#about" className="text-gray-700 hover:text-blue-600 transition-colors text-lg font-light">
                            About
                        </Link>
                        <Link href="#contact" className="text-gray-700 hover:text-blue-600 transition-colors text-lg font-light">
                            Contact
                        </Link>
                    </div>

                    {/* Mobile Menu Button */}
                    <button
                        className="md:hidden flex flex-col space-y-1.5"
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                    >
                        <span className="w-6 h-0.5 bg-gray-700 transition-transform duration-300"></span>
                        <span className="w-6 h-0.5 bg-gray-700 transition-opacity duration-300"></span>
                        <span className="w-6 h-0.5 bg-gray-700 transition-transform duration-300"></span>
                    </button>
                </div>

                {/* Mobile Menu */}
                {isMenuOpen && (
                    <div className="md:hidden absolute top-full left-0 w-full bg-white/95 backdrop-blur-md border-b border-gray-200 py-6">
                        <div className="flex flex-col space-y-6 px-6">
                            <Link href="#home" className="text-gray-700 hover:text-blue-600 transition-colors text-lg font-light">
                                Home
                            </Link>
                            <Link href="#services" className="text-gray-700 hover:text-blue-600 transition-colors text-lg font-light">
                                Services
                            </Link>
                            <Link href="#about" className="text-gray-700 hover:text-blue-600 transition-colors text-lg font-light">
                                About
                            </Link>
                            <Link href="#contact" className="text-gray-700 hover:text-blue-600 transition-colors text-lg font-light">
                                Contact
                            </Link>
                        </div>
                    </div>
                )}
            </div>
        </nav>
    );
}