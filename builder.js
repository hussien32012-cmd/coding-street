(() => {
  const originalNav = nav;
  const originalRender = render;

  // name, desc, placeholder, create, loading, preview, code, download, mic, stop, images, noMic, demo
  const T = {
    ar: ["منشئ المواقع", "اكتب أو قل فكرتك، وCoding يبني لك الموقع.", "اكتب طلبك هنا بالتفصيل...", "✨ أنشئ موقعي", "جاري إنشاء موقعك...", "معاينة الموقع", "كود الموقع", "تحميل الموقع", "🎤 تحدث", "⏹ إيقاف", "🖼 أضف صورك أو شعارك", "المايك غير متاح. استخدم Chrome واسمح بالميكروفون.", "هذا نموذج تجريبي: لم يتم إرسال البيانات لأحد."],
    en: ["Website Builder", "Type or say your idea and Coding builds the site.", "Describe your request in detail...", "✨ Build my website", "Building your website...", "Website preview", "Website code", "Download website", "🎤 Speak", "⏹ Stop", "🖼 Add photos or a logo", "Microphone unavailable. Use Chrome and allow access.", "Demo only: nothing was sent to anyone."],
    fr: ["Créateur de sites", "Écrivez ou dites votre idée.", "Décrivez votre demande en détail...", "✨ Créer mon site", "Création en cours...", "Aperçu", "Code", "Télécharger", "🎤 Parler", "⏹ Arrêter", "🖼 Ajouter des images", "Micro indisponible. Utilisez Chrome.", "Démo : aucune donnée envoyée."],
    es: ["Creador web", "Escribe o di tu idea.", "Describe tu pedido en detalle...", "✨ Crear mi sitio", "Creando tu sitio...", "Vista previa", "Código", "Descargar", "🎤 Hablar", "⏹ Parar", "🖼 Añadir imágenes", "Micrófono no disponible. Usa Chrome.", "Demo: no se envió nada."]
  };
  const t = () => T[lang] || T.en;
  const $ = id => document.getElementById(id);

  let html = "", draft = "", images = [], recognition = null, micTarget = "bPrompt", history = [];
  try { html = localStorage.getItem("cs_builder_last_html") || ""; } catch (e) {}

  nav = function () {
    originalNav();
    const menu = document.querySelector("header nav");
    if (!menu || menu.querySelector("[data-builder]")) return;
    const link = document.createElement("a");
    link.href = "#";
    link.dataset.builder = "true";
    link.textContent = "AI Builder";
    link.className = route === "builder" ? "on" : "";
    link.onclick = e => { e.preventDefault(); go("builder"); };
    menu.appendChild(link);
  };

  render = function () {
    originalRender();
    if (route !== "builder") return;
    const w = t();
    app.innerHTML = `
      <style>
        .cs{max-width:900px;margin:16px auto}
        .cs .btn{width:auto;padding:8px 14px;font-size:14px;margin:0}
        .cs textarea,.cs input{width:100%;box-sizing:border-box}
        .cs-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0}
        .cs-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px}
        .cs-box{border:1px solid #cbd5e1;border-radius:12px;padding:12px;margin:10px 0}
      </style>
      <section class="card cs">
        <h2>🚀 ${w[0]}</h2>
        <p class="mu">${w[1]}</p>
        <textarea id="bPrompt" rows="4" maxlength="2500" placeholder="${w[2]}"></textarea>
        <div class="cs-row">
          <button class="btn" type="button" id="bMic">${w[8]}</button>
          <label class="btn" style="cursor:pointer">${w[10]}
            <input type="file" id="bFiles" accept="image/*" multiple hidden></label>
        </div>
        <div id="bThumbs" class="cs-row"></div>
        <details class="cs-box"><summary>⚙️ تفاصيل إضافية (اختياري)</summary>
          <div class="cs-grid" style="margin-top:10px">
            <input id="bName" placeholder="اسم المشروع">
            <input id="bColors" placeholder="الألوان المفضلة">
            <input id="bPhone" type="tel" inputmode="numeric" placeholder="واتساب بكود الدولة">
          </div></details>
        <div class="cs-row">
          <button class="btn" type="button" id="bPlanButton">📋 اعرض الخطة</button>
          <button class="btn" type="button" id="bCreate">${w[3]}</button>
        </div>
        <textarea id="bPlan" rows="7" maxlength="1200" hidden placeholder="خطة المشروع"></textarea>
        <p id="bStatus" class="mu" role="status"></p>
        <div id="bResult" hidden>
          <div class="cs-row">
            <button class="btn" type="button" id="bPublish">🌍 انشر</button>
            <button class="btn" type="button" id="bDownload">⬇️ ${w[7]}</button>
            <button class="btn" type="button" id="bInstall">📲 ${lang === "ar" ? "ثبّت كتطبيق" : "Install as app"}</button>
            <button class="btn" type="button" id="bExplain">🎓 اشرحلي الكود</button>
          </div>
          <div id="bLink" role="status"></div>
          <p id="bExplanation" dir="rtl" style="white-space:pre-wrap"></p>
          <iframe id="bFrame" sandbox="allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox" title="${w[5]}" style="width:100%;height:550px;background:white"></iframe>
          <div class="cs-box">
            <b>✏️ عدّل مشروعك</b>
            <div class="cs-row">${["ضيف قسم للأسئلة الشائعة", "ضيف وضع ليلي بزر", "حسّن التصميم على الموبايل"].map(x => `<button class="btn" type="button" data-idea="${x}">💡 ${x}</button>`).join("")}</div>
            <textarea id="bChange" rows="2" maxlength="1000" placeholder="اكتب التعديل اللي عاوزه..."></textarea>
            <div class="cs-row">
              <button class="btn" type="button" id="bEditMic">🎤</button>
              <button class="btn" type="button" id="bApply">نفّذ التعديل</button>
              <button class="btn" type="button" id="bUndo">↩️ تراجع</button>
              <button class="btn" type="button" id="bFix" hidden>🛠 أصلح الخطأ</button>
            </div>
            <p id="bEditStatus" class="mu" role="status"></p>
          </div>
          <details><summary>${w[6]}</summary><textarea id="bCode" class="code" rows="12" readonly></textarea></details>
        </div>
      </section>
      <section class="card cs" dir="rtl">
        <h2>💳 الباقات الشهرية</h2>
        <div class="cs-grid" style="text-align:center">
          <div class="cs-box"><b>المجانية</b><h3>0 ج.م</h3><p>5 محاولات يومياً</p></div>
          ${[["الصغيرة", 600, 15], ["المتوسطة", 1200, 40], ["الكبيرة", 2500, 100]].map(([name, price, limit]) => `
            <div class="cs-box"><b>${name}</b><h3>${price} ج.م</h3><p>${limit} محاولة يومياً</p>
              <a class="btn" target="_blank" rel="noopener" href="https://wa.me/201096881612?text=${encodeURIComponent("أريد الاشتراك في الباقة " + name + " (" + price + " ج.م). إيميل حسابي: ")}">اشترك</a></div>`).join("")}
        </div>
        <p>حوّل قيمة الباقة بفودافون كاش على <b dir="ltr">01096881612</b>، ثم اضغط "اشترك" وأرسل إيميلك وصورة التحويل.</p>
        <p><a href="/account.html">📂 مواقعي وحجوزاتي</a> | <a href="/gallery.html">🌟 معرض المشاريع</a> | <a href="/legal.html">الشروط والخصوصية</a></p>
      </section>`;
    $("bPrompt").value = draft;
    $("bPrompt").oninput = e => { draft = e.target.value; };
    $("bMic").onclick = () => { micTarget = "bPrompt"; toggleMic(); };
    $("bEditMic").onclick = () => { micTarget = "bChange"; toggleMic(); };
    $("bApply").onclick = edit;
    $("bFix").onclick = () => {
      $("bChange").value = ("أصلح خطأ JavaScript ده من غير ما تغير التصميم: " + lastError).slice(0, 1000);
      $("bFix").hidden = true;
      edit();
    };
    $("bUndo").onclick = () => { if (history.length) { html = history.pop(); save(); show(); } };
    $("bFiles").onchange = addImages;
    $("bCreate").onclick = build;
    $("bPlanButton").onclick = makePlan;
    $("bDownload").onclick = download;
    $("bPublish").onclick = publish;
    $("bExplain").onclick = explain;
    app.querySelectorAll("[data-idea]").forEach(b => b.onclick = () => { $("bChange").value = b.dataset.idea; });
    $("bInstall").onclick = () => {
      if (save()) location.href = "/app.html";
      else $("bStatus").textContent = lang === "ar" ? "الصور كتير على مساحة المتصفح. قلّلها وأنشئ الموقع من جديد." : "Too many images to save. Use fewer and build again.";
    };
    drawThumbs();
    if (html) show();
  };

  function toggleMic() {
    if (recognition) { recognition.stop(); return; }
    const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Speech) { $("bStatus").textContent = t()[11]; return; }
    recognition = new Speech();
    recognition.lang = { ar: "ar-EG", en: "en-US", fr: "fr-FR", es: "es-ES" }[lang] || "en-US";
    recognition.continuous = true;
    recognition.onresult = e => {
      const box = $(micTarget);
      if (!box) return;
      for (let i = e.resultIndex; i < e.results.length; i++) {
        box.value = (box.value + " " + e.results[i][0].transcript).trim().slice(0, box.maxLength);
      }
      if (micTarget === "bPrompt") draft = box.value;
    };
    recognition.onerror = () => { if ($("bStatus")) $("bStatus").textContent = t()[11]; };
    recognition.onend = () => { recognition = null; if ($("bMic")) $("bMic").textContent = t()[8]; };
    recognition.start();
    $("bMic").textContent = t()[9];
  }

  // Shrinks each picture so the site stays light
  async function addImages(e) {
    for (const file of Array.from(e.target.files)) {
      try {
        const bitmap = await createImageBitmap(file);
        const scale = Math.min(1, 1000 / Math.max(bitmap.width, bitmap.height));
        const canvas = document.createElement("canvas");
        canvas.width = bitmap.width * scale;
        canvas.height = bitmap.height * scale;
        canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        images.push(canvas.toDataURL(file.type === "image/png" ? "image/png" : "image/jpeg", 0.8));
      } catch (error) {}
    }
    e.target.value = "";
    drawThumbs();
  }

  function drawThumbs() {
    const box = $("bThumbs");
    if (!box) return;
    box.innerHTML = "";
    images.forEach((src, i) => {
      const img = document.createElement("img");
      img.src = src;
      img.title = "✕";
      img.style.cssText = "width:70px;height:70px;object-fit:cover;border-radius:8px;cursor:pointer";
      img.onclick = () => { images.splice(i, 1); drawThumbs(); };
      box.appendChild(img);
    });
  }

  async function build() {
    const idea = $("bPrompt").value.trim();
    if (!idea) { $("bStatus").textContent = t()[2]; return; }
    const used = images.slice();
    const digits = $("bPhone").value.replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/\D/g, "").replace(/^00/, "").replace(/^0(?=1\d{9}$)/, "20");
    const order = digits
      ? "\n\nAdd ordering: an add-to-order button on each item, a cart with quantities and total, and a send button that runs window.open('https://wa.me/" + digits + "?text=' + encodeURIComponent(orderText), '_blank') with items, quantities, total, customer name and address."
      : "";
    history = [];
    const note = used.length
      ? "\n\nThe user uploaded images. Use these exact src values (logo or photos as fits): " +
        "USER_IMAGE_1 to USER_IMAGE_" + used.length + ". Use all of them, each once."
      : "";
    $("bCreate").disabled = true;
    $("bStatus").textContent = t()[4];
    try {
      const response = await fetch("/api/build", {
        method: "POST",
        headers: await headers(),
        body: JSON.stringify({ prompt: (idea +
          ($("bName").value.trim() ? "\nProject name: " + $("bName").value.trim() : "") +
          ($("bColors").value.trim() ? "\nColors: " + $("bColors").value.trim() : "") +
          note + order +
          ($("bPlan").value.trim() ? "\nFollow this approved plan:\n" + $("bPlan").value.trim() : "")).slice(0, 3000) })
      });
      const data = await response.json();
      if (!response.ok || !data.html) throw new Error(data.error || "Generation failed");
      html = data.html
        .replace(/^```(html)?\s*|```\s*$/g, "")
        .replace(/USER_IMAGE_(\d+)/g, (m, n) => used[n - 1] || m);
      try { localStorage.removeItem("cs_site_id"); } catch (e) {}
      if ($("bLink")) $("bLink").textContent = "";
      save();
      if ($("bStatus")) $("bStatus").textContent = "";
      show();
    } catch (error) {
      if ($("bStatus")) $("bStatus").textContent = "⚠️ " + error.message;
    } finally {
      if ($("bCreate")) $("bCreate").disabled = false;
    }
  }

  async function edit() {
    const change = $("bChange").value.trim();
    if (!change) return;
    const status = $("bEditStatus");
    // Pictures stay in the browser; only short names are sent to the AI
    const pictures = [];
    const short = html.replace(/data:image\/[^"')\s]+/g, src => "USER_IMAGE_" + pictures.push(src));
    $("bApply").disabled = true;
    status.textContent = "جاري التعديل...";
    try {
      const response = await fetch("/api/edit", {
        method: "POST",
        headers: await headers(),
        body: JSON.stringify({ html: short, change })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Edit failed");
      let next = short, done = 0;
      for (const { find, replace } of data.edits) {
        if (find && typeof replace === "string" && next.split(find).length === 2) {
          next = next.replace(find, () => replace);
          done++;
        }
      }
      if (!done) throw new Error("ما قدرتش أنفذ التعديل. وضّح المطلوب أكتر.");
      history.push(html);
      html = next.replace(/USER_IMAGE_(\d+)/g, (m, n) => pictures[n - 1] || m);
      save();
      show();
      status.textContent = done < data.edits.length ? "اتنفذ جزء من التعديل، راجع المعاينة." : "";
    } catch (error) {
      status.textContent = "⚠️ " + error.message;
    } finally {
      $("bApply").disabled = false;
    }
  }

  async function headers() {
    const result = { "Content-Type": "application/json" };
    const session = window.csdb && (await window.csdb.auth.getSession()).data.session;
    if (session) result.Authorization = "Bearer " + session.access_token;
    return result;
  }

  async function makePlan() {
    const idea = $("bPrompt").value.trim(), status = $("bStatus"), button = $("bPlanButton");
    if (!idea) { status.textContent = t()[2]; return; }
    button.disabled = true;
    status.textContent = "Coding بيجهز الخطة...";
    try {
      const response = await fetch("/api/plan", {
        method: "POST",
        headers: await headers(),
        body: JSON.stringify({ idea: idea.slice(0, 2500) })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "تعذر عمل الخطة");
      $("bPlan").value = data.text.slice(0, 1200);
      $("bPlan").hidden = false;
      status.textContent = "عدّل الخطة لو حابب، وبعدين اضغط أنشئ.";
    } catch (error) {
      status.textContent = "⚠️ " + error.message;
    } finally {
      button.disabled = false;
    }
  }

  async function explain() {
    const box = $("bExplanation"), button = $("bExplain");
    button.disabled = true;
    box.textContent = "Coding بيقرأ الكود...";
    try {
      const response = await fetch("/api/explain", {
        method: "POST",
        headers: await headers(),
        body: JSON.stringify({ html: html.replace(/data:image\/[^"')\s]+/g, "IMAGE").slice(0, 12000) })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "تعذر الشرح");
      box.textContent = data.text;
      // Suggest real courses from the platform that teach what this project uses
      const courses = ((typeof db !== "undefined" && db.courses) || [])
        .filter(c => /html|css|javascript|\bjs\b|web|ويب/i.test([c.t, c.cat, c.d].join(" ")))
        .slice(0, 3);
      if (courses.length) {
        box.append("\n\n📚 كورسات تفيدك من منصتنا (من قسم الكورسات):\n" + courses.map(c => "• " + c.t).join("\n"));
      }
    } catch (error) {
      box.textContent = "⚠️ " + error.message;
    } finally {
      button.disabled = false;
    }
  }

  async function publish() {
    const box = $("bLink"), button = $("bPublish");
    button.disabled = true;
    box.textContent = "جاري النشر...";
    try {
      const sb = window.csdb;
      if (!sb) throw new Error("قاعدة البيانات لسه ما اتحملتش. حدّث الصفحة.");
      const { data: auth } = await sb.auth.getSession();
      if (!auth.session) throw new Error("سجّل دخولك الأول علشان تنشر.");
      if (html.length >= 2000000) throw new Error("الصور كتير. قلّلها وأنشئ الموقع من جديد.");
      let id = null;
      try { id = localStorage.getItem("cs_site_id"); } catch (e) {}
      if (id) {
        const { data, error } = await sb.from("published_sites").update({ html }).eq("id", id).select("id");
        if (error) throw error;
        if (!data.length) id = null;
      }
      if (!id) {
        const { data, error } = await sb.from("published_sites").insert({ html }).select("id").single();
        if (error) throw error;
        id = data.id;
        try { localStorage.setItem("cs_site_id", id); } catch (e) {}
      }
      const url = location.origin + "/site.html?id=" + id;
      box.innerHTML = `<a href="${url}" target="_blank" rel="noopener">${url}</a><div id="bQR" style="background:white;padding:12px;display:table;margin-top:10px"></div>`;
      if (!window.QRCode) {
        await new Promise((ok, fail) => {
          const script = document.createElement("script");
          script.src = "https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js";
          script.onload = ok;
          script.onerror = () => { script.remove(); fail(new Error("الرابط جاهز، بس الـ QR ما اتحملش.")); };
          document.head.appendChild(script);
        });
      }
      new QRCode($("bQR"), { text: url, width: 180, height: 180 });
    } catch (error) {
      if (box.querySelector("a")) box.append(" ⚠️ " + error.message);
      else box.textContent = "⚠️ " + error.message;
    } finally {
      button.disabled = false;
    }
  }

  let lastError = "";
  addEventListener("message", e => {
    if (!$("bFrame") || e.source !== $("bFrame").contentWindow || !e.data?.siteError) return;
    lastError = String(e.data.siteError);
    $("bFix").hidden = false;
  });

  function save() {
    try { localStorage.setItem("cs_builder_last_html", html); return true; }
    catch (e) { return false; }
  }

  function show() {
    if (!$("bResult")) return;
    $("bResult").hidden = false;
    $("bCode").value = html;
    // Preview only: keeps links inside the site and stops forms from leaving it
    const fix = `<script>
      document.addEventListener("click", function (e) {
        var a = e.target.closest('a[href^="#"], a[href^="/"]');
        if (!a) return;
        e.preventDefault();
        var el = document.getElementById(a.getAttribute("href").slice(1));
        if (el) el.scrollIntoView({ behavior: "smooth" });
        else window.scrollTo(0, 0);
      });
      document.addEventListener("submit", function (e) {
        e.preventDefault();
        var n = document.createElement("div");
        n.textContent = ${JSON.stringify(t()[12])};
        n.style.cssText = "position:fixed;bottom:20px;left:20px;right:20px;padding:14px;background:#14532d;color:#fff;border-radius:8px;text-align:center;z-index:99999";
        document.body.appendChild(n);
        setTimeout(function () { n.remove(); }, 4000);
      });
    <\/script>`;
    // Report errors from the preview so they can be repaired
    const watch = `<script>
      addEventListener("error", e => { if (e.message) parent.postMessage({ siteError: e.message + " (line " + e.lineno + ")" }, "*"); });
      addEventListener("unhandledrejection", e => parent.postMessage({ siteError: String(e.reason) }, "*"));
    <\/script>`;
    lastError = "";
    $("bFix").hidden = true;
    const page = /<head[^>]*>/i.test(html) ? html.replace(/<head[^>]*>/i, m => m + watch) : watch + html;
    $("bFrame").srcdoc = page + fix;
  }

  function download() {
    const url = URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "coding-street-website.html";
    link.click();
    URL.revokeObjectURL(url);
  }

  render();
})();
