"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import {
  User,
  Webhook,
  Bell,
  Save,
  Plus,
  Trash2,
  Loader2,
  Send,
  AlertCircle,
  CheckCircle2,
  X,
} from "lucide-react";

interface WebhookHeader {
  key: string;
  value: string;
}

interface NotificationPreferences {
  emailDigest: boolean;
  ruleExecutions: boolean;
  filterMatches: boolean;
  errorAlerts: boolean;
  weeklyReport: boolean;
}

export default function SettingsPage() {
  const { data: session } = useSession();
  const [saving, setSaving] = useState(false);
  const [testingWebhook, setTestingWebhook] = useState(false);
  const [alert, setAlert] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Webhook configuration
  const [webhookUrl, setWebhookUrl] = useState("");
  const [webhookSecret, setWebhookSecret] = useState("");
  const [webhookHeaders, setWebhookHeaders] = useState<WebhookHeader[]>([
    { key: "", value: "" },
  ]);

  // Notification preferences
  const [notifications, setNotifications] = useState<NotificationPreferences>({
    emailDigest: true,
    ruleExecutions: true,
    filterMatches: false,
    errorAlerts: true,
    weeklyReport: false,
  });

  const showAlertMessage = (type: "success" | "error", message: string) => {
    setAlert({ type, message });
    setTimeout(() => setAlert(null), 4000);
  };

  const addHeader = () => {
    setWebhookHeaders((prev) => [...prev, { key: "", value: "" }]);
  };

  const removeHeader = (index: number) => {
    setWebhookHeaders((prev) => prev.filter((_, i) => i !== index));
  };

  const updateHeader = (
    index: number,
    field: "key" | "value",
    value: string
  ) => {
    setWebhookHeaders((prev) =>
      prev.map((header, i) =>
        i === index ? { ...header, [field]: value } : header
      )
    );
  };

  const toggleNotification = (key: keyof NotificationPreferences) => {
    setNotifications((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleTestWebhook = async () => {
    if (!webhookUrl) {
      showAlertMessage("error", "Please enter a webhook URL first.");
      return;
    }
    setTestingWebhook(true);
    try {
      const response = await fetch("/api/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          webhookConfigId: "test",
          payload: {
            type: "test",
            message: "Test webhook notification",
            timestamp: new Date().toISOString(),
          },
        }),
      });
      if (!response.ok) throw new Error("Test failed");
      showAlertMessage("success", "Test webhook sent successfully.");
    } catch (error) {
      console.error("Webhook test failed:", error);
      showAlertMessage("error", "Webhook test failed. Check your URL and try again.");
    } finally {
      setTestingWebhook(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      // In a real app, this would save to the backend
      await new Promise((resolve) => setTimeout(resolve, 1000));
      showAlertMessage("success", "Settings saved successfully.");
    } catch (error) {
      console.error("Error saving settings:", error);
      showAlertMessage("error", "Failed to save settings.");
    } finally {
      setSaving(false);
    }
  };

  const notificationOptions: {
    key: keyof NotificationPreferences;
    label: string;
    description: string;
  }[] = [
    {
      key: "emailDigest",
      label: "Email Digest",
      description: "Receive a daily summary of your email activity",
    },
    {
      key: "ruleExecutions",
      label: "Rule Executions",
      description: "Get notified when rules are triggered",
    },
    {
      key: "filterMatches",
      label: "Filter Matches",
      description: "Get notified when filters match incoming emails",
    },
    {
      key: "errorAlerts",
      label: "Error Alerts",
      description: "Get notified about processing errors",
    },
    {
      key: "weeklyReport",
      label: "Weekly Report",
      description: "Receive a weekly analytics report",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Alert */}
      {alert && (
        <div
          className={`flex items-center gap-3 rounded-lg border px-4 py-3 ${
            alert.type === "success"
              ? "border-green-200 bg-green-50 text-green-800"
              : "border-red-200 bg-red-50 text-red-800"
          }`}
        >
          {alert.type === "success" ? (
            <CheckCircle2 className="h-5 w-5 flex-shrink-0" />
          ) : (
            <AlertCircle className="h-5 w-5 flex-shrink-0" />
          )}
          <p className="text-sm">{alert.message}</p>
          <button onClick={() => setAlert(null)} className="ml-auto">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage your account and application preferences.
        </p>
      </div>

      {/* Account Section */}
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-3">
          <div className="rounded-lg bg-blue-100 p-2">
            <User className="h-5 w-5 text-blue-600" />
          </div>
          <h2 className="text-lg font-semibold text-gray-900">Account</h2>
        </div>
        <div className="rounded-lg bg-gray-50 p-4">
          <div className="flex items-center gap-4">
            {session?.user?.image ? (
              <img
                src={session.user.image}
                alt="Profile"
                className="h-12 w-12 rounded-full"
              />
            ) : (
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-500 text-lg font-bold text-white">
                {session?.user?.name?.charAt(0)?.toUpperCase() || "?"}
              </div>
            )}
            <div>
              <p className="text-sm font-medium text-gray-900">
                {session?.user?.name || "Not signed in"}
              </p>
              <p className="text-xs text-gray-500">
                {session?.user?.email || "No email available"}
              </p>
            </div>
            <span className="ml-auto rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
              Connected
            </span>
          </div>
        </div>
      </div>

      {/* Webhook Configuration */}
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-3">
          <div className="rounded-lg bg-purple-100 p-2">
            <Webhook className="h-5 w-5 text-purple-600" />
          </div>
          <h2 className="text-lg font-semibold text-gray-900">
            Webhook Configuration
          </h2>
        </div>
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Webhook URL
            </label>
            <input
              type="url"
              value={webhookUrl}
              onChange={(e) => setWebhookUrl(e.target.value)}
              placeholder="https://your-server.com/webhook"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Webhook Secret
            </label>
            <input
              type="password"
              value={webhookSecret}
              onChange={(e) => setWebhookSecret(e.target.value)}
              placeholder="Enter webhook secret for signature verification"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-sm font-medium text-gray-700">
                Custom Headers
              </label>
              <button
                onClick={addHeader}
                className="flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700"
              >
                <Plus className="h-3 w-3" />
                Add Header
              </button>
            </div>
            <div className="space-y-2">
              {webhookHeaders.map((header, index) => (
                <div key={index} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={header.key}
                    onChange={(e) =>
                      updateHeader(index, "key", e.target.value)
                    }
                    placeholder="Header name"
                    className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                  <input
                    type="text"
                    value={header.value}
                    onChange={(e) =>
                      updateHeader(index, "value", e.target.value)
                    }
                    placeholder="Header value"
                    className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                  <button
                    onClick={() => removeHeader(index)}
                    className="rounded p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600"
                    title="Remove header"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
          <button
            onClick={handleTestWebhook}
            disabled={testingWebhook}
            className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:opacity-50"
          >
            {testingWebhook ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            {testingWebhook ? "Testing..." : "Test Webhook"}
          </button>
        </div>
      </div>

      {/* Notification Preferences */}
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-3">
          <div className="rounded-lg bg-amber-100 p-2">
            <Bell className="h-5 w-5 text-amber-600" />
          </div>
          <h2 className="text-lg font-semibold text-gray-900">
            Notification Preferences
          </h2>
        </div>
        <div className="space-y-4">
          {notificationOptions.map((option) => (
            <div
              key={option.key}
              className="flex items-center justify-between rounded-lg border border-gray-100 p-4 transition-colors hover:bg-gray-50"
            >
              <div>
                <p className="text-sm font-medium text-gray-900">
                  {option.label}
                </p>
                <p className="mt-0.5 text-xs text-gray-500">
                  {option.description}
                </p>
              </div>
              <button
                onClick={() => toggleNotification(option.key)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  notifications[option.key] ? "bg-blue-600" : "bg-gray-300"
                }`}
                role="switch"
                aria-checked={notifications[option.key]}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    notifications[option.key]
                      ? "translate-x-6"
                      : "translate-x-1"
                  }`}
                />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          {saving ? "Saving..." : "Save Settings"}
        </button>
      </div>
    </div>
  );
}
