import type { Metadata } from "next";
import { PrismicPreview } from "@prismicio/next";
import { createClient, repositoryName } from "@/prismicio";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import "./globals.css";

export const metadata: Metadata = {
  title: "Woodland",
  description: "Architecture studio",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const client = createClient();
  // Settings document may not exist on first dev run, before content is seeded.
  const settings = await client.getSingle("settings").catch(() => null);

  return (
    <html lang="en">
      <head>
        <link rel="stylesheet" href="/webflow/styles.css" />
        <link rel="stylesheet" href="/webflow/overrides.css" />
      </head>
      <body>
        {settings && <Header settings={settings} />}
        {children}
        {settings && <Footer settings={settings} />}
        <PrismicPreview repositoryName={repositoryName} />
      </body>
    </html>
  );
}
