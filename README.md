# scriptvouch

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
