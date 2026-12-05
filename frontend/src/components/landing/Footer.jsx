import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, ArrowUpRight } from 'lucide-react';
import Logo from '../Logo';

export default function Footer() {
  return (
    <footer className="bg-[#09090B] border-t border-zinc-800 pt-16 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-14 border-b border-zinc-800/90">
          <div className="lg:col-span-4">
            <Logo />
            <p className="text-sm text-zinc-400 mt-4 max-w-sm leading-relaxed">
              The official University Sports Event Management System powering inter-departmental tournaments, student athlete rosters, and verified campus championships.
            </p>
          </div>

          <div className="lg:col-span-2">
            <h4 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FAFAFA] mb-4">
              Explore
            </h4>
            <ul className="space-y-2.5 text-sm text-zinc-400">
              <li><Link to="/" className="hover:text-[#A3E635] transition-colors">Home</Link></li>
              <li><Link to="/events" className="hover:text-[#A3E635] transition-colors">Events</Link></li>
              <li><a href="/#sports" className="hover:text-[#A3E635] transition-colors">Disciplines</a></li>
              <li><a href="/#fixtures" className="hover:text-[#A3E635] transition-colors">Fixtures</a></li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h4 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FAFAFA] mb-4">
              Student Portal
            </h4>
            <ul className="space-y-2.5 text-sm text-zinc-400">
              <li><Link to="/login" className="hover:text-[#A3E635] transition-colors">Athlete Sign In</Link></li>
              <li><Link to="/register" className="hover:text-[#A3E635] transition-colors">Student Registration</Link></li>
              <li><Link to="/student/teams" className="hover:text-[#A3E635] transition-colors">University Teams</Link></li>
              <li><Link to="/student/results" className="hover:text-[#A3E635] transition-colors">Standings &amp; Results</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h4 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FAFAFA] mb-4">
              Athletics Office
            </h4>
            <ul className="space-y-2.5 text-sm text-zinc-400">
              <li className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#A3E635] shrink-0" />
                <span>North Campus Athletic Complex</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#A3E635] shrink-0" />
                <span>sports.office@usems.edu</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#A3E635] shrink-0" />
                <span>+91 11 2659 7135</span>
              </li>
            </ul>
            <div className="flex items-center gap-4 mt-5 text-xs font-bold uppercase tracking-wider text-zinc-400">
              <a href="#top" className="inline-flex items-center gap-1 hover:text-[#A3E635]">
                Instagram <ArrowUpRight className="w-3 h-3" />
              </a>
              <a href="#top" className="inline-flex items-center gap-1 hover:text-[#A3E635]">
                YouTube <ArrowUpRight className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-500">
          <p>&copy; {new Date().getFullYear()} USEMS — University Sports Administration. All rights reserved.</p>
          <p className="uppercase tracking-widest text-[10px] text-zinc-600">
            Official Campus Athletics Platform
          </p>
        </div>
      </div>
    </footer>
  );
}
