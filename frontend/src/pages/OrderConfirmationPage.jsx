import React from "react";
import { Link, useLocation } from "react-router-dom";

export const OrderConfirmationPage = () => {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const orderIdFromQuery = params.get("orderId");
  const orderIdFromState = location.state?.orderId;
  const orderId = orderIdFromQuery || orderIdFromState || "N/A";

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-2xl p-8 text-center">
        <div className="text-4xl mb-3">✅</div>
        <h1 className="text-2xl font-bold mb-2">Order Confirmed</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
          Thank you for shopping with MyBook Store.
        </p>

        <div className="rounded-lg bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 px-4 py-3 mb-6">
          <p className="text-xs uppercase tracking-wide text-gray-500">
            Order ID
          </p>
          <p className="font-semibold break-all">{orderId}</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            to="/orders"
            className="px-4 py-2.5 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-semibold"
          >
            View My Orders
          </Link>
          <Link
            to="/"
            className="px-4 py-2.5 rounded-xl border border-gray-300 dark:border-zinc-700 font-semibold"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
};

