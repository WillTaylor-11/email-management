// ─── Types ───────────────────────────────────────────────────────────────────

export interface ParsedEmail {
  id: string;
  from: string;
  to: string;
  subject: string;
  body: string;
  date: string;
  labels: string[];
  hasAttachment: boolean;
}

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

export interface Rule {
  id: string;
  name: string;
  priority: number;
  conditions: RuleCondition[];
  actions: RuleAction[];
  enabled: boolean;
}

export interface RuleEvaluationResult {
  matched: boolean;
  actions: RuleAction[];
}

export interface ProcessingResult {
  ruleId: string;
  ruleName: string;
  matched: boolean;
  actions: RuleAction[];
}

// ─── Condition Evaluation ────────────────────────────────────────────────────

/**
 * Gets the string value of a field from the parsed email for comparison.
 */
function getFieldValue(field: RuleCondition["field"], email: ParsedEmail): string {
  switch (field) {
    case "from":
      return email.from;
    case "to":
      return email.to;
    case "subject":
      return email.subject;
    case "body":
      return email.body;
    case "hasAttachment":
      return String(email.hasAttachment);
    case "label":
      return email.labels.join(",");
    case "date":
      return email.date;
    default:
      return "";
  }
}

/**
 * Evaluates a single rule condition against a parsed email.
 */
export function evaluateCondition(
  condition: RuleCondition,
  email: ParsedEmail
): boolean {
  const fieldValue = getFieldValue(condition.field, email);
  const conditionValue = condition.value;

  // Special handling for hasAttachment field
  if (condition.field === "hasAttachment") {
    const expected = conditionValue.toLowerCase() === "true";
    return email.hasAttachment === expected;
  }

  // Special handling for label field — check if the label is present
  if (condition.field === "label") {
    switch (condition.operator) {
      case "contains":
        return email.labels.some(
          (l) => l.toLowerCase().includes(conditionValue.toLowerCase())
        );
      case "equals":
        return email.labels.some(
          (l) => l.toLowerCase() === conditionValue.toLowerCase()
        );
      default:
        return email.labels.some(
          (l) => l.toLowerCase().includes(conditionValue.toLowerCase())
        );
    }
  }

  // Special handling for date comparisons
  if (condition.field === "date") {
    const emailDate = new Date(email.date).getTime();
    const compareDate = new Date(conditionValue).getTime();

    if (isNaN(emailDate) || isNaN(compareDate)) {
      return false;
    }

    switch (condition.operator) {
      case "greaterThan":
        return emailDate > compareDate;
      case "lessThan":
        return emailDate < compareDate;
      case "equals":
        return emailDate === compareDate;
      default:
        return false;
    }
  }

  // String-based comparisons (case-insensitive)
  const fieldLower = fieldValue.toLowerCase();
  const valueLower = conditionValue.toLowerCase();

  switch (condition.operator) {
    case "contains":
      return fieldLower.includes(valueLower);
    case "equals":
      return fieldLower === valueLower;
    case "startsWith":
      return fieldLower.startsWith(valueLower);
    case "endsWith":
      return fieldLower.endsWith(valueLower);
    case "matches":
      try {
        const regex = new RegExp(conditionValue, "i");
        return regex.test(fieldValue);
      } catch {
        return false;
      }
    case "greaterThan":
      return fieldLower > valueLower;
    case "lessThan":
      return fieldLower < valueLower;
    default:
      return false;
  }
}

// ─── Rule Evaluation ─────────────────────────────────────────────────────────

/**
 * Evaluates all conditions in a rule against an email using AND logic.
 * Returns whether the rule matched and the associated actions.
 */
export function evaluateRule(
  rule: Rule,
  email: ParsedEmail
): RuleEvaluationResult {
  if (!rule.enabled) {
    return { matched: false, actions: [] };
  }

  if (rule.conditions.length === 0) {
    return { matched: false, actions: [] };
  }

  const allConditionsMet = rule.conditions.every((condition) =>
    evaluateCondition(condition, email)
  );

  return {
    matched: allConditionsMet,
    actions: allConditionsMet ? rule.actions : [],
  };
}

// ─── Email Processing ────────────────────────────────────────────────────────

/**
 * Processes an email against all provided rules, sorted by priority (lower
 * number = higher priority). Returns all matched actions across all rules.
 */
export function processEmailWithRules(
  rules: Rule[],
  email: ParsedEmail
): ProcessingResult[] {
  const sortedRules = [...rules].sort((a, b) => a.priority - b.priority);

  const results: ProcessingResult[] = [];

  for (const rule of sortedRules) {
    const { matched, actions } = evaluateRule(rule, email);

    if (matched) {
      results.push({
        ruleId: rule.id,
        ruleName: rule.name,
        matched: true,
        actions,
      });
    }
  }

  return results;
}
