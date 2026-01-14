"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { Document, Page, pdfjs } from "react-pdf";

import 'react-pdf/dist/Page/TextLayer.css';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import { usePaperStore } from "@/lib/store";


// Set up PDF.js worker for Next.js
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;


interface PDFViewerProps {
  file: File | string | null;
}

export function PDFViewer({ file }: PDFViewerProps) {
  const { updatePaper, getActivePaper } = usePaperStore();
  const [numPages, setNumPages] = useState<number>(0);
  const [scale, setScale] = useState<number>(1.5);
  const [loading, setLoading] = useState<boolean>(false);
  const [fileData, setFileData] = useState<string | ArrayBuffer | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Memoize PDF options to prevent unnecessary reloads
  const pdfOptions = useMemo(
    () => ({
      cMapUrl: `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/cmaps/`,
      cMapPacked: true,
    }),
    [] // pdfjs.version is stable, so no dependencies needed
  );

  // Convert File to ArrayBuffer or use string URL
  useEffect(() => {
    let blobUrl: string | null = null;

    if (!file) {
      setTimeout(() => {
        setFileData(null);
      }, 0);
      return;
    }

    if (typeof file === "string") {
      setTimeout(() => {
        setFileData(file);
      }, 0);
      return;
    }

    // Convert File to ArrayBuffer for better compatibility
    const convertFile = async () => {
      try {
        const arrayBuffer = await file.arrayBuffer();
        setFileData(arrayBuffer);
      } catch (error) {
        console.error("Error converting file to ArrayBuffer:", error);
        // Fallback to blob URL
        blobUrl = URL.createObjectURL(file);
        setFileData(blobUrl);
      }
    };

    convertFile()

    // Cleanup blob URL if we used it
    return () => {
      if (blobUrl) {
        URL.revokeObjectURL(blobUrl);
      }
    };
  }, [file, getActivePaper, updatePaper]);

  // Handle mouse wheel zoom (Ctrl/Cmd + Wheel)
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const handleWheel = (e: WheelEvent) => {
      // Check if Ctrl (Windows/Linux) or Cmd (Mac) is pressed
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        const delta = e.deltaY > 0 ? -0.1 : 0.1;
        setScale((prev) => {
          const newScale = Math.max(0.5, Math.min(2.0, prev + delta));
          return newScale;
        });
      }
    };

    container.addEventListener('wheel', handleWheel, { passive: false });

    return () => {
      container.removeEventListener('wheel', handleWheel);
    };
  }, []);

  function onDocumentLoadSuccess({ numPages }: { numPages: number }) {
    setNumPages(numPages);
    setLoading(false);
  }

  function onDocumentLoadError(error: Error) {
    console.error("Error loading PDF:", error);
    setLoading(false);
  }

  if (!file) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground">
        No PDF loaded
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* PDF Display */}
      <div ref={scrollContainerRef} className="flex-1 overflow-y-auto">
        <div className="flex flex-col items-center p-4 gap-4">
          {loading && <div className="text-muted-foreground">Loading PDF...</div>}
          {fileData && (
            <Document
              file={fileData}
              onLoadSuccess={onDocumentLoadSuccess}
              onLoadError={onDocumentLoadError}
              loading={<div className="text-muted-foreground">Loading PDF...</div>}
              options={pdfOptions}
            >
              {Array.from(new Array(numPages), (el, index) => (
                <Page
                  key={`page_${index + 1}`}
                  pageNumber={index + 1}
                  scale={scale}
                  renderTextLayer={true}
                  renderAnnotationLayer={true}
                  className="mb-4"
                />
              ))}
            </Document>
          )}
        </div>
      </div>
    </div>
  );
}
