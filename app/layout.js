import "./globals.css";
import { Cairo } from "next/font/google";

const cairo = Cairo({ subsets: ["arabic", "latin"], weight: ["400", "600", "700", "900"] });

export const metadata = {
  title: "بكالوريا برو | أبحاث ثانية بكالوريا",
  description: "منصة ذكية لإعداد المشروعات البحثية للصف الثاني الثانوي - نظام البكالوريا",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl">
      <body className={`${cairo.className} bg-[#07070A] text-white antialiased`}>
        {children}
      </body>
    </html>
  );
}
