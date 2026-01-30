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

export default function Profile() {
  const [, params] = useRoute("/profile/:id");
  const id = params ? parseInt(params.id) : null;
  
  const { data: user, isLoading } = useUser(id);
  const updateUser = useUpdateUser();

  const [interests, setInterests] = useState<string[]>([]);
  const [skills, setSkills] = useState<string[]>([]);
  const [isAvailable, setIsAvailable] = useState(true);
  const [email, setEmail] = useState("");

  useEffect(() => {
    if (user) {
      setInterests(user.interests || []);
      setSkills(user.skills || []);
      setIsAvailable(user.isAvailable ?? true);
      setEmail(user.email || "");
    }
  }, [user]);

  const handleSave = async () => {
    if (!id) return;
    await updateUser.mutateAsync({
      id,
      email: email || undefined,
      interests,
      skills,
      isAvailable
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
              <Label>My Interests</Label>
              <TagInput tags={interests} onChange={setInterests} />
            </div>

            <div className="space-y-2">
              <Label>My Skills</Label>
              <TagInput tags={skills} onChange={setSkills} />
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
