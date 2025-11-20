import React from "react";
import Script from "next/script";
import "../../public/assets/css/plugins.css";
import "leaflet/dist/leaflet.css";
import "../styles/globals.scss";
import type { Metadata } from "next";
import Provider from "@/components/layout/provider";
import ErrorModal from "@/factory/genericAssets/ErrorModal";
import { LoadingProvider } from "@/factory/genericAssets/Loader/loadingContext";
import { ToastProvider } from "@/factory/genericAssets/Toast";

export const metadata: Metadata = {
  title: "DeliverIt",
  description:
    "Shop online for groceries and get your order delivered at your doorstep in minutes. Enjoy instant delivery with DeliverIt",
};

type RootLayoutProps = {
  children: React.ReactNode;
};

export default function RootLayout({ children }: RootLayoutProps) {
  const webEngageKey = process.env.NEXT_PUBLIC_WEBENGAGE_KEY;
  return (
    <html lang="en">
      <head>
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.2/css/all.min.css"
          integrity="sha512-z3gLpd7yknf1YoNbCzqRKc4qyor8gaKU1qmn+CShxbuBusANI9QpRohGBreCFkKxLhei6S9CQXFEbbKuqLg0DA=="
          crossOrigin="anonymous"
          referrerPolicy="no-referrer"
          precedence="default"
        />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <Script
          id="_webengage_script_tag"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              var webengage;!function(w,e,b,n,g){function o(e,t){e[t[t.length-1]]=function(){r.__queue.push([t.join("."),arguments])}}var i,s,r=w[b],z=" ",l="init options track screen onReady".split(z),a="webPersonalization feedback survey notification notificationInbox".split(z),c="options render clear abort".split(z),p="Prepare Render Open Close Submit Complete View Click".split(z),u="identify login logout setAttribute".split(z);if(!r||!r.__v){for(w[b]=r={__queue:[],__v:"6.0",user:{}},i=0;i < l.length;i++)o(r,[l[i]]);for(i=0;i < a.length;i++){for(r[a[i]]={},s=0;s < c.length;s++)o(r[a[i]],[a[i],c[s]]);for(s=0;s < p.length;s++)o(r[a[i]],[a[i],"on"+p[s]])}for(i=0;i < u.length;i++)o(r.user,["user",u[i]]);setTimeout(function(){var f=e.createElement("script"),d=e.getElementById("_webengage_script_tag");f.type="text/javascript",f.async=!0,f.src=("https:"==e.location.protocol?"https://widgets.in.webengage.com":"http://widgets.in.webengage.com")+"/js/webengage-min-v-6.0.js",d.parentNode.insertBefore(f,d)})}}(window,document,"webengage");webengage.init("${webEngageKey}");
            `,
          }}
        />
        <Script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js" />
      </head>
      <body>
        <LoadingProvider>
          <ToastProvider>
            <Provider>
              {children}
              <ErrorModal />
            </Provider>
          </ToastProvider>
        </LoadingProvider>
      </body>
    </html>
  );
}
