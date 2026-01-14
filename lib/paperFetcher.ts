import axios from "axios";
import { Paper, Citation } from "./types";
import { v4 as uuidv4 } from "uuid";

/**
 * Fetch paper metadata from DOI
 */
export async function fetchPaperByDOI(doi: string): Promise<Partial<Paper> | null> {
  try {
    const response = await axios.get(
      `/api/fetch-paper/doi?doi=${encodeURIComponent(doi)}`,
      {
        timeout: 10000,
      }
    );

    return {
      ...response.data,
      doi,
    };
  } catch (error) {
    console.error("Error fetching paper by DOI:", error);
    return null;
  }
}

/**
 * Fetch paper from arXiv
 */
export async function fetchPaperByArxiv(arxivId: string): Promise<Partial<Paper> | null> {
  try {
    const response = await axios.get(
      `/api/fetch-paper/arxiv?arxivId=${encodeURIComponent(arxivId)}`,
      {
        timeout: 10000,
      }
    );

    return response.data;
  } catch (error) {
    console.error("Error fetching paper from arXiv:", error);
    return null;
  }
}

/**
 * Fetch paper from PubMed
 */
export async function fetchPaperByPubMed(pmid: string): Promise<Partial<Paper> | null> {
  try {
    const response = await axios.get(
      `/api/fetch-paper/pubmed?pmid=${encodeURIComponent(pmid)}`,
      {
        timeout: 10000,
      }
    );

    return response.data;
  } catch (error) {
    console.error("Error fetching paper from PubMed:", error);
    return null;
  }
}

/**
 * Fetch paper based on citation information
 */
export async function fetchPaperFromCitation(citation: Citation): Promise<Paper | null> {
  let metadata: Partial<Paper> | null = null;

  // Try DOI first (most reliable)
  if (citation.doi) {
    metadata = await fetchPaperByDOI(citation.doi);
    if (metadata) {
      metadata.doi = citation.doi;
    }
  }

  // Try arXiv if DOI didn't work
  if (!metadata && citation.arxivId) {
    metadata = await fetchPaperByArxiv(citation.arxivId);
    if (metadata) {
      metadata.arxivId = citation.arxivId;
    }
  }

  // Try PubMed if available
  if (!metadata && citation.pmid) {
    metadata = await fetchPaperByPubMed(citation.pmid);
  }

  // If we found metadata, create a Paper object
  if (metadata) {
    return {
      id: uuidv4(),
      title: metadata.title || "Unknown Title",
      authors: metadata.authors || [],
      year: metadata.year,
      doi: metadata.doi,
      arxivId: metadata.arxivId,
      pdfUrl: metadata.pdfUrl,
      citations: [],
      parentId: undefined,
    };
  }

  // If no metadata found, create a paper with just the citation text
  return {
    id: uuidv4(),
    title: citation.title || citation.text.substring(0, 100),
    authors: citation.authors || [],
    year: citation.year,
    doi: citation.doi,
    arxivId: citation.arxivId,
    citations: [],
    parentId: undefined,
  };
}
