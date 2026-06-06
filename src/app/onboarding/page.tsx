import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getUserHousehold } from "@/lib/household";
import { OnboardingForm } from "@/components/onboarding/onboarding-form";

export default async function OnboardingPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { household } = await getUserHousehold(supabase);
  if (household) redirect("/dashboard");

  return <OnboardingForm />;
}
