# Accessibility

If the art communicates a name, heading, or status, give it a readable text equivalent.

## HTML and SVG

```js
const html = art.toHTML({ ariaLabel: 'SumiJS' })
const svg = art.toSVG({
  title: 'SumiJS',
  description: 'A wordmark in purple ASCII lettering',
})
```

With HTML, `ariaLabel` names the generated `<pre>`. `accessibleText` adds a visually hidden text equivalent. When you supply your own markup around the art, add the label to that markup. If your Content Security Policy blocks inline styles, supply the text equivalent in your markup and style it in your stylesheet.

## Decorative art

If a nearby heading already says the same thing, use `aria-hidden="true"` on the art wrapper and leave the heading available.

Check contrast in the final terminal theme or page. Pair color-coded states with text, and keep decorative updates out of live regions.
