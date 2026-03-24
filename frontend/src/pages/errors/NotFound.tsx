import { Link } from 'react-router-dom'

export const NotFoundPage = () => (
  <div className="mx-auto max-w-lg rounded-xl border p-8 text-center">
    <h1 className="text-4xl font-bold">404</h1>
    <p className="mt-2 text-sm">Page not found</p>
    <Link to="/home" className="mt-4 inline-block rounded-md bg-black px-4 py-2 text-white">Go Home</Link>
  </div>
)
