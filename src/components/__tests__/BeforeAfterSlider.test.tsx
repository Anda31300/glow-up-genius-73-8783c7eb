import { render, screen } from '@testing-library/react';
import { BeforeAfterSlider } from '../BeforeAfterSlider';
import { LanguageProvider } from '@/contexts/LanguageContext';

const renderWithLanguage = (ui: React.ReactElement) =>
  render(<LanguageProvider>{ui}</LanguageProvider>);

describe('BeforeAfterSlider', () => {
  it('renders the compare trigger button', () => {
    renderWithLanguage(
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
    renderWithLanguage(
      <BeforeAfterSlider
        beforeSrc="data:image/png;base64,abc"
        afterSrc="data:image/png;base64,def"
        trigger={<button>Custom Compare</button>}
      />
    );
    expect(screen.getByText('Custom Compare')).toBeInTheDocument();
  });

  it('renders with custom alt texts', () => {
    renderWithLanguage(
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
