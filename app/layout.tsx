import type { Metadata } from "next";
import "./globals.scss";

export const metadata: Metadata = {
  title: "Заявка №853933 · Контур поставки",
  description: "Кабинет покупателя: подбор, стоимость и документы по заявке.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
