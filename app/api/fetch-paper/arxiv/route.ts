import { NextRequest, NextResponse } from "next/server";
import axios from "axios";
import { parseString } from "xml2js";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const arxivId = searchParams.get("arxivId");

    if (!arxivId) {
      return NextResponse.json(
        { error: "arxivId parameter is required" },
        { status: 400 }
      );
    }

    // Clean arxiv ID (remove version if present for search)
    const cleanId = arxivId.split("v")[0];
    
    const response = await axios.get(
      `http://export.arxiv.org/api/query?id_list=${cleanId}`,
      {
        timeout: 10000,
        headers: {
          "Accept": "application/atom+xml",
        },
        responseType: "text",
      }
    );

    // Parse XML response
    const xmlData = await new Promise<any>((resolve, reject) => {
      parseString(response.data, { 
        explicitArray: false,
        mergeAttrs: false,
        explicitCharkey: false 
      }, (err, result) => {
        if (err) reject(err);
        else resolve(result);
      });
    });

    const feed = xmlData?.feed;
    if (!feed) {
      return NextResponse.json(
        { error: "Paper not found" },
        { status: 404 }
      );
    }

    // Handle both single entry and array of entries
    const entry = Array.isArray(feed.entry) ? feed.entry[0] : feed.entry;
    if (!entry) {
      return NextResponse.json(
        { error: "Paper not found" },
        { status: 404 }
      );
    }
    
    // Extract title (can be string or array)
    const title = Array.isArray(entry.title) 
      ? entry.title[0] 
      : typeof entry.title === 'string' 
      ? entry.title 
      : entry.title?._ || entry.title || "";
    
    // Extract authors
    let authors: string[] = [];
    if (Array.isArray(entry.author)) {
      authors = entry.author.map((a: any) => a.name?._ || a.name || "");
    } else if (entry.author) {
      authors = [entry.author.name?._ || entry.author.name || ""];
    }
    
    // Extract published date
    const published = Array.isArray(entry.published)
      ? entry.published[0]
      : entry.published?._ || entry.published || "";
    
    // Find PDF link - xml2js puts attributes in $ object
    const links = Array.isArray(entry.link) ? entry.link : entry.link ? [entry.link] : [];
    const pdfLink = links.find((l: any) => {
      const type = l.$?.type || l.type;
      return type === "application/pdf";
    });
    const pdfUrl = pdfLink?.$?.href || pdfLink?.href || null;
    
    const paper = {
      title: title.replace(/\s+/g, " ").trim(),
      authors: authors.filter((a: string) => a),
      year: new Date(published).getFullYear(),
      arxivId: cleanId,
      pdfUrl,
    };

    return NextResponse.json(paper);
  } catch (error) {
    console.error("Error fetching paper from arXiv:", error);
    return NextResponse.json(
      { error: "Failed to fetch paper from arXiv" },
      { status: 500 }
    );
  }
}
