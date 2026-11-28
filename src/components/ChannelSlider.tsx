interface ChannelSliderProps {
  label: string;
  value5: number;
  value8: number;
  onChange: (value: number) => void;
  gradient: string;
  badgeColor: string;
}

export default function ChannelSlider({ label, value5, value8, onChange, gradient, badgeColor }: ChannelSliderProps) {

  return (
    <div className="channel">
      {/* Current 5-bit and 8-bit values */}
      <div className="channel-values">
        <span className={`channel-label ${badgeColor}`}>
          {label}: <strong>{value5}</strong><span className="channel-max">/31</span>
        </span>
        <span className="channel-value-8">
          8-bit: <strong>{value8}</strong>
        </span>
      </div>
      {/* Slider and buttons */}
      <div className="channel-control">
        {/* Decrease channel */}
        <button
          type="button"
          aria-label={`Disminuir ${label}`}
          onClick={() => onChange(value5 - 1)}
          disabled={value5 === 0}
          className="stepper-button"
        >
          -
        </button>
        {/* 5-bit slider */}
        <input
          type="range"
          min={0}
          max={31}
          step={1}
          value={value5}
          aria-label={`Canal ${label}`}
          onChange={(e) =>
            onChange(Number(e.target.value))
          }
          style={{ background: gradient }}
          className="channel-slider"
        />
        {/* Increase channel */}
        <button
          type="button"
          aria-label={`Aumentar ${label}`}
          onClick={() => onChange(value5 + 1)}
          disabled={value5 === 31}
          className="stepper-button"
        >
          +
        </button>
      </div>
    </div>
  );
}