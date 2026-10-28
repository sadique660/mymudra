import PartnersCarousel from '@/shared/ui/partner-carousel/PartnerCarousel';

export default function About() {
    return (
        <>
            <section id="about" className="py-24 bg-white">
                <div className="max-w-6xl mx-auto px-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                        <div>
                            <div className="inline-flex items-center gap-3 mb-6">
                                <div className="w-16 h-px bg-gray-300"></div>
                                <span className="text-gray-500 font-light tracking-widest text-sm uppercase">About Us</span>
                                <div className="w-16 h-px bg-gray-300"></div>
                            </div>
                            <h2 className="text-4xl md:text-5xl font-light text-gray-900 mb-8">
                                About <span className="text-blue-600 font-normal">Multico Financial Services</span>
                            </h2>
                            <div className="space-y-6">
                                <p className="text-lg text-gray-600 leading-relaxed font-light">
                                    We are a premier financial services provider dedicated to making quality loan solutions accessible to everyone. Our commitment to transparency and customer satisfaction sets us apart in the industry.
                                </p>
                                <p className="text-lg text-gray-600 leading-relaxed font-light">
                                    With years of expertise and strong partnerships with leading banks, we streamline the loan application process, ensuring quick approvals and personalized service for each client.
                                </p>
                                <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4 mt-8">
                                    <div className="bg-blue-50 rounded-lg p-4 border border-blue-100">
                                        <div className="text-2xl font-light text-blue-600">Quick</div>
                                        <div className="text-gray-600 text-sm font-light">Approval</div>
                                    </div>
                                    <div className="bg-blue-50 rounded-lg p-4 border border-blue-100">
                                        <div className="text-2xl font-light text-blue-600">Transparent</div>
                                        <div className="text-gray-600 text-sm font-light">Process</div>
                                    </div>
                                    <div className="bg-blue-50 rounded-lg p-4 border border-blue-100">
                                        <div className="text-2xl font-light text-blue-600">Expert</div>
                                        <div className="text-gray-600 text-sm font-light">Guidance</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="bg-gray-50 rounded-2xl p-12 h-96 flex items-center justify-center border border-gray-200">
                            <div className="text-6xl opacity-60">ðŸ“Š</div>
                        </div>
                    </div>
                </div>
            </section>

            <PartnersCarousel />
        </>
    );
}