import Navbar from "./Navbar";
import Footer from "./Footer";

/** Shared frame for public pages: landing navbar, content, landing footer. */
function PublicLayout({ children }) {
  return (
    <div className="min-h-dvh bg-[#080808] text-white">
      <Navbar />
      <main>{children}</main>
      <Footer />
    </div>
  );
}

export default PublicLayout;
