"use client";

import { usePathname, useRouter } from "next/navigation";
import styles from "../scss/headerSearchIcon.module.scss";
import Image from "next/image";
import { getImage } from "@/factory/DIT";

const HeaderSearchIcon = () => {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <>
      <div
        className={styles["search-icon-container"]}
        onClick={() => {
          if (!pathname?.includes("/search")) {
            router.push("/search");
          }
        }}
        role="button"
      >
        <Image
          src={getImage("/singleLineHeader/searchIcon.svg")}
          alt="Search"
          width={18}
          height={18}
          className="search-icon"
        />
      </div>
    </>
  );
};

export default HeaderSearchIcon;
