/**
 * Textbook Percussion / Snare Drum SVG Sheet Music Renderer
 * Renders standard 5-line drum notation on white paper with neutral clef,
 * time signature, beamed eighth/sixteenth/triplet groups, accents, and barlines.
 */

const SVG_NS = 'http://www.w3.org/2000/svg';

/**
 * Compute horizontal step spacing per note based on subdivision density
 */
function getNoteStepX(notesPerBeat) {
  if (notesPerBeat <= 2) return 42; // 8th notes
  if (notesPerBeat === 3) return 32; // Triplets
  return 25; // 16th notes
}

/**
 * Create an SVG element with attributes
 */
function svgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [key, val] of Object.entries(attrs)) {
    el.setAttribute(key, String(val));
  }
  return el;
}

/**
 * Render textbook-style single-row snare/practice-pad notation into a container element
 * @param {HTMLElement} container
 * @param {Object} ex - Exercise definition from EXERCISES
 */
export function renderSheetMusic(container, ex) {
  if (!container || !ex || !ex.pattern || ex.pattern.length === 0) return;

  container.innerHTML = '';

  const notesPerBeat = ex.notesPerBeat || 4;
  const timeSig = ex.timeSignature || [4, 4];
  const beatsPerMeasure = timeSig[0] || 4;
  const notesPerMeasure = beatsPerMeasure * notesPerBeat;
  const totalNotes = ex.pattern.length;

  // Vertical engraving metrics (compact single row, 92px high)
  const svgHeight = 92;
  const staffTop = 28;
  const lineGap = 6.5;
  const staffBottom = staffTop + lineGap * 4; // 54
  const noteY = staffTop + lineGap * 1.5; // 37.75 (3rd space from bottom: standard snare line)
  const beamY = 15;
  const secondaryBeamY = 19.5;
  const stemOffsetX = 3.6;

  // Horizontal layout pass: calculate x coordinate for each note and measure barlines
  const stepX = getNoteStepX(notesPerBeat);
  const beatGap = 15;
  const barExtraGap = 18;
  const headerWidth = 54;

  let cursorX = headerWidth + 10;
  const notePositions = [];
  const barlinePositions = [];

  for (let i = 0; i < totalNotes; i++) {
    notePositions.push(cursorX);

    const isEndOfNote = i === totalNotes - 1;
    const isEndOfMeasure = ((i + 1) % notesPerMeasure === 0) && !isEndOfNote;
    const isEndOfBeat = ((i + 1) % notesPerBeat === 0) && !isEndOfNote;

    if (isEndOfMeasure) {
      const barX = cursorX + stepX * 0.5 + barExtraGap * 0.5;
      barlinePositions.push(barX);
      cursorX += stepX + barExtraGap + beatGap * 0.4;
    } else if (isEndOfBeat) {
      cursorX += stepX + beatGap;
    } else {
      cursorX += stepX;
    }
  }

  const endBarX = cursorX + 12;
  const svgWidth = Math.ceil(endBarX + 14);

  const svg = svgEl('svg', {
    class: 'sheet-music-svg',
    width: svgWidth,
    height: svgHeight,
    viewBox: `0 0 ${svgWidth} ${svgHeight}`,
    role: 'img',
    'aria-label': `Drum sheet music for ${ex.name}`
  });

  // 1. Five horizontal staff lines
  const staffGroup = svgEl('g', { class: 'sheet-staff-lines' });
  for (let line = 0; line < 5; line++) {
    const y = staffTop + line * lineGap;
    staffGroup.appendChild(svgEl('line', {
      x1: 8,
      y1: y,
      x2: endBarX,
      y2: y,
      stroke: '#64748b',
      'stroke-width': '1'
    }));
  }
  svg.appendChild(staffGroup);

  // 2. Opening barline + Neutral Percussion Clef + Time Signature
  const headerGroup = svgEl('g', { class: 'sheet-header-glyphs' });

  // Opening vertical barline
  headerGroup.appendChild(svgEl('line', {
    x1: 8,
    y1: staffTop,
    x2: 8,
    y2: staffBottom,
    stroke: '#0f172a',
    'stroke-width': '1.4'
  }));

  // Percussion clef (two vertical bars spanning the middle staff lines)
  headerGroup.appendChild(svgEl('rect', {
    x: 15,
    y: staffTop + lineGap,
    width: 2.6,
    height: lineGap * 2,
    fill: '#0f172a',
    rx: '0.4'
  }));
  headerGroup.appendChild(svgEl('rect', {
    x: 20,
    y: staffTop + lineGap,
    width: 2.6,
    height: lineGap * 2,
    fill: '#0f172a',
    rx: '0.4'
  }));

  // Time signature (stacked serif numbers)
  const topTs = svgEl('text', {
    x: 34,
    y: staffTop + lineGap * 1.9,
    'text-anchor': 'middle',
    'font-family': "Georgia, 'Times New Roman', serif",
    'font-weight': '900',
    'font-size': '16',
    fill: '#0f172a'
  });
  topTs.textContent = String(timeSig[0]);
  headerGroup.appendChild(topTs);

  const botTs = svgEl('text', {
    x: 34,
    y: staffTop + lineGap * 3.9,
    'text-anchor': 'middle',
    'font-family': "Georgia, 'Times New Roman', serif",
    'font-weight': '900',
    'font-size': '16',
    fill: '#0f172a'
  });
  botTs.textContent = String(timeSig[1]);
  headerGroup.appendChild(botTs);

  svg.appendChild(headerGroup);

  // 3. Intermediate measure barlines
  barlinePositions.forEach((barX) => {
    svg.appendChild(svgEl('line', {
      x1: barX,
      y1: staffTop,
      x2: barX,
      y2: staffBottom,
      stroke: '#0f172a',
      'stroke-width': '1.3'
    }));
  });

  // 4. End repeat barline (:||) showing looping measure
  const repeatGroup = svgEl('g', { class: 'sheet-repeat-bar' });
  const dotX = endBarX - 9;
  repeatGroup.appendChild(svgEl('circle', {
    cx: dotX,
    cy: staffTop + lineGap * 1.5,
    r: '1.6',
    fill: '#0f172a'
  }));
  repeatGroup.appendChild(svgEl('circle', {
    cx: dotX,
    cy: staffTop + lineGap * 2.5,
    r: '1.6',
    fill: '#0f172a'
  }));
  repeatGroup.appendChild(svgEl('line', {
    x1: endBarX - 4.5,
    y1: staffTop,
    x2: endBarX - 4.5,
    y2: staffBottom,
    stroke: '#0f172a',
    'stroke-width': '1.1'
  }));
  repeatGroup.appendChild(svgEl('line', {
    x1: endBarX - 1.2,
    y1: staffTop,
    x2: endBarX - 1.2,
    y2: staffBottom,
    stroke: '#0f172a',
    'stroke-width': '3'
  }));
  svg.appendChild(repeatGroup);

  // 5. Beams & Triplet brackets per beat group
  const beamsGroup = svgEl('g', { class: 'sheet-beams' });
  for (let start = 0; start < totalNotes; start += notesPerBeat) {
    const end = Math.min(start + notesPerBeat - 1, totalNotes - 1);
    const groupCount = end - start + 1;

    if (groupCount >= 2) {
      const xStart = notePositions[start] + stemOffsetX - 0.8;
      const xEnd = notePositions[end] + stemOffsetX + 0.8;

      // Primary beam (8ths, triplets, 16ths)
      beamsGroup.appendChild(svgEl('rect', {
        x: xStart,
        y: beamY,
        width: xEnd - xStart,
        height: 2.8,
        fill: '#0f172a',
        rx: '0.4'
      }));

      // Secondary beam for 16th notes
      if (notesPerBeat === 4 || ex.subdivision === 'sixteenth') {
        beamsGroup.appendChild(svgEl('rect', {
          x: xStart,
          y: secondaryBeamY,
          width: xEnd - xStart,
          height: 2.4,
          fill: '#0f172a',
          rx: '0.4'
        }));
      }

      // Triplet '3' bracket above beam
      if (notesPerBeat === 3 || ex.subdivision === 'triplet') {
        const midX = (xStart + xEnd) / 2;
        const bracketTop = 7.5;
        const bracketDip = 10.5;

        // Left wing
        beamsGroup.appendChild(svgEl('path', {
          d: `M ${xStart},${bracketDip} L ${xStart},${bracketTop} L ${midX - 6},${bracketTop}`,
          fill: 'none',
          stroke: '#334155',
          'stroke-width': '1'
        }));
        // Right wing
        beamsGroup.appendChild(svgEl('path', {
          d: `M ${midX + 6},${bracketTop} L ${xEnd},${bracketTop} L ${xEnd},${bracketDip}`,
          fill: 'none',
          stroke: '#334155',
          'stroke-width': '1'
        }));
        // Numeral 3
        const tupletText = svgEl('text', {
          x: midX,
          y: bracketTop + 3,
          'text-anchor': 'middle',
          'font-family': "Georgia, 'Times New Roman', serif",
          'font-style': 'italic',
          'font-weight': '700',
          'font-size': '10',
          fill: '#0f172a'
        });
        tupletText.textContent = '3';
        beamsGroup.appendChild(tupletText);
      }
    }
  }
  svg.appendChild(beamsGroup);

  // 6. Individual Notes (sync targets: #sheet-note-${idx})
  const notesLayer = svgEl('g', { class: 'sheet-notes-layer' });

  ex.pattern.forEach((note, idx) => {
    const cx = notePositions[idx];
    const handClass = note.hand.toLowerCase();

    const noteGroup = svgEl('g', {
      id: `sheet-note-${idx}`,
      class: `sheet-note note-hand-${handClass} ${note.accent ? 'has-accent' : ''}`
    });

    // Subtle background highlight column (visible only when .is-active)
    noteGroup.appendChild(svgEl('rect', {
      class: 'sheet-note-bg',
      x: cx - 10,
      y: 12,
      width: 20,
      height: 78,
      rx: '4'
    }));

    // Stem UP
    noteGroup.appendChild(svgEl('line', {
      class: 'sheet-stem',
      x1: cx + stemOffsetX,
      y1: noteY - 0.5,
      x2: cx + stemOffsetX,
      y2: beamY + 0.5,
      stroke: '#0f172a',
      'stroke-width': '1.4'
    }));

    // Tilted oval notehead (standard percussion engraving)
    noteGroup.appendChild(svgEl('ellipse', {
      class: 'sheet-notehead',
      cx,
      cy: noteY,
      rx: 4.3,
      ry: 3.1,
      transform: `rotate(-20 ${cx} ${noteY})`,
      fill: '#0f172a'
    }));

    // Textbook '>' accent mark on notehead side (below bottom staff line)
    if (note.accent) {
      const ay = staffBottom + 7.5;
      noteGroup.appendChild(svgEl('path', {
        class: 'sheet-accent-mark',
        d: `M ${cx - 4.2},${ay - 2.3} L ${cx + 4.2},${ay} L ${cx - 4.2},${ay + 2.3}`,
        fill: 'none',
        stroke: '#0f172a',
        'stroke-width': '1.5',
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round'
      }));
    }

    // Textbook sticking notation ('R' / 'L') directly below notehead/accent
    const handText = svgEl('text', {
      class: 'sheet-hand-label',
      x: cx,
      y: 74.5,
      'text-anchor': 'middle',
      'font-family': "system-ui, -apple-system, sans-serif",
      'font-size': '10.5',
      'font-weight': '800',
      fill: '#0f172a'
    });
    handText.textContent = note.hand;
    noteGroup.appendChild(handText);

    // Subtle subdivision count underneath to bridge beats and notation
    const countLabel = note.beat || note.sub || '';
    if (countLabel) {
      const isDownbeat = Boolean(note.beat);
      const countText = svgEl('text', {
        class: `sheet-count-label ${isDownbeat ? 'is-beat' : ''}`,
        x: cx,
        y: 86.5,
        'text-anchor': 'middle',
        'font-size': isDownbeat ? '9' : '8',
        'font-weight': isDownbeat ? '800' : '600',
        fill: isDownbeat ? '#334155' : '#64748b'
      });
      countText.textContent = countLabel;
      noteGroup.appendChild(countText);
    }

    notesLayer.appendChild(noteGroup);
  });

  svg.appendChild(notesLayer);
  container.appendChild(svg);
}
