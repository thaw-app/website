'use client';

import { Activity, type ReactNode, useId, useState } from 'react';

interface Feature {
  title: string;
  detail: string;
  scene: ReactNode;
}

export function FeaturePicker({ features }: { features: Feature[] }) {
  const [selected, setSelected] = useState(0);
  const group = useId();

  return (
    <div className="home-showcase">
      <fieldset className="home-picker">
        <legend className="sr-only">Features</legend>
        {features.map(({ title }, index) => (
          <label key={title}>
            <input
              className="sr-only"
              type="radio"
              name={group}
              checked={selected === index}
              onChange={() => setSelected(index)}
            />
            {title}
          </label>
        ))}
      </fieldset>
      <div data-ui>
        {features.map(({ title, scene }, index) => (
          <Activity key={title} mode={selected === index ? 'visible' : 'hidden'}>
            {scene}
          </Activity>
        ))}
      </div>
      <p aria-live="polite">{features[selected].detail}</p>
    </div>
  );
}
