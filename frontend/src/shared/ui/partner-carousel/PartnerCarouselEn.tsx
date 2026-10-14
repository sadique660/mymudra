// "use client";
// import { config } from '@/shared/data/data';
// import Image from 'next/image';
// import { useState } from 'react';

// function BankLogo({ partner }) {
//     const [imageError, setImageError] = useState(false);

//     return (
//         <div className="w-16 h-16 bg-white rounded-lg flex items-center justify-center mb-4 border border-gray-200 group-hover:border-gray-300 transition-colors relative">
//             {!imageError ? (
//                 <Image
//                     src={partner.logo}
//                     alt={partner.name}
//                     width={64}
//                     height={64}
//                     className="object-contain p-2"
//                     onError={() => setImageError(true)}
//                     onLoad={(e) => {
//                         // If image loads but is too small, consider it an error
//                         if (e.target.naturalWidth < 10) {
//                             setImageError(true);
//                         }
//                     }}
//                 />
//             ) : (
//                 <div className="text-2xl text-gray-400">🏦</div>
//             )}
//         </div>
//     );
// }

// export default function PartnersCarouselEnhanced() {
//     return (
//         <section className="py-20 bg-white">
//             <div className="max-w-7xl mx-auto px-6">
//                 <div className="text-center mb-16">
//                     <div className="inline-flex items-center gap-3 mb-6">
//                         <div className="w-16 h-px bg-gray-300"></div>
//                         <span className="text-gray-500 font-light tracking-widest text-sm uppercase">Trusted Partners</span>
//                         <div className="w-16 h-px bg-gray-300"></div>
//                     </div>
//                     <h2 className="text-3xl md:text-4xl font-light text-gray-900 mb-4">
//                         Our Banking Partners
//                     </h2>
//                     <p className="text-lg text-gray-600 font-light">
//                         Collaborating with India's leading financial institutions
//                     </p>
//                 </div>

//                 <div className="relative overflow-hidden">
//                     <div className="flex animate-scroll gap-8 py-4">
//                         {[...config.partners, ...config.partners].map((partner, index) => (
//                             <div
//                                 key={`${partner.id}-${index}`}
//                                 className="flex-shrink-0 w-48 bg-gray-50 rounded-xl p-6 border border-gray-200 flex flex-col items-center justify-center hover:bg-white hover:border-gray-300 transition-all duration-300 group"
//                             >
//                                 <BankLogo partner={partner} />
//                                 <span className="text-sm font-light text-gray-700 text-center">
//                                     {partner.name}
//                                 </span>
//                             </div>
//                         ))}
//                     </div>
//                 </div>
//             </div>
//         </section>
//     );
// }