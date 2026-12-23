import "./globals.css";
import { Cairo } from "next/font/google";
import AuthProvider from "@/components/AuthProvider";

const cairo = Cairo({ subsets: ["arabic", "latin"], weight: ["400", "600", "700", "900"] });

export const metadata = {
  title: "بكالوريا برو | خيارك الأول لإنشاء بحثك",
  description: "منصة ذكية لإعداد المشروعات البحثية للصف الثاني الثانوي",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl">
      <body className={cairo.className}>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
