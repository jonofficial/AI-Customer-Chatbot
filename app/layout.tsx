import { Metadata } from "next";
import { Toaster } from "sonner";
import { Navbar } from "@/components/custom/navbar";

import "./globals.css";
import { ThemeProvider } from "@/components/custom/theme-provider";
import { AuthSessionProvider } from "@/components/custom/session-provider";

export const metadata: Metadata = {
  title: "Jonathan's Customer Chatbot",
  description: "AI-powered customer support chatbot and escalation tool",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <AuthSessionProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            <Toaster position="top-center" />
            <Navbar />
            {children}
          </ThemeProvider>
        </AuthSessionProvider>
      </body>
    </html>
  );
}
