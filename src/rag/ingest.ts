import fs from "fs";
import path from "path";
import { PDFParse } from "pdf-parse";

async function extractTextFromPDF() {
    const pdfPath = path.join(
        process.cwd(),
        "documents",
        "Guidelines-PromptWars26.pdf"
    );

    if (!fs.existsSync(pdfPath)) {
        throw new Error(`PDF not found at: ${pdfPath}`);
    }

    const pdfBuffer = fs.readFileSync(pdfPath);

    const parser = new PDFParse({
        data: pdfBuffer,
    });

    try {
        const result = await parser.getText();

        console.log("PDF processed successfully");
        console.log("Number of pages:", result.total);
        console.log("Characters extracted:", result.text.length);

        console.log("\n--- EXTRACTED TEXT ---\n");
        console.log(result.text);
    } finally {
        await parser.destroy();
    }
}

extractTextFromPDF().catch((error) => {
    console.error("PDF processing failed:");
    console.error(error);
});