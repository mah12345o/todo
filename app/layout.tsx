import type { Metadata } from "next";
import "@fontsource-variable/space-grotesk";
import "./globals.css";
import { Header } from "@/components/header";
import { Toast } from "@/components/toast";
import { NotebookProvider } from "@/lib/notebook";
import { WindowsProvider } from "@/lib/windows";

export const metadata: Metadata = {
  title: "Daily Notebook",
  description: "Write down what you will learn today and see what you have learned.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <NotebookProvider>
          <WindowsProvider>
            <Header />
            <main className="mx-auto max-w-[1392px] px-6 pt-2 pb-24">{children}</main>
            <Toast />
          </WindowsProvider>
        </NotebookProvider>
      </body>
    </html>
  );
}
