export const PrintPage = () => {
  const printNow = () => window.print()
  return (
    <div className="mx-auto max-w-4xl rounded-xl border p-6 print:border-0 print:p-0">
      <div className="mb-4 flex items-start justify-between"><h1 className="text-2xl font-bold">Invoice</h1><p className="text-sm">#{Date.now()}</p></div>
      <div className="grid grid-cols-2 gap-4 text-sm"><div><p className="font-semibold">Billing From</p><p>BookStore Pvt Ltd</p><p>Chennai, India</p></div><div><p className="font-semibold">Billing To</p><p>Customer Name</p><p>Customer Address</p></div></div>
      <table className="mt-6 w-full text-sm"><thead><tr className="border-b"><th className="py-2 text-left">#</th><th className="text-left">Book</th><th className="text-left">Variant</th><th className="text-left">Qty</th><th className="text-left">Unit</th><th className="text-left">Total</th></tr></thead><tbody><tr className="border-b"><td className="py-2">1</td><td>Atomic Habits</td><td>Paperback</td><td>1</td><td>INR 499</td><td>INR 499</td></tr></tbody></table>
      <div className="mt-4 ml-auto w-full max-w-xs text-sm"><p className="flex justify-between"><span>Subtotal</span><span>INR 499</span></p><p className="flex justify-between"><span>Discount</span><span>INR 0</span></p><p className="flex justify-between"><span>Tax</span><span>INR 90</span></p><p className="flex justify-between font-semibold"><span>Grand Total</span><span>INR 589</span></p></div>
      <p className="mt-6 text-sm">Payment: UPI • Transaction ID: TXN-123456</p>
      <p className="text-xs text-black/60 dark:text-white/60">Thank you for shopping with us. Returns allowed within 7 days.</p>
      <div className="mt-4 flex gap-2 print:hidden"><button onClick={printNow} className="rounded-md bg-black px-4 py-2 text-white">Print</button><button className="rounded-md border px-4 py-2">Download PDF</button></div>
    </div>
  )
}
