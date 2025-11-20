import { __isMobile } from "@/factory/DIT";
import SearchLoading from "../search/loading";

const WishlistLoading = () => {
  return (
    <>
      <SearchLoading isMobile={__isMobile()} />
    </>
  );
};

export default WishlistLoading;
