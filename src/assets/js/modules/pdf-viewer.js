class PdfViewerElement extends HTMLElement {
  static get observedAttributes() {
    return ["src"];
  }

  connectedCallback() {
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
    
    this.innerHTML =
      '<div id="pdf-loading-text" style="width: 100%; height: 100%; display: flex; justify-content: center; align-items: center; color: white; font-family: open sans, sans-serif;">Loading PDF</div>';

    try {
      const loadingTask = window.pdfjsLib.getDocument({ url: pdfUrl });
      this.currentPdf = await loadingTask.promise; // Save to class instance for later access

      const loadingText = this.querySelector("#pdf-loading-text");
      if (loadingText) loadingText.style.display = "none";

      // 1. Fetch Page 1 instantly to calculate exact aspect ratio and max-width
      const firstPage = await this.currentPdf.getPage(1);
      const firstViewport = firstPage.getViewport({ scale: 1.5 });
      const pdfAspectRatio = firstViewport.width / firstViewport.height;

      // Setup the Intersection Observer
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const placeholder = entry.target;
            // Only render if it hasn't been rendered yet
            if (placeholder.dataset.status === "empty") {
              placeholder.dataset.status = "loading";
              this.renderSinglePage(placeholder.dataset.pageNum, placeholder);
            }
          }
        });
      }, { rootMargin: "500px 0px" });

      // 2. Create empty placeholders with exact dimensions
      for (let pageNum = 1; pageNum <= this.currentPdf.numPages; pageNum++) {
        const placeholder = document.createElement("div");
        placeholder.dataset.pageNum = pageNum;
        placeholder.dataset.status = "empty";
        
        // Dynamically scale based on Page 1's exact aspect ratio
        placeholder.style.aspectRatio = pdfAspectRatio;
        placeholder.style.width = "95%";
        placeholder.style.maxWidth = `${firstViewport.width}px`;
        placeholder.style.margin = "0 auto 20px auto";
        placeholder.style.backgroundColor = "#444"; // Dark grey placeholder while loading
        placeholder.style.boxShadow = "0 4px 8px rgba(0, 0, 0, 0.4)";

        this.appendChild(placeholder);
        
        // Tell the observer to watch this placeholder
        observer.observe(placeholder);
      }
    } catch (error) {
      console.error("PDF Viewer Error:", error);
      this.innerHTML = `<div style="color:red; background:white; padding:10px;">Failed to load PDF: ${error.message}</div>`;
    }
  }

  // 3. Render function that runs when a page is scrolled into view
  async renderSinglePage(pageNum, placeholder) {
    try {
      const page = await this.currentPdf.getPage(Number(pageNum));
      const viewport = page.getViewport({ scale: 1.5 });

      const canvas = document.createElement("canvas");
      canvas.width = viewport.width;
      canvas.height = viewport.height;

      canvas.style.display = "block";
      canvas.style.width = "100%";
      canvas.style.height = "auto";
      canvas.style.backgroundColor = "#ffffff";

      // Insert the actual canvas into the placeholder
      placeholder.appendChild(canvas);

      await page.render({
        canvasContext: canvas.getContext("2d"),
        viewport: viewport,
      }).promise;
      
      placeholder.dataset.status = "rendered";
      
    } catch (error) {
      console.error(`Error rendering page ${pageNum}:`, error);
      placeholder.innerHTML = `<p style="color:white;">Error loading page ${pageNum}</p>`;
    }
  }
}

customElements.define("pdf-viewer", PdfViewerElement);