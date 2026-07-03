import type { Metadata } from "next";
import "./globals.css";
import { AppShell } from "@/components/layout/app-shell";
import { CourseStatusAutoUpdater } from "@/components/system/course-status-auto-updater";

export const metadata: Metadata = {
  title: "SASUCO Training Center",
  description: "Quan ly trung tam dao tao SASUCO"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body>
        <CourseStatusAutoUpdater />
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
