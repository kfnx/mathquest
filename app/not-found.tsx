import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#f8f6f0] flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-stone-800 mb-4">404</h1>
        <p className="text-stone-600 mb-6">Page not found</p>
        <Link
          href="/"
          className="bg-stone-700 hover:bg-stone-800 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}
