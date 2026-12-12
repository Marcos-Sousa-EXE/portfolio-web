// Comunicação com a API REST do GitHub (https://docs.github.com/rest)

const API_URL = "https://api.github.com";

/** Campos do perfil que o portfólio usa. */
export interface GitHubUser {
  login: string;
  name: string | null;
  public_repos: number;
  followers: number;
  html_url: string;
}

/** Campos de um repositório que o portfólio usa. */
export interface GitHubRepo {
  name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  fork: boolean;
  archived: boolean;
  pushed_at: string;
}

/** Erro com o status HTTP, para mostrar uma mensagem clara na página. */
export class GitHubApiError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
    this.name = "GitHubApiError";
  }
}

async function request<T>(path: string): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { Accept: "application/vnd.github+json" },
  });

  if (!response.ok) {
    const limitReached =
      response.status === 403 && response.headers.get("x-ratelimit-remaining") === "0";
    throw new GitHubApiError(
      response.status,
      limitReached
        ? "Limite de consultas à API do GitHub atingido. Tente de novo em alguns minutos."
        : `A API do GitHub respondeu com erro ${response.status}.`,
    );
  }

  return (await response.json()) as T;
}

export function getUser(username: string): Promise<GitHubUser> {
  return request<GitHubUser>(`/users/${encodeURIComponent(username)}`);
}

/** Repositórios públicos próprios (sem forks nem arquivados), do mais recente ao mais antigo. */
export async function getRepos(username: string): Promise<GitHubRepo[]> {
  const repos = await request<GitHubRepo[]>(
    `/users/${encodeURIComponent(username)}/repos?per_page=100&sort=pushed`,
  );
  return repos
    .filter((repo) => !repo.fork && !repo.archived)
    .sort((a, b) => Date.parse(b.pushed_at) - Date.parse(a.pushed_at));
}
