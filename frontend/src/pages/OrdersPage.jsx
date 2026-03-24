import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../utils/api";
import { LoadingSpinner, EmptyState } from "../components/Loading";
import { toast } from "../components/Toast";

export const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        setError("");
        const status = filter === "all" ? undefined : filter;
        const response = await api.getMyOrders({ status });
        setOrders(response.orders);
      } catch (error) {
        const message =
          error?.message || "Unable to load orders. Please try again.";
        setError(message);
        toast("Error", message, "error");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [filter]);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">My Orders</h1>

      {/* Filter Buttons */}
      <div className="flex gap-2 mb-6">
        {[
          "all",
          "Pending",
          "Confirmed",
          "Shipped",
          "Delivered",
          "Cancelled",
        ].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-4 py-2 rounded-lg font-medium ${
              filter === status
                ? "bg-dark-bg dark:bg-light-bg text-light-bg dark:text-dark-bg"
                : "bg-gray-200 dark:bg-gray-800"
            }`}
          >
            {status === "all" ? "All Orders" : status}
          </button>
        ))}
      </div>

      {orders.length === 0 ? (
        <EmptyState
          icon="📦"
          title={error ? "Could not load orders" : "No orders"}
          description={
            error
              ? "Please refresh or check your connection."
              : "You haven't placed any orders yet"
          }
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order._id}
              className="bg-white dark:bg-gray-800 p-6 rounded-lg"
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-semibold text-lg">
                    Order {order.orderNumber}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-sm font-medium ${
                    order.status === "Delivered"
                      ? "bg-green-100 text-green-800"
                      : order.status === "Shipped"
                        ? "bg-blue-100 text-blue-800"
                        : order.status === "Pending"
                          ? "bg-yellow-100 text-yellow-800"
                          : "bg-red-100 text-red-800"
                  }`}
                >
                  {order.status}
                </span>
              </div>

              {/* Items */}
              <div className="mb-4 pb-4 border-b border-gray-200 dark:border-gray-700">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-sm mb-2">
                    <span>
                      {item.title} x{item.quantity}
                    </span>
                    <span>₹{item.price * item.quantity}</span>
                  </div>
                ))}
              </div>

              <div className="flex justify-between">
                <span className="font-semibold">Total:</span>
                <span className="font-bold">₹{order.totalAmount}</span>
              </div>
              <div className="mt-3">
                <Link
                  to={`/billing?orderId=${order._id}`}
                  className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  View / Print Bill
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
