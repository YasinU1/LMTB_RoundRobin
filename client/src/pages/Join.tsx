import { useState } from "react";
import { useLocation } from "wouter";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useCreateUser } from "@/hooks/use-users";
import { Loader2 } from "lucide-react";
import { TagInput } from "@/components/TagInput";

export default function Join() {
  const [, setLocation] = useLocation();
  const createUser = useCreateUser();
  
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [interests, setInterests] = useState<string[]>([]);
  const [skills, setSkills] = useState<string[]>([]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    
    try {
      const newUser = await createUser.mutateAsync({
        name,
        email: email || undefined,
        interests,
        skills,
        isAvailable: true,
        isAdmin: false
      });
      setLocation(`/profile/${newUser.id}`);
    } catch (err) {
      // Toast handled in hook
    }
  };

  return (
    <Layout>
      <div className="mx-auto max-w-xl">
        <Card className="border-2 border-border/50 shadow-xl">
          <CardHeader>
            <CardTitle className="text-2xl">Join the Group</CardTitle>
            <CardDescription>
              Create your profile to get matched in the next round.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  placeholder="Jane Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="rounded-xl border-2 focus-visible:ring-primary/20"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email (Optional)</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="jane@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="rounded-xl border-2 focus-visible:ring-primary/20"
                />
              </div>

              <div className="space-y-2">
                <Label>Interests</Label>
                <p className="text-xs text-muted-foreground mb-2">
                  What are you interested in discussing? Used for matching.
                </p>
                <TagInput 
                  tags={interests} 
                  onChange={setInterests} 
                  placeholder="Add interest (e.g., Hiking, Crypto, AI)..."
                />
              </div>

              <div className="space-y-2">
                <Label>Skills</Label>
                <TagInput 
                  tags={skills} 
                  onChange={setSkills} 
                  placeholder="Add skill (e.g., React, Design, Writing)..."
                />
              </div>

              <div className="pt-4">
                <Button 
                  type="submit" 
                  className="w-full rounded-xl py-6 text-lg font-semibold shadow-lg shadow-primary/25 transition-all hover:-translate-y-0.5 hover:shadow-primary/40"
                  disabled={createUser.isPending}
                >
                  {createUser.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" /> 
                      Joining...
                    </>
                  ) : (
                    "Join Group"
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
