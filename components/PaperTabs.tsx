"use client";

import { Button } from "@/components/ui/button";
import { usePaperStore } from "@/lib/store";
import { X } from "lucide-react";

export function PaperTabs() {
  const { tabOrder, activeTabId, setActiveTab, closeTab, getPaper } =
    usePaperStore();

  if (tabOrder.length === 0) {
    return null;
  }

  return (
    <div className="flex items-center gap-1 h-10 border-b box-border overflow-x-auto">
      {tabOrder.map((tabId) => {
        const paper = getPaper(tabId);
        if (!paper) return null;

        const isActive = tabId === activeTabId;
        const displayTitle = paper.title.length > 30
          ? `${paper.title.substring(0, 30)}...`
          : paper.title;

        return (
          <div
            key={tabId}
            className={`flex items-center gap-2 px-4 border-b-2 h-full box-border transition-colors cursor-pointer ${
              isActive
                ? "border-primary bg-primary/5"
                : "border-transparent hover:bg-muted/50"
            }`}
            onClick={() => setActiveTab(tabId)}
          >
            <span className="text-sm whitespace-nowrap">{displayTitle}</span>
            <Button
              variant="ghost"
              size="icon-sm"
              className="h-5 w-5"
              onClick={(e) => {
                e.stopPropagation();
                closeTab(tabId);
              }}
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
        );
      })}
    </div>
  );
}
