import type { ReactNode } from "react";

export const metadata = {
  title: "Along Auth Service",
  description: "Internal auth service for password and OTP routes.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
