// ─── Email Types ─────────────────────────────────────────────────────────────

export interface ParsedEmail {
  id: string;
  threadId: string;
  from: string;
  to: string;
  subject: string;
  body: string;
  snippet: string;
  date: string;
  labels: string[];
  hasAttachment: boolean;
  isRead: boolean;
  isStarred: boolean;
}

// ─── Gmail Label Types ───────────────────────────────────────────────────────

export interface GmailLabel {
  id: string;
  name: string;
  type: "system" | "user";
  messagesTotal?: number;
  messagesUnread?: number;
  labelListVisibility?: string;
  messageListVisibility?: string;
}

// ─── Gmail Filter Types ─────────────────────────────────────────────────────

export interface FilterCriteria {
  from?: string;
  to?: string;
  subject?: string;
  query?: string;
  hasAttachment?: boolean;
  excludeChats?: boolean;
  size?: number;
  sizeComparison?: "larger" | "smaller";
}

export interface FilterAction {
  addLabelIds?: string[];
  removeLabelIds?: string[];
  forward?: string;
}

export interface GmailFilter {
  id: string;
  criteria: FilterCriteria;
  action: FilterAction;
}

// ─── Rule Types ──────────────────────────────────────────────────────────────

export interface RuleCondition {
  field:
    | "from"
    | "to"
    | "subject"
    | "body"
    | "hasAttachment"
    | "label"
    | "date";
  operator:
    | "contains"
    | "equals"
    | "startsWith"
    | "endsWith"
    | "matches"
    | "greaterThan"
    | "lessThan";
  value: string;
}

export interface RuleAction {
  type:
    | "addLabel"
    | "removeLabel"
    | "archive"
    | "markRead"
    | "markImportant"
    | "webhook"
    | "forward";
  value?: string;
}

export interface CustomRuleConfig {
  conditions: RuleCondition[];
  actions: RuleAction[];
  matchMode: "all" | "any";
}

// ─── Webhook Types ───────────────────────────────────────────────────────────

export interface WebhookPayload {
  event: string;
  email: ParsedEmail;
  rule?: {
    id: string;
    name: string;
  };
  timestamp: string;
}

// ─── Notification Types ──────────────────────────────────────────────────────

export type NotificationStatus = "sent" | "failed" | "pending";
