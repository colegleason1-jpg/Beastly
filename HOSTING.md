# Running Athanor outside the preview

For one person I would start on Workers Free and keep the offline file nearby. The optional Worker serves the workbench and streams Qwen2.5 Coder 32B through the Workers AI binding. The local server still runs Qwen2.5 Coder 1.5B on the CPU. Neither edition depends on a ChatGPT preview hostname.

## Estimate in US dollars

Assume a build uses 2,000 input tokens including context and 1,500 output tokens. Cloudflare lists [60,000 and 90,909 Neurons per million tokens](https://developers.cloudflare.com/workers-ai/platform/pricing/) for [Qwen2.5 Coder 32B](https://developers.cloudflare.com/workers-ai/models/qwen2.5-coder-32b-instruct/). One build costs about 256.36 Neurons. An unused allowance of 10,000 Neurons covers roughly 39 such calls per UTC day. At 4,096 output tokens each, that falls to about 20. Forks of large documents, retries and other Workers AI usage reduce those figures. One successful artifact may take several calls.

| Option | Cost and limits |
| --- | --- |
| Local server or offline editor | No provider bill on existing hardware. Offline has no text generator. |
| Cloudflare Workers Free with Workers AI | $0 within free limits. Generation can stop at the daily limit. Static examples, drawing, checks and manual editing use no inference. |
| [Workers Paid](https://developers.cloudflare.com/workers/platform/pricing/) | $5/month minimum plus about $0.28 per 100 sample calls beyond the AI allowance. Additional platform usage may incur separate charges. |
| [Groq Free](https://console.groq.com/docs/rate-limits) | Possible alternate inference provider. At the listed 200,000 daily tokens and 100 requests for GPT-OSS 120B, the same token assumption gives up to 57 calls per day before other limits. This would require a separate server adapter and hosting. |

These are estimates from published rates. Check your dashboard before relying on them. The Worker has been packaged with a dry run and exercised against simulated inference. A real provider call and account-specific billing are unverified.

## Build locally

Use Node 24 in the project directory.

```sh
npm ci
npm test
npm run cloud:check
```

The last command runs a Wrangler dry run. It rebuilds the standalone editor and the cloud page in separate locations. Only dist/cloud/index.html is a Worker asset. Neither the local model weights nor browser data are bundled. A Worker build requires no model download.

## Optional private deployment

Run these commands only when you want to create or update a Worker in your own account. Choose an unused Worker name in wrangler.toml first. The first deployment will return HTTP 503 until its secret exists.

```sh
npx wrangler login
npm run portable
npx wrangler deploy
npx wrangler secret put ATHANOR_PASSWORD
```

Use a unique random password of 20–128 visible ASCII characters without spaces. Enter it at the secret prompt. Use the deployed HTTPS address, username **athanor**, and that password. Sign-in covers the page, status and generation. This is a single-person setup with HTTP Basic authentication. Browsers can retain the sign-in until the session closes. Keep the password out of repositories and prompts. Confirm that a new private browser window requests a password. Test a non-sensitive counter before using private material. A ready status means a binding exists. It does not verify quota or a model response.

Only explicit AI submissions in this edition send your brief, any parent code and attachment to Cloudflare. The repair option includes a visible description of the failed check. History stays in local browser storage. To move your work, use **History → Move workspace** in the old and new editions. Keep the JSON archive private. Close other tabs while importing. Re-run checks in the new browser.

To stay completely offline, open dist/Athanor.html or one of the standalone instruments. To keep model prompts on your own machine, see [local setup](ATHANOR.md).
