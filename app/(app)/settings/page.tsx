import { requireWorkspace } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { SettingsClient } from "./SettingsClient";
export const metadata = { title: "Nastavení — SWIPE App" };
export default async function SettingsPage() {
  const { workspace, session } = await requireWorkspace();
  return (
    <SettingsClient
      workspace={{ id: workspace.id, businessName: workspace.businessName, swipescaleBaseUrl: workspace.swipescaleBaseUrl, hasApiKey: !!workspace.anthropicApiKey }}
      user={{ name: session.user.name || null, email: session.user.email || null, image: session.user.image || null }}
    />
  );
}
