import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { DataProvider } from "@/lib/data/provider";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { cn } from "@/lib/utils";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Life Planner | OKR Tracker",
  description: "Personal quarterly planning and OKR tracking",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={cn(
        inter.className, 
        "bg-background text-foreground antialiased min-h-screen",
        "bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))]",
        "from-background via-background to-muted/20",
        "dark:from-background dark:via-background dark:to-muted/10"
      )}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <DataProvider>
            <div className="flex min-h-screen w-full flex-col bg-background/50 md:flex-row">
              {/* Sidebar for Desktop */}
              <div className="hidden w-64 shrink-0 border-r bg-background/50 backdrop-blur-xl md:block">
                <div className="sticky top-0 flex h-screen flex-col">
                  <Sidebar />
                </div>
              </div>
              <div className="flex flex-1 flex-col overflow-hidden">
                <Header />
                <main className="flex-1 overflow-y-auto overflow-x-hidden p-4 md:p-6 lg:p-8">
                  <div className="mx-auto max-w-5xl space-y-6 lg:space-y-8">
                    {children}
                  </div>
                </main>
              </div>
            </div>
          </DataProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
