import "./globals.css";
import AppShell from "@/components/AppShell";
import AuthProvider from "@/components/AuthProvider";
import AuthGate from "@/components/AuthGate";
export const metadata = { title: "Threadline Commerce Studio", description: "E-commerce admin dashboard" };
export default function RootLayout({ children }) {
  return (
  <html lang="en">
    <body>
      <AuthProvider>
        <AuthGate>
          <AppShell>{children}</AppShell>
        </AuthGate>
      </AuthProvider>
    </body>
  </html>);
}