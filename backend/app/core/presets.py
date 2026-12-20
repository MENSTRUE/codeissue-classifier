from __future__ import annotations

CATEGORY_ROUTING: dict[str, dict[str, object]] = {
    "bug": {
        "label": "BUG REPORT",
        "team": "Core Engineering / Bug Triage",
        "suggested_labels": ["type: bug", "needs-repro", "triage"],
        "action": "Verify reproduction steps, check stack trace, and assign to bugfix queue.",
    },
    "feature": {
        "label": "FEATURE REQUEST",
        "team": "Product & Roadmap",
        "suggested_labels": ["type: feature", "enhancement", "roadmap"],
        "action": "Evaluate user impact, link related RFCs, and add to feature backlog.",
    },
    "question": {
        "label": "DEVELOPER QUESTION",
        "team": "Community & DevRel",
        "suggested_labels": ["type: question", "discussions", "docs-check"],
        "action": "Answer usage question or convert to GitHub Discussions with doc links.",
    },
    "support": {
        "label": "SUPPORT / SETUP",
        "team": "Technical Support",
        "suggested_labels": ["type: support", "help-wanted", "environment"],
        "action": "Request environment versions/logs and guide through configuration steps.",
    },
}

ISSUE_PRESETS: list[dict[str, str]] = [
    {
        "id": "bug_crash",
        "label": "NullPointer / Crash on empty payload",
        "title": "Application crashes with TypeError when parsing empty JSON response",
        "body": "After upgrading to v2.4, calling fetchItems() throws Uncaught TypeError: Cannot read properties of null. Steps to reproduce: send empty response body and observe crash in parser.",
        "repo": "core/api-client",
    },
    {
        "id": "feature_darkmode",
        "label": "Add export to Markdown & webhooks",
        "title": "Feature request: Add support for custom webhook notifications and dark theme",
        "body": "It would be great to have an option to configure Slack/Discord webhooks when a new release is published, plus a toggleable dark mode in the dashboard settings.",
        "repo": "web/dashboard",
    },
    {
        "id": "question_usage",
        "label": "How to configure custom middleware?",
        "title": "How do I pass custom headers to the authentication middleware?",
        "body": "I read the documentation but I am wondering what is the recommended way to inject a custom bearer token header in async requests. Is there an example?",
        "repo": "docs/examples",
    },
    {
        "id": "support_install",
        "label": "Help installing on Windows / Docker",
        "title": "Need help setting up Docker container on Windows 11 with SSL error",
        "body": "I am trying to install and run the service locally on Windows 11 but getting SSL certificate verify failed during pip install. Please help me resolve my environment setup.",
        "repo": "ops/docker",
    },
]
