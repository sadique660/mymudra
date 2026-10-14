// import { config } from '@/shared/data/data';

// export default function Contact() {
//     return (
//         <section id="contact" className="py-24 bg-gray-50">
//             <div className="max-w-6xl mx-auto px-6">
//                 <div className="text-center mb-16">
//                     <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
//                         Get in Touch
//                     </h2>
//                     <p className="text-xl text-gray-600">
//                         Ready to start your financial journey? Contact our experts today
//                     </p>
//                 </div>

//                 <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
//                     <div className="bg-white rounded-2xl p-8 text-center shadow-sm hover:shadow-md transition-shadow duration-300 border border-gray-100">
//                         <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
//                             <div className="text-2xl">📞</div>
//                         </div>
//                         <h3 className="text-xl font-semibold text-gray-900 mb-3">Phone</h3>
//                         <p className="text-gray-600">{config.company.phone}</p>
//                     </div>

//                     <div className="bg-white rounded-2xl p-8 text-center shadow-sm hover:shadow-md transition-shadow duration-300 border border-gray-100">
//                         <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
//                             <div className="text-2xl">📧</div>
//                         </div>
//                         <h3 className="text-xl font-semibold text-gray-900 mb-3">Email</h3>
//                         <p className="text-gray-600">{config.company.email}</p>
//                     </div>

//                     <div className="bg-white rounded-2xl p-8 text-center shadow-sm hover:shadow-md transition-shadow duration-300 border border-gray-100">
//                         <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
//                             <div className="text-2xl">📍</div>
//                         </div>
//                         <h3 className="text-xl font-semibold text-gray-900 mb-3">Address</h3>
//                         <p className="text-gray-600">{config.company.address}</p>
//                     </div>
//                 </div>
//             </div>
//         </section>
//     );
// }

import { config } from '@/shared/data/data';

export default function Contact() {
    return (
        <section id="contact" className="py-24 bg-white">
            <div className="max-w-6xl mx-auto px-6">
                <div className="text-center mb-16">
                    <div className="inline-flex items-center gap-3 mb-6">
                        <div className="w-16 h-px bg-gray-300"></div>
                        <span className="text-gray-500 font-light tracking-widest text-sm uppercase">Get In Touch</span>
                        <div className="w-16 h-px bg-gray-300"></div>
                    </div>
                    <h2 className="text-4xl md:text-5xl font-light text-gray-900 mb-6">
                        Contact Us
                    </h2>
                    <p className="text-xl text-gray-600 font-light">
                        Ready to start your financial journey? Contact our experts today
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
                    <div className="bg-white rounded-2xl p-8 text-center border border-gray-200 hover:border-gray-300 transition-all duration-300">
                        <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6 border border-blue-100">
                            <div className="text-2xl">📞</div>
                        </div>
                        <h3 className="text-xl font-light text-gray-900 mb-3">Phone</h3>
                        <p className="text-gray-600 font-light">{config.company.phone}</p>
                    </div>

                    <div className="bg-white rounded-2xl p-8 text-center border border-gray-200 hover:border-gray-300 transition-all duration-300">
                        <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6 border border-blue-100">
                            <div className="text-2xl">📧</div>
                        </div>
                        <h3 className="text-xl font-light text-gray-900 mb-3">Email</h3>
                        <p className="text-gray-600 font-light">{config.company.email}</p>
                    </div>

                    <div className="bg-white rounded-2xl p-8 text-center border border-gray-200 hover:border-gray-300 transition-all duration-300">
                        <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6 border border-blue-100">
                            <div className="text-2xl">📍</div>
                        </div>
                        <h3 className="text-xl font-light text-gray-900 mb-3">Address</h3>
                        <p className="text-gray-600 font-light">{config.company.address}</p>
                    </div>
                </div>
            </div>
        </section>
    );
}