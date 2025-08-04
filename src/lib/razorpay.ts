export function openRazorpay(amount: number, email: string, onSuccess: (paymentId: string) => void) {
  if (typeof window === "undefined") return;
  const options = {
    key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
    amount: amount * 100,
    currency: "INR",
    name: "QuickPage Builder",
    description: "Subscription Payment",
    handler: function (response: any) {
      onSuccess(response.razorpay_payment_id);
    },
    prefill: {
      email
    },
    theme: {
      color: "#6366f1"
    }
  } as any;
  const rzp = new (window as any).Razorpay(options);
  rzp.open();
}