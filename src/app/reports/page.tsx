"use client";

import { useState } from "react";
import {
  BarChart3,
  Calendar,
  Download,
  Loader2,
  TrendingUp,
  PieChart,
  Activity,
} from "lucide-react";

type ReportType = "email-volume" | "label-distribution" | "rule-activity";

interface ReportConfig {
  type: ReportType;
  dateRange: {
    start: string;
    end: string;
  };
}

interface SummaryStats {
  totalEmails: number;
  avgPerDay: number;
  topLabel: string;
  activeRules: number;
}

const reportTypes: { value: ReportType; label: string; icon: React.ReactNode }[] = [
  {
    value: "email-volume",
    label: "Email Volume",
    icon: <TrendingUp className="h-5 w-5" />,
  },
  {
    value: "label-distribution",
    label: "Label Distribution",
    icon: <PieChart className="h-5 w-5" />,
  },
  {
    value: "rule-activity",
    label: "Rule Activity",
    icon: <Activity className="h-5 w-5" />,
  },
];

export default function ReportsPage() {
  const [selectedType, setSelectedType] = useState<ReportType>("email-volume");
  const [dateRange, setDateRange] = useState({
    start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split("T")[0],
    end: new Date().toISOString().split("T")[0],
  });
  const [generating, setGenerating] = useState(false);
  const [reportGenerated, setReportGenerated] = useState(false);
  const [summaryStats] = useState<SummaryStats>({
    totalEmails: 1284,
    avgPerDay: 42,
    topLabel: "Work",
    activeRules: 5,
  });

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const config: ReportConfig = {
        type: selectedType,
        dateRange,
      };

      const response = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: selectedType, config }),
      });

      if (!response.ok) throw new Error("Failed to generate report");
      setReportGenerated(true);
    } catch (error) {
      console.error("Error generating report:", error);
    } finally {
      setGenerating(false);
    }
  };

  const handleExport = () => {
    // Placeholder for export functionality
    alert("Export functionality will be available soon.");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Reports</h1>
          <p className="mt-1 text-sm text-gray-500">
            Generate insights and analytics from your email data.
          </p>
        </div>
        <button
          onClick={handleExport}
          disabled={!reportGenerated}
          className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Download className="h-4 w-4" />
          Export
        </button>
      </div>

      {/* Report Configuration */}
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-gray-900">
          Report Configuration
        </h2>

        {/* Report Type Selector */}
        <div className="mb-6">
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Report Type
          </label>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {reportTypes.map((type) => (
              <button
                key={type.value}
                onClick={() => setSelectedType(type.value)}
                className={`flex items-center gap-3 rounded-lg border-2 px-4 py-3 text-left transition-colors ${
                  selectedType === type.value
                    ? "border-blue-500 bg-blue-50 text-blue-700"
                    : "border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50"
                }`}
              >
                <div
                  className={`${
                    selectedType === type.value
                      ? "text-blue-600"
                      : "text-gray-400"
                  }`}
                >
                  {type.icon}
                </div>
                <span className="text-sm font-medium">{type.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Date Range Picker */}
        <div className="mb-6">
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Date Range
          </label>
          <div className="flex items-center gap-3">
            <div className="relative flex-1">
              <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="date"
                value={dateRange.start}
                onChange={(e) =>
                  setDateRange((prev) => ({ ...prev, start: e.target.value }))
                }
                className="w-full rounded-lg border border-gray-300 py-2 pl-10 pr-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
            <span className="text-sm text-gray-400">to</span>
            <div className="relative flex-1">
              <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="date"
                value={dateRange.end}
                onChange={(e) =>
                  setDateRange((prev) => ({ ...prev, end: e.target.value }))
                }
                className="w-full rounded-lg border border-gray-300 py-2 pl-10 pr-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Generate Button */}
        <button
          onClick={handleGenerate}
          disabled={generating}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
        >
          {generating ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <BarChart3 className="h-4 w-4" />
          )}
          {generating ? "Generating..." : "Generate Report"}
        </button>
      </div>

      {/* Chart Area */}
      <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-200 p-5">
          <h2 className="text-lg font-semibold text-gray-900">
            {reportTypes.find((r) => r.value === selectedType)?.label} Report
          </h2>
        </div>
        <div className="flex min-h-[400px] items-center justify-center p-8">
          {reportGenerated ? (
            <div className="flex flex-col items-center text-gray-400">
              <BarChart3 className="mb-4 h-16 w-16" />
              <p className="text-lg font-medium text-gray-600">
                Chart will render here
              </p>
              <p className="mt-1 text-sm text-gray-400">
                Showing {selectedType.replace("-", " ")} data from{" "}
                {dateRange.start} to {dateRange.end}
              </p>
            </div>
          ) : (
            <div className="flex flex-col items-center text-gray-300">
              <BarChart3 className="mb-4 h-16 w-16" />
              <p className="text-sm font-medium">No report generated</p>
              <p className="mt-1 text-xs">
                Configure and generate a report to view data.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">Total Emails</p>
          <p className="mt-1 text-2xl font-bold text-gray-900">
            {summaryStats.totalEmails.toLocaleString()}
          </p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">Avg per Day</p>
          <p className="mt-1 text-2xl font-bold text-gray-900">
            {summaryStats.avgPerDay}
          </p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">Top Label</p>
          <p className="mt-1 text-2xl font-bold text-gray-900">
            {summaryStats.topLabel}
          </p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">Active Rules</p>
          <p className="mt-1 text-2xl font-bold text-gray-900">
            {summaryStats.activeRules}
          </p>
        </div>
      </div>
    </div>
  );
}
