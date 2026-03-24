import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../utils/api";

export const PaymentPage = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [order, setOrder] = useState(null);
  const [qrCode, setQrCode] = useState("");
  const [upi, setUpi] = useState("");
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    const loadPaymentDetails = async () => {
      setLoading(true);
      setError("");
      try {
        const orderRes = await api.getOrder(orderId);
        const fetchedOrder = orderRes.order;
        setOrder(fetchedOrder);

        const qrRes = await api.generateUPIQR({
          amount: fetchedOrder.totalAmount,
          orderId: fetchedOrder.orderNumber || fetchedOrder._id,
        });
        setQrCode(qrRes.qrCode);
        setUpi(qrRes.upi);
      } catch (err) {
        setError(
          err?.message || "Unable to load payment details. Please try again.",
        );
      } finally {
        setLoading(false);
      }
    };

    if (orderId) {
      loadPaymentDetails();
    }
  }, [orderId]);

  const handleVerify = async () => {
    setVerifying(true);
    setError("");
    try {
      const transactionId = `tx_${Date.now()}`;
      await api.verifyPayment({
        transactionId,
        paymentId: `pay_${Date.now()}`,
        signature: "simulated-signature",
      });
      navigate(`/order-confirmation?orderId=${order?._id || orderId}`);
    } catch (err) {
      setError(err?.message || "Payment verification failed. Please retry.");
    } finally {
      setVerifying(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-10">
        <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-2xl p-6">
          Loading payment details...
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-2xl p-6 sm:p-8">
        <h1 className="text-2xl font-bold mb-1">UPI QR Payment</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
          Order: {order?.orderNumber || order?._id || orderId}
        </p>

        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 text-red-700 px-4 py-3 text-sm">
            {error}
          </div>
        )}

        <div className="mb-6">
          <p className="text-sm text-gray-500 dark:text-gray-400">Amount</p>
          <p className="text-3xl font-extrabold">
            ₹{order?.totalAmount?.toLocaleString?.() || order?.totalAmount}
          </p>
        </div>

        {qrCode && (
          <div className="mb-6 flex flex-col items-center">
            <img
              src={qrCode}
              alt="UPI QR Code"
              className="w-56 h-56 rounded-xl border border-gray-200 dark:border-zinc-700"
            />
            <p className="text-xs text-gray-400 mt-3 break-all text-center">
              {upi}
            </p>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={handleVerify}
            disabled={verifying}
            className="flex-1 px-4 py-3 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-semibold hover:opacity-90 disabled:opacity-60"
          >
            {verifying ? "Verifying..." : "I Have Completed Payment"}
          </button>
          <button
            onClick={() => navigate("/orders")}
            className="flex-1 px-4 py-3 rounded-xl border border-gray-300 dark:border-zinc-700 font-semibold"
          >
            View Orders
          </button>
        </div>
      </div>
    </div>
  );
};

