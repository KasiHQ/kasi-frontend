import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { NewNav } from "../../modules/Landing/components/home/NewNav";
import { GlobalFooter } from "./GlobalFooter";
import { Mascot } from "../Mascot";

export function PageStub({ route }) {
  useEffect(() => {
    document.title = `${route.name} | Kasi`;
  }, [route]);

  return (
    <div className="min-h-screen bg-[#F4F6F1] text-[#0B0F0C] font-bloop flex flex-col justify-between selection:bg-[#DBF361] selection:text-[#0B0F0C] overflow-x-clip">
      <NewNav />

      <main className="flex-1 pt-36 pb-24 px-4 sm:px-6 lg:px-8 max-w-[1100px] mx-auto w-full flex flex-col items-center justify-center text-center">
        <Mascot pose="wave" size={160} alt="Kasi mascot" className="mb-4" />

        <h1 className="font-display font-normal text-3xl sm:text-5xl text-[#0B0F0C] tracking-[-0.035em] leading-[1.06] max-w-3xl mx-auto">
          {route.h1}
        </h1>

        <p className="mt-4 text-base sm:text-lg text-[#4E5851] max-w-2xl mx-auto leading-relaxed">
          {route.sub}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link to="/signup" className="pill-btn-dark px-7 py-3.5 text-sm">
            Start free
          </Link>
          <Link to="/#demo-video" className="pill-btn-pale px-6 py-3.5 text-sm">
            Watch explainer video
          </Link>
        </div>
      </main>

      <GlobalFooter />
    </div>
  );
}

export default PageStub;
