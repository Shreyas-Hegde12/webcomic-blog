import * as pdfjsLib from "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.0.379/pdf.min.mjs";

pdfjsLib.GlobalWorkerOptions.workerSrc =
  "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.0.379/pdf.worker.min.mjs";

export class PdfViewerElement extends HTMLElement {
  static get observedAttributes() {
    return ["src"];
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (name === "src" && newValue && newValue !== oldValue) {
      this.renderPdf(newValue);
    }
  }

  async renderPdf(pdfUrl) {
    this.classList.add("pdf-viewer");

    this.innerHTML =
      '<div id="pdf-loading-text" class="w-full h-full flex justify-center items-center">Loading PDF ...</div>';

    try {
      const loadingTask = pdfjsLib.getDocument({ url: pdfUrl });
      this.currentPdf = await loadingTask.promise; // Save to class instance for later access

      const loadingText = this.querySelector("#pdf-loading-text");
      if (loadingText) loadingText.style.display = "none";

      // 1. Fetch Page 1 instantly to calculate exact aspect ratio and max-width
      const firstPage = await this.currentPdf.getPage(1);
      const firstViewport = firstPage.getViewport({ scale: 1.5 });
      const pdfAspectRatio = firstViewport.width / firstViewport.height;

      // Setup the Intersection Observer
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const placeholder = entry.target;
              // Only render if it hasn't been rendered yet
              if (placeholder.dataset.status === "empty") {
                placeholder.dataset.status = "loading";
                this.renderSinglePage(placeholder.dataset.pageNum, placeholder);
              }
            }
          });
        },
        { rootMargin: "200px 0px" },
      );

      // 2. Create empty placeholders with exact dimensions
      for (let pageNum = 1; pageNum <= this.currentPdf.numPages; pageNum++) {
        const placeholder = document.createElement("div");
        placeholder.classList.add("pdf-placeholder");
        placeholder.dataset.pageNum = pageNum;
        placeholder.dataset.status = "empty";

        // Dynamically scale based on Page 1's exact aspect ratio
        placeholder.style.aspectRatio = pdfAspectRatio;
        placeholder.style.maxWidth = `${firstViewport.width}px`;

        this.appendChild(placeholder);

        // Tell the observer to watch this placeholder
        observer.observe(placeholder);
      }
    } catch (error) {
      console.error("PDF Viewer Error:", error);
      this.innerHTML = `<div class="text-red-500 bg-white">Failed to load PDF: ${error.message}</div>`;
    }
  }

  // 3. Render function that runs when a page is scrolled into view
  async renderSinglePage(pageNum, placeholder) {
    try {
      const page = await this.currentPdf.getPage(Number(pageNum));
      const viewport = page.getViewport({ scale: 1.5 });

      const canvas = document.createElement("canvas");
      canvas.classList.add("pdf-canvas");
      canvas.width = viewport.width;
      canvas.height = viewport.height;

      // Insert the actual canvas into the placeholder
      placeholder.appendChild(canvas);

      await page.render({
        canvasContext: canvas.getContext("2d"),
        viewport: viewport,
      }).promise;

      placeholder.dataset.status = "rendered";
    } catch (error) {
      console.error(`Error rendering page ${pageNum}:`, error);
      placeholder.innerHTML = `<p class="text-white">Error loading page ${pageNum}</p>`;
    }
  }
}

if (!customElements.get("pdf-viewer")) {
  customElements.define("pdf-viewer", PdfViewerElement);
}
