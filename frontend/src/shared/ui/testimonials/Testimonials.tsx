export default function Testimonials() {
  const testimonials = [
    {
      id: 1,
      name: "Rajesh Kumar",
      role: "Small Business Owner",
      content: "Got my business loan within 24 hours. The process was completely transparent with no hidden charges.",
      rating: 5
    },
    {
      id: 2, 
      name: "Priya Sharma",
      role: "Home Buyer",
      content: "My home loan was approved at the lowest interest rate. The support team guided me at every step.",
      rating: 5
    },
    {
      id: 3,
      name: "Amit Patel",
      role: "Startup Founder",
      content: "As a first-time loan applicant, I was nervous. But the digital process made everything so simple.",
      rating: 4
    }
  ];

  const renderStars = (rating: number) => {
    return "⭐".repeat(rating);
  };

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-3 mb-6">
            <div className="w-16 h-px bg-gray-300"></div>
            <span className="text-gray-500 font-light tracking-widest text-sm uppercase">Testimonials</span>
            <div className="w-16 h-px bg-gray-300"></div>
          </div>
          <h2 className="text-4xl md:text-5xl font-light text-gray-900 mb-6">
            What Our <span className="text-blue-600 font-normal">Customers Say</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto font-light">
            Trusted by thousands of satisfied customers across India
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {testimonials.map((testimonial) => (
            <div key={testimonial.id} className="bg-gray-50 rounded-2xl p-8 border border-gray-200 hover:border-gray-300 transition-all duration-300">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-yellow-400">{renderStars(testimonial.rating)}</span>
              </div>
              <p className="text-gray-700 mb-6 leading-relaxed font-light italic">"{testimonial.content}"</p>
              <div>
                <div className="font-light text-gray-900">{testimonial.name}</div>
                <div className="text-gray-600 text-sm font-light">{testimonial.role}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}