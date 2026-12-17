# Mapricot for n8n

An n8n community node for the [Mapricot geocoding API](https://mapricot.com/docs/geocoding/).
Convert addresses to coordinates, reverse geocode locations, and suggest addresses from partial text in an automation workflow. No external runtime dependencies.

## Installation

After the package is published, self-hosted users can install `n8n-nodes-mapricot` from Settings → Community Nodes. See [n8n's installation guide](https://docs.n8n.io/integrations/community-nodes/installation/). The package is not an n8n-verified node until n8n approves it; verified nodes can also appear in n8n Cloud.

## Credentials

1. [Create a Mapricot account](https://mapricot.com/) and create a **server** API key with the Geocoding scope. Set an appropriate key cap if processing a large spreadsheet.
2. In n8n, create a **Mapricot API** credential and enter the key. n8n sends it only as an Authorization bearer header to Mapricot over HTTPS. The credential test checks the account endpoint without a billed geocoding request; it doesn't verify Geocoding scope.
3. Select that credential in the Mapricot node. Do not include keys in workflow expressions, JSON exports, or public examples.

## Operations

| Operation | Required fields | Optional |
| --- | --- | --- |
| Geocode | Query (address or place name) | Maximum Results, country, focus, language |
| Autocomplete | Query (partial address or place name) | Maximum Results, country, focus, language |
| Reverse Geocode | Latitude, longitude (WGS84) | Maximum Results, language |

Maximum Results defaults to 1 and accepts 1–20. Country is a comma-separated list of up to ten two-letter codes; focus is latitude,longitude (e.g. `45.52,-122.68`). Each input item triggers one API request. The node returns the complete JSON response, including `results` (an empty array when there are no matches) and `attribution`. API errors are surfaced by n8n; configure error handling and retry policies according to your workflow.

## Example: enrich spreadsheet rows

Import [examples/geocode-addresses.json](examples/geocode-addresses.json) into n8n after installing the node, select the credential, and run the example with two public landmarks. Replace **Example rows** with your Google Sheets or CSV reading node; map its address column into Query, and adjust the Format spreadsheet rows node's upstream reference to the replacement node. The example preserves row identifiers and returns latitude, longitude, label, match type, and attribution, with nulls for unmatched rows. Verify matches, especially street-, city-, or region-level results, before using them.

## Data handling and API allowance

Addresses or coordinates and the credential are sent to Mapricot; the node does not transmit other input columns or add its own telemetry. Each completed search, even an unmatched one, counts toward your shared request allowance. See [pricing](https://mapricot.com/pricing/), [API limits](https://mapricot.com/docs/api-reference/), [privacy](https://mapricot.com/privacy/), and [terms](https://mapricot.com/terms/). Display source credits when required; see [attribution](https://mapricot.com/docs/attribution/).

The initial release operates on one address per input item; it doesn't use the batch endpoint. Results may vary as source data changes.

## Development

Requires Node.js 24 and npm.

```sh
npm ci
npm run lint
npm run build
npm test
npm run dev
```

Install the development node in n8n, add a capped Geocoding server key, and manually test each operation. Contract tests use synthetic data and do not require a real key. Never share API keys or OAuth tokens.

## Publishing

Stage the package through the GitHub Actions **Publish** workflow with npm provenance; then a maintainer reviews and approves the staged version in npm using 2FA. For the initial package, configure a short-lived **stage-only** npm token with only the permissions needed to create the package as GitHub Actions secret `NPM_TOKEN`. Once the package exists, configure npm trusted publishing for `mapricothq/n8n-nodes-mapricot`, workflow `publish.yml`, with staged publishing allowed, and remove the token. Never paste credentials in chat, source code, or workflow inputs. After publication, submit through the [n8n Creator Portal](https://creators.n8n.io/nodes).

## Support

Report node issues in [GitHub Issues](https://github.com/mapricothq/n8n-nodes-mapricot/issues). For API/account questions, email support@mapricot.com. MIT licensed.
