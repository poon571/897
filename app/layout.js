import { Noto_Sans_Thai, Outfit } from "next/font/google";
import "./globals.css";
import { CompanionProvider } from "../components/leaderboard/Companions";

const notoSansThai = Noto_Sans_Thai({
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-noto-sans-thai",
});

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-outfit",
});

export const metadata = {
  title: "Harvest Frontier — เกมเรียนรู้เกษตรกรรมแห่งอนาคต",
  description: "Harvest Frontier เกมผจญภัยเรียนรู้เกษตรกรรม สำรวจ 4 เกาะ เล่น 38 มินิเกม และท้าทายบอสด้วยความรู้เรื่องดิน พืช ฤดูกาล และศัตรูพืช",
};

export default function RootLayout({ children }) {
  return (
    <html lang="th">
      <body className={`${notoSansThai.variable} ${outfit.variable}`}>
        <CompanionProvider>{children}</CompanionProvider>
      </body>
    </html>
  );
}
