# PWA Icons

This directory should contain the following PWA icon files:

## Required Icons

- `pwa-192x192.png` - 192x192 pixel icon
- `pwa-512x512.png` - 512x512 pixel icon
- `apple-touch-icon.png` - 180x180 pixel icon for iOS
- `masked-icon.svg` - SVG icon for maskable icons

## Icon Design Guidelines

The WorkCue icon should:
- Use the primary blue color (#3b82f6)
- Include a simple, recognizable symbol (e.g., a transition arrow, heart, or medical cross)
- Be readable at small sizes
- Work well on both light and dark backgrounds

## Generating Icons

You can generate these icons from the provided `icon.svg` file using:

1. **Online tools**: 
   - [PWA Builder](https://www.pwabuilder.com/imageGenerator)
   - [Favicon.io](https://favicon.io/)

2. **Command line tools**:
   ```bash
   # Using ImageMagick
   convert icon.svg -resize 192x192 pwa-192x192.png
   convert icon.svg -resize 512x512 pwa-512x512.png
   convert icon.svg -resize 180x180 apple-touch-icon.png
   ```

3. **Design tools**:
   - Export from Figma, Sketch, or Adobe Illustrator
   - Use the provided SVG as a base

## Placeholder Icons

For development, you can use the provided `icon.svg` file, but production should have proper PNG icons for better performance and compatibility.

