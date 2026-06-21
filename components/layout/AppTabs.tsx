import { N } from "../../lib/crypto-utils";
import { SegmentedControl } from "../ui/neon";

export type AppTab = "generator" | "cipher" | "guide";

export const APP_TABS: Array<{ id: AppTab; label: string; color: string }> = [
  { id: "generator", label: "GENERATOR", color: N.cyan },
  { id: "cipher", label: "ENCRYPT", color: N.purple },
  { id: "guide", label: "GUIDELINES", color: N.green },
];

export function AppTabs({ active, onChange }: { active: AppTab; onChange: (value: AppTab) => void }) {
  return <SegmentedControl items={APP_TABS} active={active} onChange={onChange} />;
}
