'use client';

import React, { useState } from 'react';
import { to8Bit, packBGR555, unpackBGR555 } from "../../lib/utils/colorBits";
import { clamp5 } from "../../lib/utils/misc";
import ChannelSlider from "../../components/ChannelSlider";


export default function Bgr555ColorPickerPage() {
  const [r5, setR5] = useState<number>(31);
  const [g5, setG5] = useState<number>(0);
  const [b5, setB5] = useState<number>(0);

  // BGR555 -> RGB888
  const r8 = to8Bit(r5);
  const g8 = to8Bit(g5);
  const b8 = to8Bit(b5);

  // CSS color used to display the actual color on screen
  const color = `rgb(${r8}, ${g8}, ${b8})`;

  // BGR555 Packing
  const bgr555 = packBGR555(r5, g5, b5);

  // 4-digit hexadecimal representation
  const hex555 = `0x${bgr555
    .toString(16)
    .toUpperCase()
    .padStart(4, '0')}`;

  // RGB888 hexadecimal value for use in CSS
  const hex888 = `#${[r8, g8, b8]
    .map((value) =>
      value.toString(16).padStart(2, '0')
    )
    .join('')
    .toUpperCase()}`;

  // Binary representation grouped by color channel... BGR555 = BBBBB GGGGG RRRRR
  const binary555 = `${b5.toString(2).padStart(5, '0')} ${g5
    .toString(2)
    .padStart(5, '0')} ${r5.toString(2).padStart(5, '0')}`;

  // Verify that packing and unpacking preserve the original color channels
  const recovered = unpackBGR555(bgr555);

  const isValid =
    recovered.r5 === r5 &&
    recovered.g5 === g5 &&
    recovered.b5 === b5;

  // Calculate approximate luminance to choose a contrasting text color
  const luminance =
    0.2126 * r8 +
    0.7152 * g8 +
    0.0722 * b8;

  const lightBackground = luminance > 150;

  return (
    <main className="app-shell">
      <div className="visualizer-layout">
        <header className="app-heading">
          <h1 className="!font-black">BGR555 Color Picker</h1>
          <p className="app-subtitle font-mono !text-sm">Explore colors, one channel at a time.</p>
        </header>
        <section className="visualizer-card" aria-label="BGR555 color controls">
          <div className="window-bar" aria-hidden="true">
            <div className="window-controls">
              <span className="window-dot window-dot--red" />
              <span className="window-dot window-dot--yellow" />
              <span className="window-dot window-dot--green" />
            </div>
            <span className="window-title">COLOR PREVIEW</span>
            <span className="window-spacer" />
          </div>

          <div className="card-content">
            {/* Preview color RGB888 */}
            <div
              className="color-preview"
              style={{ backgroundColor: color }}
            >
              <div
                className={`sample-data ${
                  lightBackground ? 'sample-data--light' : 'sample-data--dark'
                }`}
              >
                <p className="sample-hex">{hex555}</p>
                <p className="sample-rgb">RGB({r8}, {g8}, {b8}) • {hex888}</p>
                <p className="sample-binary">{binary555}</p>
              </div>
            </div>

            {/* Independent controls for each channel */}
            <div className="channel-list">
              <ChannelSlider
                label="R5"
                value5={r5}
                value8={r8}
                onChange={(v) => setR5(clamp5(v))}
                gradient={`linear-gradient(to right, rgb(0, ${g8}, ${b8}), rgb(255, ${g8}, ${b8}))`}
                badgeColor="channel-label--red"
              />
              <ChannelSlider
                label="G5"
                value5={g5}
                value8={g8}
                onChange={(v) => setG5(clamp5(v))}
                gradient={`linear-gradient(to right, rgb(${r8}, 0, ${b8}), rgb(${r8}, 255, ${b8}))`}
                badgeColor="channel-label--green"
              />
              <ChannelSlider
                label="B5"
                value5={b5}
                value8={b8}
                onChange={(v) => setB5(clamp5(v))}
                gradient={`linear-gradient(to right, rgb(${r8}, ${g8}, 0), rgb(${r8}, ${g8}, 255))`}
                badgeColor="channel-label--blue"
              />
            </div>

            {/* Technical color information */}
            <div className="color-details">
              <div className="detail-row">
                <span>BGR555 hexadecimal</span>
                <strong>{hex555}</strong>
              </div>
              <div className="detail-row">
                <span>RGB888 hexadecimal</span>
                <strong>{hex888}</strong>
              </div>
              <div className="detail-row">
                <span>RGB888 decimal</span>
                <strong>{r8}, {g8}, {b8}</strong>
              </div>
              <div className="detail-row">
                <span>BGR555 binary</span>
                <strong className="detail-binary">{binary555}</strong>
              </div>
              <div className="detail-row detail-row--status">
                <span>Channel verification</span>
                <span className={isValid ? 'status-valid' : 'status-error'}>
                  {isValid ? 'Valid' : 'Invalid'}
                </span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}