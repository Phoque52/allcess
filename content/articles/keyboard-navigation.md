---
title: Can someone shop your store without a mouse?
description: Many people browse the web with a keyboard instead of a mouse, and a store that can't be used that way loses them at the first menu. Here is who they are, where stores usually go wrong, and a five-minute test you can run today.
date: 2026-11-16
tags: [Keyboard, How to]
image: https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0a/QWERTY_keyboard.jpg/1920px-QWERTY_keyboard.jpg
imageAlt: A close-up of black laptop keys with white letters, angled so the rows Q W E R T Y and A S D F G H run diagonally across the picture.
imageAuthor: MichaelMaggs
imageLicense: CC BY-SA 3.0
imageLicenseUrl: https://creativecommons.org/licenses/by-sa/3.0
imageSource: https://commons.wikimedia.org/wiki/File:QWERTY_keyboard.jpg
---

Put your mouse in a drawer and try to buy something from your own store. For a lot of shop owners, that is the first time they find out that the menu won't open, the size picker can't be reached, or the "Add to cart" button can be reached but nothing shows where you are.

For many of your customers, that isn't an experiment. It is how they use the web every day.

## Who browses with a keyboard

Keyboard access sounds like a niche concern until you list the people who depend on it:

- **Screen reader users.** People who are blind or have low vision mostly move through a page with keys, not a pointer. A screen reader can only reach what the keyboard can reach.
- **People with motor disabilities.** Tremors, arthritis, paralysis or a repetitive strain injury can make a mouse slow, painful or impossible to use.
- **People using switches and other devices.** Switch devices, sip-and-puff controls and many alternative keyboards send the same signals as a keyboard. If a page works with Tab and Enter, it usually works with them too.
- **Anyone with a temporary problem.** A broken wrist, a dead trackpad battery, a baby in one arm.

Plenty of people without any disability use the keyboard by choice, too, because it is faster for filling in forms. When a store works with a keyboard, it works for all of them at once.

## What the guidelines ask for

The Web Content Accessibility Guidelines (WCAG) are the standard most accessibility laws point to, including the European Accessibility Act. Several of their rules are about the keyboard, and they are short enough to read in a minute:

- **Everything works from the keyboard** (2.1.1, Keyboard). Anything you can do with a mouse, you can do with keys: open menus, pick options, close pop-ups, pay.
- **Nothing traps you** (2.1.2, No Keyboard Trap). If you can move into a part of the page, you can move out of it again.
- **You can skip the repetition** (2.4.1, Bypass Blocks). A "Skip to content" link, or proper headings and landmarks, lets people jump past a long menu instead of tabbing through it on every page.
- **The order makes sense** (2.4.3, Focus Order). Moving with Tab follows the page in a logical order, not a random jump from the footer to the header.
- **You can see where you are** (2.4.7, Focus Visible). The element that has focus is clearly marked, usually with an outline.
- **Focus isn't hidden** (2.4.11, Focus Not Obscured). Added in WCAG 2.2: the focused element isn't completely covered by sticky headers, chat bubbles or cookie banners.

## Where stores usually go wrong

Most keyboard problems in online shops come from a short list of parts, and they tend to be the parts that look the most polished.

**The invisible outline.** Browsers draw an outline around whatever has focus. Many themes remove it with one line of CSS (`outline: none`) because a designer found it untidy. Without it, a keyboard user is moving through the page blind. Replace it, don't delete it: the `:focus-visible` selector lets you show a clear outline to keyboard users only, so mouse clicks don't trigger it.

**"Buttons" that aren't buttons.** A colour swatch, a size picker or a quantity "+" is often a plain box that reacts to a click. It looks like a button but the keyboard skips it entirely. A real `<button>` element, or a real `<select>` for a list of sizes, comes with keyboard support built in.

**Menus that only open on hover.** Mega menus that appear when the mouse passes over them often don't open at all from the keyboard, which hides every category behind them.

**Pop-ups that ignore focus.** A newsletter pop-up, a cart drawer or a "quick view" window opens, but focus stays on the page behind it. The customer keeps tabbing through links they can't see. A good pop-up moves focus inside when it opens, closes with Escape, and puts focus back where it was when it closes.

**Carousels and sliders.** Image galleries with arrow buttons that can't be reached, or that keep moving while someone tries to read them.

**Things sitting on top of the focus.** A sticky "Add to cart" bar or a chat bubble covering the field that has focus, so people type into something they can't see.

## A five-minute keyboard test

You don't need any tools for this. Open your store, put the mouse aside and use these keys:

- **Tab** moves forward, **Shift+Tab** moves back.
- **Enter** follows links and presses buttons; **Space** presses buttons and ticks boxes.
- **Arrow keys** move inside menus, lists and radio buttons.
- **Escape** should close pop-ups and menus.

*On a Mac, Safari skips links when you press Tab unless you turn on "Press Tab to highlight each item on a webpage" in Safari's settings, under Advanced. Chrome and Firefox work without changes.*

Then, starting from the home page:

1. **Press Tab once.** Does a "Skip to content" link appear? Can you see where focus is?
2. **Open the menu** and reach a category page.
3. **Open a product**, choose a size or colour and change the quantity.
4. **Add it to the cart** and open the cart. If a drawer or pop-up appears, check that focus moves into it and that Escape closes it.
5. **Go to checkout** and fill in the form to the final button.

At every step, ask two questions: can I reach it, and can I see that I've reached it? Write down every place where the answer is no. As with most accessibility work, a fix in the theme usually fixes the problem on every page at once.

## Why it is a good place to start

Automated scanners, including ours, catch some keyboard problems: buttons and links with no name, scrolling areas the keyboard can't reach, and `tabindex` values that scramble the order. Others, such as a pop-up that doesn't move focus or a menu that only opens on hover, can only be found by trying the page. That makes keyboard testing one of the best uses of five minutes in accessibility. It needs no software, anyone can do it, and it finds the problems that stop a sale outright.

A store that works without a mouse also works better with one: clearer focus, real buttons and pop-ups that behave predictably help every customer.

## Sources

- W3C Web Accessibility Initiative, [Understanding Success Criterion 2.1.1: Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html).
- W3C Web Accessibility Initiative, [Understanding Success Criterion 2.1.2: No Keyboard Trap](https://www.w3.org/WAI/WCAG22/Understanding/no-keyboard-trap.html).
- W3C Web Accessibility Initiative, [Understanding Success Criterion 2.4.1: Bypass Blocks](https://www.w3.org/WAI/WCAG22/Understanding/bypass-blocks.html).
- W3C Web Accessibility Initiative, [Understanding Success Criterion 2.4.3: Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html).
- W3C Web Accessibility Initiative, [Understanding Success Criterion 2.4.7: Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html).
- W3C Web Accessibility Initiative, [Understanding Success Criterion 2.4.11: Focus Not Obscured (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html).
- WebAIM, [Keyboard Accessibility](https://webaim.org/techniques/keyboard/).
