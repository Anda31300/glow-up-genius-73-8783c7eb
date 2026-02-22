# Security Documentation

## 🔐 Security Best Practices

### Environment Variables
- **NEVER** commit `.env` files to version control
- Use `.env.example` as a template
- Rotate API keys immediately if accidentally exposed
- Use different keys for development/staging/production

### Current Security Measures

#### 1. Authentication & Authorization
- Server-side JWT validation on all protected endpoints
- Role-based access control (RBAC) with `has_role` RPC
- Admin operations require explicit server-side authorization check

#### 2. Input Validation
- Iteration count limited to 0-2 (max 3 iterations)
- Amount validation in refund function (1-1000 range)
- Type checking on all user inputs

#### 3. Rate Limiting
- AI Gateway has built-in rate limiting (429 responses)
- Retry logic with exponential backoff implemented
- Credit system prevents unlimited API usage

#### 4. Data Protection
- Row Level Security (RLS) policies on Supabase tables
- Service role key used only on server-side
- User tokens stored in localStorage (consider httpOnly cookies for enhanced security)

## 🚨 Known Security Considerations

### LocalStorage for Auth Tokens
**Current State**: JWT tokens stored in `localStorage`
**Risk**: Vulnerable to XSS attacks
**Mitigation**:
- Implement Content Security Policy (CSP)
- Consider migrating to httpOnly cookies in future
- Supabase client handles token refresh automatically

### CORS Configuration
**Current State**: Wildcard CORS (`*`) in development
**Production Fix**: Restrict to specific domains (see deployment guide)

## 🔄 Key Rotation Procedure

If keys are compromised:

1. **Immediate Actions**:
   ```bash
   # Remove .env from git history (if committed)
   git filter-branch --force --index-filter \
     "git rm --cached --ignore-unmatch .env" \
     --prune-empty --tag-name-filter cat -- --all

   # Force push (coordinate with team)
   git push origin --force --all
   ```

2. **Rotate Keys in Supabase Dashboard**:
   - Go to Settings > API
   - Generate new `anon` key
   - Update all environments
   - Invalidate old keys

3. **Update Production**:
   - Update environment variables in hosting platform
   - Redeploy application
   - Monitor for authentication errors

## 📋 Security Checklist for Deployment

- [ ] `.env` is in `.gitignore`
- [ ] All API keys rotated for production
- [ ] CORS configured for production domain only
- [ ] Row Level Security (RLS) enabled on all tables
- [ ] CSP headers configured
- [ ] Rate limiting tested
- [ ] Error messages don't leak sensitive info
- [ ] HTTPS enforced everywhere
- [ ] Regular security audits scheduled

## 🐛 Reporting Security Issues

**DO NOT** open public GitHub issues for security vulnerabilities.

Contact: [Add your security contact email]

Provide:
- Description of the vulnerability
- Steps to reproduce
- Potential impact
- Suggested fix (optional)
