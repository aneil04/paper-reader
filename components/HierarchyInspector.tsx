"use client";

import { usePaperStore } from "@/lib/store";
import { Paper } from "@/lib/types";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { ChevronRight, FileText } from "lucide-react";
import { useState } from "react";

export function HierarchyInspector() {
  const { papers, setActiveTab, activeTabId } = usePaperStore();
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const hierarchy = buildHierarchy(Array.from(papers.values()));

  function buildHierarchy(allPapers: Paper[]) {
    const roots = allPapers.filter((p) => !p.parentId);

    function buildTree(paper: typeof allPapers[0], depth: number = 0): TreeNode[] {
      const node: TreeNode = {
        paper,
        depth,
        children: [],
      };

      const children = allPapers.filter((p) => p.parentId === paper.id);
      node.children = children.flatMap((child) => buildTree(child, depth + 1));

      return [node];
    }

    return roots.flatMap((root) => buildTree(root));
  }

  const toggleExpanded = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const renderNode = (node: TreeNode) => {
    const { paper, depth, children } = node;
    const isExpanded = expanded.has(paper.id);
    const isActive = paper.id === activeTabId;
    const hasChildren = children.length > 0;

    return (
      <div key={paper.id}>
        <div
          className={`flex items-center gap-2 px-2 py-1.5 rounded-md cursor-pointer transition-colors ${
            isActive ? "bg-primary/10 text-primary" : "hover:bg-muted/50"
          }`}
          style={{ paddingLeft: `${depth * 16 + 8}px` }}
          onClick={() => setActiveTab(paper.id)}
        >
          {hasChildren && (
            <Button
              variant="ghost"
              size="icon-sm"
              className="h-5 w-5"
              onClick={(e) => {
                e.stopPropagation();
                toggleExpanded(paper.id);
              }}
            >
              <ChevronRight
                className={`h-3 w-3 transition-transform ${
                  isExpanded ? "rotate-90" : ""
                }`}
              />
            </Button>
          )}
          {!hasChildren && <div className="w-5" />}
          <FileText className="h-4 w-4 flex-shrink-0" />
          <span className="text-sm truncate flex-1">
            {paper.title.length > 40
              ? `${paper.title.substring(0, 40)}...`
              : paper.title}
          </span>
        </div>
        {isExpanded &&
          children.map((child) => renderNode(child))}
      </div>
    );
  };

  if (hierarchy.length === 0) {
    return (
      <div className="p-4 text-muted-foreground text-sm">
        No papers loaded
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="border-b h-10 box-border flex items-center px-4">
        <p className="text-sm text-muted-foreground">
          Paper navigation tree
        </p>
      </div>
      <ScrollArea className="flex-1">
        <div className="p-2 space-y-1">
          {hierarchy.map((node) => renderNode(node))}
        </div>
      </ScrollArea>
    </div>
  );
}

interface TreeNode {
  paper: Paper;
  depth: number;
  children: TreeNode[];
}
