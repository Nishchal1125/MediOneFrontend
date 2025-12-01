"use client";
import { __isMobile } from "@/factory/DIT";
import { usePathname } from "next/navigation";

const Layout = ({ children }) => {
  const pathname = usePathname();
  return (
    <>
      {pathname === "/privacy-policy" || pathname=== "/terms-conditions" || pathname === "/faq" || pathname === "/contact-us" || pathname.startsWith("/ordersummary") || pathname === "/about-us" || pathname.startsWith("/collection") || pathname === "/signup" || pathname.startsWith("/onboard") ? (
        <div className="privacyPolicyLayout">
          <div>{children}</div>
        </div>
      ) : (
        <div className="topSpece position-relative">
          <div className={__isMobile() ? "" : "DIT_pagecontainer"}>{children}</div>
        </div>
      )}
    </>
  );
};

export default Layout;
