import { useParams, useLocation } from "wouter";
import { useGetProposalByShareToken, getGetProposalByShareTokenQueryKey, useCreateCheckoutSession } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CreditCard, CheckCircle, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function ProposalView() {
  const params = useParams();
  const token = params.id!;
  const { toast } = useToast();
  
  const { data: proposal, isLoading, error } = useGetProposalByShareToken(token, {
    query: { enabled: !!token, queryKey: getGetProposalByShareTokenQueryKey(token) }
  });

  const createCheckout = useCreateCheckoutSession();

  const handlePayNow = () => {
    if (!proposal?.id) return;
    createCheckout.mutate(
      { data: { proposalId: proposal.id } },
      {
        onSuccess: (res) => {
          window.location.href = res.url;
        },
        onError: (err: any) => {
          toast({
            title: "Payment error",
            description: err?.message ?? "Could not start payment session.",
            variant: "destructive",
          });
        },
      }
    );
  };

  if (isLoading) return <div className="p-8 text-center">Loading proposal...</div>;
  if (error || !proposal) return <div className="p-8 text-center text-destructive">Proposal not found or unauthorized.</div>;

  const rates = proposal.rates as { hourlyLow: number; hourlyMid: number; hourlyHigh: number };
  const paymentAmount = proposal.paymentAmount ? parseFloat(proposal.paymentAmount) : null;
  const isPaid = proposal.paymentStatus === "paid";

  return (
    <div className="max-w-4xl mx-auto space-y-12 py-12 animate-in fade-in duration-700">
      <div className="text-center space-y-4">
        <div className="text-sm font-bold tracking-widest text-primary uppercase">Proposal</div>
        <h1 className="text-5xl font-black tracking-tight">{proposal.projectTitle}</h1>
        <p className="text-xl text-muted-foreground">Prepared for {proposal.clientName}</p>
      </div>

      {proposal.introParagraph && (
        <Card className="border-none shadow-none bg-accent/20">
          <CardContent className="p-8 text-lg leading-relaxed">
            {proposal.introParagraph}
          </CardContent>
        </Card>
      )}

      {proposal.deliverables && proposal.deliverables.length > 0 && (
        <div className="space-y-6">
          <h2 className="text-2xl font-bold border-b pb-2">Scope of Work</h2>
          <div className="grid gap-4">
            {(proposal.deliverables as any[]).map((del: any) => (
              <div key={del.id} className="flex justify-between items-center p-4 border rounded-lg bg-card shadow-sm">
                <div className="font-medium text-lg">{del.name}</div>
                <div className="text-right text-sm text-muted-foreground">
                  <div>{del.estimatedHours} Hours</div>
                  <div>{del.revisionRounds} Revisions</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-6">
        <h2 className="text-2xl font-bold border-b pb-2">Pricing Options</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="border-border">
            <CardHeader className="text-center pb-2">
              <CardTitle className="text-muted-foreground uppercase text-xs tracking-widest">Base</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <div className="text-3xl font-bold">${rates.hourlyLow}/hr</div>
            </CardContent>
          </Card>
          <Card className="border-primary bg-primary/5 shadow-md">
            <CardHeader className="text-center pb-2">
              <CardTitle className="text-primary uppercase text-xs tracking-widest">Recommended</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <div className="text-4xl font-black text-primary">${rates.hourlyMid}/hr</div>
            </CardContent>
          </Card>
          <Card className="border-border">
            <CardHeader className="text-center pb-2">
              <CardTitle className="text-muted-foreground uppercase text-xs tracking-widest">Premium</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <div className="text-3xl font-bold">${rates.hourlyHigh}/hr</div>
            </CardContent>
          </Card>
        </div>
      </div>

      {paymentAmount && paymentAmount > 0 && (
        <div className="border rounded-2xl p-8 space-y-6 bg-card shadow-sm">
          <h2 className="text-2xl font-bold">Project Deposit</h2>
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-1">
              <div className="text-4xl font-black">${paymentAmount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
              <div className="text-sm text-muted-foreground">Required to begin the project</div>
            </div>
            {isPaid ? (
              <div className="flex items-center gap-2 text-green-600 bg-green-50 border border-green-200 px-6 py-3 rounded-xl font-semibold">
                <CheckCircle className="w-5 h-5" />
                Payment Received
              </div>
            ) : (
              <Button
                size="lg"
                className="gap-2 px-8 text-base font-bold h-12"
                onClick={handlePayNow}
                disabled={createCheckout.isPending}
              >
                {createCheckout.isPending ? (
                  <><Loader2 className="w-5 h-5 animate-spin" /> Processing…</>
                ) : (
                  <><CreditCard className="w-5 h-5" /> Pay Now</>
                )}
              </Button>
            )}
          </div>
        </div>
      )}

      {proposal.termsSection && (
        <div className="space-y-6 pt-8 border-t">
          <h2 className="text-2xl font-bold">Terms</h2>
          <div className="text-muted-foreground whitespace-pre-wrap text-sm leading-relaxed">
            {proposal.termsSection}
          </div>
        </div>
      )}
    </div>
  );
}
