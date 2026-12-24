# scriptvouch

<!-- live-badge-marketplace-mesh -->
[![ScriptVouch Live Trust Badge](https://scriptvouch.com/badge/scriptvouch.com.svg)](https://scriptvouch.com/badges) [![GitHub Marketplace](https://img.shields.io/badge/GitHub%20Marketplace-ScriptVouch%20PCI%206.4.3%20Action-2088FF?logo=githubactions&logoColor=white)](https://github.com/marketplace/actions/scriptvouch-pci-6-4-3-11-6-1-checkout-gate)

> **Embed your own live badge:** [Generate a free SVG trust badge at scriptvouch.com/badges](https://scriptvouch.com/badges) · **CI/CD Gate:** [Install from GitHub Marketplace](https://github.com/marketplace/actions/scriptvouch-pci-6-4-3-11-6-1-checkout-gate)
<!-- /live-badge-marketplace-mesh -->


Zero-dependency MIT CLI and GitHub Action for **PCI DSS v4.0.1 Requirements 6.4.3 & 11.6.1** payment-page script, CSP, and HTTP header integrity checks.

> **Disclaimer:** ScriptVouch generates automated technical evidence only. It is **not** a Qualified Security Assessor (QSA), does **not** issue legal PCI DSS certification, and injects **zero JavaScript** into your checkout.

## Quick Start (Node >= 18)

```bash
npx -y scriptvouch-cli https://yourstore.com/checkout --min-score 80
npx -y scriptvouch-cli https://yourstore.com/checkout --fail-on-unverified --json
```

## GitHub Action (Checkout PR Regression Gate)

```yaml
name: PCI 6.4.3 & 11.6.1 Checkout Check
on: [pull_request]
jobs:
  scriptvouch:
    runs-on: ubuntu-latest
    steps:
      - uses: karimdjermoun-svg/scriptvouch-cli@v0.1.0
        with:
          url: https://staging.yourstore.com/checkout
          min-score: "80"
          fail-on-unverified: "false"
```

## Exit Codes
- `0`: Passed all thresholds
- `1`: Below `--min-score` or unverified third-party script found with `--fail-on-unverified`
- `2`: Usage, network, or API error

## Continuous Monitoring & QSA Evidence Packs
Learn more at [https://scriptvouch.com](https://scriptvouch.com).

## Run in CI + Live Badge

Add this workflow to `.github/workflows/scriptvouch.yml` in your repository:

```yaml
name: ScriptVouch PCI 6.4.3 & 11.6.1 Checkout Gate
on: [push, pull_request]
jobs:
  scriptvouch:
    runs-on: ubuntu-latest
    steps:
      - uses: karimdjermoun-svg/scriptvouch-cli@v0.1.0
        with:
          url: https://staging.yourstore.com/checkout
          min-score: "80"
```

Show a live badge in your README (the image shows the latest stored result for that target, or 'Check Score' if none is stored yet):

```markdown
[![ScriptVouch PCI 6.4.3 script integrity rating](https://scriptvouch.com/badge/scriptvouch.com.svg?size=micro)](https://scriptvouch.com/?url=https://scriptvouch.com)
```

Create your own badge at [scriptvouch.com/badges](https://scriptvouch.com/badges). ScriptVouch produces automated technical evidence only; it is not a QSA and does not issue PCI DSS certification (see disclaimer above).

## Live Research & Free Browser Tools

- **2026 Primary Research:** [PCI DSS 6.4.3 & SRI Adoption Index](https://scriptvouch.com/benchmarks/pci-6-4-3-sri-index) — Across 53 reachable production domains, **69.8%** serve a Content-Security-Policy header, yet only **5.7%** enforce Subresource Integrity (`integrity=`) on third-party scripts.
- **Free Browser Utilities:**
  - [CSP Report-Only Generator](https://scriptvouch.com/tools/csp-generator) — Build safe PCI 6.4.3 / 11.6.1 `script-src` policies without breaking checkout flows.
  - [PCI 6.4.3 Script Inventory CSV Builder](https://scriptvouch.com/tools/pci-643-inventory-csv) — Export QSA-ready script authorization and business-justification tables.
- **Live Keyless Scanner:** [scriptvouch.com](https://scriptvouch.com) — Instant PCI DSS 4.0.1 Req 6.4.3 & 11.6.1 script, CSP, and SRI audit for any URL.
