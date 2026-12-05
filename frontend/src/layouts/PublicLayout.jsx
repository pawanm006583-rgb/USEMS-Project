import Navbar from '../components/landing/Navbar';
import Footer from '../components/landing/Footer';

export default function PublicLayout({ children, transparentNav = false }) {
  return (
    <div id="top" className="min-h-screen bg-[#09090B] text-[#FAFAFA] flex flex-col">
      <Navbar transparentOnTop={transparentNav} />
      <main className={`flex-1 ${transparentNav ? '' : 'pt-20'}`}>{children}</main>
      <Footer />
    </div>
  );
}
