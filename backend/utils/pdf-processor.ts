import axios from 'axios';

// Dynamic import for pdfjs-dist to avoid ESM/CJS issues
const getPdfJs = async () => {
    return await import('pdfjs-dist/legacy/build/pdf.mjs');
};

export interface FieldDetail {
    fieldName: string;
    mandatory: boolean;
    pageIndex: number;
}

export async function getPDFPageCount(pdfUrl: string): Promise<number> {
    try {
        const pdfjs = await getPdfJs();
        const response = await axios.get(pdfUrl, { responseType: 'arraybuffer' });
        const data = new Uint8Array(response.data);
        const loadingTask = pdfjs.getDocument({ data });
        const pdf = await loadingTask.promise;
        return pdf.numPages;
    } catch (error) {
        console.error('Error getting PDF page count:', error);
        return 0;
    }
}

export async function extractFieldsFromPageRange(pdfUrl: string, startPage: number, endPage: number): Promise<Array<FieldDetail>> {
    try {
        const pdfjs = await getPdfJs();
        const response = await axios.get(pdfUrl, { responseType: 'arraybuffer' });
        const data = new Uint8Array(response.data);
        const loadingTask = pdfjs.getDocument({ data });
        const pdf = await loadingTask.promise;

        const fields: Array<FieldDetail> = [];
        const seenFields = new Set<string>();

        // Validate range
        const actualStart = Math.max(1, startPage);
        const actualEnd = Math.min(pdf.numPages, endPage);

        for (let i = actualStart; i <= actualEnd; i++) {
            const page = await pdf.getPage(i);
            const annotations = await page.getAnnotations();

            for (const annot of annotations) {
                if (annot.subtype === 'Widget' && annot.fieldName) {
                    // Deduplicate by name
                    if (!seenFields.has(annot.fieldName)) {
                        seenFields.add(annot.fieldName);

                        // Check mandatory flag (Bit 2)
                        const isMandatory = (annot.fieldFlags & 2) > 0;

                        // Check name for mandatory keywords as fallback
                        const nameLower = annot.fieldName.toLowerCase();
                        const isMandatoryByName = nameLower.includes('mandatory') || nameLower.includes('required') || annot.fieldName.includes('*');

                        fields.push({
                            fieldName: annot.fieldName,
                            mandatory: isMandatory || isMandatoryByName,
                            pageIndex: i - 1 // 0-based index for consistency
                        });
                    }
                }
            }
        }
        return fields;
    } catch (error) {
        console.error(`Error extracting fields from pages ${startPage}-${endPage}:`, error);
        return [];
    }
}

// Updated to return metadata only
export async function getSectionsMetadata(sectionsData: any[]): Promise<Array<{ sectionName: string; pdfName: string; url: string; totalPages: number }>> {
    const metadata: Array<{ sectionName: string; pdfName: string; url: string; totalPages: number }> = [];

    for (const section of sectionsData) {
        const { pdf_name, url } = section;
        if (!pdf_name || !url) continue;

        const sectionName = pdf_name.replace(/\.pdf$/i, '');
        const totalPages = await getPDFPageCount(url);

        metadata.push({
            sectionName,
            pdfName: pdf_name,
            url,
            totalPages
        });
    }
    return metadata;
}
