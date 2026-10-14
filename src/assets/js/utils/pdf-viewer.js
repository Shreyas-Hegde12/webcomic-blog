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
      '<div id="pdf-loading-text" class="preview-delay w-full h-full flex justify-center items-center">Loading PDF ...</div>';

    try {
      // 1. FAST-PATH: Fetch the first chunk on the main thread instantly
      const initialChunkResponse = await fetch(pdfUrl, {
        headers: { Range: "bytes=0-65535" },
      });

      if (!initialChunkResponse.ok && initialChunkResponse.status !== 206) {
        throw new Error(
          `Server returned status ${initialChunkResponse.status}`,
        );
      }

      // 2. Extract total file size safely from the content-range header
      const contentRange = initialChunkResponse.headers.get("content-range");
      let totalLength = 0;

      if (contentRange) {
        const parts = contentRange.split("/");
        if (parts.length > 1) {
          totalLength = parseInt(parts[1], 10);
        }
      }

      if (!totalLength || isNaN(totalLength)) {
        totalLength =
          parseInt(initialChunkResponse.headers.get("content-length"), 10) || 0;
      }

      if (!totalLength) {
        throw new Error(
          "Could not determine PDF content length from range response.",
        );
      }

      const initialData = new Uint8Array(
        await initialChunkResponse.arrayBuffer(),
      );

      // 3. Create the data transport link
      const transport = new pdfjsLib.PDFDataRangeTransport(
        totalLength,
        initialData,
      );

      // 4. Hook up the core standard API event callers
      transport.requestDataRange = async (begin, end) => {
        try {
          const res = await fetch(pdfUrl, {
            headers: { Range: `bytes=${begin}-${end - 1}` },
          });
          const chunk = new Uint8Array(await res.arrayBuffer());

          // Tells the worker runtime engine about the downloaded byte footprint progress
          if (typeof transport.onDataProgress === "function") {
            transport.onDataProgress(chunk.length);
          }

          // Feeds the raw binary sub-allocation block straight into the processing thread
          if (typeof transport.onDataRange === "function") {
            transport.onDataRange(begin, chunk);
          }
        } catch (err) {
          console.error(`Chunk fetch error for bytes ${begin}-${end}:`, err);
          if (typeof transport.onException === "function") {
            transport.onException(err);
          }
        }
      };

      // 5. Initialize PDF.js using the range transport map instead of a URL string
      const loadingTask = pdfjsLib.getDocument({
        range: transport,
        disableRange: false,
        disableStream: true,
        disableAutoFetch: true,
        withCredentials: false,
        rangeChunkSize: 65536,

        cMapUrl: "https://cloudflare.com",
        cMapPacked: true,
      });

      this.currentPdf = await loadingTask.promise;

      const loadingText = this.querySelector("#pdf-loading-text");
      if (loadingText) loadingText.remove();

      // 6. Fetch Page 1 layout specifications
      const firstPage = await this.currentPdf.getPage(1);
      const firstViewport = firstPage.getViewport({ scale: 1.5 });
      const pdfAspectRatio = firstViewport.width / firstViewport.height;

      // 7. Generate empty DOM placeholders
      for (let pageNum = 1; pageNum <= this.currentPdf.numPages; pageNum++) {
        const placeholder = document.createElement("div");
        placeholder.classList.add("pdf-placeholder");
        placeholder.dataset.pageNum = pageNum;
        placeholder.dataset.status = "empty";
        placeholder.style.aspectRatio = pdfAspectRatio;
        placeholder.style.maxWidth = `${firstViewport.width}px`;
        placeholder.style.position = "relative";
        this.appendChild(placeholder);
      }

      // 8. Draw Page 1 immediately
      const firstPlaceholder = this.querySelector('[data-page-num="1"]');
      if (firstPlaceholder) {
        firstPlaceholder.dataset.status = "loading";
        await this.drawPageToCanvas(firstPage, firstViewport, firstPlaceholder);
      }

      // 9. Setup Intersection Observer for remaining pages
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const placeholder = entry.target;
              if (placeholder.dataset.status === "empty") {
                placeholder.dataset.status = "loading";
                this.renderSinglePage(placeholder.dataset.pageNum, placeholder);
              }
            }
          });
        },
        { rootMargin: "150px 0px" },
      );

      const allPlaceholders = this.querySelectorAll(".pdf-placeholder");
      allPlaceholders.forEach((placeholder) => {
        if (placeholder.dataset.pageNum !== "1") {
          observer.observe(placeholder);
        }
      });
    } catch (error) {
      console.error("PDF Viewer Error:", error);
      this.innerHTML = `<div class="text-red-500 bg-white">Failed to load PDF: ${error.message}</div>`;
    }
  }

  async drawPageToCanvas(page, viewport, placeholder) {
    try {
      const canvas = document.createElement("canvas");
      canvas.classList.add("pdf-canvas");
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      placeholder.appendChild(canvas);

      const renderContext = {
        canvasContext: canvas.getContext("2d"),
        viewport: viewport,
      };

      await page.render(renderContext).promise;
      placeholder.dataset.status = "rendered";
    } catch (error) {
      console.error(`Error rendering page:`, error);
      placeholder.innerHTML = `<p class="text-red-500">Error loading page</p>`;
    }
  }

  async renderSinglePage(pageNum, placeholder) {
    try {
      const page = await this.currentPdf.getPage(Number(pageNum));
      const viewport = page.getViewport({ scale: 1.5 });
      await this.drawPageToCanvas(page, viewport, placeholder);
    } catch (error) {
      console.error(`Error fetching page ${pageNum}:`, error);
      placeholder.dataset.status = "empty";
    }
  }
}

if (!customElements.get("pdf-viewer")) {
  customElements.define("pdf-viewer", PdfViewerElement);
}
