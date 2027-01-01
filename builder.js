
(() => {
  const originalNav = nav;
  const originalRender = render;

  const words = {
    ar: {
      name: "منشئ المواقع بالذكاء الاصطناعي",
      desc: "صف فكرتك، وسيحوّلها Coding إلى موقع إلكتروني.",
      placeholder: "مثلاً: أنشئ موقعاً احترافياً لمطعم...",
      create: "✨ أنشئ موقعي",
      loading: "جاري إنشاء موقعك...",
      preview: "معاينة الموقع",
      code: "كود الموقع",
      download: "تحميل HTML",
      error: "حدث خطأ. حاول مرة أخرى."
    },
    en: {
      name: "AI Website Builder",
      desc: "Describe your idea and Coding will turn it into a website.",
      placeholder: "Example: Create a professional restaurant website...",
      create: "✨ Build my website",
      loading: "Building your website...",
      preview: "Website preview",
      code: "Website code",
      download: "Download HTML",
      error: "Something went wrong. Please try again."
    },
    fr: {
      name: "Créateur de sites IA",
      desc: "Décrivez votre idée et Coding créera votre site.",
      placeholder: "Exemple : créer un site pour un restaurant...",
      create: "✨ Créer mon site",
      loading: "Création en cours...",
      preview: "Aperçu du site",
      code: "Code du site",
      download: "Télécharger HTML",
      error: "Une erreur est survenue."
    },
    es: {
      name: "Creador web con IA",
      desc: "Describe tu idea y Coding creará tu sitio web.",
      placeholder: "Ejemplo: crear una web para un restaurante...",
      create: "✨ Crear mi sitio",
      loading: "Creando tu sitio...",
      preview: "Vista previa",
      code: "Código del sitio",
      download: "Descargar HTML",
      error: "Ocurrió un error. Inténtalo de nuevo."
    }
  };

  let generatedHTML = "";

  nav = function () {
    originalNav();
    const menu = document.querySelector("header nav");
    if (!menu || menu.querySelector("[data-builder]")) return;

    const link = document.createElement("a");
    link.href = "#";
    link.dataset.builder = "true";
    link.textContent = "AI Builder";
    link.className = route === "builder" ? "on" : "";

    link.onclick = event => {
      event.preventDefault();
      go("builder");
    };

    menu.appendChild(link);
  };

  render = function () {
    originalRender();
    if (route !== "builder") return;

    const w = words[lang] || words.en;

    app.innerHTML = `
      <section class="card" style="max-width:900px;margin:20px auto">
        <div style="text-align:center;padding:20px 5px">
          <div style="font-size:42px">🚀</div>
          <h1>${w.name}</h1>
          <p class="mu">${w.desc}</p>
        </div>

        <label for="builderPrompt">${w.name}</label>
        <textarea id="builderPrompt" rows="5"
          maxlength="3000"
          placeholder="${w.placeholder}"
          style="margin:12px 0"></textarea>

        <button class="btn" id="buildButton"
          onclick="buildCodingStreetSite()">
          ${w.create}
        </button>

        <p id="builderStatus" class="mu"></p>

        <div id="builderResult" hidden>
          <h2>${w.preview}</h2>
          <iframe id="builderFrame"
            sandbox="allow-scripts"
            title="Generated website preview"
            style="height:500px;background:white">
          </iframe>

          <h2>${w.code}</h2>
          <textarea id="builderCode" class="code"
            rows="12" readonly></textarea>

          <button class="btn" onclick="downloadBuilderSite()">
            ${w.download}
          </button>
        </div>
      </section>
    `;

    if (generatedHTML) showBuilderResult(generatedHTML);
  };

  window.buildCodingStreetSite = async function () {
    const prompt = document.getElementById("builderPrompt").value.trim();
    const button = document.getElementById("buildButton");
    const status = document.getElementById("builderStatus");
    const w = words[lang] || words.en;

    if (!prompt) {
      status.textContent = w.placeholder;
      return;
    }

    button.disabled = true;
    status.textContent = w.loading;

    try {
      const response = await fetch("/api/build", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt })
      });

      const data = await response.json();

      if (!response.ok || !data.html) {
        throw new Error(data.error || "Generation failed");
      }

      generatedHTML = data.html;
      localStorage.setItem("cs_builder_last_html", generatedHTML);
      showBuilderResult(generatedHTML);
      status.textContent = "";
    } catch (error) {
      status.textContent = w.error;
    } finally {
      button.disabled = false;
    }
  };

  function showBuilderResult(html) {
    const result = document.getElementById("builderResult");
    const frame = document.getElementById("builderFrame");
    const code = document.getElementById("builderCode");

    if (!result || !frame || !code) return;

    result.hidden = false;
    code.value = html;
    const fix = `<script>
      document.addEventListener("click", function (e) {
        var a = e.target.closest('a[href^="#"]');
        if (!a) return;
        e.preventDefault();
        var el = document.getElementById(a.getAttribute("href").slice(1));
        if (el) el.scrollIntoView({ behavior: "smooth" });
        else window.scrollTo(0, 0);
      });
    <\/script>`;
    frame.srcdoc = html + fix;  }

  window.downloadBuilderSite = function () {
    if (!generatedHTML) return;

    const file = new Blob([generatedHTML], {
      type: "text/html;charset=utf-8"
    });

    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = "coding-street-website.html";
    link.click();
    URL.revokeObjectURL(url);
  };

  try {
    generatedHTML = localStorage.getItem("cs_builder_last_html") || "";
  } catch (error) {}

  render();
})();
