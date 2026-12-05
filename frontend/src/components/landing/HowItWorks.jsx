import { motion } from 'framer-motion';
import { SectionHeading } from '../EditorialUI';

const STEPS = [
  {
    num: '01',
    title: 'Create your student account',
    desc: 'Register with your official university email, student ID, and academic department.',
  },
  {
    num: '02',
    title: 'Discover a sport or championship',
    desc: 'Browse open events, check eligibility criteria, rules, and campus venue details.',
  },
  {
    num: '03',
    title: 'Submit your registration',
    desc: 'Enter individually or select your approved university squad before the deadline.',
  },
  {
    num: '04',
    title: 'Get coordinator approval',
    desc: 'Sports coordinators verify eligibility and send instant in-app approval alerts.',
  },
  {
    num: '05',
    title: 'Compete and track results',
    desc: 'Follow your match fixtures, live scorelines, and official tournament standings.',
  },
];

export default function HowItWorks() {
  return (
    <section className="bg-[#0D0D10] border-y border-zinc-800/90 py-20 lg:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Athlete Pathway"
          title="How It Works"
          subtitle="From campus sign-up to championship podium in five structured steps."
        />

        <div className="relative">
          {/* Connecting horizontal line on desktop */}
          <div className="hidden lg:block absolute top-6 left-0 right-0 h-[1px] bg-zinc-800" />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 relative">
            {STEPS.map((step, idx) => (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className="relative pl-6 lg:pl-0 border-l lg:border-l-0 border-zinc-800"
              >
                <div className="flex items-center gap-3 mb-4">
                  <span className="w-12 h-12 bg-[#111114] border border-zinc-700 flex items-center justify-center font-display text-xl font-extrabold text-[#A3E635] relative z-10">
                    {step.num}
                  </span>
                </div>
                <h3 className="font-display text-xl font-bold uppercase text-[#FAFAFA] tracking-wide">
                  {step.title}
                </h3>
                <p className="text-xs text-zinc-400 mt-2 leading-relaxed">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
