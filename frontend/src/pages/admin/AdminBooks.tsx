import { AdminSidebar } from '@/components/admin/AdminSidebar'

const rows = Array.from({ length: 8 }).map((_, i) => ({ id: i + 1, title: `Book ${i + 1}`, author: 'Author', price: 400 + i * 50, stock: 50 - i, status: 'Active' }))

export const AdminBooksPage = () => (
  <div className="grid gap-4 lg:grid-cols-[230px_1fr]"><AdminSidebar /><section className="rounded-xl border p-4"><div className="mb-3 flex items-center justify-between"><h1 className="text-xl font-bold">Books</h1><button className="rounded-md bg-black px-3 py-2 text-sm text-white">Add New Book</button></div><table className="w-full text-sm"><thead><tr className="border-b"><th className="py-2 text-left">Title</th><th className="text-left">Author</th><th className="text-left">Price</th><th className="text-left">Stock</th><th className="text-left">Status</th><th className="text-left">Action</th></tr></thead><tbody>{rows.map((r) => <tr key={r.id} className="border-b"><td className="py-2">{r.title}</td><td>{r.author}</td><td>INR {r.price}</td><td>{r.stock}</td><td>{r.status}</td><td><button className="mr-2 text-xs underline">Edit</button><button className="text-xs text-red-600">Delete</button></td></tr>)}</tbody></table></section></div>
)
