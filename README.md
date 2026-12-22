# ChatGPT Colab Plugin — Run Python notebooks with your dot


[![M8ven Score](https://m8ven.ai/badge/mcp/kaiqin04-chatgpt-colab-plugin-18td81?v=8e77585721d0acc5f85c3cbccd6777eb)](https://m8ven.ai/mcp/kaiqin04-chatgpt-colab-plugin-18td81?s=readme)
**Run Colab notebooks in ChatGPT using your own Colab compute credits.**

[English](README.md) | [繁體中文](README.zh-TW.md)

[v0.3.6 release notes](docs/releases/v0.3.6.md) · Retrieve a saved result after closing the runtime.

**[Website](https://kaiqin04.github.io/chatgpt-colab-plugin/) · [Complete dot tutorial](https://kaiqin04.github.io/chatgpt-colab-plugin/guides/dot-colab/)**

Write, edit, and run Python notebooks from your ChatGPT conversation. Execution happens on **your Google Colab runtime**, using the resources and compute credits available to **your own Colab account**. Edit cells yourself, press **Shift + Enter**, or ask ChatGPT to work with the notebook.

Each user deploys a separate private backend, connects their own Google account through OAuth, and installs their own private plugin. You do not share the maintainer's Site, credentials, or compute credits.

**Ask your dot to use Colab, too.** Once your private plugin is connected and available to your dot, ask it to create notebook cells, run Python, and retrieve results using your own Colab compute. [Try an example](#ask-your-dot-to-use-colab).

> Unofficial, experimental integration. Not affiliated with Google or OpenAI. This repository is a self-deployment template, not a plugin already listed in the public directory.

## Screenshots

Local demo with sample data and simulated compute values; no Google account or Colab credits were used for these screenshots.

**English notebook editor — code, output, and manual execution attribution.**

![English notebook editor showing code, output and Run by you](docs/images/notebook-en.jpg)

<details>
<summary>Home page and Traditional Chinese interface</summary>

**Home — choose a notebook name and machine.**

![Notebook home page with language selection and compute overview](docs/images/home-en.jpg)

**Traditional Chinese — switch the interface language from the toolbar.**

![Traditional Chinese notebook editor with the package sidebar](docs/images/notebook-zh-TW.jpg)

</details>

## What you can do

- Run Python on your Colab CPU or an eligible GPU from ChatGPT.
- Edit code and Markdown cells, execute with Shift + Enter, and inspect outputs.
- Ask ChatGPT to create, edit, and run cells through MCP tools.
- Import attachments, export `.ipynb` notebooks, and download generated artifacts.
- Sign in to Google with OAuth—no manual access-token or refresh-token copying.

In an MCP client that supports file resources, find a saved artifact with `get_artifacts` and pass its `notebookId` and `artifactId` to `download_artifact`. The client can retrieve the original through the plugin connection, even after the Colab runtime closes, while the artifact is retained.

> Find the saved `revenue.png` in this notebook and download the original. If it has expired, tell me. Keep the runtime closed and skip cell execution.

**Bring your own Colab account and compute credits.** This project does not provide extra credits, guarantee GPU availability, or transfer your Colab subscription to OpenAI. Available hardware, usage limits, and charges remain subject to your Colab account and Google's policies.

```text
Your dot / ChatGPT / Codex
        |
Your private Site + MCP + D1 + R2
        |
Your Google OAuth client -> Your Google account -> Your Colab runtime
```

## Get started

The initial deployment target is an **owner-private ChatGPT Site**. You need access to Sites and its plugin, your own Google Cloud project for OAuth, and a Colab account. Sites hosts your individual backend; this is not a generic VPS or Cloudflare Workers deployment.

1. Clone this repository and choose a release.
2. Follow the [deployment guide](docs/DEPLOYMENT.en.md) to create your own private Site.
3. Follow the [Google OAuth guide](docs/OAUTH.en.md) and authorize your account in your browser.
4. Install or connect the private plugin that Sites creates for your deployment.

You can ask an agent with Sites access to guide you:

> Read this repository's AGENTS.md, docs/DEPLOYMENT.en.md, docs/OAUTH.en.md, and skills/setup/SKILL.md. Deploy it to a new ChatGPT Site that only I can access, help me configure my own Google OAuth client, and connect my private plugin. I will enter credentials in the settings UI, not in chat. Start with checks that do not allocate a Colab runtime.

Setup requires your participation in Google account authorization. A public directory installation does not automatically deploy a private backend for you. The notebook UI supports English and Traditional Chinese. It follows your browser language on the first visit; use the language selector on the home page or editor toolbar to switch. Your choice is remembered in this browser when storage is available.

## Ask your dot to use Colab

Complete the setup above, including Google OAuth and your private plugin connection. OpenAI documents that dots can use existing plugin connections within the permissions you have granted. When this plugin's notebook tools are available to your dot, you can ask it to operate Colab through those tools. [OpenAI's plugin permissions guide](https://help.openai.com/en/articles/20001529-dots-privacy-security-and-safety-faqs)

For example:

> Use my connected Colab plugin to create a new CPU notebook. Generate a small synthetic dataset, calculate summary statistics, and plot a histogram. Run the cells, retrieve the chart and notebook, then release the runtime created for this task after confirming the results are saved.

The computation uses your Colab account and credits, with actions subject to your dot's permissions and approval settings.

The integration exposes notebook tools through the **Model Context Protocol (MCP)**. Your dot can use those tools to turn a request into an editable notebook, saved charts, and downloadable data. [Follow the complete setup and first-analysis tutorial](https://kaiqin04.github.io/chatgpt-colab-plugin/guides/dot-colab/).

## Local development

Requires Node.js 22.13+, npm, and uv for the Python test environment.

```sh
git clone https://github.com/KaiQin04/chatgpt-colab-plugin.git
cd chatgpt-colab-plugin
npm run install:ci
uv venv --python 3.12 .venv
uv pip install --python .venv/bin/python -r requirements-test.txt
npm run check
npm run build
```

`npm run install:ci` explicitly installs both lockfiles. Tests, typechecking, previews and production builds generate the ignored UI bundle automatically; Git retains readable sources.

`npm run dev:ui` starts a localhost preview with synthetic data. It does not connect to Google or consume Colab credits. Python harnesses use `.venv/bin/python`, or the interpreter specified by `NOTEBOOK_TEST_PYTHON`. Missing Python can cause skipped tests; that is not a complete validation pass.

## License

[MITNC-1.0](LICENSE). Original third-party licenses are retained in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). ChatGPT, OpenAI, Google, and Colab names describe compatible services and do not imply endorsement.
