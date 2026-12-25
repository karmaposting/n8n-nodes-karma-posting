# n8n-nodes-karma-posting

[KARMA Posting](https://karmaposting.com) is an autonomous, industry-specific AI social media marketing (SMM) agent. Its Marketing Intelligence Engine analyzes business websites, products, services and audience needs to develop a personalized marketing strategy. KARMA independently plans weekly content, generates ideas, writes posts and creates branded visuals for 8 social platforms. It uses business context throughout the process and handles scheduled publishing after approval. The n8n node starts a workflow when a post is published, finds posts and saves post drafts.

[Installation](#installation) · [Credentials](#credentials) · [Operations](#operations) · [Example workflows](#example-workflows) · [Resources](#resources)

## Installation

Follow the [installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) in the n8n documentation and enter `@karmaposting/n8n-nodes-karma-posting`.

## Credentials

1. Sign in to KARMA and open [API keys](https://app.karmaposting.com/app/api-keys). The owner or an admin of a brand can create keys.
2. Create a key and copy it. KARMA shows it only once.
3. In n8n, create a **KARMA Posting API** credential and paste the key.

One key opens one brand. It can read the brand's posts and save drafts. It cannot publish or delete anything.

## Operations

**KARMA Posting Trigger**

- New Published Post: starts the workflow when a post is published to a social network. You get one item per network, with the text, the time and the link.

**KARMA Posting**

- Create Draft: saves a finished text as a draft for the networks you choose. Add a photo with a direct link to it (Instagram, TikTok and Pinterest need one). You approve the draft in KARMA before it is published.
- Get: returns one post with its version for every network.
- Get Many: returns posts by status and days, up to 100 at a time.

## Example workflows

- **Tell the team about a new post.** KARMA Posting Trigger → Slack: send the `text` and the `link` to a channel.
- **Turn a blog article into a draft.** RSS Feed Trigger → KARMA Posting (Create Draft): put the article's title and link into the text.

## Resources

- [API description (OpenAPI)](https://app.karmaposting.com/api/v1/openapi.json)
- [n8n community nodes documentation](https://docs.n8n.io/integrations/#community-nodes)
- Help: contact@karmaposting.com

## License

[MIT](LICENSE.md)
