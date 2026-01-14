import { create } from "zustand";
import { Paper, Citation } from "./types";

interface PaperStore {
  papers: Map<string, Paper>;
  activeTabId: string | null;
  tabOrder: string[];
  
  // Actions
  addPaper: (paper: Paper) => void;
  updatePaper: (id: string, updates: Partial<Paper>) => void;
  setActiveTab: (id: string) => void;
  closeTab: (id: string) => void;
  getPaper: (id: string) => Paper | undefined;
  getActivePaper: () => Paper | undefined;
  getHierarchy: () => Paper[];
}

export const usePaperStore = create<PaperStore>((set, get) => ({
  papers: new Map(),
  activeTabId: null,
  tabOrder: [],

  addPaper: (paper: Paper) => {
    set((state) => {
      const newPapers = new Map(state.papers);
      newPapers.set(paper.id, paper);
      const newTabOrder = [...state.tabOrder];
      if (!newTabOrder.includes(paper.id)) {
        newTabOrder.push(paper.id);
      }
      return {
        papers: newPapers,
        activeTabId: paper.id,
        tabOrder: newTabOrder,
      };
    });
  },

  updatePaper: (id: string, updates: Partial<Paper>) => {
    set((state) => {
      const newPapers = new Map(state.papers);
      const existing = newPapers.get(id);
      if (existing) {
        newPapers.set(id, { ...existing, ...updates });
      }
      return { papers: newPapers };
    });
  },

  setActiveTab: (id: string) => {
    set({ activeTabId: id });
  },

  closeTab: (id: string) => {
    set((state) => {
      const newPapers = new Map(state.papers);
      newPapers.delete(id);
      const newTabOrder = state.tabOrder.filter((tabId) => tabId !== id);
      const newActiveTabId =
        state.activeTabId === id
          ? newTabOrder.length > 0
            ? newTabOrder[newTabOrder.length - 1]
            : null
          : state.activeTabId;
      return {
        papers: newPapers,
        tabOrder: newTabOrder,
        activeTabId: newActiveTabId,
      };
    });
  },

  getPaper: (id: string) => {
    return get().papers.get(id);
  },

  getActivePaper: () => {
    const state = get();
    if (!state.activeTabId) return undefined;
    return state.papers.get(state.activeTabId);
  },

  getHierarchy: () => {
    const state = get();
    const papers = Array.from(state.papers.values());
    
    // Build hierarchy tree
    const rootPapers = papers.filter((p) => !p.parentId);
    const hierarchy: Paper[] = [];
    
    function addChildren(parent: Paper, depth: number = 0) {
      hierarchy.push({ ...parent, depth } as Paper & { depth: number });
      const children = papers.filter((p) => p.parentId === parent.id);
      children.forEach((child) => addChildren(child, depth + 1));
    }
    
    rootPapers.forEach((root) => addChildren(root));
    return hierarchy;
  },
}));
