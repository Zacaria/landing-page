import { document, escape, header } from "./render.mjs";
import { validateSnapshot } from "./schema.mjs";

export function parseProjets(markdown) {
  const sections = [];
  const kanbans = new Set();
  let section, entry;
  const finish = () => {
    if (!entry) return;
    if (entry.fields.Masqué && entry.fields.Masqué !== "oui")
      throw new Error("Invalid Masqué");
    const {
      URL: url,
      Statut: status,
      Image: image,
      Quoi: quoi,
      Pourquoi: pourquoi,
      Kanban: kanban,
      GitHub: github,
      Logo: logo,
      Page: page,
    } = entry.fields;
    if (page !== undefined && page !== "non")
      throw new Error(`Invalid Page: ${entry.title}`);
    if (logo !== undefined && !/^[a-z0-9-]+\.webp$/.test(logo))
      throw new Error(`Invalid logo: ${entry.title}`);
    if (kanban !== undefined) {
      if (
        kanban.length > 64 ||
        !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(kanban) ||
        kanbans.has(kanban)
      )
        throw new Error(`Invalid or duplicate Kanban: ${entry.title}`);
      kanbans.add(kanban);
    }
    if (
      github !== undefined &&
      !/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?\/[A-Za-z0-9_.-]+$/.test(
        github,
      )
    )
      throw new Error(`Invalid GitHub: ${entry.title}`);
    if (url) {
      let parsed;
      try {
        parsed = new URL(url);
      } catch {
        throw new Error(`Invalid URL: ${entry.title}`);
      }
      if (
        parsed.protocol !== "https:" ||
        parsed.username ||
        parsed.password ||
        /\s/.test(url)
      )
        throw new Error(`Invalid URL: ${entry.title}`);
    }
    if (status && !["en ligne", "en test"].includes(status))
      throw new Error(`Invalid status: ${entry.title}`);
    if (image && !/^[a-z0-9-]+\.webp$/.test(image))
      throw new Error(`Invalid image: ${entry.title}`);
    if (entry.fields.Masqué === "oui") {
      entry = null;
      return;
    }
    if (!url || (page === "non" ? !kanban : !status || !image || !quoi))
      throw new Error(`Missing field: ${entry.title}`);
    const slug = entry.title
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    if (!slug || sections.some((s) => s.projects.some((p) => p.slug === slug)))
      throw new Error(`Invalid or duplicate slug: ${entry.title}`);
    section.projects.push({
      title: entry.title,
      slug,
      url,
      status,
      image,
      quoi,
      ...(pourquoi ? { pourquoi } : {}),
      ...(kanban !== undefined ? { kanban } : {}),
      ...(github !== undefined ? { github } : {}),
      ...(logo !== undefined ? { logo } : {}),
      ...(page === "non" ? { page: false } : {}),
    });
    entry = null;
  };
  for (const raw of markdown.replace(/<!--[\s\S]*?-->/g, "").split(/\r?\n/)) {
    const line = raw.trim();
    if (line.startsWith("## ")) {
      finish();
      section = { title: line.slice(3).trim(), projects: [] };
      if (!section.title) throw new Error("Empty section");
      sections.push(section);
    } else if (line.startsWith("### ")) {
      finish();
      if (!section) throw new Error("Project without section");
      entry = { title: line.slice(4).trim(), fields: {} };
      if (!entry.title) throw new Error("Empty title");
    } else if (section && line) {
      const match = /^- ([^:]+) : (.+)$/.exec(line);
      if (
        !entry ||
        !match ||
        ![
          "URL",
          "Statut",
          "Image",
          "Quoi",
          "Pourquoi",
          "Masqué",
          "Kanban",
          "GitHub",
          "Logo",
          "Page",
        ].includes(match[1]) ||
        Object.hasOwn(entry.fields, match[1]) ||
        !match[2].trim()
      )
        throw new Error(`Invalid project field: ${line}`);
      entry.fields[match[1]] = match[2].trim();
    }
  }
  finish();
  return sections;
}

export function pageProjets(sections) {
  return sections
    .map((section) => ({
      ...section,
      projects: section.projects.filter((p) => p.page !== false),
    }))
    .filter((section) => section.projects.length);
}

export function factoryProjets(sections) {
  return sections.flatMap((section) =>
    section.projects
      .filter((p) => p.kanban)
      .map((p) => {
        const isGithub = new URL(p.url).hostname === "github.com";
        return {
          id: p.kanban,
          name: p.title,
          ...(!isGithub && { site: p.url }),
          ...(p.github || isGithub
            ? { github: p.github ? `https://github.com/${p.github}` : p.url }
            : {}),
          ...(p.logo && { logo: `/assets/factory-logos/${p.logo}` }),
        };
      }),
  );
}

export function renderProjetsPage(snapshot, sections) {
  validateSnapshot(snapshot);
  const head = `${header(snapshot, false, true)}<header class="hero mq-hero mq-short" id="top"><p class="kicker"><span>Projets</span><b>Zacaria Chtatar</b></p><h1>Ce que j’ai <em>mis en ligne.</em></h1></header>`;
  const content = sections
    .map(
      (section) =>
        `<section class="mq-section"><h2>${escape(section.title)}</h2><div class="projets-grid">${section.projects.map((p) => `<article class="projet"><a href="${escape(p.url)}"><img src="/assets/projets/${escape(p.image)}" width="960" height="600" alt="Capture de ${escape(p.title)}" loading="lazy" /><h3>${escape(p.title)}</h3><p>${escape(p.quoi)}</p>${p.pourquoi ? `<p class="projet-why">${escape(p.pourquoi)}</p>` : ""}${p.status === "en test" ? '<span class="projet-status">en test</span>' : ""}<span class="projet-host">${escape(new URL(p.url).host)} ↗</span></a></article>`).join("")}</div></section>`,
    )
    .join("");
  return document(
    "Projets · Zacaria Chtatar · HaveSomeCode",
    "Découvrez Bagaj, Bébé Bonjour, Calmly et les autres projets de Zacaria Chtatar.",
    "/projets",
    content,
    snapshot,
    { header: head, stylesheet: "/assets/home.css" },
  );
}
