import { gmail_v1 } from "googleapis";

// ─── Types ───────────────────────────────────────────────────────────────────

export interface ParsedEmailHeaders {
  from: string;
  to: string;
  subject: string;
  date: string;
}

export interface ParsedMessage {
  id: string;
  threadId: string;
  labelIds: string[];
  snippet: string;
  headers: ParsedEmailHeaders;
  body: string;
  hasAttachment: boolean;
  isRead: boolean;
  isStarred: boolean;
}

export interface MessageListResponse {
  messages: gmail_v1.Schema$Message[];
  nextPageToken?: string | null;
  resultSizeEstimate?: number | null;
}

export interface GmailLabel {
  id: string;
  name: string;
  type: string;
  messagesTotal?: number;
  messagesUnread?: number;
  labelListVisibility?: string;
  messageListVisibility?: string;
}

export interface GmailFilter {
  id: string;
  criteria: gmail_v1.Schema$FilterCriteria;
  action: gmail_v1.Schema$FilterAction;
}

export interface GmailProfile {
  emailAddress: string;
  messagesTotal: number;
  threadsTotal: number;
  historyId: string;
}

type Gmail = gmail_v1.Gmail;

// ─── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Decodes a base64url-encoded string to UTF-8 text.
 */
function decodeBase64Url(encoded: string): string {
  const base64 = encoded.replace(/-/g, "+").replace(/_/g, "/");
  const buffer = Buffer.from(base64, "base64");
  return buffer.toString("utf-8");
}

/**
 * Recursively searches MIME parts for the specified MIME type and returns the
 * decoded body content. Prefers text/html over text/plain when mimeType is
 * not specified.
 */
function extractBody(
  payload: gmail_v1.Schema$MessagePart,
  preferredMimeType?: "text/plain" | "text/html"
): string {
  // Direct body on the payload
  if (payload.body?.data) {
    if (!preferredMimeType || payload.mimeType === preferredMimeType) {
      return decodeBase64Url(payload.body.data);
    }
  }

  // Recurse into parts
  if (payload.parts && payload.parts.length > 0) {
    // First try preferred MIME type
    if (preferredMimeType) {
      for (const part of payload.parts) {
        if (part.mimeType === preferredMimeType && part.body?.data) {
          return decodeBase64Url(part.body.data);
        }
        if (part.parts) {
          const nested = extractBody(part, preferredMimeType);
          if (nested) return nested;
        }
      }
    }

    // Fall back: try text/html first, then text/plain
    for (const mimeType of ["text/html", "text/plain"] as const) {
      for (const part of payload.parts) {
        if (part.mimeType === mimeType && part.body?.data) {
          return decodeBase64Url(part.body.data);
        }
        if (part.parts) {
          const nested = extractBody(part, mimeType);
          if (nested) return nested;
        }
      }
    }
  }

  // Last resort: decode whatever body data exists
  if (payload.body?.data) {
    return decodeBase64Url(payload.body.data);
  }

  return "";
}

/**
 * Parses email body from a Gmail message payload. Handles both text/plain and
 * text/html content types with base64url decoding.
 */
export function parseEmailBody(
  payload: gmail_v1.Schema$MessagePart
): string {
  return extractBody(payload);
}

/**
 * Extracts header values from a Gmail message payload.
 */
function parseHeaders(
  payload: gmail_v1.Schema$MessagePart
): ParsedEmailHeaders {
  const headers = payload.headers ?? [];
  const getHeader = (name: string): string => {
    const header = headers.find(
      (h) => h.name?.toLowerCase() === name.toLowerCase()
    );
    return header?.value ?? "";
  };

  return {
    from: getHeader("From"),
    to: getHeader("To"),
    subject: getHeader("Subject"),
    date: getHeader("Date"),
  };
}

/**
 * Checks whether a message payload has file attachments.
 */
function hasAttachments(payload: gmail_v1.Schema$MessagePart): boolean {
  if (payload.filename && payload.filename.length > 0 && payload.body?.attachmentId) {
    return true;
  }
  if (payload.parts) {
    return payload.parts.some((part) => hasAttachments(part));
  }
  return false;
}

// ─── Gmail API Functions ─────────────────────────────────────────────────────

/**
 * Lists messages matching an optional query.
 */
export async function listMessages(
  gmail: Gmail,
  query?: string,
  maxResults: number = 20
): Promise<MessageListResponse> {
  const response = await gmail.users.messages.list({
    userId: "me",
    q: query ?? undefined,
    maxResults,
  });

  return {
    messages: response.data.messages ?? [],
    nextPageToken: response.data.nextPageToken,
    resultSizeEstimate: response.data.resultSizeEstimate,
  };
}

/**
 * Gets a full message by ID with parsed headers and body.
 */
export async function getMessage(
  gmail: Gmail,
  messageId: string
): Promise<ParsedMessage> {
  const response = await gmail.users.messages.get({
    userId: "me",
    id: messageId,
    format: "full",
  });

  const message = response.data;
  const payload = message.payload!;
  const headers = parseHeaders(payload);
  const body = parseEmailBody(payload);
  const labelIds = message.labelIds ?? [];

  return {
    id: message.id!,
    threadId: message.threadId!,
    labelIds,
    snippet: message.snippet ?? "",
    headers,
    body,
    hasAttachment: hasAttachments(payload),
    isRead: !labelIds.includes("UNREAD"),
    isStarred: labelIds.includes("STARRED"),
  };
}

/**
 * Modifies labels on a message.
 */
export async function modifyMessage(
  gmail: Gmail,
  messageId: string,
  addLabelIds?: string[],
  removeLabelIds?: string[]
): Promise<gmail_v1.Schema$Message> {
  const response = await gmail.users.messages.modify({
    userId: "me",
    id: messageId,
    requestBody: {
      addLabelIds: addLabelIds ?? [],
      removeLabelIds: removeLabelIds ?? [],
    },
  });

  return response.data;
}

/**
 * Moves a message to trash.
 */
export async function trashMessage(
  gmail: Gmail,
  messageId: string
): Promise<gmail_v1.Schema$Message> {
  const response = await gmail.users.messages.trash({
    userId: "me",
    id: messageId,
  });

  return response.data;
}

/**
 * Lists all labels for the authenticated user.
 */
export async function listLabels(gmail: Gmail): Promise<GmailLabel[]> {
  const response = await gmail.users.labels.list({
    userId: "me",
  });

  const labels = response.data.labels ?? [];

  return labels.map((label) => ({
    id: label.id!,
    name: label.name!,
    type: label.type ?? "user",
    messagesTotal: label.messagesTotal ?? undefined,
    messagesUnread: label.messagesUnread ?? undefined,
    labelListVisibility: label.labelListVisibility ?? undefined,
    messageListVisibility: label.messageListVisibility ?? undefined,
  }));
}

/**
 * Creates a new label.
 */
export async function createLabel(
  gmail: Gmail,
  name: string,
  labelListVisibility?: "labelShow" | "labelShowIfUnread" | "labelHide",
  messageListVisibility?: "show" | "hide"
): Promise<GmailLabel> {
  const response = await gmail.users.labels.create({
    userId: "me",
    requestBody: {
      name,
      labelListVisibility: labelListVisibility ?? "labelShow",
      messageListVisibility: messageListVisibility ?? "show",
    },
  });

  const label = response.data;
  return {
    id: label.id!,
    name: label.name!,
    type: label.type ?? "user",
    labelListVisibility: label.labelListVisibility ?? undefined,
    messageListVisibility: label.messageListVisibility ?? undefined,
  };
}

/**
 * Updates an existing label.
 */
export async function updateLabel(
  gmail: Gmail,
  labelId: string,
  name: string,
  labelListVisibility?: "labelShow" | "labelShowIfUnread" | "labelHide",
  messageListVisibility?: "show" | "hide"
): Promise<GmailLabel> {
  const response = await gmail.users.labels.update({
    userId: "me",
    id: labelId,
    requestBody: {
      name,
      labelListVisibility: labelListVisibility ?? "labelShow",
      messageListVisibility: messageListVisibility ?? "show",
    },
  });

  const label = response.data;
  return {
    id: label.id!,
    name: label.name!,
    type: label.type ?? "user",
    labelListVisibility: label.labelListVisibility ?? undefined,
    messageListVisibility: label.messageListVisibility ?? undefined,
  };
}

/**
 * Deletes a label by ID.
 */
export async function deleteLabel(
  gmail: Gmail,
  labelId: string
): Promise<void> {
  await gmail.users.labels.delete({
    userId: "me",
    id: labelId,
  });
}

/**
 * Lists all filters for the authenticated user.
 */
export async function listFilters(gmail: Gmail): Promise<GmailFilter[]> {
  const response = await gmail.users.settings.filters.list({
    userId: "me",
  });

  const filters = response.data.filter ?? [];

  return filters.map((filter) => ({
    id: filter.id!,
    criteria: filter.criteria ?? {},
    action: filter.action ?? {},
  }));
}

/**
 * Creates a new filter.
 */
export async function createFilter(
  gmail: Gmail,
  criteria: {
    from?: string;
    to?: string;
    subject?: string;
    query?: string;
  },
  action: {
    addLabelIds?: string[];
    removeLabelIds?: string[];
    forward?: string;
  }
): Promise<GmailFilter> {
  const response = await gmail.users.settings.filters.create({
    userId: "me",
    requestBody: {
      criteria,
      action,
    },
  });

  const filter = response.data;
  return {
    id: filter.id!,
    criteria: filter.criteria ?? {},
    action: filter.action ?? {},
  };
}

/**
 * Deletes a filter by ID.
 */
export async function deleteFilter(
  gmail: Gmail,
  filterId: string
): Promise<void> {
  await gmail.users.settings.filters.delete({
    userId: "me",
    id: filterId,
  });
}

/**
 * Gets the authenticated user's email profile.
 */
export async function getProfile(gmail: Gmail): Promise<GmailProfile> {
  const response = await gmail.users.getProfile({
    userId: "me",
  });

  return {
    emailAddress: response.data.emailAddress!,
    messagesTotal: response.data.messagesTotal!,
    threadsTotal: response.data.threadsTotal!,
    historyId: response.data.historyId!,
  };
}
