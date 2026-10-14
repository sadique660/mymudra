// import { config } from '@/shared/data/data';

// export default function Services() {
//     return (
//         <section id="services" className="py-24 bg-gray-50">
//             <div className="max-w-7xl mx-auto px-6">
//                 <div className="text-center mb-20">
//                     <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
//                         Our Financial Services
//                     </h2>
//                     <p className="text-xl text-gray-600 max-w-3xl mx-auto">
//                         Comprehensive solutions designed to meet your unique financial needs with precision and care
//                     </p>
//                 </div>

//                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
//                     {config.services.map((service) => (
//                         <div
//                             key={service.id}
//                             className="bg-white rounded-2xl p-8 shadow-sm hover:shadow-md transition-all duration-300 border border-gray-100 hover:border-blue-200 group"
//                         >
//                             <div className="text-4xl mb-6 group-hover:scale-110 transition-transform duration-300">
//                                 {service.icon}
//                             </div>
//                             <h3 className="text-2xl font-semibold text-gray-900 mb-4">
//                                 {service.title}
//                             </h3>
//                             <p className="text-gray-600 leading-relaxed">
//                                 {service.description}
//                             </p>
//                         </div>
//                     ))}
//                 </div>
//             </div>
//         </section>
//     );
// }

import { config } from '@/shared/data/data';

export default function Services() {
    return (
        <section id="services" className="py-24 bg-white">
            <div className="max-w-7xl mx-auto px-6">
                <div className="text-center mb-20">
                    <div className="inline-flex items-center gap-3 mb-6">
                        <div className="w-16 h-px bg-gray-300"></div>
                        <span className="text-gray-500 font-light tracking-widest text-sm uppercase">Our Offerings</span>
                        <div className="w-16 h-px bg-gray-300"></div>
                    </div>
                    <h2 className="text-4xl md:text-5xl font-light text-gray-900 mb-6">
                        Financial Services
                    </h2>
                    <p className="text-xl text-gray-600 max-w-3xl mx-auto font-light leading-relaxed">
                        Comprehensive solutions designed to meet your unique financial needs with precision and care
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {config.services.map((service) => (
                        <div
                            key={service.id}
                            className="bg-white rounded-2xl p-8 border border-gray-200 hover:border-gray-300 transition-all duration-300 group"
                        >
                            <div className="text-4xl mb-6 group-hover:scale-110 transition-transform duration-300">
                                {service.icon}
                            </div>
                            <h3 className="text-2xl font-light text-gray-900 mb-4">
                                {service.title}
                            </h3>
                            <p className="text-gray-600 leading-relaxed font-light">
                                {service.description}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}