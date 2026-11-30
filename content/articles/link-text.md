---
title: Your links should say where they go
description: Nearly half of all home pages contain a link with no name at all, and plenty more are full of links called "read more". Here is what that sounds like to a screen reader, why stores are especially prone to it, and how to write link text that survives being read on its own.
date: 2026-11-30
tags: [Link text, How to]
image: https://thumb.wikimedia.org/wikipedia/commons/thumb/6/66/Stirling_Point_Signpost_923.jpg/1920px-Stirling_Point_Signpost_923.jpg
imageAlt: A bright yellow signpost against a blue sky, its arms naming destinations and distances — New York 15008 km, Sydney 2000 km, Equator 5133 km — with several arms overlapping so their names are half hidden behind each other.
imageAuthor: Schwede66
imageLicense: CC BY-SA 4.0
imageLicenseUrl: https://creativecommons.org/licenses/by-sa/4.0
imageSource: https://commons.wikimedia.org/wiki/File:Stirling_Point_Signpost_923.jpg
---

A signpost that says "this way" is not a signpost. It is a stick.

Links are the signposts of a website, and the same rule applies: a link earns its place by naming where it goes. Most links on most online stores don't. In WebAIM's 2026 survey of a million home pages, 46.3% contained at least one link with no readable text at all, and 15.2% contained links whose text was there but meaningless — "click here", "more", "read more", "details". On the pages that had that problem, there were an average of 5.3 of them.

## What a link sounds like on its own

Sighted customers read links in place. The sentence around them does half the work: *we ship worldwide, see our [delivery page]*. You know what "delivery page" means because you just read the rest of the line.

Assistive technology doesn't always give people that context. Screen readers can pull up a list of every link on the page in one go, and move through them one by one, stripped of the sentences they sit in. A page of twelve "Read more" links becomes a list that reads:

> Read more. Read more. Read more. Read more.

To be fair about how often this happens: when screen reader users look for something on a long page, most start with headings, not links — 71.6% in WebAIM's most recent survey of screen reader users, against 4.8% who go through the links. Links aren't the main way people navigate. But in the same survey, "links or buttons that do not make sense" came third in the list of the most problematic things people run into on the web. Link text isn't where people start. It is where they get stuck.

It isn't only screen readers, either. Voice control users operate a page by saying the name of the thing they want — "click delivery information". If three links are all called "here", there is nothing useful to say. And a link that reads "read more" tells a sighted customer in a hurry nothing either.

## The two failures, and where they come from

**A link with no name at all.** This is the more serious of the two, and it is almost always an image or an icon. A product photo wrapped in a link with no alt text is, as far as the browser is concerned, a link with nothing in it. The same survey found that 45% of all images missing alt text were linked images — nearly half the missing-alt problem is actually a missing-link-name problem. Icon links are the other big source: a magnifying glass for search, a bag for the cart, a row of social media icons at the bottom of every page, each one a link containing a picture and no words.

In an online store these are everywhere, because a store is mostly pictures that are also links. A category page is forty linked product photos. If the theme outputs them without alt text, that page has forty unnamed links on it.

**A link with a name that says nothing.** "Read more" under every blog teaser. "Shop now" under every collection. "Here" in the middle of a paragraph. "Learn more" on every panel of the home page. These usually come from a template: one block, repeated, with the same button label each time. Nobody writes twelve identical links on purpose; a theme writes them for you.

## How to write the text

The test is simple. **Read the link text on its own, with nothing around it. Does it still tell you where you'd end up?**

- "Read more" → **"Read our guide to sizing"**
- "Click here" → **"Download the care instructions (PDF, 1.2 MB)"**
- "Shop now" (under a collection called Winter coats) → **"Shop winter coats"**
- "More info" → **"See delivery times and costs"**

A few things that help:

- **Put the real words in the link, not next to it.** The link should contain the destination's name, not point at it from outside.
- **Front-load it.** People scanning a list of links hear the first couple of words. "Delivery and returns" beats "Information about our delivery and returns".
- **Don't give two different destinations the same name.** Two links both called "Contact" that go to different pages are worse than one.
- **Say when a link behaves unusually.** A PDF, a file download, a new tab, or a link that goes off to another site: say so in the text, so nobody has to find out by pressing it.
- **Name your icons.** A link that contains only an icon still needs a name. If you don't want visible text, give the image real alt text, or add a label the screen reader reads and the eye doesn't.

The standard behind all this is short. WCAG 2.4.4, Link Purpose (In Context), is a Level A requirement — the base level, the one accessibility laws point at — and it asks only that the purpose of each link can be worked out from its text, or from the text plus its immediate surroundings. Writing links that work entirely on their own is the stricter Level AAA version (2.4.9), and it is usually no more effort.

## While you're in there: can people see the links?

One related thing a scanner will flag. If a link inside a paragraph is distinguished from the text around it only by colour, people who don't see that colour difference can't tell there is a link there at all. The guideline (WCAG 1.4.1, Use of Colour) is satisfied either by underlining links in body text, or by making the link colour contrast at least 3:1 against the surrounding text as well as the background, plus something non-colour — usually an underline — on hover and focus.

Underlining links in paragraphs is the simplest fix anyone has found in thirty years, and it is still the right one. Menus and buttons are different: those are obviously clickable from their position and shape, and don't need it.

## What to do this afternoon

1. **Open your home page and a category page** and look at every link that is an image or an icon. Does each one have alt text that names the destination? The cart, the search, the logo and the social icons are the usual offenders.
2. **Count your "Read more"s.** If your blog list, collection grid or home page panels all share one button label, change the template so the label includes the item's name.
3. **Run a scan.** Links with no accessible name are one of the things automated testing catches reliably and completely — including ours. A scanner can tell you that a link is empty. It cannot tell you that "click here" is a bad name, so that part stays a human job, but it is a quick one.

A store with well-named links is easier for everyone to use, reads better in search results, and stops a customer from having to guess which of four identical buttons leads to the thing they came for.

## Sources

- WebAIM, [The WebAIM Million: The 2026 report on the accessibility of the top 1,000,000 home pages](https://webaim.org/projects/million/).
- WebAIM, [Screen Reader User Survey #10 Results](https://webaim.org/projects/screenreadersurvey10/).
- W3C Web Accessibility Initiative, [Understanding Success Criterion 2.4.4: Link Purpose (In Context)](https://www.w3.org/WAI/WCAG22/Understanding/link-purpose-in-context.html).
- W3C Web Accessibility Initiative, [Understanding Success Criterion 2.4.9: Link Purpose (Link Only)](https://www.w3.org/WAI/WCAG22/Understanding/link-purpose-link-only.html).
- W3C Web Accessibility Initiative, [Understanding Success Criterion 1.4.1: Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html).
- W3C, [Technique G183: Using a contrast ratio of 3:1 with surrounding text and providing additional visual cues on focus](https://www.w3.org/WAI/WCAG22/Techniques/general/G183).
