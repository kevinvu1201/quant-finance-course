# Quant finance self-study course

An interactive course in quantitative finance: primers, six modules, electives and twelve case studies.

- Every lesson in plain words, then in full
- Tap a dotted word to see what it means
- Charts with sliders, exercises with solutions, and Python examples with their real output
- A concept map that finds the chain between any two ideas

## Use it

Download `Quant-Finance-Course.html` and open it in a browser. It is one file and works without internet.
`index.html` is a smaller version that loads its libraries from the web.

The installable app is published from the `gh-pages` branch. Open it in a browser, install it, and it works offline.
Progress can sync between devices through a private GitHub Gist, or move with a code.

## Change it

Lessons are in `src/*.md`. Plain-word explanations, the dictionary and the concept links are in `src/*.txt`.

```
npm install                       # KaTeX, marked and the Geist font
pip install -r requirements.txt   # only to rerun the Python examples
python3 run.py                    # reruns changed examples
python3 build.py                  # writes both HTML files and dist/, the web app
npm run deploy                    # builds and publishes dist/ to gh-pages
```

A number in braces after a lesson heading, such as `{4}`, is its fixed id. Keep it, or readers lose their saved ticks.

## About the content

The text was written by Claude, an AI model, in its own words. It covers the topics named in CQF's 2026 brochure.
It is independent, and is not CQF material or endorsed by CQF. Books are cited for further reading and are not included.
Case studies link to their sources, and the case studies page says which were read in full. Nothing here is investment advice.

KaTeX, marked and the Geist font are included under their own licences, in `licenses/`.
