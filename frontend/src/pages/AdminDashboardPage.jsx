import React, { useEffect, useMemo, useState } from "react";
import {
  ResponsiveContainer, LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
} from "recharts";
import { Printer, RefreshCcw, Trash2, ChevronDown } from "lucide-react";
import { api } from "../utils/api";
import { LoadingSpinner } from "../components/Loading";
import { toast } from "../components/Toast";

const TABS = ["analytics", "books", "reviews", "orders", "coupons"];
const STATUS_OPTIONS = ["Pending", "Confirmed", "Shipped", "Delivered", "Cancelled", "Refunded"];
const CHART_COLORS = ["#2563eb", "#f97316", "#14b8a6", "#f43f5e", "#8b5cf6", "#22c55e"];
const DEMO_SALES = [
  { name: "Mon", totalSales: 4200, orderCount: 12 },
  { name: "Tue", totalSales: 6100, orderCount: 17 },
  { name: "Wed", totalSales: 5300, orderCount: 15 },
  { name: "Thu", totalSales: 7900, orderCount: 21 },
  { name: "Fri", totalSales: 8700, orderCount: 24 },
  { name: "Sat", totalSales: 9100, orderCount: 27 },
  { name: "Sun", totalSales: 7600, orderCount: 20 },
];
const DEMO_MONTHLY = [
  { name: "1/2026", revenue: 120000, profit: 45000 },
  { name: "2/2026", revenue: 152000, profit: 56000 },
  { name: "3/2026", revenue: 171000, profit: 62000 },
  { name: "4/2026", revenue: 190000, profit: 71000 },
];
const DEMO_CATEGORY = [
  { _id: "Fiction", sales: 240000 },
  { _id: "Business", sales: 160000 },
  { _id: "Self-Help", sales: 120000 },
  { _id: "Fantasy", sales: 90000 },
];
const ADMIN_HELP = [
  {
    id: "books",
    title: "Where should I use Accordion in this website?",
    text: "Use accordion for filters, FAQs, and admin quick-help blocks to keep pages clean while showing more details on demand.",
  },
  {
    id: "orders",
    title: "How to track cancelled and refunded orders?",
    text: "Open Orders tab and filter by status. Keep cancelled/refunded visible in reports to understand loss and service quality trends.",
  },
  {
    id: "ui",
    title: "How to keep admin page modern?",
    text: "Use light background cards, clear borders, soft shadows, and chart highlights with concise labels for better readability.",
  },
];

const fmtINR = (v = 0) => `₹${Number(v || 0).toLocaleString("en-IN")}`;

export const AdminDashboardPage = () => {
  const [tab, setTab] = useState("analytics");
  const [loading, setLoading] = useState(true);
  const [liveMode, setLiveMode] = useState(true);
  const [period, setPeriod] = useState("daily");
  const [stats, setStats] = useState({});
  const [salesData, setSalesData] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [topBooks, setTopBooks] = useState([]);
  const [monthly, setMonthly] = useState([]);
  const [books, setBooks] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [orders, setOrders] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [bookFiles, setBookFiles] = useState({ frontCover: null, insideView: null, backCover: null });
  const frontCoverRef = React.useRef(null);
  const insideViewRef = React.useRef(null);
  const backCoverRef = React.useRef(null);
  const [bookForm, setBookForm] = useState({
    title: "", author: "", genre: "Fiction", price: "", stock: "", language: "English", variant: "Paperback", description: "",
  });
  const [couponForm, setCouponForm] = useState({ code: "", discountType: "percentage", discountValue: "", validFrom: "", validUntil: "" });
  const [openFaq, setOpenFaq] = useState("books");

  const fetchAll = async (spin = false) => {
    if (spin) setLoading(true);
    try {
      const rs = await Promise.allSettled([
        api.getDashboardStats(),
        api.getSalesAnalytics({ period }),
        api.getTopBooks({ limit: 30 }),
        api.getMonthlySalesReport(),
        api.getBooks({ page: 1, limit: 100 }),
        api.getPendingReviews({ page: 1, limit: 50 }),
        api.getOrderTracking({ page: 1, limit: 100 }),
        api.getCoupons({ page: 1, limit: 100 }),
      ]);
      const val = (i, fb) => (rs[i]?.status === "fulfilled" ? rs[i].value : fb);
      setStats(val(0, { stats: {} }).stats || {});
      const a = val(1, { sales: [], categoryBreakdown: [] });
      setSalesData(a.sales || []);
      setCategoryData(a.categoryBreakdown || []);
      setTopBooks(val(2, { topBooks: [] }).topBooks || []);
      setMonthly(val(3, { monthlySales: [] }).monthlySales || []);
      setBooks(val(4, { books: [] }).books || []);
      setReviews(val(5, { reviews: [] }).reviews || []);
      setOrders(val(6, { orders: [] }).orders || []);
      setCoupons(val(7, { coupons: [] }).coupons || []);
    } catch (e) {
      toast("Error", e?.message || "Admin load failed", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(true); }, [period]);
  useEffect(() => {
    if (!liveMode) return undefined;
    const id = setInterval(() => fetchAll(false), 30000);
    return () => clearInterval(id);
  }, [liveMode, period]);

  const salesChart = useMemo(
    () => salesData.map((x) => ({
      name: x?._id?.date || (x?._id?.week ? `W${x._id.week}-${x._id.year}` : `${x?._id?.month || ""}-${x?._id?.year || ""}`),
      totalSales: x.totalSales || 0,
      orderCount: x.orderCount || 0,
    })), [salesData],
  );
  const hasRealSalesData = salesChart.length > 0;
  const hasRealCategoryData = categoryData.length > 0;
  const hasRealMonthlyData = monthly.length > 0;
  const effectiveSalesChart = hasRealSalesData ? salesChart : DEMO_SALES;
  const effectiveCategory = hasRealCategoryData ? categoryData : DEMO_CATEGORY;
  const effectiveMonthly = hasRealMonthlyData
    ? monthly.map((m) => ({ name: `${m?._id?.month}/${m?._id?.year}`, revenue: m.revenue || 0, profit: m.profit || 0 }))
    : DEMO_MONTHLY;

  const createBook = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      Object.entries(bookForm).forEach(([k, v]) => v && fd.append(k, v));
      fd.set("price", String(Number(bookForm.price)));
      fd.set("stock", String(Number(bookForm.stock)));
      if (bookFiles.frontCover) fd.append("frontCover", bookFiles.frontCover);
      if (bookFiles.insideView) fd.append("insideView", bookFiles.insideView);
      if (bookFiles.backCover) fd.append("backCover", bookFiles.backCover);
      await api.createBook(fd);
      toast("Success", "Book created", "success");
      setBookForm({ title: "", author: "", genre: "Fiction", price: "", stock: "", language: "English", variant: "Paperback", description: "" });
      setBookFiles({ frontCover: null, insideView: null, backCover: null });
      if (frontCoverRef.current) frontCoverRef.current.value = "";
      if (insideViewRef.current) insideViewRef.current.value = "";
      if (backCoverRef.current) backCoverRef.current.value = "";
      fetchAll();
    } catch (e2) {
      toast("Error", e2?.message || "Create book failed", "error");
    }
  };

  const removeBook = async (id) => {
    try { await api.deleteBook(id); toast("Success", "Book deleted", "success"); fetchAll(); }
    catch (e) { toast("Error", e?.message || "Delete failed", "error"); }
  };

  const reviewAction = async (id, action) => {
    try {
      if (action === "approve") await api.approveReview(id, { note: "Approved by admin" });
      if (action === "reject") await api.rejectReview(id, { note: "Rejected by admin" });
      if (action === "delete") await api.deleteReview(id);
      fetchAll();
    } catch (e) { toast("Error", e?.message || "Review action failed", "error"); }
  };

  const updateStatus = async (id, status) => {
    try { await api.updateOrderStatusAdmin(id, { status, note: "Updated by admin" }); fetchAll(); }
    catch (e) { toast("Error", e?.message || "Status update failed", "error"); }
  };

  const printOrder = (o) => {
    const w = window.open("", "_blank", "width=900,height=700");
    if (!w) return;
    const rows = (o.items || [])
      .map(
        (it, i) => `
          <tr>
            <td>${i + 1}</td>
            <td>${it.title}</td>
            <td>${it.quantity}</td>
            <td>${fmtINR(it.price)}</td>
            <td>${fmtINR((it.price || 0) * (it.quantity || 0))}</td>
          </tr>`,
      )
      .join("");
    w.document.write(`
      <html>
        <head>
          <title>Invoice ${o.orderNumber}</title>
          <style>
            body{font-family:Arial,sans-serif;margin:0;background:#f8fafc;color:#0f172a}
            .top{background:linear-gradient(90deg,#0ea5e9,#6366f1);color:#fff;padding:20px 26px}
            .wrap{padding:20px 26px}
            .card{background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:14px;margin-bottom:12px}
            table{width:100%;border-collapse:collapse;background:#fff;border:1px solid #e2e8f0;border-radius:10px;overflow:hidden}
            th,td{padding:10px;border-bottom:1px solid #e2e8f0;text-align:left;font-size:13px}
            th{background:#f1f5f9}
            .foot{margin-top:18px;padding:14px;border-radius:10px;background:#ecfeff;color:#0f766e;border:1px solid #99f6e4}
            .small{font-size:12px;color:#475569}
          </style>
        </head>
        <body>
          <div class="top">
            <h2 style="margin:0">MyBook Store - Invoice</h2>
            <div class="small" style="color:#dbeafe">Order: ${o.orderNumber}</div>
          </div>
          <div class="wrap">
            <div class="card">
              <strong>Customer</strong><br/>
              ${o.user?.firstName || ""} ${o.user?.lastName || ""}<br/>
              <span class="small">${o.user?.email || ""}</span>
            </div>
            <div class="card">
              <strong>Order Summary</strong><br/>
              Status: ${o.status}<br/>
              Date: ${new Date(o.createdAt).toLocaleString()}<br/>
              Total: <strong>${fmtINR(o.totalAmount)}</strong>
            </div>
            <table>
              <tr><th>#</th><th>Book</th><th>Qty</th><th>Unit Price</th><th>Line Total</th></tr>
              ${rows}
            </table>
            <div class="foot">
              <strong>MyBook Support</strong> • +91 90000 12345 • support@mybookstore.com<br/>
              <span class="small">"Books are uniquely portable magic."</span>
            </div>
          </div>
        </body>
      </html>
    `);
    w.document.close(); w.print();
  };

  const createCoupon = async (e) => {
    e.preventDefault();
    try { await api.createCoupon({ ...couponForm, discountValue: Number(couponForm.discountValue) }); fetchAll(); }
    catch (e2) { toast("Error", e2?.message || "Coupon failed", "error"); }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-[1450px] mx-auto px-4 py-8">
      <div className="rounded-3xl p-6 bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 mb-6 shadow-md">
        <div className="flex flex-wrap justify-between gap-2 items-center">
          <h1 className="text-3xl font-black text-slate-900 dark:text-white">Admin Control Center</h1>
          <div className="flex items-center gap-2">
            <select value={period} onChange={(e) => setPeriod(e.target.value)} className="px-3 py-2 rounded-lg bg-white border border-gray-300 dark:bg-zinc-900 dark:border-zinc-700 text-slate-900 dark:text-white">
              <option className="text-black" value="daily">daily</option><option className="text-black" value="weekly">weekly</option><option className="text-black" value="monthly">monthly</option>
            </select>
            <button onClick={() => setLiveMode((p) => !p)} className="px-3 py-2 rounded-lg bg-white border border-gray-300 dark:bg-zinc-900 dark:border-zinc-700 text-slate-900 dark:text-white">{liveMode ? "Live ON" : "Live OFF"}</button>
            <button onClick={() => fetchAll()} className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-900 text-white dark:bg-white dark:text-slate-900"><RefreshCcw size={14} />Refresh</button>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">{TABS.map((t) => <button key={t} onClick={() => setTab(t)} className={`px-4 py-2 rounded-lg text-sm font-semibold capitalize transition-all duration-200 ${tab === t ? "bg-gradient-to-r from-rose-500 to-red-500 text-white shadow-sm" : "border border-rose-100 dark:border-zinc-700 bg-white/90 dark:bg-zinc-900 hover:shadow-sm hover:-translate-y-0.5"}`}>{t}</button>)}</div>

      {tab === "analytics" && <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <Stat label="Orders" value={stats.totalOrders || 0} />
          <Stat label="Pending" value={stats.pendingOrders || 0} />
          <Stat label="Delivered" value={stats.deliveredOrders || 0} />
          <Stat label="Books" value={stats.totalBooks || 0} />
          <Stat label="Revenue" value={fmtINR(stats.totalRevenue || 0)} />
        </div>
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <Card title="Sales Trend" badge={!hasRealSalesData ? "Demo Data" : null}>
            {effectiveSalesChart.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={effectiveSalesChart}>
                  <CartesianGrid stroke="#d1d5db" strokeDasharray="3 3" />
                  <XAxis dataKey="name" stroke="#374151" tick={{ fill: "#374151", fontSize: 12 }} />
                  <YAxis stroke="#374151" tick={{ fill: "#374151", fontSize: 12 }} />
                  <Tooltip />
                  <Legend />
                  <Line dataKey="totalSales" stroke="#2563eb" strokeWidth={3} />
                  <Line dataKey="orderCount" stroke="#f97316" />
                </LineChart>
              </ResponsiveContainer>
            ) : <EmptyChartNote />}
          </Card>
          <Card title="Category Split" badge={!hasRealCategoryData ? "Demo Data" : null}>
            {effectiveCategory.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={effectiveCategory} dataKey="sales" nameKey="_id" cx="50%" cy="50%" outerRadius={110} label>
                    {effectiveCategory.map((e, i) => <Cell key={e._id || i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : <EmptyChartNote />}
          </Card>
        </div>
        <Card title="Monthly Revenue / Profit" badge={!hasRealMonthlyData ? "Demo Data" : null}>
          {effectiveMonthly.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={effectiveMonthly}>
                <CartesianGrid stroke="#d1d5db" strokeDasharray="3 3" />
                <XAxis dataKey="name" stroke="#374151" tick={{ fill: "#374151", fontSize: 12 }} />
                <YAxis stroke="#374151" tick={{ fill: "#374151", fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="revenue" fill="#2563eb" />
                <Bar dataKey="profit" fill="#22c55e" />
              </BarChart>
            </ResponsiveContainer>
          ) : <EmptyChartNote />}
        </Card>
        <Card title="Admin Quick Insights (Accordion)">
          <div className="space-y-2">
            {ADMIN_HELP.map((item) => {
              const isOpen = openFaq === item.id;
              return (
                <div key={item.id} className="rounded-xl border border-rose-100 dark:border-zinc-800 bg-white/70 dark:bg-zinc-900">
                  <button
                    onClick={() => setOpenFaq((p) => (p === item.id ? "" : item.id))}
                    className="w-full px-4 py-3 flex items-center justify-between text-left"
                  >
                    <span className="text-sm font-semibold text-slate-800 dark:text-zinc-100">{item.title}</span>
                    <ChevronDown size={16} className={`transition-transform text-rose-500 ${isOpen ? "rotate-180" : ""}`} />
                  </button>
                  {isOpen ? (
                    <div className="px-4 pb-4 text-sm text-slate-600 dark:text-zinc-300 animate-fade-in-up">
                      {item.text}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </Card>
      </div>}

      {tab === "books" && <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Card title="Create Book + Cover Upload">
          <form onSubmit={createBook} className="space-y-3">
            <div className="rounded-xl border border-blue-200 dark:border-blue-900 bg-blue-50/70 dark:bg-blue-900/10 p-3 text-xs text-blue-800 dark:text-blue-200">
              Add all book details and upload preview images. Supported: JPG, PNG, WEBP, AVIF.
            </div>
            <input required placeholder="Title" value={bookForm.title} onChange={(e) => setBookForm((p) => ({ ...p, title: e.target.value }))} className="w-full px-3 py-2 border rounded-lg" />
            <input required placeholder="Author" value={bookForm.author} onChange={(e) => setBookForm((p) => ({ ...p, author: e.target.value }))} className="w-full px-3 py-2 border rounded-lg" />
            <textarea placeholder="Description" value={bookForm.description} onChange={(e) => setBookForm((p) => ({ ...p, description: e.target.value }))} className="w-full px-3 py-2 border rounded-lg" />
            <div className="grid grid-cols-2 gap-3"><input required type="number" placeholder="Price" value={bookForm.price} onChange={(e) => setBookForm((p) => ({ ...p, price: e.target.value }))} className="px-3 py-2 border rounded-lg" /><input required type="number" placeholder="Stock" value={bookForm.stock} onChange={(e) => setBookForm((p) => ({ ...p, stock: e.target.value }))} className="px-3 py-2 border rounded-lg" /></div>
            <div className="grid grid-cols-3 gap-3"><select value={bookForm.genre} onChange={(e) => setBookForm((p) => ({ ...p, genre: e.target.value }))} className="px-3 py-2 border rounded-lg"><option>Fiction</option><option>Non-Fiction</option><option>Mystery</option><option>Romance</option><option>Science Fiction</option><option>Fantasy</option><option>Biography</option><option>History</option><option>Self-Help</option><option>Business</option><option>Educational</option><option>Children</option><option>Other</option></select><select value={bookForm.language} onChange={(e) => setBookForm((p) => ({ ...p, language: e.target.value }))} className="px-3 py-2 border rounded-lg"><option>English</option><option>Tamil</option><option>Hindi</option><option>Telugu</option><option>Malayalam</option><option>Other</option></select><select value={bookForm.variant} onChange={(e) => setBookForm((p) => ({ ...p, variant: e.target.value }))} className="px-3 py-2 border rounded-lg"><option>Paperback</option><option>Hardcover</option><option>eBook</option></select></div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input ref={frontCoverRef} type="file" accept="image/*" onChange={(e) => setBookFiles((p) => ({ ...p, frontCover: e.target.files?.[0] || null }))} className="text-xs" />
              <input ref={insideViewRef} type="file" accept="image/*" onChange={(e) => setBookFiles((p) => ({ ...p, insideView: e.target.files?.[0] || null }))} className="text-xs" />
              <input ref={backCoverRef} type="file" accept="image/*" onChange={(e) => setBookFiles((p) => ({ ...p, backCover: e.target.files?.[0] || null }))} className="text-xs" />
            </div>
            <BookPreviewPanel bookForm={bookForm} bookFiles={bookFiles} />
            <button className="px-4 py-2.5 rounded-lg bg-slate-900 text-white font-semibold">Create Book</button>
          </form>
        </Card>
        <Card title="Inventory">
          <div className="max-h-[500px] overflow-auto space-y-2">{books.map((b) => <div key={b._id} className="flex items-center justify-between border rounded-lg p-3"><div><p className="font-semibold text-sm">{b.title}</p><p className="text-xs text-gray-500">{b.author} • {fmtINR(b.price)} • stock {b.stock}</p></div><button onClick={() => removeBook(b._id)} className="inline-flex items-center gap-1 px-3 py-1.5 text-xs border border-red-300 text-red-600 rounded-lg"><Trash2 size={12} />Delete</button></div>)}</div>
        </Card>
      </div>}

      {tab === "reviews" && <Card title="Pending / Negative Review Control">
        <div className="space-y-3">{reviews.length === 0 && <p className="text-sm text-gray-500">No pending reviews.</p>}
          {reviews.map((r) => <div key={r._id} className="border rounded-lg p-4"><p className="font-semibold text-sm">{r.book?.title}</p><p className="text-xs text-gray-500 mb-2">By {r.user?.firstName} {r.user?.lastName} • Rating {r.rating}/5</p><p className="text-sm mb-3">{r.comment}</p><div className="flex gap-2"><button onClick={() => reviewAction(r._id, "approve")} className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs">Approve</button><button onClick={() => reviewAction(r._id, "reject")} className="px-3 py-1.5 rounded-lg bg-amber-600 text-white text-xs">Reject</button>{r.rating <= 2 && <button onClick={() => reviewAction(r._id, "delete")} className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs">Delete Negative</button>}</div></div>)}
        </div>
      </Card>}

      {tab === "orders" && <Card title="Order Tracking + Print Bill">
        <div className="space-y-3">{orders.map((o) => <div key={o._id} className="border rounded-lg p-4"><div className="flex flex-col sm:flex-row sm:justify-between gap-3"><div><p className="font-semibold text-sm">{o.orderNumber}</p><p className="text-xs text-gray-500">{o.user?.firstName} {o.user?.lastName} • {o.user?.email}</p><p className="text-xs text-gray-500">{fmtINR(o.totalAmount)} • {new Date(o.createdAt).toLocaleString()}</p></div><div className="flex gap-2"><select value={o.status} onChange={(e) => updateStatus(o._id, e.target.value)} className="px-3 py-2 border rounded-lg text-sm">{STATUS_OPTIONS.map((s) => <option key={s}>{s}</option>)}</select><button onClick={() => printOrder(o)} className="inline-flex items-center gap-1 px-3 py-2 border rounded-lg text-sm"><Printer size={14} />Bill</button></div></div></div>)}</div>
      </Card>}

      {tab === "coupons" && <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Card title="Create Coupon">
          <form onSubmit={createCoupon} className="space-y-3">
            <input required placeholder="Code" value={couponForm.code} onChange={(e) => setCouponForm((p) => ({ ...p, code: e.target.value }))} className="w-full px-3 py-2 border rounded-lg" />
            <div className="grid grid-cols-2 gap-3"><select value={couponForm.discountType} onChange={(e) => setCouponForm((p) => ({ ...p, discountType: e.target.value }))} className="px-3 py-2 border rounded-lg"><option value="percentage">Percentage</option><option value="flat">Flat</option></select><input required type="number" placeholder="Discount" value={couponForm.discountValue} onChange={(e) => setCouponForm((p) => ({ ...p, discountValue: e.target.value }))} className="px-3 py-2 border rounded-lg" /></div>
            <div className="grid grid-cols-2 gap-3"><input required type="date" value={couponForm.validFrom} onChange={(e) => setCouponForm((p) => ({ ...p, validFrom: e.target.value }))} className="px-3 py-2 border rounded-lg" /><input required type="date" value={couponForm.validUntil} onChange={(e) => setCouponForm((p) => ({ ...p, validUntil: e.target.value }))} className="px-3 py-2 border rounded-lg" /></div>
            <button className="px-4 py-2.5 rounded-lg bg-slate-900 text-white font-semibold">Create Coupon</button>
          </form>
        </Card>
        <Card title="Coupon List">
          <div className="space-y-2 max-h-[450px] overflow-auto">{coupons.map((c) => <div key={c._id} className="border rounded-lg p-3"><p className="font-semibold text-sm">{c.code}</p><p className="text-xs text-gray-500">{c.discountType} - {c.discountValue}</p></div>)}</div>
        </Card>
      </div>}
    </div>
  );
};

const Stat = ({ label, value }) => {
  const accent = label === "Revenue"
    ? "from-emerald-400 to-teal-500"
    : label === "Pending"
      ? "from-amber-400 to-orange-500"
      : label === "Delivered"
        ? "from-blue-500 to-indigo-500"
        : "from-rose-500 to-red-500";
  return (
  <div className="relative overflow-hidden rounded-2xl border border-rose-100 dark:border-zinc-800 bg-gradient-to-br from-white to-rose-50/50 dark:from-zinc-900 dark:to-zinc-900 p-4 shadow-sm hover:shadow-md transition-all duration-200 animate-fade-in-up">
    <div className={`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${accent}`} />
    <p className="text-xs uppercase text-gray-500 font-semibold">{label}</p>
    <p className="text-2xl font-black">{value}</p>
  </div>
  );
};

const Card = ({ title, children, badge = null }) => (
  <div className="rounded-2xl border border-rose-100 dark:border-zinc-800 bg-gradient-to-br from-white to-rose-50/40 dark:from-zinc-900 dark:to-zinc-900 p-5 shadow-sm hover:shadow-md transition-all duration-200 animate-pop-in">
    <div className="mb-4 flex items-center justify-between">
      <h3 className="text-lg font-bold">{title}</h3>
      {badge ? (
        <span className="text-[10px] font-bold uppercase tracking-wide bg-amber-100 text-amber-700 px-2 py-1 rounded-full border border-amber-200">
          {badge}
        </span>
      ) : null}
    </div>
    {children}
  </div>
);

const EmptyChartNote = () => (
  <div className="h-[300px] rounded-xl border border-dashed border-gray-300 dark:border-zinc-700 flex items-center justify-center text-sm text-gray-500 dark:text-zinc-400">
    No analytics data available yet.
  </div>
);

const BookPreviewPanel = ({ bookForm, bookFiles }) => {
  const imagePreview = (file) => (file ? URL.createObjectURL(file) : null);
  const front = imagePreview(bookFiles.frontCover);
  const inside = imagePreview(bookFiles.insideView);
  const back = imagePreview(bookFiles.backCover);

  return (
    <div className="rounded-xl border border-gray-200 dark:border-zinc-700 p-3 bg-gray-50 dark:bg-zinc-900/70">
      <p className="text-xs font-semibold text-gray-500 mb-2">Live Preview</p>
      <p className="font-bold text-sm">{bookForm.title || "Book title preview"}</p>
      <p className="text-xs text-gray-500">{bookForm.author || "Author name"} • {bookForm.variant}</p>
      <p className="text-xs text-gray-500 mt-1">{bookForm.genre} • ₹{bookForm.price || 0} • Stock {bookForm.stock || 0}</p>
      <div className="grid grid-cols-3 gap-2 mt-3">
        {[front, inside, back].map((src, idx) => (
          <div key={idx} className="aspect-[3/4] rounded-lg border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 overflow-hidden flex items-center justify-center text-[10px] text-gray-400">
            {src ? <img src={src} alt={`preview-${idx}`} className="w-full h-full object-cover" /> : "No Image"}
          </div>
        ))}
      </div>
    </div>
  );
};
