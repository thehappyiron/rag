import fs from "fs";
import path from "path";
import { PDFParse } from "pdf-parse";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";

async function createChunks() {
    const pdfPath = path.join(
        process.cwd(),
        "documents",
        "Guidelines-PromptWars26.pdf"
    );

    if (!fs.existsSync(pdfPath)) {
        throw new Error(`PDF not found at: ${pdfPath}`);
    }

    // 1. Read PDF
    const pdfBuffer = fs.readFileSync(pdfPath);

    // 2. Extract text
    const parser = new PDFParse({
        data: pdfBuffer,
    });

    try {
        const result = await parser.getText();

        console.log("Text extracted successfully.");
        console.log("Characters:", result.text.length);

        // 3. Create text splitter
        const splitter = new RecursiveCharacterTextSplitter({
            chunkSize: 1000,
            chunkOverlap: 200,
        });

        // 4. Split text into chunks
        const chunks = await splitter.createDocuments([result.text]);

        console.log("\nChunking completed.");
        console.log("Total chunks:", chunks.length);

        // 5. Show first few chunks
        console.log("\n========== CHUNK 1 ==========\n");
        console.log(chunks[0]?.pageContent);

        console.log("\n========== CHUNK 2 ==========\n");
        console.log(chunks[1]?.pageContent);

        console.log("\n========== CHUNK 3 ==========\n");
        console.log(chunks[2]?.pageContent);
    } finally {
        await parser.destroy();
    }
}

createChunks().catch((error) => {
    console.error("Chunking failed:");
    console.error(error);
});