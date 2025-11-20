import { GetProductDetailApi } from "@/api/setting";
import { getDeviceId } from "@/factory/DIT";
import ProductDetailsPage from "@/components/ProductDetails";

export async function generateMetadata({ params }) {
  const webUrl = process.env.NEXT_PUBLIC_WEB_URL;
  const deviceId = await getDeviceId();
  const productId = params.product_id;

  const product = await GetProductDetailApi({
    id: productId,
    deviceId: deviceId,
    order_delivery_type: 1,
  });

  const canonicalUrl = `${webUrl}/prd/${params?.category_name}/${params?.product_id}/${params?.product_name}`;

  return {
    title: `DeliverIt - ${params?.product_name
      ?.replaceAll("-", " ")
      .split(" ")
      .map((word: string) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ")}`,
    description:
      product?.data?.short_description ||
      "Shop online for groceries with DeliverIt",
    keywords: product?.data?.keywords || "fresh, online shop, DeliverIt",
    alternates: {
      canonical: canonicalUrl,
    },
  };
}

const ProductDetail = () => <ProductDetailsPage />;

export default ProductDetail;
