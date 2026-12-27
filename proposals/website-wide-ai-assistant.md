# Add a website-wide AI assistant for search, navigation and idea sharing

## Question

How can OpenNut make its website easier for everyone to understand and use, including visitors who are unfamiliar with the project, have difficulty finding the right page, or find typing and navigating a conventional website challenging? The current website is intentionally simple, but visitors may still need help discovering information, finding community topics, understanding how to contribute, or locating the right place to share an idea.

## Proposed contribution

Explore a website-wide **OpenNut AI Assistant** that is available from every page through a clearly visible assistant control. Visitors should be able to interact by text and, where supported and explicitly enabled, by voice. The assistant could answer questions using approved public website content, explain the project's mission and participation process in plain language, search for relevant pages and topics, and guide visitors directly to destinations such as the Community page, proposal guidance, research updates and relevant discussion boards. It could also help a visitor organise an idea into the appropriate proposal structure and take them to the correct submission route, while leaving the visitor in control of reviewing and submitting their own contribution.

The assistant should understand natural-language requests such as "Where can I share an idea?", "Show me the farming topic", or "How can I get involved?" It should provide relevant links and concise explanations rather than inventing answers. If information is missing, uncertain or not published, it should say so and direct the visitor to an appropriate human contact or official source where one exists. Voice input and spoken responses should be optional; the full experience must remain usable by keyboard, screen readers and text-only interaction, with captions or transcripts where audio is used. The assistant should not impersonate a person, claim to be a scientific authority, or present community proposals as verified findings.

## Evidence

A small pilot could test common visitor tasks: finding a page, locating a topic, understanding how to contribute, and turning a rough idea into a draft proposal. Compare task completion, time to find information, failed searches, visitor feedback and accessibility testing before and after the pilot. Review answer quality against an approved set of questions and source pages, and have maintainers check a sample of responses for accuracy and clarity.

Potential failure modes include incorrect or outdated answers, confusing navigation, inaccessible voice controls, misleading scientific claims, excessive operating costs, and disclosure of information visitors did not intend to share. The assistant should answer from a maintained set of approved public sources, show the pages it used, identify uncertainty, and offer a route to report incorrect answers. A limited pilot should establish whether the feature genuinely helps visitors before expanding it.

## Privacy and limits

Microphone access must be optional, requested only when the visitor chooses voice interaction, and never activated automatically. Explain what is processed, by whom, how long any conversation or audio is retained, whether a provider uses it for model training, and how visitors can use the website without the assistant. Do not send private messages, unpublished submissions, personal contact details, family records, raw field recordings or precise sensitive locations to an external AI service. Do not use conversations for advertising or make public profiles from them without a separate, informed decision.

Before launch, assess provider terms, data location, retention, security, accessibility, moderation, operating cost and the legal basis for any processing. Avoid collecting personal information unless strictly necessary. Do not let the assistant publish, vote, edit public records, make commitments or submit a proposal on a visitor's behalf without a clear review and explicit confirmation. Keep a human-readable route to all important pages so the website remains usable if the assistant is unavailable. AI-generated answers must be clearly labelled and must not replace maintainer review of scientific findings or official project statements.

## First step

Create a low-risk prototype using only approved public website pages and a small set of common visitor questions. Test text-based search and navigation first, including keyboard and screen-reader use. Evaluate answer accuracy, source links, privacy, accessibility and cost with a small group of visitors. Add optional voice interaction only after the text experience works reliably and the privacy and accessibility requirements have been reviewed.
