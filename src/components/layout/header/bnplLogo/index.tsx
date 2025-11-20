"use client";
import { DIT_Config } from "@/config";
import { __isMobile, getCookie, getImage, getLocalStorage } from "@/factory/DIT";
import Image from "next/image";
import Link from "next/link";

const BNPLlogo = () => {
  const isMobile = __isMobile();
  const token = getCookie(DIT_Config.TOKEN_NAME);
  const isB2B = getLocalStorage(DIT_Config.IS_B2B);

  return (
    <div>
      {!isMobile && token && isB2B === "true" && (
        <Link href="/myaccount?tabId=4">
          <Image
            src={getImage("/header/bnplLogo.svg")}
            alt="BNPL Logo"
            height={50}
            width={50}
          />
        </Link>
      )}
    </div>
  );
};

export default BNPLlogo;
