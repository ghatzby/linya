import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LinyaLogo } from "@/components/linya/linya-logo";

export default function LoginPage() {
  return (
    <div className="app-gradient flex min-h-screen flex-col items-center justify-center px-4">
      <div className="mb-8 text-center">
        <LinyaLogo size="lg" className="justify-center" />
        <p className="mt-2 text-sm text-stone-500">Every change has a story.</p>
      </div>

      <Card className="w-full max-w-sm">
        <CardContent className="p-6">
          <h1 className="mb-1 text-xl font-semibold text-stone-900">Welcome back</h1>
          <p className="mb-6 text-sm text-stone-500">
            Auth is a placeholder for MVP. Continue as Ghatz.
          </p>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="you@example.com" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" placeholder="••••••••" />
            </div>
            <Link href="/home" className="block">
              <Button className="w-full">Continue to Linya</Button>
            </Link>
          </div>

          <p className="mt-4 text-center text-xs text-stone-400">
            No account?{" "}
            <Link href="/home" className="text-amber-600 hover:underline">
              Start exploring
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
