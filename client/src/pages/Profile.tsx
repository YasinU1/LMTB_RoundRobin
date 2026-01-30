import { useEffect, useState } from "react";
import { useRoute } from "wouter";
import { Layout } from "@/components/Layout";
import { useUser, useUpdateUser } from "@/hooks/use-users";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TagInput } from "@/components/TagInput";
import { Loader2, Save } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const FOUNDER_STAGES = [
  "Ideation stage",
  "Developing your product",
  "MVP complete",
  "Revenue generating",
  "Exited",
  "None - I am an investor",
  "None - other"
];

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

export default function Profile() {
  const [, params] = useRoute("/profile/:id");
  const id = params ? parseInt(params.id) : null;
  
  const { data: user, isLoading } = useUser(id);
  const updateUser = useUpdateUser();

  const [interests, setInterests] = useState<string[]>([]);
  const [skills, setSkills] = useState<string[]>([]);
  const [isAvailable, setIsAvailable] = useState(true);
  const [email, setEmail] = useState("");
  const [founderStage, setFounderStage] = useState("");

  useEffect(() => {
    if (user) {
      setInterests(user.interests || []);
      setSkills(user.skills || []);
      setIsAvailable(user.isAvailable ?? true);
      setEmail(user.email || "");
      setFounderStage(user.founderStage || "");
    }
  }, [user]);

  const handleSave = async () => {
    if (!id) return;
    await updateUser.mutateAsync({
      id,
      email: email || undefined,
      interests,
      skills,
      isAvailable,
      founderStage
    });
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="mx-auto max-w-xl space-y-6">
          <Skeleton className="h-12 w-3/4 rounded-xl" />
          <Skeleton className="h-[400px] w-full rounded-xl" />
        </div>
      </Layout>
    );
  }

  if (!user) return <Layout><div className="text-center pt-20">User not found</div></Layout>;

  return (
    <Layout>
      <div className="mx-auto max-w-xl pb-10">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">{user.name}</h1>
            <p className="text-muted-foreground">Manage your profile & preferences</p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-xl font-bold text-primary">
            {user.name.charAt(0).toUpperCase()}
          </div>
        </div>

        <Card className="border-2 border-border/50 shadow-lg">
          <CardHeader>
            <CardTitle>Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between rounded-xl border p-4 bg-muted/30">
              <div className="space-y-0.5">
                <Label className="text-base">Available for Matching</Label>
                <p className="text-xs text-muted-foreground">
                  Include me in the next round pairing
                </p>
              </div>
              <Switch 
                checked={isAvailable} 
                onCheckedChange={setIsAvailable} 
              />
            </div>

            <div className="space-y-2">
              <Label>Email</Label>
              <Input 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                className="rounded-xl border-2"
              />
            </div>

            <div className="space-y-2">
              <Label>Founder Stage</Label>
              <Select value={founderStage} onValueChange={setFounderStage}>
                <SelectTrigger className="rounded-xl border-2">
                  <SelectValue placeholder="Select your stage" />
                </SelectTrigger>
                <SelectContent>
                  {FOUNDER_STAGES.map(stage => (
                    <SelectItem key={stage} value={stage}>{stage}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Industries of Interest</Label>
              <div className="flex flex-wrap gap-2 mb-2">
                {INDUSTRIES.map((industry) => (
                  <Button
                    key={industry}
                    variant={interests.includes(industry) ? "default" : "outline"}
                    size="sm"
                    className="rounded-full text-xs"
                    onClick={() => {
                      if (interests.includes(industry)) {
                        setInterests(interests.filter(i => i !== industry));
                      } else {
                        setInterests([...interests, industry]);
                      }
                    }}
                  >
                    {industry}
                  </Button>
                ))}
              </div>
              <TagInput tags={interests.filter(i => !INDUSTRIES.includes(i))} onChange={(newTags) => {
                const industryTags = interests.filter(i => INDUSTRIES.includes(i));
                setInterests([...industryTags, ...newTags]);
              }} />
              <p className="text-xs text-muted-foreground mt-1">Select from presets or add your own.</p>
            </div>

            <div className="space-y-2">
              <Label>My Skills</Label>
              <div className="flex flex-wrap gap-2 mb-2">
                {SKILLS.map((skill) => (
                  <Button
                    key={skill}
                    variant={skills.includes(skill) ? "default" : "outline"}
                    size="sm"
                    className="rounded-full text-xs"
                    onClick={() => {
                      if (skills.includes(skill)) {
                        setSkills(skills.filter(s => s !== skill));
                      } else {
                        setSkills([...skills, skill]);
                      }
                    }}
                  >
                    {skill}
                  </Button>
                ))}
              </div>
              <TagInput tags={skills.filter(s => !SKILLS.includes(s))} onChange={(newTags) => {
                const skillTags = skills.filter(s => SKILLS.includes(s));
                setSkills([...skillTags, ...newTags]);
              }} />
              <p className="text-xs text-muted-foreground mt-1">Select from presets or add your own.</p>
            </div>

            <div className="pt-4">
              <Button 
                onClick={handleSave} 
                disabled={updateUser.isPending}
                className="w-full rounded-xl py-6 font-semibold shadow-lg shadow-primary/20 transition-all hover:shadow-primary/30"
              >
                {updateUser.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Save className="mr-2 h-4 w-4" />
                )}
                Save Changes
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
