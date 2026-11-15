---
title: Your checkout is where accessibility turns into sales
description: Most accessibility problems are an annoyance. In a checkout, every one of them is a lost order, and the customer rarely tells you. Here is where checkouts break for disabled shoppers, and a fifteen-minute test you can run on your own.
date: 2026-11-15
tags: [Checkout, Small stores]
image: https://thumb.wikimedia.org/wikipedia/commons/thumb/1/14/Close-up_of_a_woman_looking_at_a_credit_card_while_working_on_her_laptop.jpg/1920px-Close-up_of_a_woman_looking_at_a_credit_card_while_working_on_her_laptop.jpg
imageAlt: A woman at a white desk holds a bank card in one hand while typing on a laptop with the other, a cup of coffee and a notebook beside her.
imageAuthor: Shixart1985
imageLicense: CC BY 2.0
imageLicenseUrl: https://creativecommons.org/licenses/by/2.0
imageSource: https://commons.wikimedia.org/wiki/File:Close-up_of_a_woman_looking_at_a_credit_card_while_working_on_her_laptop.jpg
---

On most pages of a store, an accessibility problem costs a little. A product photo with no description makes browsing harder; a low-contrast footer is tiring to read. People work around it, or skip that part.

The checkout is different. It is the one place where a single barrier ends the visit with money still on the table: the customer has chosen the product, decided to buy, and then can't get through the form. Nothing else on the site matters if this part fails.

## The sale you never hear about

In the UK's Click-Away Pound survey of 2019, **69% of disabled shoppers said they leave websites they find difficult to use**, taking an estimated £17.1 billion a year in spending elsewhere. Only **8%** said they contact the business to say what went wrong.

That last number is the important one for a small store. A customer who abandons your checkout because a field can't be filled in looks, in your analytics, exactly like someone who changed their mind. Online stores already lose most of their carts: Baymard Institute's average across 50 studies is **70.22%** of carts abandoned. Some share of that number is people your checkout shut out, and you have no way to tell them apart.

The same survey found something more encouraging: **86% of disabled shoppers had paid more for a product from an accessible site** rather than buy it more cheaply from one that was hard to use. Getting this right is a reason to choose you.

## Where checkouts break

Most checkout problems come from a short list, and almost all of them live in one or two template files.

**Fields without real labels.** A label is the text a screen reader announces when someone reaches a field. Many checkouts put the hint inside the box as grey placeholder text instead, which disappears as soon as you start typing and often isn't announced at all. The field is read out as "edit text", and the customer has to guess whether it wants a street, a city or a phone number. In WebAIM's 2026 study of a million home pages, 51% had form fields with no label, and checkout forms are built from the same parts.

**Errors that only show in red.** "Please correct the errors below", a red outline, and nothing else. Someone who can't see colour, or can't see the screen, doesn't know which field is wrong or what is wrong with it. A useful error says in words what the problem is ("Enter a postcode, for example 34760"), sits next to the field, is announced when it appears, and keeps everything else the customer typed.

**Asking twice.** Typing the same address for delivery and billing is a chore for anyone; for someone using a switch device or voice control it can take minutes. The current version of the Web Content Accessibility Guidelines, WCAG 2.2, has a rule for exactly this, Redundant Entry: information already given in the same process should be filled in or offered, not asked for again. A "billing address is the same" box that is ticked by default does it.

**Fields the browser can't fill in.** Browsers and password managers can complete names, addresses, emails and card numbers in one step, but only when the form says what each field is for. For people with motor or memory disabilities, autofill turns a long form into a few clicks. If your checkout blocks it, or names its fields in ways the browser doesn't recognise, that help disappears.

**Puzzles at the door.** CAPTCHAs are the problem screen reader users name most often, and forced account creation is one of the most common reasons anyone abandons a cart: 18% in Baymard's research. WCAG 2.2's Accessible Authentication rule says signing in shouldn't depend on solving a puzzle or remembering and retyping something, unless there's another way through. In practice: offer guest checkout, let people paste into password fields, and don't block password managers.

**Buttons too small to hit.** The plus and minus on a quantity picker, the tiny swatch for a colour, the "x" that removes an item: these are often a few pixels wide. For someone with a tremor, or anyone on a phone, they are a game of chance. WCAG 2.2 sets a minimum of 24 by 24 CSS pixels for targets like these, or enough space around them.

**Focus that disappears.** Keyboard users move through a checkout with the Tab key, following the highlighted outline. Sticky "order summary" bars, chat widgets and cookie banners often sit on top of the field that has focus, so the customer is typing into something they can't see. Payment pop-ups can be worse, trapping the keyboard inside or letting it wander behind them.

**Timers.** A basket that empties after ten minutes, or a session that expires mid-payment, is hardest on the people who need longer to fill in a form. If something has to expire, warn before it does and let people ask for more time.

## A fifteen-minute checkout test

You don't need special tools to find most of these problems. Put something in your basket and try the following:

1. **Buy with the keyboard only.** Tab through the whole checkout to the final button. You should always be able to see where you are, and never get stuck.
2. **Make a mistake on purpose.** Leave the postcode empty and submit. Is the message in words, next to the field, and is everything else you typed still there?
3. **Zoom to 200%.** Use the browser's zoom. Nothing important should be cut off or hidden behind a sticky bar.
4. **Listen to it.** On a Mac, press Cmd+F5 to turn on VoiceOver; on Windows, NVDA is free. Tab through the form and check that every field is announced by name.
5. **Do it on a phone.** Try the quantity buttons, the size picker and the "remove" links with your thumb.

Anything that slows you down will stop someone else completely. Fix it in the template, and it is fixed for every order.

## Why it is worth starting here

If you only have time for one part of your store, make it this one. The checkout is where accessibility problems cost the most, and it is also small: a handful of pages, built from a handful of components. It is also the part the law now names directly. The European Accessibility Act requires the identification, security and payment steps of an online shop to be accessible to disabled customers.

A checkout that works with a keyboard, a screen reader and a shaky hand is simply a better checkout. Every customer benefits from clear errors, autofill and buttons they can hit.

## Sources

- AbilityNet, [Research shows businesses lose £17 billion by ignoring accessibility needs](https://abilitynet.org.uk/news-blogs/research-shows-businesses-lose-17-billion-ignoring-accessibility-needs), on the Click-Away Pound Survey 2019.
- Baymard Institute, [Cart abandonment rate statistics](https://baymard.com/lists/cart-abandonment-rate), 2026.
- W3C Web Accessibility Initiative, [What's new in WCAG 2.2](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/), 2023.
- WebAIM, [WCAG 2.2 checklist](https://webaim.org/standards/wcag/wcag22).
- WebAIM, [The WebAIM Million: The 2026 report on the accessibility of the top 1,000,000 home pages](https://webaim.org/projects/million/), 2026.
- WebAIM, [Screen Reader User Survey #10 Results](https://webaim.org/projects/screenreadersurvey10/), 2024.
