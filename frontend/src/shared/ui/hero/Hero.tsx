import Link from 'next/link';

export default function Hero() {
    return (
        <section id="home" className="pt-24 min-h-screen flex items-center justify-center bg-white">
            <div className="max-w-6xl mx-auto px-6 text-center">
                <h1 className="text-5xl md:text-7xl font-bold text-gray-900 mb-8 leading-tight">
                    Premium <span className="text-blue-600">Loan</span> Solutions
                </h1>
                <p className="text-xl md:text-2xl text-gray-600 mb-12 max-w-3xl mx-auto leading-relaxed">
                    Experience seamless financial services with transparent processes and expert guidance
                </p>
                <Link href="#contact">
                    <button className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-4 px-12 rounded-lg text-lg transition-all duration-300 transform hover:scale-105 shadow-sm hover:shadow-md">
                        Apply for Loan
                    </button>
                </Link>

                {/* Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mt-20 max-w-4xl mx-auto">
                    <div className="text-center">
                        <div className="text-3xl font-bold text-gray-900">500+</div>
                        <div className="text-gray-500">Loans Processed</div>
                    </div>
                    <div className="text-center">
                        <div className="text-3xl font-bold text-gray-900">12+</div>
                        <div className="text-gray-500">Partner Banks</div>
                    </div>
                    <div className="text-center">
                        <div className="text-3xl font-bold text-gray-900">24h</div>
                        <div className="text-gray-500">Quick Approval</div>
                    </div>
                    <div className="text-center">
                        <div className="text-3xl font-bold text-gray-900">99%</div>
                        <div className="text-gray-500">Customer Satisfaction</div>
                    </div>
                </div>
            </div>
        </section>
    );
}