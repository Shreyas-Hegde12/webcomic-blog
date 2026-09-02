class PdfViewerElement extends HTMLElement {
  static get observedAttributes() {
    return ["src"];
  }

  connectedCallback() {
    // Setup background worker only. No styling happens on page load!
    if (window.pdfjsLib) {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc =
        "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/pdf.worker.min.js";
    }
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (name === "src" && newValue && newValue !== oldValue) {
      this.renderPdf(newValue);
    }
  }

  async renderPdf(pdfUrl) {
    if (!window.pdfjsLib) {
      this.innerHTML = '<p style="color:red;">PDF.js missing.</p>';
      return;
    }

    this.style.display = "block";
    this.style.overflowY = "auto";
    this.style.backgroundColor = "#525659";
    this.style.padding = "20px 0";
    this.style.textAlign = "center";
    this.style.minHeight = "500px";
    // Exact Loading Text HTML
    this.innerHTML =
      '<div id="pdf-loading-text" style="width: 100%; height: 100%; display: flex; justify-content: center; align-items: center; color: white; font-family: open sans, sans-serif;">Loading PDF</div>';

    try {
      const loadingTask = window.pdfjsLib.getDocument({ url: pdfUrl });
      const pdf = await loadingTask.promise;

      // Hide loading text
      const loadingText = this.querySelector("#pdf-loading-text");
      if (loadingText) {
        loadingText.style.display = "none";
      }

      // Render pages
      for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
        const page = await pdf.getPage(pageNum);

        const viewport = page.getViewport({ scale: 1.5 });

        const canvas = document.createElement("canvas");
        canvas.width = viewport.width;
        canvas.height = viewport.height;

        // Canvas page styling
        canvas.style.display = "block";
        canvas.style.margin = "0 auto 20px auto";
        canvas.style.backgroundColor = "#ffffff";
        canvas.style.boxShadow = "0 4px 8px rgba(0, 0, 0, 0.4)";
        canvas.style.width = `${viewport.width}px`;
        canvas.style.maxWidth = "95%";
        canvas.style.height = "auto";

        this.appendChild(canvas);

        await page.render({
          canvasContext: canvas.getContext("2d"),
          viewport: viewport,
        }).promise;
      }
    } catch (error) {
      console.error("PDF Viewer Error:", error);
      this.innerHTML = `<div style="color:red; background:white; padding:10px;">Failed to load PDF: ${error.message}</div>`;
    }
  }
}

// Register the custom tag
customElements.define("pdf-viewer", PdfViewerElement);
