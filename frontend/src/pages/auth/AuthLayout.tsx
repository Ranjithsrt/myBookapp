import { Outlet } from 'react-router-dom'

export const AuthLayout = () => (
  <div className="grid min-h-screen grid-cols-1 md:grid-cols-2">
    <section className="relative flex min-h-[40vh] flex-col items-center justify-center bg-[#0a0a0a] p-8 text-white">
      <svg viewBox="0 0 200 200" className="h-28 w-28" fill="none"><path d="M40 50h120v100H40z" stroke="currentColor" strokeWidth="8" /><path d="M100 50v100" stroke="currentColor" strokeWidth="8" /></svg>
      <h1 className="mt-4 text-3xl font-bold">BookStore</h1>
      <p className="absolute bottom-6 text-sm text-gray-400">Read better. Live wiser.</p>
    </section>
    <section className="relative flex items-center justify-center bg-white px-6 py-12 text-black">
      <div className="absolute right-6 top-6 flex items-center gap-4">
        <span className="text-sm font-semibold">BookStore</span>
        <div className="h-10 w-10 rounded-full border border-gray-300" />
      </div>
      <div className="w-full max-w-md"><Outlet /></div>
    </section>
  </div>
)
