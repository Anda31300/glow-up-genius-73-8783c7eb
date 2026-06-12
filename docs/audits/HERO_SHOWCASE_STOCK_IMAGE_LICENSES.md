# HERO SHOWCASE — Stock Image License Audit (Step 6, Phase 1)

> **Status: PHASE 1 — SOURCE & LICENSE AUDIT ONLY.** No images downloaded, no generation run, no code changed.
> **Created before any generation, as required.** Date: 2026-06-10. Research is cited; this is source-gathering, not legal advice.
>
> ⚠️ **BLOCKING FINDING — read §3 first.** The evidence says the planned approach (free-stock photos of *identifiable real people* in a *before/after beautification* showcase) is **HIGH legal risk** and does **not** achieve the "legally safer" goal. A founder decision on approach is required **before** I build a candidate image list. I have deliberately **not** populated the per-image table with real faces yet, because doing so under the current approach would mean assembling a dataset the evidence flags as unsafe — and because inventing per-image license/release data is forbidden.

---

## 1. Recommended source (if free stock is used at all)

**Pexels** is the lowest-legal-risk free source for the *copyright* layer, for this use case.

| Rank | Source | Verdict | Key reason |
|---|---|---|---|
| ✅ **1** | **Pexels** | Best free option | Clearest single-page license; commercial OK; **no attribution required**; explicit, citable prohibited-use clauses you can comply with; **no restriction on your downstream AI use**. |
| 🟡 2 | **Wikimedia Commons (CC0 files only)** | Cleanest copyright, most friction | Strongest copyright certainty + most stable URLs, but CC-BY/CC-BY-SA files carry attribution/ShareAlike traps and the heaviest publicity-rights warning. Use **CC0 only**, per-file vetted. |
| 🟠 3 | **Unsplash** | Permissive but weaker wording | CDN-reliable; but its public license **omits** the "bad light / endorsement / sensitive" prohibited-use list (only in Help Center) → weaker compliance hooks. |
| ❌ 4 | **Pixabay** | Avoid for THIS product | Terms state content **"can't be… incorporated into AI generation tools"** — a direct conflict with pushing the source image through our AI retoucher. Also aggressive hotlink/403 blocking. |

**Sources:** [Pexels License](https://www.pexels.com/license/) · [Pexels ToS](https://www.pexels.com/terms-of-service/) · [Unsplash License](https://unsplash.com/license) + [Releases & Trademarks](https://help.unsplash.com/en/articles/2612329-releases-and-trademarks) · [Pixabay License](https://pixabay.com/service/license/) + [Terms](https://pixabay.com/service/terms/) · [Wikimedia Commons:Licensing](https://commons.wikimedia.org/wiki/Commons:Licensing) · [Commons: Photographs of identifiable people](https://commons.wikimedia.org/wiki/Commons:Photographs_of_identifiable_people).

### License comparison (people photos, commercial use)

| Criterion | Pexels | Unsplash | Pixabay | Wikimedia (CC0) |
|---|---|---|---|---|
| Commercial use | ✅ Yes | ✅ Yes | ✅ Yes | ✅ Yes |
| Attribution required | ❌ No | ❌ No | ❌ No | ❌ No (CC0) / ✅ Yes (CC-BY/-SA) |
| Restricts your AI/derivative use | ❌ No | ❌ No (not stated) | ⚠️ **Yes — "AI generation tools"** | ❌ No |
| "Bad light / endorsement / sensitive" prohibited-use clause | ✅ Explicit | ⚠️ Help-center only | ✅ Explicit | ➖ License silent (publicity law still applies) |
| Conveys depicted person's publicity/personality rights | ❌ **No** | ❌ **No** | ❌ **No** | ❌ **No** |
| Provides reliable per-image **model release** | ❌ **No** | ❌ **No** | ❌ **No** | ➖ Occasionally (per-file) |
| URL/CDN stability | High | High | Medium (403s) | Highest |

---

## 2. The cross-cutting truth (applies to ALL free sources)

Every free license grants **only the photographer's copyright**. **None** conveys the **depicted person's** publicity/personality rights, and **none** reliably provides a verified **model release**. For a commercial before/after AI-retouch showcase — which is *advertising use of an identifiable likeness* — the copyright license is **necessary but not sufficient**.

---

## 3. ⚠️ BLOCKING LEGAL VERDICT — free stock of identifiable real faces, before/after beautification, EU-facing: **HIGH RISK**

This stacks **four independent exposures, none cured by a free license**:

1. **Right of publicity / likeness** — commercial use of a real face with no model release. The licenses *explicitly disclaim* this ("identifiable people… may require the consent of a third party").
2. **Defamation / false light / "sensitive use"** — the "before" implies the person was unattractive/deficient and needed "improvement." **Getty and Shutterstock both classify "unflattering" / implied-endorsement uses as restricted *Sensitive Use*** requiring a model release **+** an "illustrative / posed by model" disclaimer — precisely what free stock lacks. ([Shutterstock Sensitive Use](https://submit.shutterstock.com/help/en/articles/10594576-what-is-a-sensitive-use-license) · [Getty EULA](https://www.gettyimages.com/eula))
3. **EU *droit à l'image*** — an independent personality right (e.g. France Art. 9 Code civil; Germany KUG §22). Commercial exploitation of a person's image **requires the subject's authorization, independent of copyright**. ([service-public.gouv.fr](https://www.service-public.gouv.fr/particuliers/vosdroits/F32103?lang=en))
4. **GDPR** — a recognizable face is personal data needing a lawful basis; an **AI pipeline analyzing facial features may push processing toward the special-category/biometric line** (Recital 51). Ties directly to the existing **DPIA P1** in the main audit. ([GDPR Recital 51](https://gdpr-info.eu/recitals/no-51/))

**Real precedent:** the recurring "stock model finds their face in a weight-loss/beauty before-after ad" pattern — e.g. the Brook Shadwell / Wu-Yi Tea case, where the model said *"if you see my image, it's false advertising."* ([TODAY](https://www.today.com/news/dieters-beware-those-after-weight-loss-photos-arent-always-legit-2D12185027))

**The core tension:** the *more effective* the demo (clearly identifiable face + clearly visible "improvement"), the *higher* the legal risk. A non-identifiable face is safe but defeats the purpose.

---

## 4. Recommended approach (decision required before Phase 2)

Ranked by safety, from the practitioner research:

| Option | Risk | Notes |
|---|---|---|
| **A — Synthetic AI-generated faces** (not resembling any real person), labelled "AI-generated · illustrative" | ✅ **Lowest** | No real subject → no publicity/*droit à l'image*/subject-GDPR claim. **This is likely what the current showcase already uses** (founder Q3). Resolves audit **P0 #5/#6** by labelling, *and* avoids the stock trap. |
| **B — Paid, model-released stock** with explicit **commercial + Sensitive-Use + AI/derivative** rights (Getty/Shutterstock tier) | 🟢 Low | The "gold standard" for before/after. Costs money; must pick the sensitive-use license tier. |
| **C — Free stock (Pexels), with strict mitigations**, accepting residual risk | 🟠 **Medium-High** | Only non-disparaging framing + "illustrative / posed by model" disclaimer + per-image license record + lawyer sign-off. **Does not remove the publicity/*droit à l'image* exposure** — it only reduces it. |
| **D — Own signed releases** from volunteers (covering commercial + before/after + AI modification) | 🟢 Low | Most control; needs real people + paperwork. |

**My recommendation:** **Option A** (synthetic, clearly labelled) is both the safest *and* the cheapest, and it aligns with what the product already produces. If real-looking variety is essential, **Option B** (paid, model-released, sensitive-use). **Option C (free stock of real faces) is the option this Step 6 was meant to be — but the evidence says it does NOT deliver the "legally safer" goal and I do not recommend it without legal sign-off.**

---

## 5. Per-image license register (SCHEMA — intentionally empty pending approach decision)

> No rows are filled because (a) the approach is not yet decided, and (b) per the legal rules I must not invent license/release data. Once an approach is approved, every selected image will be logged here with **verified** fields from its official source page.

| image_id | preview file | source | original URL | creator | license | license URL | commercial OK? | attribution req? | model release known? | identifiable person? | risk notes | local path | selected for gen? |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| *(awaiting approved approach — none added)* | | | | | | | | | | | | | |

---

## 6. Cost estimate (Nano Banana, $0.04/generation, 8 generations/source = $0.32/source)

| Source images | Generations | Est. cost |
|---|---|---|
| 2 (test batch) | 16 | **~$0.64** |
| 10 | 80 | ~$3.20 |
| 20 | 160 | ~$6.40 |
| 50 | 400 | ~$16.00 |

*(The mission text used $3.20 for "10 source images = 80 generations"; at 8×$0.04 that is correct. The 2-image test = $0.64, not in the original table — added for accuracy.)*

---

## 7. Proposed generation batch (for whichever approach is approved)

Unchanged from the mission spec, per approved source image:
- **Cycle A — Medium:** Pro Retouch · faithful · Medium · selfie/portrait · full image · social media · **Nano Banana** · 4 variants.
- **Cycle B — Intense:** Pro Retouch · faithful · Intense · selfie/portrait · full image · dating apps · **Nano Banana** · 4 variants.
- = 8 after-images per source. No Nano Banana 2, no Magic Transform, no Character mode.
- **Test batch first:** 2 sources → 16 outputs → verify retrieval + scoring + selection → then continue.

---

## 8. Phase 1 confirmations
- ❌ **No generation has started.**
- ❌ **No code changed.** No backend, no Telegram, no scoring touched.
- ❌ **No images downloaded.** No asset folders created yet (kept the working tree clean per audit P0 #4).
- ✅ This license document created (the one required-before-generation artifact).
- ⏸️ **Awaiting founder decision on approach (A/B/C/D) before Phase 2.**
