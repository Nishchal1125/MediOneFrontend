export const dynamic = "force-dynamic";
import { collectionApiData } from "@/api/setting";
import Home from "@/components/home";
import { DIT_Config } from "@/config";
import { cookies } from "next/headers";

async function getData({ warehouseId }) {
  try {
    const res = await collectionApiData({
      pageId: "Web_Home_Page",
      warehouseId,
    });

    if (!res || res.status === false) {
      throw new Error(res?.message || "Failed to fetch data");
    }

    return res.data || [];
  } catch (error) {
    console.error("Error fetching collection data:", error);
    return [];
  }
}

export default async function RootPage() {
  const cookieStore = cookies();
  const warehouseId = cookieStore.get(DIT_Config.WAREHOUSE_ID)?.value || "1"; 

  const posts = await getData({ warehouseId });

  return <Home posts={posts} />;
}
