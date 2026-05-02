import { useState } from "react";
import { useCreateSubscriptionCheckout } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, Loader2, Zap } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { isProUser } from "@/lib/pro-status";

export default function Upgrade() {
  const { toast } = useToast();
  const createSubscription = useCreateSubscriptionCheckout();
  const isPro = isProUser();

  const handleUpgrade = () => {
    createSubscription.mutate(undefined, {
      onSuccess: (res) => {
        window.location.href = res.url;
      },
      onError: (err: any) => {
        toast({
          title: "Error",
          description: err?.message ?? "Failed to start subscription. Check your Stripe keys.",
          variant: "destructive",
        });
      },
    });
  };

  if (isPro) {
    return (
      <div className="max-w-xl mx-auto mt-20 text-center space-y-6 animate-in fade-in duration-500">
        <CheckCircle className="w-16 h-16 text-green-500 mx-auto" />
        <h1 className="text-3xl font-black">You're on Pro</h1>
        <p className="text-muted-foreground">You have full access to AI proposal generation, PDF exports, and payment collection.</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto py-16 space-y-10 animate-in fade-in duration-500">
      <div className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 bg-primary/10 text-primary text-sm font-bold px-4 py-2 rounded-full">
          <Zap className="w-4 h-4" /> RateCard Pro
        </div>
        <h1 className="text-4xl font-black tracking-tight">Unlock the full toolkit</h1>
        <p className="text-muted-foreground text-lg">Everything you need to win clients and get paid professionally.</p>
      </div>

      <Card className="border-primary/30 shadow-lg">
        <CardHeader className="bg-primary/5 border-b border-primary/10 rounded-t-xl">
          <div className="flex justify-between items-center">
            <CardTitle className="text-2xl font-black">Pro Plan</CardTitle>
            <div className="text-right">
              <div className="text-3xl font-black">$9<span className="text-base font-medium text-muted-foreground">/mo</span></div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-8 space-y-8">
          <ul className="space-y-4">
            {[
              ["Unlimited AI Proposal Generation", "Draft professional intros and terms instantly with Claude AI"],
              ["PDF Export", "Download and send polished PDF proposals to clients"],
              ["Client Payment Collection", "Add a 'Pay Now' button to proposals — accept deposits via Stripe"],
              ["Rate History & Stats", "Track your market positioning over time"],
              ["Public Proposal Links", "Share professional proposal URLs with clients"],
            ].map(([title, desc]) => (
              <li key={title} className="flex gap-3">
                <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 shrink-0" />
                <div>
                  <div className="font-semibold">{title}</div>
                  <div className="text-sm text-muted-foreground">{desc}</div>
                </div>
              </li>
            ))}
          </ul>

          <Button
            size="lg"
            className="w-full h-12 text-base font-bold gap-2"
            onClick={handleUpgrade}
            disabled={createSubscription.isPending}
          >
            {createSubscription.isPending ? (
              <><Loader2 className="w-5 h-5 animate-spin" /> Redirecting to Checkout…</>
            ) : (
              <><Zap className="w-5 h-5" /> Start Pro — $9/month</>
            )}
          </Button>
          <p className="text-center text-xs text-muted-foreground">Powered by Stripe. Cancel anytime.</p>
        </CardContent>
      </Card>
    </div>
  );
}
