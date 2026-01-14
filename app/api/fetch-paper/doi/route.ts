import { NextRequest, NextResponse } from "next/server";
import axios from "axios";

interface CrossRefResponse {
  message: {
    title?: string[];
    author?: Array< { given?: string; family: string }>;
    "published-print"?: { "date-parts": number[][] };
    DOI?: string;
    "container-title"?: string[];
  };
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const doi = searchParams.get("doi");

    if (!doi) {
      return NextResponse.json(
        { error: "DOI parameter is required" },
        { status: 400 }
      );
    }

    const response = await axios.get<CrossRefResponse>(
      `https://api.crossref.org/works/${doi}`,
      {
        headers: {
          Accept: "application/json",
        },
        timeout: 10000,
      }
    );

    const data = response.data.message;
    
    const paper = {
      title: data.title?.[0] || "Unknown Title",
      authors: data.author?.map((a) => `${a.given || ""} ${a.family}`.trim()) || [],
      year: data["published-print"]?.["date-parts"]?.[0]?.[0],
      doi,
    };

    return NextResponse.json(paper);
  } catch (error) {
    console.error("Error fetching paper by DOI:", error);
    return NextResponse.json(
      { error: "Failed to fetch paper by DOI" },
      { status: 500 }
    );
  }
}
