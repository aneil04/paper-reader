export async function extractTextFromPDF(file: File): Promise<string> {
  try {
    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch("/api/extract-text", {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      throw new Error("Failed to extract text from PDF");
    }

    const data = await response.json();
    return data.text;
  } catch (error) {
    console.error("Error extracting text from PDF:", error);
    throw new Error("Failed to extract text from PDF");
  }
}

/**
 * Extract text from a PDF URL
 */
export async function extractTextFromPDFUrl(url: string): Promise<string> {
  try {
    // Fetch the PDF from the URL
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error("Failed to fetch PDF from URL");
    }

    // Convert the response to a Blob, then to a File
    const blob = await response.blob();
    const file = new File([blob], "paper.pdf", { type: "application/pdf" });

    // Use the existing extractTextFromPDF function
    return await extractTextFromPDF(file);
  } catch (error) {
    console.error("Error extracting text from PDF URL:", error);
    throw new Error("Failed to extract text from PDF URL");
  }
}
