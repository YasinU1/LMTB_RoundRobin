import { useState } from "react";
import { Link } from "wouter";
import { Layout } from "@/components/Layout";
import { useRounds, useGenerateRound, useRounds as useRoundsList } from "@/hooks/use-rounds";
import { useBulkImportUsers } from "@/hooks/use-users";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Upload, PlayCircle, Users, ChevronRight } from "lucide-react";
import confetti from "canvas-confetti";

export default function Admin() {
  const { data: rounds, isLoading: isLoadingRounds } = useRoundsList();
  const generateRound = useGenerateRound();
  const bulkImport = useBulkImportUsers();
  
  const [importText, setImportText] = useState("");

  const handleImport = async () => {
    if (!importText.trim()) return;
    const names = importText.split("\n").map(n => n.trim()).filter(n => n.length > 0);
    await bulkImport.mutateAsync(names);
    setImportText("");
  };

  const handleGenerate = async () => {
    await generateRound.mutateAsync();
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 }
    });
  };

  return (
    <Layout>
      <div className="space-y-8 pb-10">
        <div>
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-muted-foreground">Manage users and rounds.</p>
        </div>

        <Tabs defaultValue="rounds" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 lg:w-[400px]">
            <TabsTrigger value="rounds">Rounds</TabsTrigger>
            <TabsTrigger value="users">Manage Users</TabsTrigger>
          </TabsList>

          <TabsContent value="rounds" className="space-y-6">
            <Card className="border-primary/20 bg-primary/5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PlayCircle className="h-6 w-6 text-primary" />
                  Generate New Round
                </CardTitle>
                <CardDescription>
                  This will create pairs for all available users using a round-robin algorithm.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button 
                  onClick={handleGenerate} 
                  disabled={generateRound.isPending}
                  size="lg"
                  className="w-full sm:w-auto rounded-xl shadow-lg shadow-primary/25"
                >
                  {generateRound.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    "Start Next Round"
                  )}
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>History</CardTitle>
              </CardHeader>
              <CardContent>
                {isLoadingRounds ? (
                  <div className="space-y-2">
                    <div className="h-10 w-full bg-muted animate-pulse rounded" />
                    <div className="h-10 w-full bg-muted animate-pulse rounded" />
                  </div>
                ) : rounds?.length === 0 ? (
                  <div className="text-center py-10 text-muted-foreground">No rounds yet.</div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Round ID</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {rounds?.map((round) => (
                        <TableRow key={round.id}>
                          <TableCell className="font-medium">#{round.id}</TableCell>
                          <TableCell>{new Date(round.date || "").toLocaleDateString()}</TableCell>
                          <TableCell>
                            <Badge variant={round.status === 'active' ? 'default' : 'secondary'}>
                              {round.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <Link href={`/rounds/${round.id}`}>
                              <Button variant="ghost" size="sm">
                                View Pairs <ChevronRight className="ml-1 h-4 w-4" />
                              </Button>
                            </Link>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="users" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Upload className="h-5 w-5" />
                  Bulk Import Users
                </CardTitle>
                <CardDescription>
                  Paste a list of names (one per line). Duplicates will be skipped.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea 
                  placeholder="John Doe&#10;Jane Smith&#10;Alice Johnson" 
                  className="min-h-[200px] font-mono"
                  value={importText}
                  onChange={(e) => setImportText(e.target.value)}
                />
                <Button 
                  onClick={handleImport} 
                  disabled={bulkImport.isPending || !importText.trim()}
                  className="w-full sm:w-auto"
                >
                  {bulkImport.isPending ? "Importing..." : "Import Users"}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
