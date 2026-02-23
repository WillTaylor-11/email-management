"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import {
  Mail,
  MailOpen,
  Tag,
  Zap,
  PenSquare,
  Tags,
  Sparkles,
} from "lucide-react";
import Link from "next/link";

interface StatsCard {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
}

interface RecentEmail {
  id: string;
  subject: string;
  from: string;
  date: string;
  unread: boolean;
}

interface RuleActivity {
  id: string;
  ruleName: string;
  action: string;
  timestamp: string;
}

export default function DashboardPage() {
  const { data: session } = useSession();
  const [stats, setStats] = useState<StatsCard[]>([]);
  const [recentEmails, setRecentEmails] = useState<RecentEmail[]>([]);
  const [ruleActivity, setRuleActivity] = useState<RuleActivity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setStats([
      {
        label: "Total Emails",
        value: 1284,
        icon: <Mail className="h-6 w-6" />,
        color: "bg-blue-500",
      },
      {
        label: "Unread",
        value: 23,
        icon: <MailOpen className="h-6 w-6" />,
        color: "bg-amber-500",
      },
      {
        label: "Labels",
        value: 12,
        icon: <Tag className="h-6 w-6" />,
        color: "bg-green-500",
      },
      {
        label: "Active Rules",
        value: 5,
        icon: <Zap className="h-6 w-6" />,
        color: "bg-purple-500",
      },
    ]);

    setRecentEmails([
      {
        id: "1",
        subject: "Weekly Team Standup Notes",
        from: "team@company.com",
        date: "2026-02-23T10:30:00Z",
        unread: true,
      },
      {
        id: "2",
        subject: "Project Milestone Update",
        from: "pm@company.com",
        date: "2026-02-23T09:15:00Z",
        unread: false,
      },
      {
        id: "3",
        subject: "Invoice #4521",
        from: "billing@vendor.com",
        date: "2026-02-22T16:45:00Z",
        unread: true,
      },
      {
        id: "4",
        subject: "Re: Design Review Feedback",
        from: "designer@company.com",
        date: "2026-02-22T14:20:00Z",
        unread: false,
      },
      {
        id: "5",
        subject: "New Feature Request",
        from: "support@product.com",
        date: "2026-02-22T11:00:00Z",
        unread: false,
      },
    ]);

    setRuleActivity([
      {
        id: "1",
        ruleName: "Auto-label invoices",
        action: "Applied label 'Finance' to 3 emails",
        timestamp: "2026-02-23T10:00:00Z",
      },
      {
        id: "2",
        ruleName: "Archive newsletters",
        action: "Archived 7 newsletter emails",
        timestamp: "2026-02-23T08:00:00Z",
      },
      {
        id: "3",
        ruleName: "Priority sender alert",
        action: "Flagged 1 email from VIP sender",
        timestamp: "2026-02-22T17:30:00Z",
      },
    ]);

    setLoading(false);
  }, []);

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-b-2 border-blue-600" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">
          Welcome back
          {session?.user?.name ? `, ${session.user.name}` : ""}. Here is your
          email overview.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
          >
            <div className={`${stat.color} rounded-lg p-3 text-white`}>
              {stat.icon}
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">{stat.label}</p>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Recent Emails */}
        <div className="rounded-xl border border-gray-200 bg-white shadow-sm lg:col-span-2">
          <div className="border-b border-gray-200 p-5">
            <h2 className="text-lg font-semibold text-gray-900">
              Recent Emails
            </h2>
          </div>
          <ul className="divide-y divide-gray-100">
            {recentEmails.map((email) => (
              <li
                key={email.id}
                className="p-4 transition-colors hover:bg-gray-50"
              >
                <div className="flex items-center justify-between">
                  <div className="min-w-0 flex-1">
                    <p
                      className={`truncate text-sm ${
                        email.unread
                          ? "font-semibold text-gray-900"
                          : "text-gray-700"
                      }`}
                    >
                      {email.subject}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">{email.from}</p>
                  </div>
                  <div className="ml-4 flex items-center gap-2">
                    {email.unread && (
                      <span className="inline-block h-2 w-2 rounded-full bg-blue-500" />
                    )}
                    <span className="whitespace-nowrap text-xs text-gray-400">
                      {new Date(email.date).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <div className="border-t border-gray-100 p-4">
            <Link
              href="/inbox"
              className="text-sm font-medium text-blue-600 hover:text-blue-700"
            >
              View all emails &rarr;
            </Link>
          </div>
        </div>

        {/* Rule Activity & Quick Actions */}
        <div className="space-y-6">
          {/* Recent Rule Activity */}
          <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
            <div className="border-b border-gray-200 p-5">
              <h2 className="text-lg font-semibold text-gray-900">
                Rule Activity
              </h2>
            </div>
            <ul className="divide-y divide-gray-100">
              {ruleActivity.map((activity) => (
                <li key={activity.id} className="p-4">
                  <p className="text-sm font-medium text-gray-900">
                    {activity.ruleName}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    {activity.action}
                  </p>
                  <p className="mt-1 text-xs text-gray-400">
                    {new Date(activity.timestamp).toLocaleString("en-US", {
                      month: "short",
                      day: "numeric",
                      hour: "numeric",
                      minute: "2-digit",
                    })}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Actions */}
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">
              Quick Actions
            </h2>
            <div className="space-y-3">
              <Link
                href="/inbox"
                className="flex w-full items-center gap-3 rounded-lg bg-gray-50 px-4 py-3 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100"
              >
                <PenSquare className="h-4 w-4 text-blue-500" />
                Compose Email
              </Link>
              <Link
                href="/labels"
                className="flex w-full items-center gap-3 rounded-lg bg-gray-50 px-4 py-3 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100"
              >
                <Tags className="h-4 w-4 text-green-500" />
                Manage Labels
              </Link>
              <Link
                href="/rules"
                className="flex w-full items-center gap-3 rounded-lg bg-gray-50 px-4 py-3 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100"
              >
                <Sparkles className="h-4 w-4 text-purple-500" />
                Create Rule
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
