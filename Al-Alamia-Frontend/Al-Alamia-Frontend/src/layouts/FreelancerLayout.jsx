import FreelancerHeader from "../components/freelancer/FreelancerHeader";
import FreelancerSidebar from "../components/freelancer/FreelancerSidebar";

function FreelancerLayout({ children, showSidebar = true }) {
  return (
    <div className="min-h-screen overflow-x-hidden bg-[#303234] text-[#F3F1ED]">
      <FreelancerHeader />

      <div className="flex min-h-[calc(100vh-80px)]">
        {showSidebar && <FreelancerSidebar />}

        <main className="min-w-0 flex-1 bg-[#303234] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto w-full max-w-[1600px]">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

export default FreelancerLayout;