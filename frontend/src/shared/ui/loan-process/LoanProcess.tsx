export default function LoanProcess() {
  const steps = [
    { number: "01", title: "Easy Apply", description: "Fill simple form in few minutes", icon: "📝" },
    { number: "02", title: "Get Approval", description: "Instant approval decision", icon: "⚡" },
    { number: "03", title: "Document Verification", description: "Easy document verification", icon: "📄" },
    { number: "04", title: "Funds Transfer", description: "Direct bank transfer", icon: "💰" }
  ];

  return (
    <section className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-3 mb-6">
            <div className="w-16 h-px bg-gray-300"></div>
            <span className="text-gray-500 font-light tracking-widest text-sm uppercase">Simple Process</span>
            <div className="w-16 h-px bg-gray-300"></div>
          </div>
          <h2 className="text-4xl md:text-5xl font-light text-gray-900 mb-6">
            Get Your Loan in <span className="text-blue-600 font-normal">4 Easy Steps</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto font-light">
            Our streamlined process makes getting funds quick and hassle-free
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => (
            <div key={index} className="text-center group">
              <div className="relative mb-6">
                <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto border border-gray-200 group-hover:border-blue-300 transition-all duration-300 group-hover:shadow-lg">
                  <span className="text-2xl">{step.icon}</span>
                </div>
                <div className="absolute -top-2 -right-2 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-medium">
                  {step.number}
                </div>
              </div>
              <h3 className="text-xl font-light text-gray-900 mb-3">{step.title}</h3>
              <p className="text-gray-600 font-light">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}