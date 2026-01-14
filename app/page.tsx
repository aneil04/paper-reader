"use client";

import { useState } from "react";
import { PDFUpload } from "@/components/PDFUpload";
import { PDFViewer } from "@/components/PDFViewer";
import { PaperTabs } from "@/components/PaperTabs";
import { CitationsList } from "@/components/CitationsList";
import { HierarchyInspector } from "@/components/HierarchyInspector";
import { usePaperStore } from "@/lib/store";
import { extractTextFromPDF, extractTextFromPDFUrl } from "@/lib/pdfParser";
import { extractCitations } from "@/lib/citationExtractor";
import { fetchPaperFromCitation } from "@/lib/paperFetcher";
import { Paper, Citation } from "@/lib/types";
import { v4 as uuidv4 } from "uuid";

export default function Home() {
  const { addPaper, getActivePaper, setActiveTab } = usePaperStore();
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePDFUpload = async (file: File) => {
    setIsProcessing(true);
    try {
      // Extract text from PDF
      const text = await extractTextFromPDF(file);

      // Extract citations
      // Note: extractCitations expects an object with a text property
      const citations = extractCitations(text);

      // Create paper object
      const paper: Paper = {
        id: uuidv4(),
        title: file.name.replace(".pdf", ""),
        authors: [],
        citations,
        pdfFile: file,
        extractedText: text,
      };

      // Add paper to store
      addPaper(paper);
    } catch (error) {
      console.error("Error processing PDF:", error);
      alert("Failed to process PDF. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCitationClick = async (citation: Citation) => {
    // console.log("opening citiation", citation)
    try {
      // Fetch paper from citation
      const activePaper = getActivePaper();
      if (!activePaper) return;

      const fetchedPaper = await fetchPaperFromCitation(citation);
      if (!fetchedPaper) {
        alert("Could not fetch paper. You may need to upload it manually.");
        return;
      }

      // Set parent relationship
      fetchedPaper.parentId = activePaper.id;

      // If we have a PDF URL (e.g., from arXiv), fetch and extract citations
      if (fetchedPaper.pdfUrl) {
        try {
          // Extract text from the PDF
          const text = await extractTextFromPDFUrl(fetchedPaper.pdfUrl);
          
          // Extract citations from the text
          // Note: extractCitations expects an object with a text property
          const citations = extractCitations(text);
          
          // Update the paper with extracted text and citations
          fetchedPaper.extractedText = text;
          fetchedPaper.citations = citations;
        } catch (error) {
          console.error("Error extracting citations from PDF:", error);
          // Continue even if citation extraction fails
        }
      }

      // Add paper to store
      addPaper(fetchedPaper);
      setActiveTab(fetchedPaper.id);
    } catch (error) {
      console.error("Error fetching paper:", error);
      alert("Failed to fetch paper. Please try again.");
    }
  };

  const activePaper = getActivePaper();

  return (
    <div className="flex h-screen flex-col">
      {/* Main Content */}
      {activePaper ? (
        <div className="flex flex-1 overflow-hidden">
          {/* Left: Hierarchy Inspector */}
          <div className="w-64 border-r flex-shrink-0">
            <HierarchyInspector />
          </div>

          {/* Center: PDF Viewer with Tabs */}
          <div className="flex-1 flex flex-col min-w-0">
            <PaperTabs />
            <div className="flex-1 overflow-hidden">
              <PDFViewer
                file={activePaper.pdfFile || activePaper.pdfUrl || null}
              />
            </div>
          </div>

          {/* Right: Citations List */}
          <div className="w-80 border-l flex-shrink-0">
            <CitationsList onCitationClick={handleCitationClick} />
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="max-w-md w-full">
            <PDFUpload onUpload={handlePDFUpload} isProcessing={isProcessing} />
          </div>
        </div>
      )}
    </div>
  );
}
