import { create } from "zustand";
import type { ParsedEmail, GmailLabel, GmailFilter } from "@/types";

// ─── Store Types ─────────────────────────────────────────────────────────────

interface EmailState {
  emails: ParsedEmail[];
  selectedEmail: ParsedEmail | null;
  labels: GmailLabel[];
  filters: GmailFilter[];
  isLoading: boolean;
  searchQuery: string;
  selectedLabel: string | null;
}

interface EmailActions {
  setEmails: (emails: ParsedEmail[]) => void;
  setSelectedEmail: (email: ParsedEmail | null) => void;
  setLabels: (labels: GmailLabel[]) => void;
  setFilters: (filters: GmailFilter[]) => void;
  setLoading: (isLoading: boolean) => void;
  setSearchQuery: (query: string) => void;
  setSelectedLabel: (label: string | null) => void;
}

type EmailStore = EmailState & EmailActions;

// ─── Store ───────────────────────────────────────────────────────────────────

export const useEmailStore = create<EmailStore>((set) => ({
  // State
  emails: [],
  selectedEmail: null,
  labels: [],
  filters: [],
  isLoading: false,
  searchQuery: "",
  selectedLabel: null,

  // Actions
  setEmails: (emails) => set({ emails }),
  setSelectedEmail: (selectedEmail) => set({ selectedEmail }),
  setLabels: (labels) => set({ labels }),
  setFilters: (filters) => set({ filters }),
  setLoading: (isLoading) => set({ isLoading }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setSelectedLabel: (selectedLabel) => set({ selectedLabel }),
}));
