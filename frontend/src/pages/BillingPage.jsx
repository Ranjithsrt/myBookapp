import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../utils/api";

export const BillingPage = () => {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get("orderId");
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadOrder = async () => {
      if (!orderId) {
        setError("Order ID is missing.");
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");
      try {
        const response = await api.getOrder(orderId);
        setOrder(response.order);
      } catch (err) {
        setError(err?.message || "Failed to load billing details.");
      } finally {
        setLoading(false);
      }
    };

    loadOrder();
  }, [orderId]);

  if (loading) {
    return <div className="max-w-3xl mx-auto px-4 py-10">Loading bill...</div>;
  }

  if (error || !order) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-10 text-red-600 dark:text-red-300">
        {error || "Unable to load billing details."}
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Invoice / Billing</h1>
          <button
            onClick={() => window.print()}
            className="px-4 py-2 rounded-lg border border-gray-300 dark:border-zinc-700 font-semibold"
          >
            Print Bill
          </button>
        </div>
        <p className="text-sm text-gray-500 mb-4">Order: {order.orderNumber}</p>
        <div className="space-y-2 border border-gray-200 dark:border-zinc-800 rounded-xl p-4">
          {order.items.map((item, idx) => (
            <div key={idx} className="flex justify-between text-sm">
              <span>{item.title} x {item.quantity}</span>
              <span>₹{item.price * item.quantity}</span>
            </div>
          ))}
          <div className="border-t border-gray-200 dark:border-zinc-800 pt-2 mt-2 flex justify-between font-bold">
            <span>Total</span>
            <span>₹{order.totalAmount}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

