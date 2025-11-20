"use client";

import { useDataStore } from "@/api/store/store";
import ErrorPage from "../errorPage";
import StickyMobileMenu from "../stickyMobileMenu";
import { useEffect } from "react";

const NotFoundClient = () => {
  const showMenu = useDataStore((state) => state.showMenu);
  const hideMenu = useDataStore((state) => state.hideMenu);

  useEffect(() => {
    showMenu();
    return () => {
      hideMenu();
    };
  }, []);
  return (
    <>
      <ErrorPage />
      <StickyMobileMenu />
    </>
  );
};

export default NotFoundClient;
