import Link from 'next/link';
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const privacySections = [
    {
        id: "info",
        title: "Information We Collect",
        content: "We may collect personal information such as name, email, and contact details when you use our services or fill out forms. This helps us personalize your experience and provide better support."
    },
    {
        id: "use",
        title: "How We Use Your Information",
        content: "Your information is used to improve our services, send updates, and provide customer support. We ensure that your data is never sold or shared without consent."
    },
    {
        id: "cookies",
        title: "Cookies and Tracking",
        content: "We use cookies to enhance user experience and analyze website performance. You can manage cookie preferences through your browser settings."
    },
    {
        id: "third",
        title: "Third-Party Services",
        content: "We may use trusted third-party services to operate our website efficiently. Your data is shared only to provide essential services and in compliance with laws."
    },
    {
        id: "security",
        title: "Data Security",
        content: "We implement measures to protect your data from unauthorized access, alteration, or disclosure. Our team constantly reviews security protocols to maintain the highest safety standards."
    },
    {
        id: "rights",
        title: "Your Rights",
        content: "You have the right to access, correct, or delete your personal data. Contact us at info@mymudrafincorp.com for any requests or concerns."
    }
];

export default function PrivacyPolicy() {
    return (
        <main className="min-h-screen">
            <Header />
            <section className="bg-white pt-40 py-16">
                <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h1 className="text-3xl md:text-4xl font-bold text-blue-900 mb-4">Privacy Policy</h1>
                        <p className="text-gray-600 max-w-2xl mx-auto text-lg">
                            Your privacy matters to us. Learn how we collect, use, and protect your personal information.
                        </p>
                    </div>

                    <div className="max-w-4xl mx-auto">
                        <div className="space-y-8">
                            {privacySections.map((section) => (
                                <div
                                    key={section.id}
                                    className="bg-gray-50 p-8 rounded-2xl border border-gray-100 hover:border-gray-200 transition-colors duration-300"
                                >
                                    <h2 className="text-2xl font-bold text-gray-900 mb-4">
                                        {section.title}
                                    </h2>
                                    <p className="text-gray-600 leading-relaxed">
                                        {section.content}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>
            <Footer />
        </main>
    );
}