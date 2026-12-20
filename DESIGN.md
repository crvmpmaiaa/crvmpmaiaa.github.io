---
name: Build Different
description: A Liverpool studio portfolio set in a Renaissance workshop and gallery.
colors:
  paper: "#f3eedf"
  night: "#211b16"
  gold: "#ffda94"
  umber: "#1c1308"
  folio: "#fffaf0"
  forest: "#243029"
typography:
  display:
    fontFamily: "Geist, system-ui, sans-serif"
    fontWeight: 550
    fontSize: "clamp(55px, min(5.3vw, 8svh), 102px)"
    letterSpacing: "-0.04em"
    lineHeight: 0.83
  headline:
    fontFamily: "Geist, system-ui, sans-serif"
    fontWeight: 500
    fontSize: "clamp(3.5rem, 6.5vw, 7.25rem)"
    lineHeight: 0.92
    letterSpacing: "-0.04em"
  emphasis:
    fontFamily: "Cormorant Garamond, Times New Roman, serif"
    fontWeight: 500
    fontSize: "1.13em"
  body:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "clamp(17px, 1.42vw, 24px)"
    lineHeight: 1.4
    letterSpacing: "-0.025em"
  label:
    fontFamily: "Geist, system-ui, sans-serif"
    fontWeight: 500
    fontSize: "15px"
rounded:
  pill: "4rem"
  circle: "100%"
spacing:
  link-gap: "2rem"
  gutter: "7vw"
components:
  primary:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.night}"
    rounded: "{rounded.pill}"
    padding: "0.75em 1.36em"
  primary-hover:
    backgroundColor: "{colors.gold}"
    textColor: "{colors.umber}"
  chapter:
    textColor: "{colors.folio}"
  gallery-control:
    rounded: "{rounded.circle}"
    width: "50px"
    height: "50px"
  service:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.night}"
    padding: "0.68em 0"
  project-link:
    textColor: "{colors.paper}"
---

# Build Different homepage design system

## Overview

**Creative North Star “The mason’s workshop”**

One maker connects the opening painting, the drawing table, the scale model, the Liverpool waterfront and the brass instrument. His ultramarine cloak and gold clasp let visitors recognise him as the setting changes.

The studio’s own work hangs in a domed rotunda. A quiet stretch of ivory paper gives visitors room to read about services after the gallery. This guide covers the homepage and individual project stories. The original 3D experience keeps its own visual identity.

**Key characteristics**

- Full-height paintings with live chapter links
- A recurring maker and recognisable tools
- Real project captures inside architectural frames

## Colors

### Primary

Warm paper carries actions and light lettering. The primary action turns gold with umber lettering on hover.

### Secondary

Forest green settles the composition around the contact links.

### Neutral

Night brown anchors the painted scenes and reverses onto ivory for long reading. The chapter frame holds brighter folio lettering.

## Typography

**The paired heading rule.** Start in Geist and set the expressive word in italic Cormorant Garamond. The opening question, model and invitation use the same type pairing. Keep project titles, service details and controls in Geist. Smaller upright serif numerals mark chapters.

Use the compact display setting for the studio name. Headings sit above short passages of roughly 34 characters per line. Labels remain sentence case.

## Layout

A full-height stage alternates with generous reading space. The hand painting and services share two columns of 41% and 48% with an 11% gutter. They stack at 820px. Portrait screens up to an aspect ratio of 0.84 use separately composed art and place text below the faces.

## Elevation & Depth

**The quiet ground rule.** Darken the area behind live text where paint competes with lettering. Let the architecture, light and moving camera carry the depth. The reading surface stays flat.

## Shapes

Square corners and fine rules frame the contents and exhibits. Reserve rounded forms for the primary actions, circular gallery controls and the arch reveal.

## Components

- **Studio mark.** The mirrored B shares its spine with the D, as in the favicon. Place the ivory silhouette directly on the opening painting.
- **Project stories.** Keep the expanding BD wordmark in the fixed bar. Pair the real desktop and phone captures when both exist. Each story has its own background colour behind the screenshots. Visitors can zoom in to inspect a detail. On wide screens, the chapter list stays beside the text and follows the reader through the story.
- **Chapter index.** Align Roman numerals opposite the chapter names. A hovered row shifts slightly towards the numeral.
- **Actions.** Paper pills mark project enquiries and bookings. Underlines and a fine diagonal arrow identify contextual links. Keyboard focus uses a visible outline offset from the control.
- **Services.** The first row links to the original 3D experience. Hovering or focusing a row changes the model inside the brass instrument. The brass rings float above an outstretched hand against the Liverpool skyline. Visitors can drag anywhere on the painting or use the arrows beneath it. Ruled disclosures let visitors inspect one other service at a time.
- **Gallery.** Pair each project name with its type. Previous and next controls remain available in the still gallery. Reduced motion presents each stage as a separate still.

## Do's and Don'ts

- Do preserve the gap between the hands for the opening gesture.
- Do keep chapter and project links readable over every crop.
- Don't bake text or controls into the paintings.
- Don't require camera movement to reach a case study.

## Motion

Fine construction lines draw over a dark ground. A moving gold edge uncovers the landscape, then the two figures arrive. Scrolling skips the entrance. The opening is a shallow relief. The landscape sits behind two separate contours with modelled depth at the face, knee and outstretched hand. Leave the chapter index as selectable HTML. Its tilt moves gently against the scene. Fingertip contact quiets the camera and turns the figures into gold linework, with engraved scales and particles echoing the workshop compass. The same scroll position drives the reveal in either direction. The maker sketches an answer to the question “What if our portfolio were a place?” Visitors can turn the miniature gallery by dragging it or by using the rotation button. The camera follows the dividers into a drawing. The base, columns, arches and dome of the 3D model settle over the maker’s palm and move into his monitor. The monitor shows a gold line drawing rendered from the live gallery. One camera carries the visitor through the glass as the drawing fills with colour. The bezel and the folds of the cloak frame the room until they pass out of view. Three chapter links and a services shortcut remain available during the story.

Five works surround a central floor mosaic. The camera makes one full turn, moving closer to a project at each stop and drawing back between them. The turn ends on the axis of the dome, looking up towards a single painted fresco. UCL and PensionAble appear as regular projects. The UCL desktop capture shows the test system with sample data.
