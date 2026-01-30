import { Link } from "wouter";
import { Layout } from "@/components/Layout";
import { UserCombobox } from "@/components/UserCombobox";
import { Button } from "@/components/ui/button";
import { ArrowRight, UserPlus } from "lucide-react";

export default function Home() {
  return (
    <Layout>
      <div className="flex flex-col items-center justify-center pt-10 sm:pt-20 text-center">
        <div className="mb-8 inline-flex items-center rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-sm font-medium text-primary backdrop-blur-sm">
          <span className="flex h-2 w-2 rounded-full bg-primary mr-2 animate-pulse"></span>
          LMTB RoundRobin Scheduling
        </div>
        
        <h1 className="max-w-3xl text-4xl font-extrabold tracking-tight sm:text-6xl md:text-7xl">
          Meet your next <br />
          <span className="bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
            collaboration partner
          </span>
        </h1>
        
        <p className="mt-6 max-w-2xl text-lg text-muted-foreground sm:text-xl">
          Connect with peers based on shared interests and skills. 
          Join the rotation to get matched in the next round.
        </p>

        <div className="mt-12 w-full flex flex-col items-center gap-6">
          <UserCombobox />
          
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>Not on the list?</span>
            <Link href="/join">
              <Button variant="link" className="h-auto p-0 text-primary font-semibold">
                Join now <ArrowRight className="ml-1 h-3 w-3" />
              </Button>
            </Link>
          </div>
        </div>

        {/* Decorative elements */}
        <div className="absolute top-1/2 left-0 -z-10 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute top-0 right-0 -z-10 h-[400px] w-[400px] -translate-x-1/4 translate-y-1/4 rounded-full bg-accent/50 blur-3xl" />
      </div>
    </Layout>
  );
}
