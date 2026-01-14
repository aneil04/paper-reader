import { Citation } from "./types";
import { v4 as uuidv4 } from "uuid";

/**
 * Extract citations from PDF text using pattern matching
 * This is a basic implementation that looks for common citation patterns
 */
export function extractCitations(text: any): Citation[] {
  const citations: Citation[] = [];

  // Pattern 1: Author et al. (Year) or Author, Author, & Author (Year)
  const authorYearPattern = /([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*(?:\s+et\s+al\.)?(?:\s*,\s*[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)*(?:\s*&\s*[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)?)\s*\((\d{4})\)/g;
  
  // Pattern 2: [1], [2-5], [1,2,3] - numbered citations
  const numberedPattern = /\[(\d+(?:[-,]\d+)*)\]/g;
  
  // Pattern 3: DOI patterns
  const doiPattern = /(?:doi|DOI)[:\s]*10\.\d+\/[^\s\)]+/gi;
  
  // Pattern 4: arXiv patterns
  const arxivPattern = /arxiv[:\s]*(?:abs\/)?(\d{4}\.\d{4,5}(?:v\d+)?)/gi;
  
  // Extract author-year citations
  let match;
  const seenCitations = new Set<string>();
  
  // First, try to find author-year citations
  while ((match = authorYearPattern.exec(text.text)) !== null) {
    const authors = match[1].trim();
    const year = parseInt(match[2], 10);
    const citationKey = `${authors}-${year}`;
    
    if (!seenCitations.has(citationKey)) {
      seenCitations.add(citationKey);
      citations.push({
        id: uuidv4(),
        text: match[0],
        authors: parseAuthors(authors),
        year,
      });
    }
  }
  
//   // Extract numbered citations
//   while ((match = numberedPattern.exec(text.text)) !== null) {
//     const numbers = match[1];
//     const citationKey = `[${numbers}]`;
    
//     if (!seenCitations.has(citationKey)) {
//       seenCitations.add(citationKey);
//       citations.push({
//         id: uuidv4(),
//         text: match[0],
//       });
//     }
//   }
  
  // Extract DOIs
  while ((match = doiPattern.exec(text.text)) !== null) {
    const doiMatch = match[0].match(/10\.\d+\/[^\s\)]+/i);
    if (doiMatch) {
      const doi = doiMatch[0];
      const citationKey = `doi-${doi}`;
      
      if (!seenCitations.has(citationKey)) {
        seenCitations.add(citationKey);
        citations.push({
          id: uuidv4(),
          text: match[0],
          doi,
        });
      }
    }
  }
  
  // Extract arXiv IDs
  while ((match = arxivPattern.exec(text.text)) !== null) {
    const arxivId = match[1];
    const citationKey = `arxiv-${arxivId}`;
    
    if (!seenCitations.has(citationKey)) {
      seenCitations.add(citationKey);
      citations.push({
        id: uuidv4(),
        text: match[0],
        arxivId,
      });
    }
  }
  
  console.log(citations)
  console.log("----")
  return citations;
}

function parseAuthors(authorString: string): string[] {
  // Split by commas and "&", clean up "et al."
  return authorString
    .replace(/\s+et\s+al\./gi, "")
    .split(/[,\s]&[,\s]|,/)
    .map((author) => author.trim())
    .filter((author) => author.length > 0);
}
