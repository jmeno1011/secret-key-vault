import { N } from "../../lib/crypto-utils";
import { SegmentedControl } from "../ui/neon";

export type AppTab = "generator" | "guide" | "learning";

export const APP_TABS: Array<{ id: AppTab; label: string; color: string }> = [
  { id: "generator", label: "GENERATOR", color: N.cyan },
  { id: "guide", label: "GUIDE", color: N.green },
  { id: "learning", label: "LEARNING", color: N.purple },
];

export function AppTabs({ active, onChange }: { active: AppTab; onChange: (value: AppTab) => void }) {
  return <SegmentedControl items={APP_TABS} active={active} onChange={onChange} />;
}
