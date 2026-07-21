import type { Metadata } from "next";
import "./globals.css";
import { QueryProvider } from "@/lib/queryClient";

export const metadata: Metadata = {
  title: "CareerMatchAI",
  description: "AI career coach — resumes, job matching, interview prep, and more.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
