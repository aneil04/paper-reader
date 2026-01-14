export interface Paper {
  id: string;
  title: string;
  authors: string[];
  year?: number;
  doi?: string;
  arxivId?: string;
  pdfUrl?: string;
  pdfFile?: File | null;
  citations: Citation[];
  parentId?: string; // For hierarchy tracking
  extractedText?: string; // Store extracted PDF text
}

export interface Citation {
  id: string;
  text: string;
  authors?: string[];
  title?: string;
  year?: number;
  doi?: string;
  arxivId?: string;
  pmid?: string; // PubMed ID
}
