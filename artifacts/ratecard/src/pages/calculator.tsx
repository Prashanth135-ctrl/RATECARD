import { useState } from "react";
import { CALCULATE_RATES } from "@/lib/rate-logic";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useSaveCalculation } from "@workspace/api-client-react";
import { useLocation } from "wouter";

const NICHES = [
  { id: "dev", label: "Development", desc: "Software, web, mobile, and systems" },
  { id: "design", label: "Design", desc: "UI/UX, brand, graphic, and product" },
  { id: "writing", label: "Writing", desc: "Copy, content, technical, and UX" },
  { id: "video", label: "Video", desc: "Production, editing, and animation" },
  { id: "marketing", label: "Marketing", desc: "Growth, SEO, social, and strategy" }
];

const EXPERIENCE = [
  { id: "0-2", label: "Junior (0-2 years)", desc: "Building foundation" },
  { id: "3-5", label: "Mid-level (3-5 years)", desc: "Solid autonomous execution" },
  { id: "6-10", label: "Senior (6-10 years)", desc: "Strategic leadership" },
  { id: "10+", label: "Expert (10+ years)", desc: "Industry authority" }
];

const MARKETS = [
  { id: "US", label: "United States", desc: "Primary premium market" },
  { id: "UK", label: "United Kingdom", desc: "Strong European market" },
  { id: "EU", label: "European Union", desc: "Standard EU rates" },
  { id: "Asia", label: "Asia Pacific", desc: "Growing tech hubs" },
  { id: "Other", label: "Rest of World", desc: "Global standard" }
];

const PROJECT_TYPES = [
  { id: "hourly", label: "Hourly Rate", desc: "Best for fluid scope and maintenance" },
  { id: "project", label: "Project Based", desc: "Best for defined deliverables" },
  { id: "retainer", label: "Retainer", desc: "Best for ongoing advisory" }
];

export default function Calculator() {
  const [, setLocation] = useLocation();
  const [step, setStep] = useState(1);
  const [niche, setNiche] = useState("");
  const [experience, setExperience] = useState("");
  const [market, setMarket] = useState("");
  const [projectType, setProjectType] = useState("");

  const saveCalc = useSaveCalculation();
  const [rates, setRates] = useState<any>(null);

  const handleNext = () => setStep(s => Math.min(s + 1, 4));
  const handleBack = () => setStep(s => Math.max(s - 1, 1));

  const handleComplete = () => {
    const result = CALCULATE_RATES(niche, experience, market);
    setRates(result);
    
    saveCalc.mutate({
      data: {
        niche,
        experienceRange: experience,
        market,
        projectType,
        label: `${niche} - ${experience} - ${market}`,
        rates: result
      }
    });
  };

  const OptionCard = ({ selected, onSelect, title, desc }: { selected: boolean, onSelect: () => void, title: string, desc: string }) => (
    <div 
      onClick={onSelect}
      className={`p-4 border-2 rounded-xl cursor-pointer transition-all ${
        selected ? "border-primary bg-primary/5 shadow-sm" : "border-border hover:border-primary/50 hover:bg-accent"
      }`}
    >
      <div className="font-bold text-lg">{title}</div>
      <div className="text-sm text-muted-foreground mt-1">{desc}</div>
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-4xl font-black tracking-tight mb-2">Calculate Your Rate</h1>
        <p className="text-muted-foreground text-lg">Define your baseline pricing with professional precision.</p>
      </div>

      {!rates ? (
        <Card className="shadow-lg border-border">
          <CardHeader className="bg-muted/50 border-b pb-6">
            <div className="flex justify-between items-center mb-4">
              <div className="text-sm font-semibold tracking-widest uppercase text-muted-foreground">Step {step} of 4</div>
              <div className="flex gap-1">
                {[1,2,3,4].map(i => (
                  <div key={i} className={`h-1.5 w-8 rounded-full ${i <= step ? 'bg-primary' : 'bg-muted-foreground/20'}`} />
                ))}
              </div>
            </div>
            <CardTitle className="text-2xl">
              {step === 1 && "What is your primary discipline?"}
              {step === 2 && "What is your experience level?"}
              {step === 3 && "Where is your target client based?"}
              {step === 4 && "How do you prefer to bill?"}
            </CardTitle>
          </CardHeader>
          
          <CardContent className="p-6">
            <div className="space-y-4">
              {step === 1 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-in fade-in slide-in-from-right-4 duration-300">
                  {NICHES.map(n => (
                    <OptionCard key={n.id} selected={niche === n.id} onSelect={() => setNiche(n.id)} title={n.label} desc={n.desc} />
                  ))}
                </div>
              )}

              {step === 2 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-in fade-in slide-in-from-right-4 duration-300">
                  {EXPERIENCE.map(e => (
                    <OptionCard key={e.id} selected={experience === e.id} onSelect={() => setExperience(e.id)} title={e.label} desc={e.desc} />
                  ))}
                </div>
              )}

              {step === 3 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-in fade-in slide-in-from-right-4 duration-300">
                  {MARKETS.map(m => (
                    <OptionCard key={m.id} selected={market === m.id} onSelect={() => setMarket(m.id)} title={m.label} desc={m.desc} />
                  ))}
                </div>
              )}

              {step === 4 && (
                <div className="grid grid-cols-1 gap-4 animate-in fade-in slide-in-from-right-4 duration-300">
                  {PROJECT_TYPES.map(p => (
                    <OptionCard key={p.id} selected={projectType === p.id} onSelect={() => setProjectType(p.id)} title={p.label} desc={p.desc} />
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-between mt-8 pt-6 border-t">
              <Button variant="ghost" onClick={handleBack} disabled={step === 1}>Back</Button>
              {step < 4 ? (
                <Button onClick={handleNext} disabled={
                  (step === 1 && !niche) || 
                  (step === 2 && !experience) || 
                  (step === 3 && !market)
                }>Continue</Button>
              ) : (
                <Button onClick={handleComplete} disabled={!projectType} className="bg-primary text-primary-foreground hover:bg-primary/90">
                  {saveCalc.isPending ? "Calculating..." : "Calculate Rates"}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="shadow-2xl border-primary/20 animate-in zoom-in-95 duration-500 overflow-hidden">
          <CardHeader className="bg-primary text-primary-foreground text-center py-10">
            <CardDescription className="text-primary-foreground/80 font-semibold tracking-widest uppercase mb-2">Recommended Rate</CardDescription>
            <div className="text-7xl font-black">${rates.hourlyMid}</div>
            <div className="text-xl font-medium mt-2 opacity-90">per hour</div>
          </CardHeader>
          <CardContent className="p-8 space-y-8 bg-card">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="p-6 border rounded-xl bg-muted/30">
                <div className="text-sm font-bold text-muted-foreground tracking-widest uppercase mb-1">Project Minimum</div>
                <div className="text-3xl font-bold">${rates.projectMinimumMid}</div>
                <div className="text-xs text-muted-foreground mt-2 font-medium">Based on 10 hours</div>
              </div>
              <div className="p-6 border rounded-xl bg-muted/30">
                <div className="text-sm font-bold text-muted-foreground tracking-widest uppercase mb-1">Monthly Retainer</div>
                <div className="text-3xl font-bold">${rates.retainerMid}</div>
                <div className="text-xs text-muted-foreground mt-2 font-medium">Based on 40 hours/mo</div>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4 text-center border-t border-b py-6">
              <div>
                <div className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-1">Floor Rate</div>
                <div className="text-xl font-bold">${rates.hourlyLow}/hr</div>
              </div>
              <div className="border-l">
                <div className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-1">Premium Rate</div>
                <div className="text-xl font-bold">${rates.hourlyHigh}/hr</div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Button variant="outline" size="lg" className="w-full" onClick={() => { setRates(null); setStep(1); }}>Start Over</Button>
              <Button size="lg" className="w-full text-lg font-bold" onClick={() => setLocation(`/proposal/new?niche=${niche}&exp=${experience}&market=${market}`)}>Create Proposal</Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}