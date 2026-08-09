import "./globals.css";

export const metadata = {
  title: "ClaimGraph AI — Insurance Fraud Investigation",
  description: "Graph-powered insurance fraud investigation platform",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="antialiased flex flex-col min-h-screen">
        <div className="flex-1">{children}</div>
        <footer className="bg-white border-t border-gray-200 mt-auto">
          <div className="max-w-7xl mx-auto px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="bg-blue-600 p-1.5 rounded-lg">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <span className="text-sm font-semibold text-gray-700">ClaimGraph AI</span>
            </div>
            <p className="text-xs text-gray-400 text-center">
              © {new Date().getFullYear()} ClaimGraph AI. All rights reserved.
            </p>
            <div className="flex items-center gap-4 text-xs text-gray-400">
              <span className="w-1 h-1 bg-gray-300 rounded-full" />
             
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
