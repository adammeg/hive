import Image from "next/image";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "QR Code — Restaurant Le Casino",
  description: "Scannez pour accéder au menu du soir",
};

const SITE_URL = "https://casino-lagoulette.vercel.app/";

export default function QrPage() {
  return (
    <main className="qr-page">
      <div className="qr-card">
        <Image
          src="/casino-logo.jpg"
          alt="Restaurant Le Casino"
          width={140}
          height={140}
          priority
          className="qr-logo"
        />
        <h1>Restaurant Le Casino</h1>
        <p className="qr-tagline">Scannez pour composer votre menu du soir</p>
        <Image
          src="/qr-casino-print.png"
          alt="QR code menu du soir"
          width={320}
          height={320}
          priority
          className="qr-image"
        />
        <p className="qr-url">{SITE_URL}</p>
        <p className="qr-hint">La Goulette · entrée, plat & dessert personnalisés</p>
      </div>
      <style>{`
        .qr-page {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #f4f7fb;
          padding: 24px;
          font-family: Georgia, "Times New Roman", serif;
        }
        .qr-card {
          text-align: center;
          background: #fff;
          border: 2px solid #1b3a6b;
          border-radius: 4px;
          padding: 40px 32px;
          max-width: 420px;
        }
        .qr-logo {
          border-radius: 50%;
          margin: 0 auto 16px;
        }
        h1 {
          font-size: 1.35rem;
          font-weight: 400;
          color: #1b3a6b;
          margin: 0 0 8px;
          letter-spacing: 0.02em;
        }
        .qr-tagline {
          color: #3d6baa;
          font-size: 0.95rem;
          margin: 0 0 24px;
          font-style: italic;
        }
        .qr-image {
          display: block;
          margin: 0 auto;
        }
        .qr-url {
          margin: 20px 0 8px;
          font-size: 0.75rem;
          color: #5b7fa6;
          word-break: break-all;
        }
        .qr-hint {
          font-size: 0.8rem;
          color: #9bb5d4;
          margin: 0;
        }
        @media print {
          .qr-page {
            background: #fff;
            padding: 0;
          }
          .qr-card {
            border: none;
            box-shadow: none;
          }
        }
      `}</style>
    </main>
  );
}
