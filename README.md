# Jessica Nguyen — Portfolio Vol.01

Static site: `index.html`, `styles.css`, `script.js`. No build step.

Preview: `python3 -m http.server 8765` in this folder → http://127.0.0.1:8765

## Swapping placeholder images
Every image block is a `<div class="ph" ...>`. Add your photo with a CSS variable:

    <div class="ph" style="--img:url('images/my-photo.jpg')"></div>

Delete the `<span class="ph__tag">` label once real images are in. Put files in an `images/` folder.

## Deep links
`index.html#product`, `#photography`, `#graphic`, `#back` skip the cover and open straight to a spread.
