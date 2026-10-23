# ADR-001: preserve evidence before selecting rebuilt architecture

Date: 2026-10-23. Status: historical recovery decision, completed. Application architecture selection and current implementation are now governed by ADR-002-static-reconstruction.md. The provisional statements below describe the earlier recovery phase, not current status.

## Context

The user's later local repository was lost with a drive. Historical reports describe a modular static rebuild, but those files are unavailable. The retained Netlify Drop deployment contains a complete single-file prototype with known financial/UI gaps. The single file is recoverable evidence, not the final implementation contract.

## Decision

Preserve the deployed HTML byte-for-byte in archive, record its provenance/hash, and characterize its calculations separately from desired rules. Use a dependency-free Node test harness and an HTTP preview restricted to this public page. Do not edit the archive, add product features, connect Netlify continuous deployment or republish while recovering.

The new private GitHub repository is the off-device recovery copy. The checkout folder name is Additive Craftsman; the product/repository name is Print Shop Calculator. This is a fresh recovery history, not restoration of the lost commit graph.

For a rebuild, the leading candidate is modular static HTML/CSS/JavaScript with a pure economic core, thin DOM/storage adapter, explicit interchange schemas, focused native numeric tests and browser coverage. It satisfies known constraints without a backend. This candidate is **not implemented or finally selected**. Record a follow-up ADR after evidence/requirements review if choosing a framework or different storage/tooling.

## Alternatives

| Option | Assessment |
| --- | --- |
| Continue patching single file | Fast initially; risks coupling UI, data validation and financial rules; not an obligation |
| Modular static app | Leading candidate; clear economics boundary, little deployment machinery |
| Compiled frontend/framework | Valid if complexity and measurable needs justify build/dependency/migration cost |
| Backend/accounts/cloud | No present need; conflicts with simple local-first baseline unless separately justified |

## Consequences

Recovery tests intentionally preserve observations, even defects. They cannot serve unchanged as release acceptance. No production build or Netlify configuration is invented to impersonate the lost setup. Future generated dist must have one source authority and an explicit tracking policy, with no manual parallel edits.

Storage/data migration and external Job Packet versioning are architectural concerns. Their exact implementation should follow actual recovered payload fixtures and an agreed boundary with Scheduler, rather than hypothetical internal state sharing.

## Reconsideration triggers

Newer recovered deployment/source, a real Scheduler schema, catalog/inventory persistence requirements, offline requirements beyond local-first, or demonstrated UI complexity may change the implementation choice. Any change must preserve economic truth tests, data portability and straightforward Netlify deployment.
