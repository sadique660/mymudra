import { Users, Briefcase, Building2, TrendingUp, Award } from 'lucide-react'

export default function Stats() {
  const stats = [
    {
      icon: Briefcase,
      value: '100K+',
      label: 'Total Loans',
      color: 'from-teal-500 to-teal-600',
    },
    {
      icon: Users,
      value: '10K+',
      label: 'Happy Customers',
      color: 'from-blue-500 to-blue-600',
    },
    {
      icon: Building2,
      value: '20+',
      label: 'Banks & NBFCs',
      color: 'from-purple-500 to-purple-600',
    },
    // {
    //   icon: TrendingUp,
    //   value: '15%',
    //   label: 'Interest Rate',
    //   color: 'from-orange-500 to-orange-600',
    // },
    {
      icon: Award,
      value: '99%',
      label: 'Approval Rate',
      color: 'from-pink-500 to-pink-600',
    },
  ]

  return (
    <section className="bg-white py-12 border-y border-gray-100">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => {
            const Icon = stat.icon
            return (
              <div
                key={index}
                className="text-center group cursor-pointer"
              >
                <div className="flex flex-col items-center gap-3">
                  <div className={`bg-gradient-to-br ${stat.color} p-4 rounded-xl shadow-md group-hover:shadow-xl group-hover:scale-110 transition-all duration-300`}>
                    <Icon className="text-white" size={32} />
                  </div>
                  <div>
                    <div className="text-3xl font-bold text-gray-900">{stat.value}</div>
                    <div className="text-sm text-gray-600 mt-1">{stat.label}</div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
