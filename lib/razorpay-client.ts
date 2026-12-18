export interface RazorpaySuccessResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, cb: (resp: { error?: { description?: string } }) => void) => void;
    };
  }
}

let scriptPromise: Promise<boolean> | null = null;

export function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => {
      scriptPromise = null;
      resolve(false);
    };
    document.body.appendChild(script);
  });

  return scriptPromise;
}

export interface LaunchOnlinePayParams {
  orderId: string;
  reference: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
}

export async function launchRazorpayCheckout(
  params: LaunchOnlinePayParams
): Promise<{ verified: true; paymentId: string; reference: string }> {
  const createRes = await fetch("/api/payments/create-order", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      order_id: params.orderId,
      reference: params.reference,
    }),
  });
  const createData = (await createRes.json()) as {
    key_id?: string;
    razorpay_order_id?: string;
    amount?: number;
    currency?: string;
    error?: string;
    code?: string;
  };

  if (!createRes.ok || !createData.key_id || !createData.razorpay_order_id) {
    const err = new Error(
      createData.error || "Could not initialize online payment."
    ) as Error & { code?: string };
    err.code = createData.code;
    throw err;
  }

  const loaded = await loadRazorpayScript();
  if (!loaded || !window.Razorpay) {
    throw new Error(
      "Could not load the Razorpay Checkout SDK. Please check your internet connection."
    );
  }

  return new Promise((resolve, reject) => {
    const rzp = new window.Razorpay!({
      key: createData.key_id,
      amount: createData.amount,
      currency: createData.currency || "INR",
      name: "HEZLEE",
      description: `Order #${params.reference}`,
      order_id: createData.razorpay_order_id,
      prefill: {
        name: params.customerName,
        email: params.customerEmail,
        contact: params.customerPhone,
      },
      theme: {
        color: "#641477",
      },
      modal: {
        ondismiss: () => {
          reject(
            new Error(
              `Payment window closed before completing payment. Your order #${params.reference} is saved in Order Details — you can pay anytime.`
            )
          );
        },
      },
      handler: async (resp: RazorpaySuccessResponse) => {
        try {
          const verifyRes = await fetch("/api/payments/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              order_id: params.orderId,
              reference: params.reference,
              razorpay_order_id: resp.razorpay_order_id,
              razorpay_payment_id: resp.razorpay_payment_id,
              razorpay_signature: resp.razorpay_signature,
            }),
          });
          const verifyData = (await verifyRes.json()) as {
            verified?: boolean;
            payment_id?: string;
            reference?: string;
            error?: string;
          };
          if (!verifyRes.ok || !verifyData.verified) {
            reject(
              new Error(
                verifyData.error || "Payment verification failed. Contact HEZLEE support."
              )
            );
            return;
          }
          resolve({
            verified: true,
            paymentId: verifyData.payment_id || resp.razorpay_payment_id,
            reference: verifyData.reference || params.reference,
          });
        } catch (err) {
          reject(
            err instanceof Error
              ? err
              : new Error("Unable to verify payment.")
          );
        }
      },
    });

    rzp.on("payment.failed", (evt) => {
      reject(
        new Error(
          evt.error?.description ||
            "Payment failed or was declined. You can retry anytime."
        )
      );
    });

    rzp.open();
  });
}
