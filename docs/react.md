# React

Render the banner as text and preserve its spacing with CSS. React can render this on the server or in the browser.

```tsx
import { mini } from '@blcklab/sumijs/fonts/mini'
import { renderText } from '@blcklab/sumijs/text'

export function AsciiHeading({ text }: { text: string }) {
  return (
    <h1 aria-label={text}>
      <span
        aria-hidden="true"
        style={{ display: 'block', whiteSpace: 'pre', fontFamily: 'monospace' }}
      >
        {renderText(text, { font: mini }).toPlainText()}
      </span>
    </h1>
  )
}
```

For styled output inside an existing `<pre>`, use `toHTML({ includePre: false })` and pass the returned string to `dangerouslySetInnerHTML`. Keep other user-provided markup out of that string.

For images, run the [browser decoder](image-rendering.md#browser) in an effect. Handle failed loads and ignore results from requests that finish after the source changes or the component unmounts.
