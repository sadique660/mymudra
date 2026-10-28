import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function AboutUs() {
    const storySections = [
        {
            id: "story",
            title: "Our Story",
            content: "Founded with a vision to democratize financial services, Multico Financial Services has been a trusted partner for individuals and businesses seeking accessible and transparent loan solutions. Our journey began with the belief that everyone deserves financial empowerment.",
            highlight: "Democratizing Finance",
            bg: "bg-gradient-to-r from-teal-50 to-blue-50",
            align: "text-left"
        },
        {
            id: "vision",
            title: "Our Vision",
            content: "To be the most trusted and preferred financial partner in India, recognized for our innovative products, exceptional customer service, and commitment to financial inclusion. We aim to empower millions of Indians to realize their financial potential.",
            highlight: "Empowering Millions",
            bg: "bg-white",
            align: "text-right"
        },
        {
            id: "mission",
            title: "Our Mission",
            content: "To democratize access to financial services by providing fast, transparent, and personalized loan solutions that help our customers achieve their dreams and aspirations. We strive to build long-term relationships based on trust, integrity, and excellence.",
            highlight: "Building Trust",
            bg: "bg-gradient-to-r from-blue-50 to-teal-50",
            align: "text-left"
        },
        {
            id: "values",
            title: "Our Values",
            content: "Customer-centricity, transparency, innovation, integrity, and social responsibility guide everything we do. We believe in putting our customers first, maintaining the highest standards of ethics, and contributing positively to the communities we serve.",
            highlight: "Guiding Principles",
            bg: "bg-white",
            align: "text-right"
        },
        {
            id: "expertise",
            title: "Our Expertise",
            content: "With years of experience in the financial sector, our team of experts understands the unique challenges faced by individuals and businesses. We leverage cutting-edge technology and deep industry knowledge to offer the best possible solutions.",
            highlight: "Years of Experience",
            bg: "bg-gradient-to-r from-teal-50 to-blue-50",
            align: "text-left"
        },
        {
            id: "commitment",
            title: "Our Commitment",
            content: "We are committed to providing seamless loan experiences with minimal documentation, quick approvals, and competitive interest rates. Our goal is to make borrowing hassle-free and accessible to everyone who needs it.",
            highlight: "Hassle-Free Borrowing",
            bg: "bg-white",
            align: "text-right"
        }
    ];

    return (
        <main className="min-h-screen">
            <Header />
            {/* Hero Section */}
            <section className="bg-gradient-to-br from-blue-50 via-teal-50 to-white pt-40 pb-16">
                <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center">
                        <h1 className="text-4xl md:text-5xl font-bold text-blue-900 mb-6">About Multico Financial Services</h1>
                        <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
                            Discover our journey, our values, and our unwavering commitment to empowering your financial future through innovative and accessible loan solutions.
                        </p>
                        <div className="mt-8 w-24 h-1 bg-gradient-to-r from-teal-500 to-blue-600 mx-auto rounded-full"></div>
                    </div>
                </div>
            </section>

            {/* Story Sections */}
            <section className="bg-white pt-36 py-16">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="space-y-16">
                        {storySections.map((section, index) => (
                            <div key={section.id} className={`${section.bg} rounded-3xl p-8 md:p-12 relative overflow-hidden`}>
                                {/* Background Pattern */}
                                <div className="absolute inset-0 opacity-5">
                                    <div className={`absolute top-0 ${section.align === 'text-left' ? 'left-0' : 'right-0'} w-32 h-32 bg-teal-500 rounded-full blur-2xl`}></div>
                                </div>

                                <div className={`relative z-10 ${section.align === 'text-right' ? 'text-right' : 'text-left'}`}>
                                    <div className="mb-4">
                                        <span className="inline-block bg-teal-100 text-teal-800 text-sm font-semibold px-3 py-1 rounded-full mb-2">
                                            {section.highlight}
                                        </span>
                                        <h2 className="text-3xl md:text-4xl font-bold text-blue-900 mb-4">
                                            {section.title}
                                        </h2>
                                    </div>
                                    <p className="text-lg text-gray-700 leading-relaxed max-w-4xl">
                                        {section.content}
                                    </p>
                                </div>

                                {/* Connecting Arrow for Story Flow */}
                                {index < storySections.length - 1 && (
                                    <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-8">
                                        <div className="w-0 h-0 border-l-8 border-r-8 border-t-8 border-transparent border-t-teal-500"></div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </section>
            <Footer />
        </main>
    );
}