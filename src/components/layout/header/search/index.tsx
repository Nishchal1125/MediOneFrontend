"use client";
import Image from "next/image";
import styles from "./scss/search.module.scss";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { getImage, getLocalStorage } from "@/factory/DIT";
import { trackEvent } from "@/factory/webengage/webengage";
import { eventName } from "@/factory/webengage/eventNameConstants";
import { DIT_Config } from "@/config";

const Search = () => {
  const searchParams = useSearchParams();
  const q = searchParams.get("q");
  const pathname = usePathname();
  const { push } = useRouter();
  const [product, setProduct] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!pathname?.includes("/search")) setProduct("");
    else setProduct(q);
  }, [pathname, q]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setShowDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // const list = [
  //   {
  //     id: 1,
  //     name: "apple",
  //   },
  //   { id: 2, name: "banana" },
  //   { id: 3, name: "orange" },
  //   { id: 4, name: "grape" },
  // ];

  //   const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
  //   if (e.key === "Enter") {
  //     const trimmed = product.trim();

  //     if (trimmed.length === 0) {
  //       push(`/search`);
  //       return;
  //     }

  //     push(`/search?q=${trimmed}`);
  //   }
  // };

  // return (
  // <div className={styles["search_prnt"]}>
  //   <div className={styles["search_position-relative"]} ref={dropdownRef}>
  //     <input
  //       type="search"
  //       placeholder="Search for fresh vegetable..."
  //       className={styles["seach-control"]}
  //       value={product}
  //       onChange={(e) => {
  //         setProduct(e.target.value);
  //         if (e.target.value?.length > 1) {
  //           push(`/search?q=${e.target.value}`);
  //         }
  //       }}
  // onKeyDown={handleKeyDown}
  // onChange={(e) => setProduct(e.target.value)}
  // readOnly={!pathname?.includes("/search") && "readOnly" ? true : false}
  // onClick={() => {
  //   if (!pathname?.includes("/search")) push("/search");
  // }}
  // onInput={(e) => {
  //   const value = e.currentTarget.value.trim();
  //   if (value.length < 1 && pathname?.includes("/search")) {
  //     push("/search");
  //   }
  //   if (value.length > 0) {
  //     setShowDropdown(true);
  //   } else {
  //     setShowDropdown(false);
  //   }
  // }}
  // />
  // <Image
  //   src={getImage("/search/search.svg")}
  //   alt="search"
  //   quality={100}
  //   priority
  //   fill
  //   className={styles["searchIcon"]}
  //   onClick={() => {
  //     if (!pathname?.includes("/search")) {
  //       push("/search");
  //     }
  //   }}
  //   role="button"
  // />
  {
    /* {showDropdown && (
          <div className={styles["customeDropDown"]}>
            <div className={styles["content"]}>
              {list.map((item, i) => {
                return (
                  <div
                    key={i}
                    className={styles["timing"]}
                    onClick={() => {
                      push(`/search?q=${item.name}`);
                      setShowDropdown(false);
                    }}
                  >
                    <div>
                      <Image
                        src={getImage("/search/search.svg")}
                        alt="search"
                        width={16}
                        height={16}
                      />
                    </div>
                    <div>
                      <p className={styles["time"]}>{item.name}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )} */
  }
  //   </div>
  // </div>

  // );
  return (
    <div className={styles["search_prnt"]}>
      <div className={styles["search_position-relative"]}>
        <input
          type="search"
          placeholder="Search for medicine..."
          className={styles["seach-control"]}
          value={product}
          onChange={(e) => {
            setProduct(e.target.value);
            if (e.target.value?.length > 1) {
              push(`/search?q=${e.target.value}`);
            }
          }}
          readOnly={!pathname?.includes("/search") && "readOnly" ? true : false}
          onClick={() => {
            if (!pathname?.includes("/search")) {
              push("/search");
              trackEvent(eventName.searchBarClicked, {
                "GST Toggle":
                  getLocalStorage(DIT_Config.PRICE_WITH_TAX) === "true"
                    ? true
                    : false,
              });
            }
          }}
          onInput={(e) => {
            const value = e.currentTarget.value.trim();
            if (value.length < 1 && pathname?.includes("/search")) {
              push("/search");
            }
          }}
        />
        <Image
          src={getImage("/search/search.svg")}
          alt=""
          quality={100}
          priority
          fill
          className={styles["searchIcon"]}
          onClick={() => {
            if (!pathname?.includes("/search")) {
              push("/search");
            }
          }}
          role="button"
        />
      </div>
    </div>
  );
};

export default Search;
