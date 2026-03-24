import React from "react";
import { useNavigate } from "react-router-dom";
import { useCartStore } from "../stores/index";
import { api } from "../utils/api";
import { toast } from "../components/Toast";

export const CheckoutPage = () => {
  const navigate = useNavigate();
  const { items, total } = useCartStore();
  const clearCart = useCartStore((state) => state.clearCart);
  const [shippingAddress, setShippingAddress] = React.useState({
    street: "",
    city: "",
    state: "",
    postalCode: "",
    country: "India",
    phoneNumber: "",
  });
  const [paymentMethod, setPaymentMethod] = React.useState("UPI");
  const [loading, setLoading] = React.useState(false);

  const handleAddressChange = (e) => {
    const { name, value } = e.target;
    setShippingAddress({ ...shippingAddress, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const orderData = {
        items: items.map((item) => ({
          bookId: item._id,
          quantity: item.quantity,
        })),
        shippingAddress,
        paymentMethod,
      };

      // Create order
      const orderResponse = await api.createOrder(orderData);

      if (orderResponse.success) {
        toast("Success", "Order placed successfully.", "success");
        clearCart();
        if (paymentMethod === "UPI") {
          navigate(`/payment/${orderResponse.order.id}`);
        } else {
          navigate("/order-confirmation", {
            state: { orderId: orderResponse.order.id },
          });
        }
      } else {
        toast("Error", "Failed to place order. Please try again.", "error");
      }
    } catch (error) {
      toast(
        "Error",
        error?.message || "Checkout failed. Please verify details and try again.",
        "error",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold mb-8 pb-6 border-b border-gray-200 dark:border-zinc-700">
        Checkout
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form */}
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Shipping Address */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg">
              <h2 className="text-xl font-bold mb-4">Shipping Address</h2>

              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium mb-2">
                    Street
                  </label>
                  <input
                    type="text"
                    name="street"
                    value={shippingAddress.street}
                    onChange={handleAddressChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">City</label>
                  <input
                    type="text"
                    name="city"
                    value={shippingAddress.city}
                    onChange={handleAddressChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    State
                  </label>
                  <input
                    type="text"
                    name="state"
                    value={shippingAddress.state}
                    onChange={handleAddressChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Postal Code
                  </label>
                  <input
                    type="text"
                    name="postalCode"
                    value={shippingAddress.postalCode}
                    onChange={handleAddressChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-sm font-medium mb-2">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    name="phoneNumber"
                    value={shippingAddress.phoneNumber}
                    onChange={handleAddressChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
                  />
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div className="bg-white/80 dark:bg-zinc-900/70 backdrop-blur-md p-6 rounded-3xl border border-white/40 dark:border-zinc-700/60 shadow-xl lg:shadow-2xl">
              <h2 className="text-xl font-bold mb-6 pb-4 border-b border-gray-200/60 dark:border-zinc-700 bg-gradient-to-r from-gray-900/30 via-rose-500/30 to-blue-500/20 -webkit-background-clip-text bg-clip-text text-transparent relative after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-24 after:h-[3px] after:bg-gradient-to-r after:from-rose-500 via-pink-500 to-blue-500 after:rounded-full after:shadow-lg">
                Payment Methods
              </h2>

              <div className="grid grid-cols-1 gap-4">
                {[
                  { id: "UPI", name: "UPI / QR", icon: "💳" },
                  { id: "Credit Card", name: "Credit Card", icon: "🪙" },
                  { id: "Debit Card", name: "Debit Card", icon: "💳" },
                  { id: "Net Banking", name: "Net Banking", icon: "🏦" },
                  { id: "Wallet", name: "Digital Wallet", icon: "👛" },
                ].map((method) => (
                  <label
                    key={method.id}
                    className={`flex items-center p-5 border-2 rounded-2xl cursor-pointer hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 group hover:border-rose-400 hover:bg-gradient-to-r hover:from-rose-50/80 hover:to-pink-50/50 dark:hover:from-rose-500/10 dark:hover:to-pink-500/10 dark:hover:border-rose-400 bg-white/90 dark:bg-zinc-800/70 backdrop-blur-md shadow-lg border-gray-200/50 dark:border-zinc-700/50 ${
                      paymentMethod === method.id
                        ? "ring-4 ring-rose-500/30 shadow-rose-500/20 border-rose-400 bg-gradient-to-r from-rose-100/70 to-pink-100/70 dark:from-rose-500/20 dark:to-pink-500/20 shadow-2xl scale-[1.02]"
                        : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={method.id}
                      checked={paymentMethod === method.id}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="mr-4 w-6 h-6 text-rose-500 border-2 border-gray-300 dark:border-zinc-600 focus:ring-4 focus:ring-rose-400/50 rounded-xl shadow-md"
                    />
                    <div className="flex items-center gap-4 min-w-0 flex-1">
                      <span className="text-3xl flex-shrink-0">
                        {method.icon}
                      </span>
                      <div>
                        <span className="block font-bold text-lg text-gray-900 dark:text-white group-hover:text-rose-600 dark:group-hover:text-rose-400 truncate">
                          {method.name}
                        </span>
                        <span
                          className={`inline-block mt-1 px-2 py-0.5 rounded-full text-xs font-semibold ${
                            paymentMethod === method.id
                              ? "bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-200"
                              : "bg-gray-100 text-gray-600 dark:bg-zinc-700 dark:text-zinc-300"
                          }`}
                        >
                          {paymentMethod === method.id ? "Selected" : "Secure"}
                        </span>
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-dark-bg dark:bg-light-bg text-light-bg dark:text-dark-bg py-3 rounded-lg font-bold hover:opacity-90 disabled:opacity-50"
            >
              {loading ? "Processing..." : "Place Order"}
            </button>
          </form>
        </div>

        {/* Order Summary */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg h-fit sticky top-24">
          <h2 className="text-xl font-bold mb-6">Order Summary</h2>

          <div className="space-y-3 mb-4 pb-4 border-b border-gray-200 dark:border-gray-700">
            {items.map((item) => (
              <div key={item._id} className="flex justify-between text-sm">
                <span>{item.title}</span>
                <span>₹{item.price * item.quantity}</span>
              </div>
            ))}
          </div>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Subtotal</span>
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

          <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700 flex justify-between font-bold text-lg">
            <span>Total</span>
            <span>₹{total + Math.round(total * 0.18)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
