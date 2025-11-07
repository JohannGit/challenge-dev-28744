declare module 'pdf-parse' {
  export type PDFParseData = Buffer | Uint8Array | ArrayBuffer;

  export interface PDFParseOptions {
    data: PDFParseData;
    max?: number;
    version?: string;
  }

  export interface PDFParseTextResult {
    text: string;
  }

  export class PDFParse {
    constructor(options: PDFParseOptions);
    getText(): Promise<PDFParseTextResult>;
  }
}

