// Monta a seção "Repositórios no GitHub" com dados ao vivo da API.
import { getRepos, getUser, GitHubApiError } from "./github.js";
const USERNAME = "Marcos-Sousa-EXE";
const MAX_REPOS = 6;
/** Cores das linguagens, as mesmas que o GitHub usa. */
const LANGUAGE_COLORS = {
    TypeScript: "#3178c6",
    JavaScript: "#f1e05a",
    "C#": "#178600",
    Python: "#3572A5",
    HTML: "#e34c26",
    CSS: "#563d7c",
    "Jupyter Notebook": "#DA5B0B",
    TSQL: "#e38c00",
    PLpgSQL: "#336790",
};
const dateFormat = new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
});
/** Cria um elemento com classe e texto (textContent evita injeção de HTML). */
function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className)
        node.className = className;
    if (text !== undefined)
        node.textContent = text;
    return node;
}
function getElement(id) {
    const node = document.getElementById(id);
    if (!node)
        throw new Error(`Elemento #${id} não encontrado na página.`);
    return node;
}
function renderRepo(repo) {
    const card = el("a", "repo-card");
    card.href = repo.html_url;
    card.target = "_blank";
    card.rel = "noopener";
    card.append(el("h3", "repo-name", repo.name));
    card.append(el("p", "repo-desc", repo.description ?? "Sem descrição."));
    const meta = el("div", "repo-meta");
    if (repo.language) {
        const lang = el("span", "repo-lang");
        const dot = el("span", "lang-dot");
        dot.style.background = LANGUAGE_COLORS[repo.language] ?? "#8b949e";
        lang.append(dot, repo.language);
        meta.append(lang);
    }
    if (repo.stargazers_count > 0)
        meta.append(el("span", undefined, `★ ${repo.stargazers_count}`));
    if (repo.forks_count > 0)
        meta.append(el("span", undefined, `⑂ ${repo.forks_count}`));
    meta.append(el("span", undefined, `Atualizado em ${dateFormat.format(new Date(repo.pushed_at))}`));
    card.append(meta);
    return card;
}
function renderLanguages(repos, container) {
    const counts = new Map();
    for (const repo of repos) {
        if (repo.language)
            counts.set(repo.language, (counts.get(repo.language) ?? 0) + 1);
    }
    const total = [...counts.values()].reduce((sum, n) => sum + n, 0);
    if (total === 0)
        return;
    const bar = el("div", "lang-bar");
    const legend = el("div", "lang-legend");
    [...counts.entries()]
        .sort((a, b) => b[1] - a[1])
        .forEach(([language, count]) => {
        const color = LANGUAGE_COLORS[language] ?? "#8b949e";
        const pct = Math.round((count / total) * 100);
        const slice = el("span");
        slice.style.width = `${(count / total) * 100}%`;
        slice.style.background = color;
        slice.title = `${language}: ${pct}%`;
        bar.append(slice);
        const item = el("span", "repo-lang");
        const dot = el("span", "lang-dot");
        dot.style.background = color;
        item.append(dot, `${language} ${pct}%`);
        legend.append(item);
    });
    container.append(bar, legend);
}
async function init() {
    const status = getElement("repos-status");
    const list = getElement("repos-list");
    const stats = getElement("github-stats");
    const languages = getElement("repos-languages");
    try {
        const [user, repos] = await Promise.all([getUser(USERNAME), getRepos(USERNAME)]);
        stats.replaceChildren(el("span", "badge", `${user.public_repos} repositórios públicos`), el("span", "badge badge-green", `${user.followers} seguidores`));
        renderLanguages(repos, languages);
        list.replaceChildren(...repos.slice(0, MAX_REPOS).map(renderRepo));
        status.textContent =
            repos.length > MAX_REPOS
                ? `Mostrando os ${MAX_REPOS} mais recentes de ${repos.length}.`
                : "Dados carregados agora da API do GitHub.";
    }
    catch (error) {
        status.textContent =
            error instanceof GitHubApiError
                ? error.message
                : "Não foi possível carregar os repositórios agora.";
        status.classList.add("repos-error");
    }
}
void init();
