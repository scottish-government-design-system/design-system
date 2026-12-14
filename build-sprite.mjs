'use strict';

import fs from 'node:fs';
import path from 'node:path';
import { optimize } from 'svgo';

const filename = 'icons.stack.svg';
const destpath = 'dist/images/icons/';
const spritePaths = ['src/images/icons/svg/'];

const svgElements = [];

for (const spritePath of spritePaths) {
  const cwd = path.resolve(spritePath);
  const files = fs.globSync('**/*.svg', { cwd }).sort();

  for (const file of files) {
    const fullPath = path.join(cwd, file);
    const rawSvg = fs.readFileSync(fullPath, 'utf8');

    const id = file.replace(/\.svg$/i, '').replace(/[\\/]/g, '');

    // Optimize SVG with SVGO
    const { data } = optimize(rawSvg, {
      path: fullPath,
      plugins: [
        'preset-default',
        'removeDimensions', // Strips hardcoded width/height while keeping viewBox
        {
          name: 'addAttributesToSVGElement',
          params: { attributes: [{ id }] },
        },
      ],
    });

    svgElements.push(data);
  }
}

// Wrap stacked <svg> elements in a root <svg> with stack CSS rules
const stackSprite = [
  '<?xml version="1.0" encoding="utf-8"?>',
  '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">',
  '<style>:root>svg{display:none}:root>svg:target{display:block}</style>',
  ...svgElements,
  '</svg>',
].join('');

fs.mkdirSync(destpath, { recursive: true });
fs.writeFileSync(path.join(destpath, filename), stackSprite);

console.log('\x1b[32m%s\x1b[0m', `${destpath}${filename} built`);
