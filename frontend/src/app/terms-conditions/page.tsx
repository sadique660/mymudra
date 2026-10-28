import Header from "@/components/Header";
import Footer from "@/components/Footer";

const termsSections = [
    {
        id: "intro",
        title: "Introduction",
        content: "Multico Financial Services provides Personal, Business, Student, and Home Loan services. By using our website and applying for loans, you accept these terms and conditions."
    },
    {
        id: "eligibility",
        title: "Eligibility",
        content: "All users must be 18 years or older. Additional eligibility criteria may apply for different loan types, such as proof of income, business registration, or educational documents."
    },
    {
        id: "application",
        title: "Loan Application & Approval",
        content: "Loan applications require accurate information and proper documentation. Approval is subject to verification and is at the discretion of the lender. Multico Financial Services does not guarantee loan approval."
    },
    {
        id: "fees",
        title: "Interest Rates & Fees",
        content: "Interest rates, processing fees, late payment charges, and other applicable fees vary depending on the loan type and borrower profile. Exact rates are communicated during the application process."
    },
    {
        id: "user",
        title: "User Obligations",
        content: "Users must provide accurate information, repay loans timely, comply with applicable laws, and notify any changes in their personal or financial information."
    },
    {
        id: "company",
        title: "Website Obligations",
        content: "Multico Financial Services ensures the protection of user data, provides accurate loan information, and responds to queries in a timely manner."
    },
    {
        id: "disclaimer",
        title: "Disclaimers & Limitation of Liability",
        content: "The website acts as a service platform and does not directly lend money. Multico Financial Services is not responsible for financial losses or misuse of information. Liability is limited to the extent allowed by law."
    },
    {
        id: "privacy",
        title: "Privacy & Data Usage",
        content: "Personal and financial data collected during loan applications are used solely for verification, loan processing, and customer support. Data is not shared with unauthorized third parties."
    },
    {
        id: "termination",
        title: "Termination / Suspension",
        content: "Accounts or applications may be suspended or terminated in case of fraudulent activity or violation of these terms."
    },
    {
        id: "law",
        title: "Governing Law & Dispute Resolution",
        content: "These terms are governed by the laws of India. Any disputes arising will be resolved in the appropriate courts of India."
    },
    {
        id: "contact",
        title: "Contact Information",
        content: "For any queries or complaints, please contact us at info@mymudrafincorp.com."
    }
];

export default function TermsConditions() {
    return (
        <main className="min-h-screen">
            <Header />
            <section className="bg-white pt-40 py-16">
                <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h1 className="text-3xl md:text-4xl font-bold text-blue-900 mb-4">Terms & Conditions</h1>
                        <p className="text-gray-600 max-w-2xl mx-auto text-lg">
                            Welcome to Multico Financial Services. By using our website and applying for our loans, you agree to the following terms and conditions.
                        </p>
                    </div>

                    <div className="max-w-4xl mx-auto">
                        <div className="space-y-8">
                            {termsSections.map((section) => (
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