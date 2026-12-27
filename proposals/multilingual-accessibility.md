# Make OpenNut multilingual and accessible to more people

## Question

OpenNut is being introduced to people in the UAE as well as to an international audience, but the website is currently presented in English. People who are more comfortable reading Arabic or another language may not be able to understand the project, its purpose or how to participate. Visitors who are blind, have low vision, are deaf or hard of hearing, or use assistive technology may also face barriers if the site is not designed and tested for their needs.

How could OpenNut let each visitor choose a language easily and make the same information usable through different access needs, without requiring people to disclose their nationality or disability?

## Proposed contribution

### 1. A visitor-controlled multilingual experience

- Add a visible language selector in the site header and make it available on every page.
- Prepare Arabic as the first additional language, with correct right-to-left (RTL) page direction, alignment, navigation order, punctuation, form controls and layout. Keep the translation structure open to further languages.
- On a visitor's first visit, offer a small, accessible language prompt such as: “Would you like to view OpenNut in Arabic?” Include clear choices to switch, keep English or choose another available language. Do not force a redirect or repeatedly show the prompt after a choice has been made.
- Use the browser's preferred language (for example, `navigator.languages`) as a suggestion only. A visitor may accept it, choose a different language or continue in English. Keep a language selector available so the choice can be changed at any time.
- If a visitor later chooses a language, remember that preference on their device where practical, with a clear way to change it. Do not require sign-in to use translated pages.
- Do not infer nationality from a Google account, email address, IP address or location. Nationality is not a reliable indicator of language preference, and the current static website does not have a user account profile that should be relied on for this purpose.
- Translate the complete visitor-facing experience, not just the homepage: page titles, navigation, buttons, labels, instructions, notices, privacy information, error and confirmation messages, and relevant content. Keep URLs and language metadata clear, and provide links between equivalent language versions.
- Use a maintained translation source for each language. Have translations reviewed by fluent speakers before publication, especially for agricultural, nutrition, research, privacy and fundraising terminology. Do not present unreviewed machine translation as an authoritative translation.
- Set the correct document language (such as `lang="ar"`) and text direction (such as `dir="rtl"`) for each translated page. Handle mixed Arabic and Latin text, numbers, units, dates and scientific terms carefully.

### 2. Accessibility for blind and low-vision visitors

- Use semantic HTML, a logical heading structure, descriptive link names, properly associated form labels, visible keyboard focus and meaningful alternative text for informative images.
- Ensure every function can be used with a keyboard and works with common screen readers. Avoid relying on colour, position or visual appearance alone to communicate meaning.
- Provide a clearly labelled “Listen to this page” or read-aloud option where technically supported. Let visitors start, pause and stop speech, and make the control keyboard accessible.
- Treat text-to-speech as an additional convenience, not a replacement for screen-reader compatibility. Use the selected page language for speech when a suitable voice is available, and explain when the visitor's device or browser does not provide that voice.
- Respect device settings such as reduced motion and text scaling. Maintain readable contrast and allow browser zoom without loss of content or functionality.

### 3. Accessibility for deaf and hard-of-hearing visitors

- Keep all essential information available as text; never make an audio instruction or spoken announcement the only way to complete a task.
- Provide accurate captions for any video containing speech or meaningful sound, and a text transcript where useful. Do not rely on automatically generated captions without review.
- Make alerts, status changes and instructions visible and understandable without sound. Use clear labels and text alongside any audio controls.

### 4. A practical, staged delivery

- First review the existing pages, shared navigation, forms and build process to identify all visitor-facing text and interactive elements.
- Create the language framework and deliver a reviewed Arabic version of the highest-priority public pages as the first release. Expand page coverage before adding more languages.
- Add the language prompt and persistent selector, then test first-visit, returning-visitor, manual language change and fallback-to-English behaviour.
- Review the experience with Arabic readers and people who use screen readers, keyboard navigation, captions and text enlargement. Include both narrow mobile screens and desktop layouts, especially for RTL.
- Keep the website static where possible. Avoid introducing accounts, identity collection, external trackers or unnecessary dependencies just to provide language choice.
- Publish a short accessibility and translation review checklist so future pages and languages follow the same standard.

## Evidence

The proposal can be checked by confirming that:

- A visitor can reach English or Arabic from every page, change the language at any time and continue browsing without losing their place unnecessarily.
- The first-visit prompt suggests a language from browser preferences but never blocks access or overrides the visitor's choice.
- Arabic pages have correct RTL direction and have been reviewed by fluent Arabic readers for meaning, layout and terminology.
- All public pages and key interactions work using keyboard-only navigation and representative screen readers.
- Read-aloud controls work where the browser provides a suitable speech voice, and a clear fallback is provided where it does not.
- Video captions and transcripts are present and reviewed wherever spoken content is published.
- Automated checks are supplemented by manual testing with people who use the relevant assistive technologies.

Possible limitations include incomplete translations, differences between browser speech voices, inconsistent screen-reader support and RTL layout issues in mixed-language text. These should be documented rather than hidden. A language prompt should not be treated as proof of a visitor's identity or preferred language.

## Privacy and limits

Language selection should not require a name, nationality, Google profile, disability disclosure or account. Browser language may be used only to suggest an option; the visitor makes the final choice. If a preference is saved, keep it on the visitor's device where practical and explain how to change it. Do not add analytics about language or accessibility use without a separate privacy review and clear consent.

Do not claim that the site is fully accessible merely because it has a read-aloud button or passes automated checks. Screen readers, captions, translations and keyboard access need real user testing. No personal or medical information should be requested from testers in public pull requests. Any user research must follow the project's consent and privacy requirements.

## First step

Ask maintainers to approve a small design and content audit, then prepare a reviewed Arabic translation of the homepage, navigation and privacy page alongside an accessible language selector prototype. Test it with Arabic readers and screen-reader users before expanding the translation to the rest of the site.
