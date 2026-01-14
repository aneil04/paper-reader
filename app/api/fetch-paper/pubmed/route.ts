import { NextRequest, NextResponse } from "next/server";
import axios from "axios";

interface PubMedResponse {
  esearchresult: {
    idlist: string[];
  };
}

interface PubMedSummaryResponse {
  result: {
    [pmid: string]: {
      title: string;
      authors: Array<{ name: string }>;
      pubdate: string;
      doi?: string;
    };
  };
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const pmid = searchParams.get("pmid");

    if (!pmid) {
      return NextResponse.json(
        { error: "pmid parameter is required" },
        { status: 400 }
      );
    }

    // First, search for the paper
    const searchResponse = await axios.get<PubMedResponse>(
      `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi`,
      {
        params: {
          db: "pubmed",
          id: pmid,
          retmode: "json",
        },
        timeout: 10000,
      }
    );

    const idlist = searchResponse.data.esearchresult?.idlist;
    if (!idlist || idlist.length === 0) {
      return NextResponse.json(
        { error: "Paper not found" },
        { status: 404 }
      );
    }

    // Get summary
    const summaryResponse = await axios.get<PubMedSummaryResponse>(
      `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi`,
      {
        params: {
          db: "pubmed",
          id: idlist.join(","),
          retmode: "json",
        },
        timeout: 10000,
      }
    );

    const result = summaryResponse.data.result[idlist[0]];
    if (!result) {
      return NextResponse.json(
        { error: "Paper not found" },
        { status: 404 }
      );
    }

    const paper = {
      title: result.title,
      authors: result.authors.map((a) => a.name),
      year: parseInt(result.pubdate.split(" ")[0], 10),
      doi: result.doi,
    };

    return NextResponse.json(paper);
  } catch (error) {
    console.error("Error fetching paper from PubMed:", error);
    return NextResponse.json(
      { error: "Failed to fetch paper from PubMed" },
      { status: 500 }
    );
  }
}
