"use client";
import { config } from '@/shared/data/data';
import Image from 'next/image';

export default function PartnersCarousel() {
    return (
        <section className="py-20 bg-gradient-to-b from-white to-gray-50 relative overflow-hidden">
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-3">
                <div className="absolute top-0 left-0 w-96 h-96 bg-teal-500 rounded-full blur-3xl"></div>
                <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-500 rounded-full blur-3xl"></div>
            </div>

            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 relative">
                <div className="text-center mb-16">
                    <div className="inline-flex items-center gap-3 mb-6">
                        <div className="w-12 h-px bg-gradient-to-r from-transparent to-teal-500"></div>
                        <div className="text-teal-600">🏦</div>
                        <div className="w-12 h-px bg-gradient-to-l from-transparent to-teal-500"></div>
                    </div>
                    <h2 className="text-3xl md:text-4xl font-bold text-blue-900 mb-4">
                        Our Banking Partners
                    </h2>
                    <p className="text-gray-600 max-w-3xl mx-auto text-lg">
                        Collaborating with India's leading financial institutions
                    </p>
                </div>

                <div className="relative overflow-hidden">
                    <div className="flex animate-scroll gap-8 py-4">
                        {[...config.partners, ...config.partners].map((partner, index) => (
                            <div
                                key={`${partner.id}-${index}`}
                                className="flex-shrink-0 w-48 bg-white rounded-xl p-6 border-2 border-gray-100 shadow-sm hover:shadow-xl hover:border-teal-500 transition-all duration-300 group cursor-pointer hover:scale-110"
                            >
                                <div className="w-16 h-16 bg-white rounded-lg flex items-center justify-center mb-4 border border-gray-200 group-hover:border-teal-500 transition-colors relative">
                                    {partner.logo ? (
                                        <Image
                                            src={partner.logo}
                                            alt={partner.name}
                                            width={64}
                                            height={64}
                                            className="object-contain p-2"
                                            onError={(e) => {
                                                // Fallback to emoji if image fails to load
                                                const img = e.target as HTMLImageElement;
                                                img.style.display = 'none';
                                                const emojiDiv = img.parentElement?.querySelector('.partner-emoji') as HTMLElement;
                                                if (emojiDiv) {
                                                    emojiDiv.style.display = 'block';
                                                }
                                            }}
                                        />
                                    ) : null}
                                    <div className={`text-2xl partner-emoji ${partner.logo ? 'hidden' : ''}`}>🏦</div>
                                </div>
                                <span className="text-sm font-semibold text-gray-700 text-center group-hover:text-teal-600 transition-colors">
                                    {partner.name}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}

// "use client";
// import { config } from '@/shared/data/data';
// import Image from 'next/image';

// export default function PartnersCarousel() {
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
//                                 <div className="w-16 h-16 bg-white rounded-lg flex items-center justify-center mb-4 border border-gray-200 group-hover:border-gray-300 transition-colors relative">
//                                     <Image
//                                         src={partner.logo}
//                                         alt={partner.name}
//                                         width={64}
//                                         height={64}
//                                         className="object-contain p-2"
//                                         onError={(e) => {
//                                             // Fallback to emoji if image fails to load
//                                             e.target.style.display = 'none';
//                                             e.target.nextSibling.style.display = 'block';
//                                         }}
//                                     />
//                                     <div className="text-2xl hidden">🏦</div>
//                                 </div>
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