import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import TawkWidget from "@/components/TawkWidget";
import { WalletProvider } from "@/context/WalletContext";
import "./globals.css";

export const metadata = {
  title: "Vaybii — Non-Custodial Solana Memecoin Trading",
  description:
    "Buy Solana memecoins with a card, snipe fresh pairs, and manage your portfolio with self-custody.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="antialiased min-h-screen flex flex-col justify-between">
        <WalletProvider>
          <Navbar />
          <main className="flex-grow">{children}</main>
          <Footer />
        </WalletProvider>
        <TawkWidget />
      </body>
    </html>
  );
}