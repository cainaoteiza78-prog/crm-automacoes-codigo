declare module 'html-to-docx' {
  interface DocxOptions {
    orientation?: 'portrait' | 'landscape'
    margins?: { top?: number; right?: number; bottom?: number; left?: number }
    title?: string
    pageNumber?: boolean
    [key: string]: unknown
  }
  function HTMLtoDOCX(
    html: string,
    headerHtml?: string,
    options?: DocxOptions,
    footerHtml?: string,
  ): Promise<Buffer | ArrayBuffer | Blob>
  export default HTMLtoDOCX
}
