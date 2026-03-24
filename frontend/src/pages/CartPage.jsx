import React from "react";
import { useNavigate } from "react-router-dom";
import { useCartStore } from "../stores/index";
import { Trash2 } from "lucide-react";

export const CartPage = () => {
  const navigate = useNavigate();
  const { items, total, removeItem, updateQuantity } = useCartStore();

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold mb-6">Shopping Cart</h1>
        <div className="text-center py-12">
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Your cart is empty
          </p>
          <button
            onClick={() => navigate("/")}
            className="bg-dark-bg dark:bg-light-bg text-light-bg dark:text-dark-bg px-6 py-2 rounded-lg"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold mb-8">Shopping Cart</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Items */}
        <div className="lg:col-span-2">
          <div className="space-y-4">
            {items.map((item) => (
              <div
                key={item._id}
                className="bg-white dark:bg-gray-800 p-4 rounded-lg flex gap-4"
              >
                {/* Image */}
                <div className="w-20 h-28 bg-gray-200 dark:bg-gray-700 rounded flex-shrink-0">
                  {item.images?.frontCover && (
                    <img
                      src={item.images.frontCover}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>

                {/* Details */}
                <div className="flex-1">
                  <h3 className="font-semibold mb-1">{item.title}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                    {item.author}
                  </p>
                  <p className="font-bold">₹{item.price}</p>
                </div>

                {/* Quantity */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => updateQuantity(item._id, item.quantity - 1)}
                    className="px-2 py-1 border rounded"
                  >
                    −
                  </button>
                  <span className="w-8 text-center">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item._id, item.quantity + 1)}
                    className="px-2 py-1 border rounded"
                  >
                    +
                  </button>
                </div>

                {/* Total */}
                <div className="text-right">
                  <p className="font-bold">₹{item.price * item.quantity}</p>
                  <button
                    onClick={() => removeItem(item._id)}
                    className="text-red-500 hover:text-red-700 mt-2"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Order Summary */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg h-fit sticky top-24">
          <h2 className="text-xl font-bold mb-4">Order Summary</h2>

          <div className="space-y-2 mb-4 border-b pb-4">
            <div className="flex justify-between">
              <span>Subtotal ({items.length} items)</span>
              <span>₹{total}</span>
            </div>
            <div className="flex justify-between">
              <span>Shipping</span>
              <span>Free</span>
            </div>
            <div className="flex justify-between">
              <span>Tax</span>
              <span>₹{Math.round(total * 0.18)}</span>
            </div>
          </div>

          <div className="flex justify-between font-bold text-lg mb-6">
            <span>Total</span>
            <span>₹{total + Math.round(total * 0.18)}</span>
          </div>

          <button
            onClick={() => navigate("/checkout")}
            className="w-full bg-dark-bg dark:bg-light-bg text-light-bg dark:text-dark-bg py-3 rounded-lg font-medium hover:opacity-90"
          >
            Proceed to Checkout
          </button>

          <button
            onClick={() => navigate("/")}
            className="w-full mt-2 bg-gray-200 dark:bg-gray-700 py-3 rounded-lg font-medium hover:bg-gray-300 dark:hover:bg-gray-600"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    </div>
  );
};
