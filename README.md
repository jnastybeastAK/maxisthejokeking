# Max Is The Joke King

Static joke site hosted on GitHub Pages at **maxisthejokeking.com**. There is no build step: edit the files, push, done.

## How it's put together

| File | What it does |
|---|---|
| `assets/css/site.css` | All styling for every page. Colors live at the top under `:root`. |
| `assets/js/site.js` | The list of pages (`SITE`), plus the shared features: sidebar menu, homepage cards, 18+ age gate, random joke, footer. |
| `*.html` | One file per page. Each one only holds its own jokes. |
| `_template.html` | Copy this to start a new page. It never gets published. |
| `404.html` | Shown by GitHub Pages for any missing URL. |

## Add a joke

Open the page and add a line inside `<ul class="joke-list">`:

```html
<li>Your joke here.</li>
```

- Pause before the punchline: `<br><br>`
- Hide the answer until it's clicked:
  `<li>Question?<details class="answer"><summary>Show answer</summary>Answer.</details></li>`

The joke count and the "Random joke" button update on their own.

## Add a page

1. Copy `_template.html` to a new name, e.g. `knock-knock.html`, and fill it in.
   For an adult page, use `<body data-nsfw>` so the 18+ check appears.
2. Add one line to the right section of `SITE` at the top of `assets/js/site.js`:
   ```js
   { file: "knock-knock.html", label: "Knock Knock", icon: "🚪", blurb: "Who's there?", random: true },
   ```
   It then shows up in the sidebar on every page and as a card on the homepage.
   `random: true` lets its jokes appear in the homepage "Random joke" box.

## Pages that are hidden for now

These pages exist but have `hidden: true` in `site.js` because they don't have content yet:
Dad Jokes, Riddles, Memes, Dirty Limericks, Dirty Memes, Other NSFW.
Add jokes to the page, then change `hidden: true` to `hidden: false` (or delete it) to show it.

## Add a feature

Write a function in `assets/js/site.js` and add its name to the `FEATURES` list at the bottom.
Every function in that list runs once on every page, and an error in one doesn't break the others.

## Previewing locally

Opening the `.html` files directly works, but the homepage "Random joke" box needs a server (it loads other pages). From this folder:

```
python -m http.server 8000
```

Then visit http://localhost:8000.
