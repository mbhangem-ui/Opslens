import type { Metadata } from "next";
import Analyzer from "@/components/analyzer/Analyzer";
import "@xyflow/react/dist/style.css";
import "./analyze.css";

export const metadata: Metadata = {
  title: "OpsLens Analyzer",
  description:
    "Upload an event log and discover bottlenecks, rework loops and automation wins for your campus or business.",
};

export default function AnalyzePage() {
  return <Analyzer />;
}
