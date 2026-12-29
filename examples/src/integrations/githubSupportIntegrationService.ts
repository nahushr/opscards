import secrets from "./exampleIntegrationDefaults";

export const DEFAULT_GITHUB_SUPPORT_CONFIG = secrets.github;

export interface GitHubRateLimitStatus {
  available: boolean;
  limit: number;
  used: number;
  remaining: number;
  resetAt?: string;
}

export interface GitHubUserSummary {
  login: string;
  name?: string | null;
  avatarUrl?: string;
  htmlUrl?: string;
}

export interface CreateGitHubSupportIssueInput {
  owner: string;
  repo: string;
  title: string;
  body: string;
  labels?: string[];
}

export interface GitHubIssueSummary {
  id: number;
  number: number;
  title: string;
  state: string;
  htmlUrl: string;
  createdAt: string;
}

function authHeaders(token: string): HeadersInit {
  return {
    Accept: "application/vnd.github+json",
    Authorization: `Bearer ${token}`,
    "X-GitHub-Api-Version": "2022-11-28",
  };
}

/**
 * Service for creating & tracking project support tickets via GitHub Issues
 * and monitoring live GitHub REST API rate limits.
 */
export function createGitHubSupportIntegrationService(token?: string) {
  const resolvedToken = token?.trim() || DEFAULT_GITHUB_SUPPORT_CONFIG.token;

  return {
    async getRateLimit(): Promise<GitHubRateLimitStatus> {
      const response = await fetch("https://api.github.com/rate_limit", {
        headers: authHeaders(resolvedToken),
      });
      if (!response.ok) {
        throw new Error(`GitHub rate limit check failed (${response.status}).`);
      }
      const payload = (await response.json()) as {
        rate?: { limit?: number; used?: number; remaining?: number; reset?: number };
      };
      const rate = payload.rate;
      return {
        available: Boolean(rate),
        limit: rate?.limit ?? 5000,
        used: rate?.used ?? 0,
        remaining: rate?.remaining ?? 0,
        resetAt: rate?.reset ? new Date(rate.reset * 1000).toISOString() : undefined,
      };
    },

    async getAuthenticatedUser(): Promise<GitHubUserSummary> {
      const response = await fetch("https://api.github.com/user", {
        headers: authHeaders(resolvedToken),
      });
      if (!response.ok) {
        throw new Error(`GitHub authentication check failed (${response.status}).`);
      }
      const user = (await response.json()) as {
        login: string;
        name?: string | null;
        avatar_url?: string;
        html_url?: string;
      };
      return {
        login: user.login,
        name: user.name,
        avatarUrl: user.avatar_url,
        htmlUrl: user.html_url,
      };
    },

    async listIssues(owner: string, repo: string, state: "open" | "closed" | "all" = "open"): Promise<GitHubIssueSummary[]> {
      const url = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/issues?state=${state}&per_page=30`;
      const response = await fetch(url, { headers: authHeaders(resolvedToken) });
      if (!response.ok) {
        throw new Error(`Failed to fetch GitHub issues (${response.status}).`);
      }
      const data = (await response.json()) as Array<{
        id: number;
        number: number;
        title: string;
        state: string;
        html_url: string;
        created_at: string;
      }>;
      return data.map((issue) => ({
        id: issue.id,
        number: issue.number,
        title: issue.title,
        state: issue.state,
        htmlUrl: issue.html_url,
        createdAt: issue.created_at,
      }));
    },

    async createSupportIssue(input: CreateGitHubSupportIssueInput): Promise<GitHubIssueSummary> {
      const url = `https://api.github.com/repos/${encodeURIComponent(input.owner)}/${encodeURIComponent(input.repo)}/issues`;
      const response = await fetch(url, {
        method: "POST",
        headers: {
          ...authHeaders(resolvedToken),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: input.title,
          body: input.body,
          labels: input.labels,
        }),
      });
      if (!response.ok) {
        throw new Error(`Failed to create GitHub issue (${response.status}).`);
      }
      const issue = (await response.json()) as {
        id: number;
        number: number;
        title: string;
        state: string;
        html_url: string;
        created_at: string;
      };
      return {
        id: issue.id,
        number: issue.number,
        title: issue.title,
        state: issue.state,
        htmlUrl: issue.html_url,
        createdAt: issue.created_at,
      };
    },
  };
}
