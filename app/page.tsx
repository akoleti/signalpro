export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4">SignalPro</h1>
        <p className="text-xl text-gray-600 mb-8">
          Track Discord trading signals and paper trade before going live
        </p>
        <div className="space-x-4">
          <a
            href="/login"
            className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700"
          >
            Login
          </a>
          <a
            href="/register"
            className="bg-gray-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-gray-700"
          >
            Register
          </a>
        </div>
      </div>
    </main>
  )
}
