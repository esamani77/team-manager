"use server";

import { revalidatePath } from "next/cache";
import { supabase } from "@/lib/supabaseClient";

export async function clearUserResults(memberId: string) {
  await Promise.all([
    supabase.from("member_availabilities").delete().eq("member_id", memberId),
    supabase.from("meeting_preferences").delete().eq("member_id", memberId),
  ]);
  await supabase.from("team_members").delete().eq("id", memberId);
  revalidatePath("/admin");
}
