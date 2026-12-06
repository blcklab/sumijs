# Interactive playground

Open the **Playground** tab in the SumiJS docs to try the browser examples. Edit the HTML, CSS, or JavaScript and see the result in Scriptoria.

- Start with **Live Banner Studio** to try fonts, colors, and spacing.
- Open **Layout Mode Comparator** to see how letters fit together.
- Use **Output Format Inspector** to compare HTML, SVG, JSON, and terminal output.
- Try **Local Image Upload** to convert a picture into ASCII art in your browser.

## Inline snippets

In a Scriptoria snippet, the configured SumiJS package is available as `module`. Return plain data so the playground can display the result. Splitting the preview into rows keeps each line visible.

```javascript playground
const art = module.renderText('Hello', {
  font: 'slant',
  layout: 'fitted',
})

return {
  preview: art.toPlainText().split('\n'),
  width: art.width,
  height: art.height,
}
```
