import { useParams, useLocation } from "wouter";
import { 
  useGetProposal, 
  useCreateProposal, 
  useUpdateProposal, 
  getGetProposalQueryKey,
  useGenerateProposalContent
} from "@workspace/api-client-react";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { CALCULATE_RATES } from "@/lib/rate-logic";
import { jsPDF } from "jspdf";
import { RefreshCw, FileText, Share2, Save, Plus, Trash2, DollarSign, Zap } from "lucide-react";
import { isProUser } from "@/lib/pro-status";

export default function ProposalForm() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const isNew = !params.id || params.id === "new";
  const id = isNew ? "" : params.id!;
  
  const { data: proposal, isLoading } = useGetProposal(id, { query: { enabled: !isNew, queryKey: getGetProposalQueryKey(id) } });
  const createProposal = useCreateProposal();
  const updateProposal = useUpdateProposal();
  const generateContent = useGenerateProposalContent();

  const [clientName, setClientName] = useState("");
  const [projectTitle, setProjectTitle] = useState("");
  const [niche, setNiche] = useState("dev");
  const [experienceRange, setExperienceRange] = useState("3-5");
  const [market, setMarket] = useState("US");
  const [projectType, setProjectType] = useState("project");
  
  const [deliverables, setDeliverables] = useState<any[]>([]);
  const [introParagraph, setIntroParagraph] = useState("");
  const [termsSection, setTermsSection] = useState("");
  const [paymentAmount, setPaymentAmount] = useState("");

  const isPro = isProUser();

  // Extract query params for prefilling if new
  useEffect(() => {
    if (isNew) {
      const urlParams = new URLSearchParams(window.location.search);
      if (urlParams.get('niche')) setNiche(urlParams.get('niche')!);
      if (urlParams.get('exp')) setExperienceRange(urlParams.get('exp')!);
      if (urlParams.get('market')) setMarket(urlParams.get('market')!);
      if (urlParams.get('type')) setProjectType(urlParams.get('type')!);
    }
  }, [isNew]);

  useEffect(() => {
    if (proposal && !isNew) {
      setClientName(proposal.clientName);
      setProjectTitle(proposal.projectTitle);
      setNiche(proposal.niche);
      setExperienceRange(proposal.experienceRange);
      setMarket(proposal.market);
      setProjectType(proposal.projectType);
      setDeliverables((proposal.deliverables as any[]) || []);
      setIntroParagraph(proposal.introParagraph || "");
      setTermsSection(proposal.termsSection || "");
      setPaymentAmount(proposal.paymentAmount ?? "");
    }
  }, [proposal, isNew]);

  const handleSave = () => {
    const rates = CALCULATE_RATES(niche, experienceRange, market);
    const data = {
      clientName, projectTitle, niche, experienceRange, market, projectType,
      deliverables, introParagraph, termsSection, rates,
      paymentAmount: paymentAmount || null,
    };

    if (isNew) {
      createProposal.mutate({ data }, {
        onSuccess: (res) => {
          toast({ title: "Proposal created", description: "Your proposal has been saved successfully." });
          setLocation(`/proposal/${res.id}`);
        }
      });
    } else {
      updateProposal.mutate({ id, data }, {
        onSuccess: () => {
          toast({ title: "Proposal updated", description: "Your changes have been saved." });
        }
      });
    }
  };

  const handleShare = () => {
    if (proposal?.shareToken) {
      const url = `${window.location.origin}/proposal/${proposal.shareToken}/view`;
      navigator.clipboard.writeText(url);
      toast({ title: "Link copied", description: "Public share link copied to clipboard." });
    } else {
      handleSave();
      toast({ title: "Save first", description: "Please wait for the proposal to save, then try sharing again." });
    }
  };

  const handleGenerateAI = () => {
    if (!clientName || !projectTitle || deliverables.length === 0) {
      toast({ title: "Missing details", description: "Add client name, project title, and at least one deliverable to generate content.", variant: "destructive" });
      return;
    }
    
    const rates = CALCULATE_RATES(niche, experienceRange, market);
    generateContent.mutate({
      data: {
        clientName,
        projectTitle,
        deliverables,
        niche,
        experienceRange,
        market,
        projectType: (projectType as "hourly" | "fixed" | "retainer") || "fixed",
        rates,
      }
    }, {
      onSuccess: (res) => {
        if (res.introParagraph) setIntroParagraph(res.introParagraph);
        if (res.termsSection) setTermsSection(res.termsSection);
        toast({ title: "AI Generation Complete", description: "Proposal content has been drafted." });
      }
    });
  };

  const exportPDF = () => {
    try {
      const doc = new jsPDF();
      const rates = CALCULATE_RATES(niche, experienceRange, market);
      
      doc.setFontSize(24);
      doc.text("Proposal", 20, 30);
      
      doc.setFontSize(16);
      doc.text(projectTitle || "Project Proposal", 20, 45);
      
      doc.setFontSize(12);
      doc.text(`Prepared for: ${clientName || "Client"}`, 20, 55);
      doc.text(`Date: ${new Date().toLocaleDateString()}`, 20, 62);
      
      doc.setFontSize(11);
      const splitIntro = doc.splitTextToSize(introParagraph || "", 170);
      doc.text(splitIntro, 20, 80);
      
      let yPos = 80 + (splitIntro.length * 6) + 15;
      
      doc.setFontSize(14);
      doc.text("Scope of Work", 20, yPos);
      yPos += 10;
      
      doc.setFontSize(11);
      deliverables.forEach(d => {
        doc.text(`• ${d.name} (${d.estimatedHours}h, ${d.revisionRounds} revisions)`, 25, yPos);
        yPos += 7;
      });
      
      yPos += 10;
      doc.setFontSize(14);
      doc.text("Investment", 20, yPos);
      yPos += 10;
      
      doc.setFontSize(11);
      doc.text(`Recommended Rate: $${rates.hourlyMid}/hr`, 25, yPos);
      yPos += 7;
      doc.text(`Estimated Total: $${rates.hourlyMid * deliverables.reduce((acc, d) => acc + d.estimatedHours, 0)}`, 25, yPos);
      
      doc.save(`Proposal-${clientName?.replace(/\s+/g, '-') || 'Draft'}.pdf`);
      toast({ title: "PDF Exported", description: "Your proposal has been downloaded." });
    } catch (e) {
      toast({ title: "Export Failed", description: "Failed to generate PDF. Make sure jspdf is installed.", variant: "destructive" });
    }
  };

  const addDeliverable = () => {
    setDeliverables([...deliverables, { id: crypto.randomUUID(), name: "", estimatedHours: 0, revisionRounds: 0 }]);
  };

  const removeDeliverable = (idToRemove: string) => {
    setDeliverables(deliverables.filter(d => d.id !== idToRemove));
  };

  if (isLoading && !isNew) return <div className="p-12 text-center text-muted-foreground animate-pulse">Loading proposal...</div>;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b pb-6">
        <div>
          <h1 className="text-3xl font-black tracking-tight">{isNew ? "Draft New Proposal" : "Edit Proposal"}</h1>
          <p className="text-muted-foreground">Define scope and generate professional copy.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" className="gap-2" onClick={handleSave} disabled={createProposal.isPending || updateProposal.isPending}>
            <Save className="w-4 h-4" /> Save Draft
          </Button>
          {!isNew && (
            <>
              {isPro ? (
                <Button variant="secondary" className="gap-2 bg-primary/10 text-primary hover:bg-primary/20" onClick={exportPDF}>
                  <FileText className="w-4 h-4" /> PDF
                </Button>
              ) : (
                <Button variant="outline" className="gap-2 text-muted-foreground" onClick={() => window.location.href = "/upgrade"}>
                  <Zap className="w-4 h-4" /> PDF (Pro)
                </Button>
              )}
              <Button className="gap-2" onClick={handleShare}>
                <Share2 className="w-4 h-4" /> Share Link
              </Button>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4 space-y-6">
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="text-lg">Client Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-bold text-muted-foreground">Client Name</label>
                <Input value={clientName} onChange={e => setClientName(e.target.value)} placeholder="Acme Corp" className="font-medium" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-muted-foreground">Project Title</label>
                <Input value={projectTitle} onChange={e => setProjectTitle(e.target.value)} placeholder="Website Redesign" className="font-medium" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardHeader className="flex flex-row justify-between items-center space-y-0">
              <CardTitle className="text-lg">Deliverables</CardTitle>
              <Button size="icon" variant="ghost" className="h-8 w-8 text-primary" onClick={addDeliverable}>
                <Plus className="w-5 h-5" />
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {deliverables.length === 0 && (
                <div className="text-center p-6 border border-dashed rounded-lg text-sm text-muted-foreground">
                  No deliverables added yet.<br/>Click + to add scope.
                </div>
              )}
              {deliverables.map((del, i) => (
                <div key={del.id} className="p-4 border rounded-lg bg-card space-y-3 relative group">
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="absolute top-2 right-2 h-6 w-6 opacity-0 group-hover:opacity-100 text-destructive transition-opacity"
                    onClick={() => removeDeliverable(del.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-muted-foreground">Name</label>
                    <Input value={del.name} onChange={e => {
                      const newDel = [...deliverables];
                      newDel[i].name = e.target.value;
                      setDeliverables(newDel);
                    }} placeholder="Homepage Design" className="h-8" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-muted-foreground">Hours</label>
                      <Input type="number" value={del.estimatedHours || ""} onChange={e => {
                        const newDel = [...deliverables];
                        newDel[i].estimatedHours = parseInt(e.target.value) || 0;
                        setDeliverables(newDel);
                      }} className="h-8" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-muted-foreground">Revisions</label>
                      <Input type="number" value={del.revisionRounds || ""} onChange={e => {
                        const newDel = [...deliverables];
                        newDel[i].revisionRounds = parseInt(e.target.value) || 0;
                        setDeliverables(newDel);
                      }} className="h-8" />
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-8 space-y-6">
          <Card className="border-primary/20 shadow-md">
            <CardHeader className="flex flex-row justify-between items-center bg-muted/30 border-b pb-4">
              <div>
                <CardTitle>Proposal Content</CardTitle>
                <CardDescription>Review and edit the written sections</CardDescription>
              </div>
              {isPro ? (
                <Button 
                  variant="default" 
                  className="gap-2" 
                  onClick={handleGenerateAI}
                  disabled={generateContent.isPending}
                >
                  <RefreshCw className={`w-4 h-4 ${generateContent.isPending ? 'animate-spin' : ''}`} /> 
                  {generateContent.isPending ? "Generating..." : "Generate with AI"}
                </Button>
              ) : (
                <Button variant="outline" className="gap-2 text-muted-foreground border-dashed" onClick={() => window.location.href = "/upgrade"}>
                  <Zap className="w-4 h-4 text-primary" /> Upgrade to Use AI
                </Button>
              )}
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              <div className="space-y-3">
                <label className="text-sm font-bold tracking-wide uppercase text-primary">Introduction</label>
                <Textarea 
                  value={introParagraph} 
                  onChange={e => setIntroParagraph(e.target.value)} 
                  rows={6} 
                  placeholder="We are thrilled to propose..."
                  className="resize-none font-medium leading-relaxed bg-muted/10"
                />
              </div>
              <div className="space-y-3">
                <label className="text-sm font-bold tracking-wide uppercase text-primary">Terms & Conditions</label>
                <Textarea 
                  value={termsSection} 
                  onChange={e => setTermsSection(e.target.value)} 
                  rows={6} 
                  placeholder="1. Payment is due within 15 days..."
                  className="resize-none text-sm font-medium leading-relaxed bg-muted/10 text-muted-foreground"
                />
              </div>
            </CardContent>
          </Card>
          
          <div className="bg-primary/5 border border-primary/20 rounded-xl p-6">
            <div className="text-center mb-6">
              <div className="text-sm font-bold text-primary tracking-widest uppercase mb-2">Calculated Total Value</div>
              <div className="text-4xl font-black">${CALCULATE_RATES(niche, experienceRange, market).hourlyMid * deliverables.reduce((acc, d) => acc + (d.estimatedHours || 0), 0)}</div>
              <div className="text-sm text-muted-foreground mt-1">Based on {deliverables.reduce((acc, d) => acc + (d.estimatedHours || 0), 0)} total hours</div>
            </div>
            <div className="border-t border-primary/10 pt-4 space-y-2">
              <label className="text-sm font-bold text-primary tracking-wide uppercase flex items-center gap-2">
                <DollarSign className="w-4 h-4" /> Payment Request (optional)
              </label>
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground font-medium">$</span>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  value={paymentAmount}
                  onChange={e => setPaymentAmount(e.target.value)}
                  placeholder="e.g. 500 — shows a Pay Now button on the client link"
                  className="font-medium"
                />
              </div>
              <p className="text-xs text-muted-foreground">Set a deposit amount and clients can pay via Stripe from their proposal link.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}