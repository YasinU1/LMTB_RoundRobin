import { useRoute } from "wouter";
import { Layout } from "@/components/Layout";
import { useRoundPairings } from "@/hooks/use-rounds";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Sparkles, Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

export default function RoundDetails() {
  const [, params] = useRoute("/rounds/:id");
  const id = params ? parseInt(params.id) : null;
  const { data: pairings, isLoading } = useRoundPairings(id);
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const copyToClipboard = async () => {
    if (!pairings) return;

    const text = pairings.map((p, i) => {
      const matchText = p.matchedOn && p.matchedOn.length > 0 
        ? ` (Matched on: ${p.matchedOn.join(", ")})` 
        : "";
      return `${i + 1}. *${p.user1.name}* & *${p.user2.name}*${matchText}`;
    }).join("\n");

    const header = `*Round #${id} Pairings*\n\n`;
    const fullText = header + text;

    try {
      await navigator.clipboard.writeText(fullText);
      setCopied(true);
      toast({
        title: "Copied!",
        description: "Pairings copied to clipboard in WhatsApp format.",
      });
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to copy to clipboard.",
      });
    }
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-40 w-full rounded-2xl" />
          ))}
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6 pb-12">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <h1 className="text-3xl font-bold">Round #{id} Pairings</h1>
          <div className="flex items-center gap-3">
            <Button 
              onClick={copyToClipboard}
              variant="outline"
              className="gap-2"
              data-testid="button-copy-pairings"
            >
              {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
              {copied ? "Copied" : "Copy for WhatsApp"}
            </Button>
            <Badge variant="outline" className="text-base px-3 py-1">
              {pairings?.length} Matches
            </Badge>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {pairings?.map((pairing) => (
            <Card key={pairing.id} className="overflow-hidden border-2 border-border/50 transition-all hover:border-primary/30 hover:shadow-lg">
              <CardContent className="p-0">
                <div className="flex flex-col sm:flex-row h-full">
                  {/* User 1 */}
                  <div className="flex-1 p-6 flex flex-col items-center justify-center text-center bg-secondary/20">
                    <div className="h-12 w-12 rounded-full bg-background border-2 border-primary/20 flex items-center justify-center text-lg font-bold text-primary mb-3">
                      {pairing.user1.name.charAt(0)}
                    </div>
                    <h3 className="font-bold text-lg">{pairing.user1.name}</h3>
                    {pairing.user1.email && (
                      <p className="text-xs text-muted-foreground mt-1">{pairing.user1.email}</p>
                    )}
                  </div>

                  {/* Connector */}
                  <div className="flex items-center justify-center py-2 sm:py-0 px-2 bg-gradient-to-b sm:bg-gradient-to-r from-secondary/20 via-background to-secondary/20">
                    <div className="bg-primary/10 rounded-full p-2">
                      <Sparkles className="h-4 w-4 text-primary" />
                    </div>
                  </div>

                  {/* User 2 */}
                  <div className="flex-1 p-6 flex flex-col items-center justify-center text-center bg-secondary/20">
                    <div className="h-12 w-12 rounded-full bg-background border-2 border-primary/20 flex items-center justify-center text-lg font-bold text-primary mb-3">
                      {pairing.user2.name.charAt(0)}
                    </div>
                    <h3 className="font-bold text-lg">{pairing.user2.name}</h3>
                    {pairing.user2.email && (
                      <p className="text-xs text-muted-foreground mt-1">{pairing.user2.email}</p>
                    )}
                  </div>
                </div>

                {/* Match Reason */}
                {pairing.matchedOn && pairing.matchedOn.length > 0 && (
                  <div className="bg-muted/30 p-3 border-t border-border/50">
                    <div className="flex items-center gap-2 justify-center flex-wrap">
                      <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Matched on:</span>
                      {pairing.matchedOn.map((interest) => (
                        <Badge key={interest} variant="secondary" className="text-xs bg-white shadow-sm border-0">
                          {interest}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}

          {pairings?.length === 0 && (
            <div className="col-span-full text-center py-20 bg-muted/20 rounded-2xl border-2 border-dashed">
              <p className="text-muted-foreground">No pairings found for this round.</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
