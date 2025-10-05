import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Footer } from "@/components/Footer";
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/ui/toaster"
import Script from "next/script";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Yaply",
  description: "Engage your audience with Yaply comments.",
  icons: {
    icon: '/YaplyIcon_White_PNG.ico',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Inject the analytics script here using <Script> */}
        <Script
          id="analysticly-init"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              (function(a,n,l,y,s,t,i,c){
                a[s]=a[s]||function(){(a[s].q=a[s].q||[]).push(arguments)};
                t=n.createElement(l);i=n.getElementsByTagName(l)[0];
                t.async=1;t.src=y;i.parentNode.insertBefore(t,i);
              })(window,document,'script','http://localhost:3000/tracker.js','analysticly');

              analysticly('init', 'AL_NJWMULJZ4');
              analysticly('track', 'pageview');
            `,
          }}
        />
      </head>

      <body className={inter.className}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <div className="flex flex-col min-h-screen">
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
          <ToastContainer
            position="bottom-right"
            autoClose={5000}
            hideProgressBar={false}
            newestOnTop={false}
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
            theme="colored"
          />
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}