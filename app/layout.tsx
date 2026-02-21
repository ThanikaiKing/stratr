import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { DataProvider } from "@/lib/data/provider";
import { AuthProvider } from "@/lib/auth/provider";
import { AuthGuard } from "@/lib/auth/auth-guard";
import { AppShell } from "@/components/layout/app-shell";
import { Toaster } from "@/components/ui/sonner";
import { cn } from "@/lib/utils";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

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
      )}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <AuthProvider>
            <DataProvider>
              <AppShell>
                {children}
              </AppShell>
            </DataProvider>
          </AuthProvider>
        </ThemeProvider>
        <Toaster richColors closeButton position="bottom-right" />
      </body>
    </html>
  );
}
