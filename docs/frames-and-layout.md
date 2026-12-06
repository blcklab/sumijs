# Frames and layout

Add a frame to give a banner or an image a border, a title, and some breathing room.

```js
import { renderText } from '@blcklab/sumijs'

const art = renderText('SumiJS', {
  frame: {
    style: 'rounded',
    padding: 1,
    margin: { top: 1, bottom: 1 },
    title: 'SumiJS',
    titleAlign: 'center',
  },
})
```

Pick `single`, `double`, `rounded`, or `heavy`. For a custom border, pass an object with `topLeft`, `top`, `topRight`, `right`, `bottomRight`, `bottom`, `bottomLeft`, and `left`. Each value is a single display column.

`padding` adds space inside the border and `margin` adds space outside it. Both accept one non-negative integer or an object with per-side values. Titles go on the top edge and can align left, center, or right. Long titles are clipped to fit.

When wrapping text, leave enough room for the border, padding, and margin. If the frame takes up all the available space, the renderer throws `INVALID_DIMENSIONS`.
