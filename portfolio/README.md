# Akshay — AI Engineer

The portfolio includes an animated introduction, an interactive portrait, a three-part About Me section and two 3D card galleries. All images, scripts and fonts are local. The portrait is an edited version of the supplied photograph.

## Preview

From this folder run `node server.cjs` with Node 22 or newer. Open http://localhost:3000/ for the intro or http://localhost:3000/#about for the profile. For offline use, open the separate Akshay-Portfolio.html file.

Jump to http://localhost:3000/#showcase for achievements and project concepts, http://localhost:3000/#skills for skills and experience, or http://localhost:3000/#contact for the globe and footer.

## Résumé download

The header downloads `assets/Akshay_D_Resume.pdf`. Embedded web previews open `resume.html` in a new tab to automatically start the same download. If your browser requires confirmation, use **Download PDF** in that tab or **Open PDF** to save from the viewer. Replace the file with your latest PDF using the same filename. Run `node build.cjs` to include the updated PDF in the standalone HTML.

## Set up Get in Touch

The live form accepts a name, email address and message. The Node server validates the fields, checks a hidden spam field, limits requests and appends each submission to `../akshay-inbox/messages.jsonl` outside the public files. Each line contains a timestamp and one message. Open this file locally to read the inbox. It appears after the first submission. The server does not forward emails or write to the previous portfolio’s database.

For hosting, set `PORTFOLIO_INBOX` to a private, persistent, writable directory and `PORT` to the desired port. Keep message files out of public folders and downloads. The offline HTML and static hosting use an email draft that visitors send from their mail app. The Gmail icon opens Gmail’s web composer in a new tab with the recipient filled in. The address is hidden from the page layout but is still available in the code and to anyone opening the draft.

The email address is at the top of `contact.js`. Instagram and LinkedIn links are in `index.html`. Run `node build.cjs` to refresh the standalone version after changes.

## Make the cards your own

Showcase starts with the NPTEL Programming in Java certification and the Cipher Carnival award. The three original WebP files are in `assets`. Both certificates are available in full. The Cipher Carnival cover uses the team photo, which can also be opened from the award details. The images include the certificate number, QR code and location stamp. Review these before publishing. The six project concepts that follow and the last three Skills & Experience entries are illustrative.

1. Open `cards.js` and edit the `projectCards` and `skillCards` lists. Each card supplies a title, category, image, short lead, description and tags. Achievement cards use `facts` for label and value pairs. Projects and skills use `steps` for the workflow.
2. Save covers under `assets` with simple filenames like `my-robot.webp`. Update the corresponding image path. Square images with a centered subject work best. The preview shows the full image.
3. Once the projects are yours, update the project concept labels in `index.html` and `gallery.js`.
4. Refresh the local page to see changes. To make a fresh offline copy, run `node build.cjs` from this folder. Node.js is the only build requirement. The command writes `Akshay-Portfolio.html` in the current directory.

## Controls

- Click, tap, press Space or Escape, or scroll to skip the intro.
- Choose Portrait for a clear view. Choose Home or press Escape to return.
- The particles hold for three seconds before resolving into a monochrome photo. A glass lens crosses the portrait. Three seconds after the image sharpens, a ripple reveals its colors. Hover or touch the face for magnification.
- Scroll or choose About to reach the profile. The black skills ribbon with red stars responds to scrolling. Its pause button also controls the sculpture’s automatic movement.
- Scroll between Profile, Focus and Approach or use their numbered buttons. Drag the sculpture horizontally on a touch screen, drag freely with a mouse, or focus it and use the arrow keys.
- In either gallery the cards deal around a ring. Scroll vertically, drag horizontally, or use the arrows to browse. Pause stops automatic rotation. Replay deal repeats the opening.
- Tap a card to expand it. Scroll or choose Workflow for a three-step breakdown. Use Previous, Next or the arrow keys to change cards. Close with the × or Escape.
- On an achievement card, choose View certificate or View team photo. Tap the image to zoom in, scroll to inspect it and tap again to zoom out. The Cipher Carnival viewer also switches between images with the left and right arrow keys when zoomed out.
- Drag the globe or focus Drag to spin and use the arrow keys. Pause stops the globe and route animation. The footer links open the earlier portfolio sections.
- Choose Back to top to return to the cover, then Replay intro to repeat the sequence.
- Reduced motion skips the automatic introduction and pauses continuous animation. The chapter controls and manual rotation still work.

## Editing

- Edit the skills ribbon and the three profile paragraphs in index.html. The profile uses draft first-person copy and a hypothetical example about a vision model.
- style.css contains layout, responsive styling and typography.
- main.js controls the introductory lettering and portrait timeline.
- outlines.js contains glyph outlines from Poppins Bold.
- portrait.js renders the particle field, glass lens and color reveal.
- about.js coordinates scrolling, navigation, and the moving ribbon.
- sculpture.js generates the interactive WebGL geometry and its reflections. Browsers without WebGL use a 2D wireframe renderer.
- gallery.js and gallery.css contain the gallery motion, touch controls, full-screen preview and mobile menu. The night sky and card covers use generated artwork.
- contact.js and contact.css animate the globe and closing section. The illustrative routes are decorative. The longitude ranges in land.js are derived from public-domain Natural Earth 1:110m land data via world-atlas 2.0.2.
- assets contains the portrait, Poppins, Instrument Serif, Space Grotesk and their respective Open Font License files.
