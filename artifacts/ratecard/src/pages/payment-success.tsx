import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { CheckCircle, Loader2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

type Status = "loading" | "success" | "error";

export default function PaymentSuccess() {
  const [, setLocation] = useLocation();
  const [status, setStatus] = useState<Status>("loading");
  const [type, setType] = useState<"payment" | "subscription" | null>(null);
  const [customerEmail, setCustomerEmail] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sessionId = params.get("session_id");
    const paymentType = params.get("type");

    if (!sessionId) {
      setStatus("error");
      return;
    }

    const base = import.meta.env.BASE_URL.replace(/\/$/, "");
    fetch(`${base}/api/payments/verify-session?sessionId=${encodeURIComponent(sessionId)}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.success) {
          setStatus("success");
          setType(paymentType === "subscription" ? "subscription" : "payment");
          setCustomerEmail(data.customerEmail ?? null);

          if (paymentType === "subscription") {
            const expiry = Date.now() + 30 * 24 * 60 * 60 * 1000;
            localStorage.setItem("rc_pro", JSON.stringify({ active: true, expiry, email: data.customerEmail }));
          }
        } else {
          setStatus("error");
        }
      })
      .catch(() => setStatus("error"));
  }, []);

  if (status === "loading") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <p className="text-muted-foreground">Confirming your payment…</p>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="max-w-md mx-auto mt-20 text-center space-y-6">
        <XCircle className="w-16 h-16 text-destructive mx-auto" />
        <h1 className="text-2xl font-bold">Payment Verification Failed</h1>
        <p className="text-muted-foreground">We couldn't verify your payment. If you were charged, please contact support.</p>
        <Button onClick={() => setLocation("/")}>Back to Home</Button>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto mt-20 space-y-8 animate-in fade-in duration-500">
      <div className="text-center space-y-4">
        <CheckCircle className="w-16 h-16 text-green-500 mx-auto" />
        <h1 className="text-3xl font-black tracking-tight">
          {type === "subscription" ? "Welcome to Pro!" : "Payment Received!"}
        </h1>
        <p className="text-muted-foreground">
          {type === "subscription"
            ? "Your RateCard Pro subscription is now active. You now have access to unlimited AI proposals, PDF exports, and payment collection."
            : "The payment has been successfully processed and the proposal has been marked as paid."}
        </p>
        {customerEmail && (
          <p className="text-sm text-muted-foreground">A receipt has been sent to <strong>{customerEmail}</strong>.</p>
        )}
      </div>

      <Card className="border-green-200 bg-green-50">
        <CardContent className="p-6 space-y-3">
          {type === "subscription" ? (
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500" /> Unlimited AI proposal generation</li>
              <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500" /> PDF export on all proposals</li>
              <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-500" /> Client payment collection</li>
            </ul>
          ) : (
            <p className="text-sm text-green-800">The proposal's payment status has been updated. You can view this in your proposals dashboard.</p>
          )}
        </CardContent>
      </Card>

      <div className="flex gap-3 justify-center">
        <Button onClick={() => setLocation("/")}>
          {type === "subscription" ? "Start Creating Proposals" : "Back to Dashboard"}
        </Button>
      </div>
    </div>
  );
}
