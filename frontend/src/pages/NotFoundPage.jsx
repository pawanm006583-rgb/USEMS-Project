import { Link } from 'react-router-dom';
import PublicLayout from '../layouts/PublicLayout';

export default function NotFoundPage() {
  return (
    <PublicLayout>
      <div className="max-w-lg mx-auto px-4 py-28 text-center">
        <p className="text-xs font-bold text-[#A3E635] tracking-[0.25em] uppercase">404 Error</p>
        <h1 className="font-display text-5xl font-extrabold uppercase text-[#FAFAFA] mt-2">
          Page Not Found
        </h1>
        <p className="text-sm text-zinc-400 mt-3">
          The page you are looking for does not exist or has been moved.
        </p>
        <Link
          to="/"
          className="inline-block mt-7 px-6 py-3 bg-[#A3E635] hover:bg-[#BEF264] text-[#09090B] text-xs font-extrabold uppercase tracking-[0.14em] transition-colors"
        >
          Return Home
        </Link>
      </div>
    </PublicLayout>
  );
}
