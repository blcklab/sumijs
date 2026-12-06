# Command line

Run SumiJS with `npx` on Node.js 20 or newer.

```bash
npx @blcklab/sumijs "Hello" --font slant
echo "Hello" | npx @blcklab/sumijs
npx @blcklab/sumijs "Hello" --border rounded --padding 1
```

After installing the package in a project, use `sumijs` in its npm scripts.

## Save to a file

```bash
npx @blcklab/sumijs "Hello" --out public/hello.svg --mkdir
```

`--out` picks a format from `.txt`, `.ansi`, `.html`, `.svg`, or `.json`. Use `--format plain|ansi|html|svg|json` to choose one explicitly. `--mkdir` creates missing parent directories, and `--force` lets you replace an existing file.

## Render an image

Install `sharp` in the project that runs the command.

```bash
npm install @blcklab/sumijs sharp
npx @blcklab/sumijs --image ./logo.png --width 60 --color
```

## Find more options

```bash
npx @blcklab/sumijs --help
npx @blcklab/sumijs --list-fonts
npx @blcklab/sumijs --preview-font block
```

Scripts can check the exit code. `0` means success, `1` means invalid input or a failed render, and `2` means the output file already exists.
