import { NextRequest, NextResponse } from "next/server";
import { PDFParse } from "pdf-parse";

export async function POST(request: NextRequest) {
    try {
        // Dynamically import pdf-parse to avoid bundling issues

        const formData = await request.formData();
        const file = formData.get("file") as File;

        if (!file || file.type !== "application/pdf") {
            return NextResponse.json(
                { error: "Invalid file type. Please upload a PDF." },
                { status: 400 }
            );
        }

        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        // Use pdf-parse directly - it works without worker configuration on server-side
        const data = new PDFParse({ data: buffer });

        const text = await data.getText();

        return NextResponse.json({ text: text });
    } catch (error) {
        console.error("Error extracting text from PDF:", error);
        return NextResponse.json(
            { error: "Failed to extract text from PDF" },
            { status: 500 }
        );
    }
}
