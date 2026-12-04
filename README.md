# Kilig Escapes: romantic tour package showcase

A responsive HTML, CSS and JavaScript website (with Bootstrap 5.3) that promotes romantic day tours and island-hopping packages in **Tagaytay, Batangas, Bohol, Boracay and Palawan**.

*Kilig* is the Filipino word for the giddy, fluttery feeling of being in love. The design is built around one idea: every tour is a **postcard**, with a perforated hot-pink (`#F72585`) price stamp and a round postmark showing the trip length.

## Pages

| Page | File | What it does |
|---|---|---|
| Home | `index.html` | Hero with a quick trip finder, five destinations, featured tours, quiz invite and a testimonial |
| Tours | `tours.html` | All 11 packages with **search, filters (destination, max price, trip length, trip type) and sort**. Filters are saved in the URL. |
| Tour details | `tour.html?id=...` | Itinerary timeline, inclusions and exclusions, photo grid with lightbox, schedule, and the **price calculator by number of guests** |
| Find your match | `match.html` | Four-question **quiz** that scores every tour and recommends the top three |
| Gallery | `gallery.html` | Photo gallery with destination filter and lightbox, plus a traveler testimonial carousel |
| Tips and FAQ | `tips.html` | Best months per destination, travel tips, and a **searchable FAQ** |
| About | `about.html` | Story, how booking works, promises |
| Contact | `contact.html` | Phone, email and SMS links, and a validated message form that opens the visitor's email app with the message filled in. Details from the price calculator are pre-filled. |

## Requirements checklist

- Responsive layout for desktop and mobile, with the same navigation on every page
- Home, About and Contact pages, plus five content pages (Tours, Tour details, Find your match, Gallery, Tips and FAQ)
- Search, filter and sort in JavaScript (Tours page, Gallery filter, FAQ search)
- Interactive features: price calculator, quiz, photo lightbox, testimonial slider
- Accessibility: alt text on every image, labeled form fields, skip link, visible keyboard focus, AA color contrast, respects "reduce motion"
- Bootstrap 5.3 and Bootstrap Icons, loaded from a CDN

## Folder structure

```
kilig-escapes/
├── index.html, tours.html, tour.html, match.html,
│   gallery.html, tips.html, about.html, contact.html
└── assets/
    ├── css/style.css      brand colors, postcard/stamp components, page styles
    ├── img/logo.svg       stamp logo and favicon
    └── js/
        ├── data.js        all tours, photos, testimonials (edit content here)
        ├── main.js        shared helpers: postcard builder, lightbox, home page
        ├── tours.js       search, filter, sort
        ├── tour.js        tour details and price calculator
        ├── quiz.js        match quiz
        ├── gallery.js     gallery filter and testimonials
        ├── faq.js         FAQ search
        └── contact.js     contact form
```

## Editing content

- **Tours, prices, itineraries:** edit the `TOURS` list in `assets/js/data.js`. Every page updates automatically.
- **Contact details:** the phone number `+63 917 555 0142` and email `hello@kiligescapes.ph` are **placeholders**. Replace them in every `.html` file (the footer appears on each page) and in `assets/js/contact.js`.
- **Colors:** change the variables at the top of `assets/css/style.css`.

## Run locally

Open `index.html` in a browser, or serve the folder:

```
python -m http.server 8000
```

## Deploy

It is a static site, so any static host works: Netlify (drag the folder onto app.netlify.com/drop), GitHub Pages or Vercel.

## Credits

Photos from [Unsplash](https://unsplash.com), used under the Unsplash License. Fonts: Bodoni Moda and Figtree from Google Fonts. Prices, reviews and testimonials are sample content for this project.
