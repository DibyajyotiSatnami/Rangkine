# RANGKiNE — Website

Single-page website for **RANGKiNE**, homemade Smoked Pork, Pork and Chicken Pickles with the authentic taste of Northeast India.

- `index.html`: page markup
- `css/style.css`: styles (palette from the logo: chilli red, smoked charcoal, brass gold, ivory)
- `js/main.js`: motion (GSAP + ScrollTrigger), ember particles, 3D tilt, magnetic buttons, WhatsApp links
- `assets/images/`: logo, product photos and kitchen gallery (cropped from the brand's Instagram posts)
- `assets/video/`: the promo film, rendered with HyperFrames
- `assets/fonts/`, `assets/js/vendor/`: self-hosted Fraunces + Outfit fonts and GSAP, so the site has no external dependencies
- `film/`: the [HyperFrames](https://hyperframes.heygen.com) source of the promo film

It is a static site with no build step. Host the folder on GitHub Pages, Netlify or Vercel. To preview locally, serve it over HTTP (for example `npx serve .`) rather than opening the file directly, so the fonts load.

## WhatsApp number

Set the business number once at the top of `js/main.js`:

```js
const WHATSAPP_NUMBER = "919876543210"; // country code + number, digits only
```

Every WhatsApp button (header, hero, each product, footer, floating button) uses it, with a pre-filled message. While it is empty, the buttons open WhatsApp with the message but no recipient.

## Re-rendering the film

```bash
cd film
npx hyperframes@0.10.10 check
npx hyperframes@0.10.10 render -o ../assets/video/rangkine-film.mp4 --crf 24
ffmpeg -i ../assets/video/rangkine-film.mp4 -vf scale=1280:-2 -c:v libx264 -crf 27 -an -movflags +faststart ../assets/video/rangkine-film-720.mp4
```
