// Makes a straight edge wobble like a pen line. Used from trait.css with filter: url(#ink).
const InkFilters = () => (
  <svg className="ink-filters" aria-hidden="true">
    <filter id="ink" x="-5%" y="-10%" width="110%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency="0.013" numOctaves="1" seed="4" />
      <feDisplacementMap in="SourceGraphic" scale="8" xChannelSelector="R" yChannelSelector="G" />
      <feGaussianBlur stdDeviation="0.7" />
      <feComponentTransfer><feFuncA type="linear" slope="2.6" intercept="-0.8" /></feComponentTransfer>
    </filter>
    <filter id="ink-loose" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency="0.008" numOctaves="1" seed="9" />
      <feDisplacementMap in="SourceGraphic" scale="22" xChannelSelector="R" yChannelSelector="G" />
      <feGaussianBlur stdDeviation="0.7" />
      <feComponentTransfer><feFuncA type="linear" slope="2.6" intercept="-0.8" /></feComponentTransfer>
    </filter>
  </svg>
);

export default InkFilters;
