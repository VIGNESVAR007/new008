import "../styles/globals.css";
import { ReactNode } from "react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { ThemeToggle } from "@/components/ThemeToggle";

export const metadata = {
  title: "QuickPage Builder",
  description: "Create your personal business page in minutes"
};

export default function RootLayout({
  children
}: {
  children: ReactNode;
}) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full bg-background text-foreground antialiased">
        <script src="https://checkout.razorpay.com/v1/checkout.js"></script>
        {children}
        <ThemeToggle />
        <ToastContainer position="top-right" />
      </body>
    </html>
  );
}