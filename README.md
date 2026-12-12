# Galaxy CV

A cosmos-themed personal CV website. Explore the galaxy to open experiences, skills, interests and education, future goals, and contact information.

## Run locally

This is currently a static website. It has no Flask backend, external packages, or build step.

From the project folder, start Python's built-in web server:

```powershell
py -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000) in a browser. Stop the server with `Ctrl+C`.

## Project structure

```text
index.html                  Page content and interactive solar-system details
static/
  css/style.css             Layout, visuals, themes, and responsive styles
  js/galaxy.js              Galaxy rendering, animation, and interactions
  js/projects.js            Project and image gallery navigation
  images/                   Image assets used by the site
Education.txt               Education reference notes
Interests&Hobbies.txt       Interests reference notes
experiences.txt             Experience reference notes
skills_constellation.txt    Skills reference notes
```

The text files are reference notes; the website currently uses content written in `index.html` rather than loading those files automatically.

## Interactions

- The home screen is the entry point; choose **Explore the galaxy** to continue.
- Use **Home** to return to the landing page and **Hide labels/Show labels** to toggle the on-screen labels.
- Select the black hole to view experiences.
- Select the galaxy's **Interests/Education** marker to focus the solar system. Hover over the Sun or planets to see their labels, then select one to open its details.
- In the focused solar system, the spaceship predicts planet positions and flies between them along straight-line intercept paths. Select it to browse the three projects with the side arrows; use the arrows beside the image to cycle through that project's images.
- Select a constellation to focus its skills.
- Select the shooting star for future goals or the space probe for contact information.
- Use **Back to galaxy** or `Escape` to leave a focused view.
