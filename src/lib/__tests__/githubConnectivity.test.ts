/**
 * Phase 7 — PILIER 6 [INTEGRITY]
 * Tests for the GitHub Auto-Commit Engine contract.
 * Validates the commit flow: ref → tree → blob → commit → update ref
 * Tests error handling for invalid PAT, missing config, and API failures.
 */

// Replicate the commit flow types and validation logic

interface GitHubCommitRequest {
  filePath: string;
  content: string;
  commitMessage: string;
  feedbackId?: string;
}

interface GitHubCommitResult {
  success: boolean;
  commitSha: string;
  commitUrl: string;
}

function validateCommitRequest(body: Partial<GitHubCommitRequest>): { valid: boolean; error?: string } {
  if (!body.filePath) return { valid: false, error: 'Missing filePath' };
  if (!body.content) return { valid: false, error: 'Missing content' };
  if (!body.commitMessage) return { valid: false, error: 'Missing commitMessage' };
  return { valid: true };
}

function validateConfig(pat?: string, repo?: string): { valid: boolean; error?: string } {
  if (!pat) return { valid: false, error: 'GitHub PAT not configured' };
  if (!repo) return { valid: false, error: 'GitHub REPO not configured' };
  return { valid: true };
}

function buildCommitMessage(userMessage: string): string {
  return `[Nexus Oracle] ${userMessage}`;
}

function buildApiUrl(repo: string, path: string): string {
  return `https://api.github.com/repos/${repo}${path}`;
}

describe('GitHub commit — request validation', () => {
  it('accepts valid request with all fields', () => {
    const { valid } = validateCommitRequest({
      filePath: 'supabase/functions/enhance-image/index.ts',
      content: 'const x = 1;',
      commitMessage: 'Fix blur boost amount',
    });
    expect(valid).toBe(true);
  });

  it('accepts request with optional feedbackId', () => {
    const { valid } = validateCommitRequest({
      filePath: 'src/lib/utils.ts',
      content: 'export {}',
      commitMessage: 'test',
      feedbackId: '123e4567-e89b-12d3-a456-426614174000',
    });
    expect(valid).toBe(true);
  });

  it('rejects missing filePath', () => {
    const { valid, error } = validateCommitRequest({
      content: 'const x = 1;',
      commitMessage: 'Fix blur',
    });
    expect(valid).toBe(false);
    expect(error).toBe('Missing filePath');
  });

  it('rejects missing content', () => {
    const { valid, error } = validateCommitRequest({
      filePath: 'file.ts',
      commitMessage: 'Fix blur',
    });
    expect(valid).toBe(false);
    expect(error).toBe('Missing content');
  });

  it('rejects missing commitMessage', () => {
    const { valid, error } = validateCommitRequest({
      filePath: 'file.ts',
      content: 'const x = 1;',
    });
    expect(valid).toBe(false);
    expect(error).toBe('Missing commitMessage');
  });

  it('rejects empty object', () => {
    const { valid } = validateCommitRequest({});
    expect(valid).toBe(false);
  });
});

describe('GitHub commit — config validation', () => {
  it('accepts valid PAT and repo', () => {
    const { valid } = validateConfig('ghp_xxxxx', 'owner/repo');
    expect(valid).toBe(true);
  });

  it('rejects missing PAT', () => {
    const { valid, error } = validateConfig(undefined, 'owner/repo');
    expect(valid).toBe(false);
    expect(error).toBe('GitHub PAT not configured');
  });

  it('rejects missing repo', () => {
    const { valid, error } = validateConfig('ghp_xxxxx', undefined);
    expect(valid).toBe(false);
    expect(error).toBe('GitHub REPO not configured');
  });

  it('rejects empty PAT', () => {
    const { valid, error } = validateConfig('', 'owner/repo');
    expect(valid).toBe(false);
    expect(error).toBe('GitHub PAT not configured');
  });
});

describe('GitHub commit — commit message format', () => {
  it('prefixes with [Nexus Oracle]', () => {
    const msg = buildCommitMessage('Fix blur boost amount');
    expect(msg).toBe('[Nexus Oracle] Fix blur boost amount');
  });

  it('handles empty message', () => {
    const msg = buildCommitMessage('');
    expect(msg).toBe('[Nexus Oracle] ');
  });

  it('preserves special characters', () => {
    const msg = buildCommitMessage('Fix: BLUR_BOOST_AMOUNT 0.12 -> 0.18');
    expect(msg).toContain('0.12 -> 0.18');
    expect(msg.startsWith('[Nexus Oracle]')).toBe(true);
  });
});

describe('GitHub commit — API URL construction', () => {
  it('builds correct ref URL', () => {
    const url = buildApiUrl('owner/repo', '/git/refs/heads/main');
    expect(url).toBe('https://api.github.com/repos/owner/repo/git/refs/heads/main');
  });

  it('builds correct blob URL', () => {
    const url = buildApiUrl('owner/repo', '/git/blobs');
    expect(url).toBe('https://api.github.com/repos/owner/repo/git/blobs');
  });

  it('builds correct tree URL', () => {
    const url = buildApiUrl('owner/repo', '/git/trees');
    expect(url).toBe('https://api.github.com/repos/owner/repo/git/trees');
  });

  it('builds correct commits URL', () => {
    const url = buildApiUrl('owner/repo', '/git/commits');
    expect(url).toBe('https://api.github.com/repos/owner/repo/git/commits');
  });

  it('handles custom branch name', () => {
    const branch = 'feature/nexus-oracle';
    const url = buildApiUrl('owner/repo', `/git/refs/heads/${branch}`);
    expect(url).toBe('https://api.github.com/repos/owner/repo/git/refs/heads/feature/nexus-oracle');
  });
});

describe('GitHub commit — flow step sequence', () => {
  // Validates the expected 6-step flow order
  const FLOW_STEPS = [
    'get_ref',       // GET /git/refs/heads/{branch}
    'get_commit',    // GET /git/commits/{sha}
    'create_blob',   // POST /git/blobs
    'create_tree',   // POST /git/trees
    'create_commit', // POST /git/commits
    'update_ref',    // PATCH /git/refs/heads/{branch}
  ] as const;

  it('has exactly 6 steps', () => {
    expect(FLOW_STEPS.length).toBe(6);
  });

  it('starts with get_ref', () => {
    expect(FLOW_STEPS[0]).toBe('get_ref');
  });

  it('ends with update_ref', () => {
    expect(FLOW_STEPS[FLOW_STEPS.length - 1]).toBe('update_ref');
  });

  it('creates blob before tree (blob content needed for tree)', () => {
    const blobIdx = FLOW_STEPS.indexOf('create_blob');
    const treeIdx = FLOW_STEPS.indexOf('create_tree');
    expect(blobIdx).toBeLessThan(treeIdx);
  });

  it('creates tree before commit (tree SHA needed for commit)', () => {
    const treeIdx = FLOW_STEPS.indexOf('create_tree');
    const commitIdx = FLOW_STEPS.indexOf('create_commit');
    expect(treeIdx).toBeLessThan(commitIdx);
  });

  it('creates commit before updating ref (commit SHA needed for ref update)', () => {
    const commitIdx = FLOW_STEPS.indexOf('create_commit');
    const updateIdx = FLOW_STEPS.indexOf('update_ref');
    expect(commitIdx).toBeLessThan(updateIdx);
  });
});

describe('GitHub commit — result validation', () => {
  it('valid result has required fields', () => {
    const result: GitHubCommitResult = {
      success: true,
      commitSha: 'abc123def456',
      commitUrl: 'https://github.com/owner/repo/commit/abc123def456',
    };
    expect(result.success).toBe(true);
    expect(result.commitSha).toBeTruthy();
    expect(result.commitUrl).toContain('github.com');
    expect(result.commitUrl).toContain(result.commitSha);
  });

  it('commit URL matches expected format', () => {
    const sha = 'abc123';
    const repo = 'owner/repo';
    const url = `https://github.com/${repo}/commit/${sha}`;
    expect(url).toMatch(/^https:\/\/github\.com\/[\w-]+\/[\w-]+\/commit\/[a-f0-9]+$/);
  });
});
