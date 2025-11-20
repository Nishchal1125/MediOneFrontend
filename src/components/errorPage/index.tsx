import styles from "./scss/errorPage.module.scss";
import Link from "next/link";
import Image from "next/image";
import { __isMobile, getImage } from "@/factory/DIT";

const ErrorPage = () => {
  const isMobile = __isMobile();

  return (
    <div className={styles["container"]}>
      {!isMobile ? (
        <Image
          src={getImage("notFound/404.svg")}
          alt="404 Image"
          width={282}
          height={182}
          className={styles["notFoundImage"]}
        />
      ) : (
        <Image
          src={getImage("notFound/404_mobile.svg")}
          alt="404 Image"
          width={91}
          height={57}
          className={styles["notFoundImage"]}
        />
      )}
      <h1 className={styles["notFoundHeading"]}>Oops! Page not found</h1>
      <p className={styles["messageText"]}>
        We couldn&apos;t find the page you are looking for, Let&apos;s go back
        and grab some veggies?
      </p>
      <Link href="/" className={styles["homeBtn"]}>
        Go back to homepage
      </Link>
    </div>
  );
};

export default ErrorPage;
