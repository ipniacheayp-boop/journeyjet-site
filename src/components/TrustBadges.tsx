import { useLanguage } from "@/hooks/useLanguage";
import { Award, Shield, Users, Star } from "lucide-react";

const TrustBadges = () => {
  const { tText } = useLanguage();
  const stats = [
    {
      icon: Users,
      value: "2,500+",
      label: "Verified Travelers",
      color: "text-blue-600 dark:text-blue-400",
      bg: "bg-blue-50 dark:bg-blue-500/10",
      border: "border border-blue-100 dark:border-blue-500/20",
      glow: "hover:shadow-blue-500/10",
      subtleBg: "from-blue-50/50 to-transparent dark:from-blue-900/10",
    },
    {
      icon: Shield,
      value: "100%",
      label: "Secure Transactions",
      color: "text-violet-600 dark:text-violet-400",
      bg: "bg-violet-50 dark:bg-violet-500/10",
      border: "border border-violet-100 dark:border-violet-500/20",
      glow: "hover:shadow-violet-500/10",
      subtleBg: "from-violet-50/50 to-transparent dark:from-violet-900/10",
    },
    {
      icon: Award,
      value: "15+",
      label: "Years Excellence",
      color: "text-amber-600 dark:text-amber-400",
      bg: "bg-amber-50 dark:bg-amber-500/10",
      border: "border border-amber-100 dark:border-amber-500/20",
      glow: "hover:shadow-amber-500/10",
      subtleBg: "from-amber-50/50 to-transparent dark:from-amber-900/10",
    },
  ];

  return (
    <section
      className="py-20 bg-slate-50 dark:bg-slate-900/40 border-y border-slate-200 dark:border-slate-800"
      aria-labelledby="trust-badges-title"
    >
      <div className="container mx-auto px-4">
        {/* Heading */}
        <div className="text-center mb-16 max-w-2xl mx-auto">
          <h2 id="trust-badges-title" className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white mb-4">
            {tText("Trusted by Travelers")}</h2>

          <p className="text-slate-600 dark:text-slate-400 text-lg">
            {tText("Our commitment to security, reliability, and service excellence has earned the trust of travelers worldwide.")}</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 max-w-6xl mx-auto ">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className={`group relative overflow-hidden bg-white dark:bg-slate-950 rounded-2xl p-6 md:p-8 text-center border border-slate-200 dark:border-slate-800 transition-all duration-500 hover:-translate-y-1.5 hover:shadow-2xl ${stat.glow} hover:border-slate-300 dark:hover:border-slate-700`}
              >
                {/* Subtle gradient background on hover */}
                <div
                  className={`absolute inset-0 bg-gradient-to-br ${stat.subtleBg} opacity-0 group-hover:opacity-100 transition-opacity duration-500`}
                />

                <div className="relative z-10">
                  {/* Icon Box */}
                  <div
                    className={`mx-auto mb-5 md:mb-6 w-14 h-14 md:w-16 md:h-16 rounded-2xl flex items-center justify-center ${stat.bg} ${stat.border} shadow-sm transition-all duration-500 group-hover:scale-110 group-hover:rotate-3`}
                  >
                    <Icon
                      className={`w-7 h-7 md:w-8 md:h-8 ${stat.color} transition-transform duration-500 group-hover:scale-110`}
                      strokeWidth={1.5}
                    />
                  </div>

                  {/* Value */}
                  <div className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white mb-2 md:mb-3 tracking-tight group-hover:scale-[1.02] transition-transform duration-500">
                    {stat.value}
                  </div>

                  {/* Label */}
                  <div className="text-[11px] md:text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-[0.15em]">
                    {tText(stat.label)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};

export default TrustBadges;
