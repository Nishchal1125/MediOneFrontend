import { NextResponse, NextRequest } from "next/server";
import { DIT_Config } from "@/config";

const protectedRoutes: string[] = [
  "/cart",
  "/checkout",
  "/notification",
  "/onboard/:path*",
  "/ordersuccess",
  "/ordersummary/:path*",
  "/myaccount/:path*",
  "/wishlist",
  "/wallet",
];

// This function can be marked `async` if using `await` inside
export default function middleware(request: NextRequest) {
  const token = request.cookies.get(DIT_Config.TOKEN_NAME)?.value;

  if (
    protectedRoutes.some((route) =>
      request.nextUrl.pathname.startsWith(route.replace(":path*", ""))
    )
  ) {
    if (!token) {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  if (!token) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

// See "Matching Paths" below
export const config = {
  matcher: [
    "/cart",
    "/checkout",
    "/notification",
    "/onboard/:path*",
    "/ordersuccess",
    "/ordersummary/:path*",
    "/myaccount/:path*",
    "/wishlist",
    "/wallet",
  ],
};
