import { useState } from "react";
import { useLocation } from "wouter";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useCreateUser } from "@/hooks/use-users";
import { Loader2, Plus, X } from "lucide-react";
import { TagInput } from "@/components/TagInput";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";

const INDUSTRIES = [
  "AI/ML",
  "B2B SaaS / Enterprise",
  "BioTech",
  "Climate Tech",
  "Consumer",
  "E-commerce",
  "EdTech",
  "Electronics",
  "Energy",
  "Fashion",
  "Finance",
  "FoodTech",
  "Gaming",
  "HR",
  "Islamic Finance",
  "Legal",
  "Leisure and Lifestyle",
  "Marketing",
  "Materials Science",
  "MedTech",
  "PropTech / Real Estate",
  "Social Impact / Non-profit",
  "Sports",
  "Web3"
];

const SKILLS = [
  "React",
  "TypeScript",
  "Node.js",
  "Python",
  "Rust",
  "Go",
  "Product Management",
  "UX/UI Design",
  "Digital Marketing",
  "Sales",
  "Legal/Compliance",
  "Data Science",
  "DevOps",
  "Financial Modeling"
];

export default function Join() {
  const [, setLocation] = useLocation();
  const createUser = useCreateUser();
  
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [occupation, setOccupation] = useState("");
  const [interests, setInterests] = useState<string[]>([]);
  const [skills, setSkills] = useState<string[]>([]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    
    try {
      const newUser = await createUser.mutateAsync({
        name,
        email: email || undefined,
        occupation: occupation || undefined,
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

  const toggleInterest = (interest: string) => {
    setInterests(prev => 
      prev.includes(interest) 
        ? prev.filter(i => i !== interest) 
        : [...prev, interest]
    );
  };

  const toggleSkill = (skill: string) => {
    setSkills(prev => 
      prev.includes(skill) 
        ? prev.filter(s => s !== skill) 
        : [...prev, skill]
    );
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
                <Label htmlFor="occupation">Occupation / Job Title</Label>
                <Input
                  id="occupation"
                  placeholder="e.g. Student, Software Engineer, Founder"
                  value={occupation}
                  onChange={(e) => setOccupation(e.target.value)}
                  className="rounded-xl border-2 focus-visible:ring-primary/20"
                />
              </div>

              <div className="space-y-2">
                <Label>Interests</Label>
                <p className="text-xs text-muted-foreground mb-3">
                  What are you interested in discussing? Used for matching.
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-3 max-h-48 overflow-y-auto p-1 border rounded-xl">
                  {INDUSTRIES.map((industry) => (
                    <div 
                      key={industry}
                      className={cn(
                        "flex items-center space-x-2 rounded-lg border p-2 transition-colors cursor-pointer hover:bg-accent/50",
                        interests.includes(industry) ? "border-primary bg-primary/5" : "border-border"
                      )}
                      onClick={() => toggleInterest(industry)}
                    >
                      <Checkbox 
                        checked={interests.includes(industry)}
                        onCheckedChange={() => {}} 
                      />
                      <span className="text-[10px] sm:text-xs font-medium leading-none">
                        {industry}
                      </span>
                    </div>
                  ))}
                </div>
                <TagInput 
                  tags={interests.filter(i => !INDUSTRIES.includes(i))} 
                  onChange={(newTags) => {
                    const industryTags = interests.filter(i => INDUSTRIES.includes(i));
                    setInterests([...industryTags, ...newTags]);
                  }} 
                  placeholder="Add other interest..."
                />
              </div>

              <div className="space-y-2">
                <Label>Skills</Label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-3 max-h-48 overflow-y-auto p-1 border rounded-xl">
                  {SKILLS.map((skill) => (
                    <div 
                      key={skill}
                      className={cn(
                        "flex items-center space-x-2 rounded-lg border p-2 transition-colors cursor-pointer hover:bg-accent/50",
                        skills.includes(skill) ? "border-primary bg-primary/5" : "border-border"
                      )}
                      onClick={() => toggleSkill(skill)}
                    >
                      <Checkbox 
                        checked={skills.includes(skill)}
                        onCheckedChange={() => {}} 
                      />
                      <span className="text-[10px] sm:text-xs font-medium leading-none">
                        {skill}
                      </span>
                    </div>
                  ))}
                </div>
                <TagInput 
                  tags={skills.filter(s => !SKILLS.includes(s))} 
                  onChange={(newTags) => {
                    const skillTags = skills.filter(s => SKILLS.includes(s));
                    setSkills([...skillTags, ...newTags]);
                  }} 
                  placeholder="Add other skill..."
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
