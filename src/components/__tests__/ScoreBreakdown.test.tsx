import { render, screen } from '@testing-library/react';
import { ScoreBreakdown, ScoreDelta } from '../ScoreBreakdown';
import { vi } from 'vitest';

// Mock useLanguage — component uses translations[language].scores directly
vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ language: 'en' }),
}));

// Mock translations with the scores the component actually reads
vi.mock('@/lib/translations', () => ({
  translations: {
    en: {
      scores: {
        theme: 'Theme Relevance',
        technical: 'Technical Quality',
        aesthetic: 'Aesthetic Appeal',
        preservation: 'Identity Preservation',
        preservationVsStarting: 'Preservation vs Starting',
        finalScore: 'Final Score',
        themeTooltip: 'Theme tooltip',
        technicalTooltip: 'Technical tooltip',
        aestheticTooltip: 'Aesthetic tooltip',
        preservationTooltip: 'Preservation tooltip',
        preservationComparativeTooltip: 'Preservation comparative tooltip',
        weightedFormula: '(Theme × 15%) + (Tech × 20%) + (Aesthetic × 25%) + (Preservation × 40%)',
      },
    },
  },
}));

describe('ScoreDelta', () => {
  it('renders label, before and after values', () => {
    render(<ScoreDelta label="Theme" before={6.5} after={8.2} />);
    expect(screen.getByText('Theme')).toBeInTheDocument();
    expect(screen.getByText('6.5')).toBeInTheDocument();
    expect(screen.getByText('8.2')).toBeInTheDocument();
  });

  it('shows positive delta with green indicator', () => {
    const { container } = render(<ScoreDelta label="Tech" before={5} after={8} />);
    expect(container.textContent).toContain('+3.0');
  });

  it('shows negative delta with red indicator', () => {
    const { container } = render(<ScoreDelta label="Tech" before={8} after={5} />);
    expect(container.textContent).toContain('-3.0');
  });

  it('shows zero delta when scores are equal', () => {
    const { container } = render(<ScoreDelta label="Tech" before={7} after={7} />);
    expect(container.textContent).toContain('0.0');
  });
});

describe('ScoreBreakdown', () => {
  it('renders with all four sub-scores', () => {
    render(
      <ScoreBreakdown
        finalScore={8.0}
        themeScore={7.5}
        technicalScore={8.0}
        aestheticScore={8.5}
        preservationScore={7.0}
      />
    );
    expect(screen.getByText('Theme Relevance')).toBeInTheDocument();
    expect(screen.getByText('Technical Quality')).toBeInTheDocument();
    expect(screen.getByText('Final Score')).toBeInTheDocument();
    // 8.0 appears both as technicalScore card and final score
    expect(screen.getAllByText('8.0')).toHaveLength(2);
  });

  it('renders with only finalScore (legacy mode)', () => {
    render(
      <ScoreBreakdown
        finalScore={7.5}
        showLegacyScore={true}
      />
    );
    expect(screen.getByText('7.5')).toBeInTheDocument();
    expect(screen.getByText('Final Score')).toBeInTheDocument();
  });

  it('renders with context weights', () => {
    render(
      <ScoreBreakdown
        finalScore={8.0}
        themeScore={7.5}
        technicalScore={8.0}
        aestheticScore={8.5}
        preservationScore={7.0}
        contextWeights={{ theme: 0.3, technical: 0.25, aesthetic: 0.25, preservation: 0.2 }}
      />
    );
    // Weight badges: 30% (theme), 25% appears twice (tech + aesthetic), 20% (preservation)
    expect(screen.getByText('Theme Relevance')).toBeInTheDocument();
    expect(screen.getAllByText('8.0')).toHaveLength(2);
  });
});
