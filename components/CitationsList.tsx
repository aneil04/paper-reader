"use client";

import { usePaperStore } from "@/lib/store";
import { Citation } from "@/lib/types";
import { Card } from "@/components/ui/card";
import { useState } from "react";

interface CitationsListProps {
  onCitationClick: (citation: Citation) => void;
}

export function CitationsList({ onCitationClick }: CitationsListProps) {
  const { getActivePaper, papers } = usePaperStore();
  const activePaper = getActivePaper();
  const [loadingCitationId, setLoadingCitationId] = useState<string | null>(
    null
  );

  if (!activePaper) {
    return (
      <div className="p-4 text-muted-foreground text-sm">
        No paper selected
      </div>
    );
  }

  const citations = activePaper.citations || [];

  if (citations.length === 0) {
    return (
      <div className="p-4 text-muted-foreground text-sm">
        No citations found in this paper
      </div>
    );
  }

  const isPaperOpen = (citation: Citation): boolean => {
    return Array.from(papers.values()).some(
      (paper) =>
        paper.doi === citation.doi ||
        paper.arxivId === citation.arxivId ||
        paper.title.toLowerCase().includes(citation.text.toLowerCase().substring(0, 20))
    );
  };

  const handleCitationClick = async (citation: Citation) => {
    setLoadingCitationId(citation.id);
    try {
      await onCitationClick(citation);
    } finally {
      setLoadingCitationId(null);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="border-b h-10 box-border flex items-center px-4">
        <p className="text-sm text-muted-foreground">
          {citations.length} citation{citations.length !== 1 ? "s" : ""} found
        </p>
      </div>
      <div className="flex-1 overflow-y-auto">
        <div className="p-2 space-y-2">
          {citations.map((citation, index) => {
            const open = isPaperOpen(citation);
            return (
              <Card
                key={citation.id}
                className={`p-3 cursor-pointer transition-colors ${
                  open
                    ? "bg-primary/10 border-primary"
                    : "hover:bg-muted/50"
                }`}
                onClick={() => handleCitationClick(citation)}
              >
                <div className="space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="flex-shrink-0 w-6 h-6 rounded-full bg-muted flex items-center justify-center text-xs font-medium text-muted-foreground">
                        {index + 1}
                      </div>
                    </div>
                    <div className="flex-1">
                      {citation.authors && citation.authors.length > 0 ? (
                        <div className="font-medium text-sm">
                          {citation.authors.slice(0, 3).join(", ")}
                          {citation.authors.length > 3 && " et al."}
                        </div>
                      ) : (
                        <div className="font-medium text-sm">
                          {citation.text.substring(0, 60)}
                          {citation.text.length > 60 && "..."}
                        </div>
                      )}
                      {citation.title && (
                        <div className="text-xs text-muted-foreground mt-1">
                          {citation.title}
                        </div>
                      )}
                      {/* <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                        {citation.year && <span>{citation.year}</span>}
                        {citation.doi && (
                          <span className="truncate">DOI: {citation.doi}</span>
                        )}
                        {citation.arxivId && (
                          <span>arXiv: {citation.arxivId}</span>
                        )}
                      </div> */}
                    </div>
                    {loadingCitationId === citation.id && (
                      <div className="text-xs text-muted-foreground">
                        Loading...
                      </div>
                    )}
                    {open && loadingCitationId !== citation.id && (
                      <div className="text-xs text-primary">Open</div>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
