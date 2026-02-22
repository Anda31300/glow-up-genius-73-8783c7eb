import { render, screen } from '@testing-library/react';
import { BeforeAfterSlider } from '../BeforeAfterSlider';

describe('BeforeAfterSlider', () => {
  it('renders the compare trigger button', () => {
    render(
      <BeforeAfterSlider
        beforeSrc="data:image/png;base64,abc"
        afterSrc="data:image/png;base64,def"
      />
    );
    // The default trigger button should be rendered
    const trigger = screen.getByRole('button');
    expect(trigger).toBeInTheDocument();
  });

  it('renders with custom trigger', () => {
    render(
      <BeforeAfterSlider
        beforeSrc="data:image/png;base64,abc"
        afterSrc="data:image/png;base64,def"
        trigger={<button>Custom Compare</button>}
      />
    );
    expect(screen.getByText('Custom Compare')).toBeInTheDocument();
  });

  it('renders with custom alt texts', () => {
    render(
      <BeforeAfterSlider
        beforeSrc="data:image/png;base64,abc"
        afterSrc="data:image/png;base64,def"
        beforeAlt="Before photo"
        afterAlt="After photo"
      />
    );
    // Component renders but dialog content is hidden until opened
    expect(screen.getByRole('button')).toBeInTheDocument();
  });
});
