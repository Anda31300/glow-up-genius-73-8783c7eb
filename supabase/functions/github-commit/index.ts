import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { getCorsHeaders } from "../_shared/corsHeaders.ts";
import { validateContentType, createUnsupportedMediaTypeResponse } from "../_shared/securityGuards.ts";

/**
 * Phase 7: Nexus Oracle — PILIER 4 [ACTUATOR]
 * GitHub Auto-Commit Engine: pushes code fixes via GitHub API.
 * Flow: get ref → get tree → create blob → create tree → create commit → update ref
 */

Deno.serve(async (req: Request) => {
  const corsHeaders = getCorsHeaders(req);

  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  // 🔒 Validate Content-Type for requests with JSON body
  if (!validateContentType(req)) {
    return createUnsupportedMediaTypeResponse(corsHeaders);
  }

  try {
    // Auth: verify admin role
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Missing authorization' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    const jwt = authHeader.replace('Bearer ', '');
    const { data: { user }, error: userError } = await supabase.auth.getUser(jwt);
    if (userError || !user) {
      return new Response(JSON.stringify({ error: 'Invalid token' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { data: isAdmin } = await supabase.rpc('has_role', { _user_id: user.id, _role: 'admin' });
    if (!isAdmin) {
      return new Response(JSON.stringify({ error: 'Admin access required' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Config
    const GITHUB_PAT = Deno.env.get('GITHUB_PAT');
    const GITHUB_REPO = Deno.env.get('GITHUB_REPO');
    const GITHUB_BRANCH = Deno.env.get('GITHUB_BRANCH') || 'main';

    if (!GITHUB_PAT || !GITHUB_REPO) {
      return new Response(JSON.stringify({ error: 'GitHub PAT or REPO not configured' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const body = await req.json();
    const { filePath, content, commitMessage, feedbackId } = body;

    if (!filePath || !content || !commitMessage) {
      return new Response(JSON.stringify({ error: 'Missing filePath, content, or commitMessage' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // F-04: Path traversal whitelist — only allow writes to safe directories
    const ALLOWED_PATHS = ['supabase/functions/_shared/', 'supabase/functions/', 'src/'];
    const normalizedPath = filePath.replace(/\\/g, '/');
    const isPathSafe = ALLOWED_PATHS.some(prefix => normalizedPath.startsWith(prefix))
      && !normalizedPath.includes('..')
      && !normalizedPath.startsWith('/');

    if (!isPathSafe) {
      return new Response(JSON.stringify({ error: 'File path not allowed', code: 'PATH_TRAVERSAL_BLOCKED' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const ghHeaders = {
      'Authorization': `Bearer ${GITHUB_PAT}`,
      'Accept': 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
    };
    // H-02: 10s timeout on all GitHub API calls
    const ghFetchOpts = { signal: AbortSignal.timeout(10000) };

    const apiBase = `https://api.github.com/repos/${GITHUB_REPO}`;

    // Step 1: Get the latest commit SHA for the branch
    const refRes = await fetch(`${apiBase}/git/refs/heads/${GITHUB_BRANCH}`, { headers: ghHeaders, ...ghFetchOpts });
    if (!refRes.ok) {
      const errText = await refRes.text();
      return new Response(JSON.stringify({ error: `Failed to get branch ref: ${errText}` }), {
        status: 502,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    const refData = await refRes.json();
    const latestCommitSha = refData.object.sha;

    // Step 2: Get the tree SHA from the latest commit
    const commitRes = await fetch(`${apiBase}/git/commits/${latestCommitSha}`, { headers: ghHeaders, ...ghFetchOpts });
    const commitData = await commitRes.json();
    const baseTreeSha = commitData.tree.sha;

    // Step 3: Create a new blob with the file content
    const blobRes = await fetch(`${apiBase}/git/blobs`, {
      method: 'POST',
      headers: { ...ghHeaders, 'Content-Type': 'application/json' },
      body: JSON.stringify({ content, encoding: 'utf-8' }),
      ...ghFetchOpts,
    });
    const blobData = await blobRes.json();

    // Step 4: Create a new tree with the updated file
    const treeRes = await fetch(`${apiBase}/git/trees`, {
      method: 'POST',
      headers: { ...ghHeaders, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        base_tree: baseTreeSha,
        tree: [{
          path: filePath,
          mode: '100644',
          type: 'blob',
          sha: blobData.sha,
        }],
      }),
      ...ghFetchOpts,
    });
    const treeData = await treeRes.json();

    // Step 5: Create the commit
    const newCommitRes = await fetch(`${apiBase}/git/commits`, {
      method: 'POST',
      headers: { ...ghHeaders, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: `[Nexus Oracle] ${commitMessage}`,
        tree: treeData.sha,
        parents: [latestCommitSha],
      }),
      ...ghFetchOpts,
    });
    const newCommitData = await newCommitRes.json();

    // Step 6: Update the branch ref to point to the new commit
    const updateRefRes = await fetch(`${apiBase}/git/refs/heads/${GITHUB_BRANCH}`, {
      method: 'PATCH',
      headers: { ...ghHeaders, 'Content-Type': 'application/json' },
      body: JSON.stringify({ sha: newCommitData.sha }),
      ...ghFetchOpts,
    });

    if (!updateRefRes.ok) {
      const errText = await updateRefRes.text();
      return new Response(JSON.stringify({ error: `Failed to update ref: ${errText}` }), {
        status: 502,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Update feedback record
    if (feedbackId) {
      await supabase
        .from('user_feedback')
        .update({ applied_option: 'B', status: 'resolved', resolved_at: new Date().toISOString() })
        .eq('id', feedbackId);
    }

    return new Response(JSON.stringify({
      success: true,
      commitSha: newCommitData.sha,
      commitUrl: `https://github.com/${GITHUB_REPO}/commit/${newCommitData.sha}`,
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('[github-commit] Error:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
