export const dynamic = "force-dynamic";

import { widgetCollection } from "@/api/setting";
import CollectionBrandPage from "@/components/collectionBrand";
import styles from "./../../scss/collection.module.scss";
import { __isMobile } from "@/factory/DIT";
import { DIT_Config } from "@/config";
import { cookies } from "next/headers";

async function getData(slug: string, warehouseId?: string) {
  try {
    const res = await widgetCollection({
      slug: slug,
      referenceConfigName: "collection",
      warehouseId: warehouseId,
    });

    if (!res || res.status === false) {
      throw new Error(res?.message || "Failed to fetch data");
    }

    return res || [];
  } catch (error) {
    console.error("Error fetching collection data:", error);
    return [];
  }
}

export default async function RootPage({
  params,
}: {
  params: { slug: string };
}) {
  const { slug } = params;

  const cookieStore = cookies();
  const warehouseId = cookieStore.get(DIT_Config.WAREHOUSE_ID)?.value;

  const collection = await getData(slug, warehouseId);
  const collectionImage = collection?.data[0]?.collection_image;
  const collectionDesktopImage = collection?.data[0]?.collection_image_desktop;

  return (
    <>
      <div className={styles["collectionContainer"]}>
        <picture>
          <source media="(max-width: 768px)" srcSet={collectionImage} />
          <img
            src={collectionDesktopImage}
            alt="Collection Banner"
            className={styles["bannerImage"]}
          />
        </picture>
      </div>
      <CollectionBrandPage collection={collection} />
    </>
  );
}
