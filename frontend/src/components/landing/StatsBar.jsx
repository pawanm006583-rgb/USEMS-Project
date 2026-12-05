import { CountUpNumber } from '../EditorialUI';

export default function StatsBar({ stats }) {
  const items = [
    { label: 'Registered Athletes', value: stats?.totalStudents ?? 0 },
    { label: 'Active Sports Events', value: stats?.totalEvents ?? 0 },
    { label: 'Sports Disciplines', value: stats?.totalCategories ?? 0 },
    { label: 'Active Teams', value: stats?.activeTeams ?? 0 },
    { label: 'Matches Completed', value: stats?.completedMatches ?? 0 },
    { label: 'Campus Venues', value: stats?.totalVenues ?? 0 },
  ];

  return (
    <section className="bg-[#0D0D10] border-b border-zinc-800/90 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 divide-y sm:divide-y-0 sm:divide-x divide-zinc-800/90">
          {items.map((item) => (
            <div key={item.label} className="py-8 px-4 sm:px-6 flex flex-col justify-between">
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500">
                {item.label}
              </span>
              <div className="flex items-baseline gap-2 mt-2">
                <span className="font-display text-4xl sm:text-5xl font-extrabold text-[#FAFAFA] tracking-tight">
                  <CountUpNumber target={item.value} />
                </span>
                <span className="w-1.5 h-1.5 bg-[#A3E635] inline-block mb-1" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
