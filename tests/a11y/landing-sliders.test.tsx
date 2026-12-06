import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { HeroSlider } from '@/components/landing/HeroSlider';
import { AppScroller } from '@/components/landing/AppScroller';
import { act } from '@testing-library/react';

/**
 * Landing sliders: controls are named, state is exposed, and anything that
 * auto-moves can be paused (WCAG 2.2.2).
 */

beforeEach(() => {
  // jsdom has neither matchMedia nor element scrolling.
  window.matchMedia = ((query: string) => ({
    matches: query.includes('reduce'),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia;
  Element.prototype.scrollTo = (() => {}) as typeof Element.prototype.scrollTo;
});

const heroSlides = [1, 2, 3].map((n) => ({ src: `/s${n}.webp`, name: `Name ${n}`, place: `Place ${n}`, text: `Story ${n}` }));
const heroLabels = {
  region: 'Stories',
  prev: 'Previous story',
  next: 'Next story',
  pause: 'Pause slideshow',
  play: 'Play slideshow',
  goTo: ['Go to 1', 'Go to 2', 'Go to 3'],
  note: 'Sample photos',
};

describe('HeroSlider', () => {
  it('is a labelled carousel and shows one slide to assistive tech', () => {
    render(<HeroSlider slides={heroSlides} labels={heroLabels} />);
    expect(screen.getByRole('group', { name: 'Stories' })).toHaveAttribute('aria-roledescription', 'carousel');
    const visible = screen.getAllByRole('group', { hidden: false }).filter((g) => g.getAttribute('aria-roledescription') === 'slide');
    expect(visible).toHaveLength(1);
  });

  it('moves with the next/previous buttons and the dots, wrapping at the ends', () => {
    render(<HeroSlider slides={heroSlides} labels={heroLabels} />);
    expect(screen.getByText(/Story 1/)).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: 'Next story' }));
    expect(screen.getByRole('button', { name: 'Go to 2' })).toHaveAttribute('aria-current', 'true');
    fireEvent.click(screen.getByRole('button', { name: 'Previous story' }));
    fireEvent.click(screen.getByRole('button', { name: 'Previous story' }));
    expect(screen.getByRole('button', { name: 'Go to 3' })).toHaveAttribute('aria-current', 'true');
    fireEvent.click(screen.getByRole('button', { name: 'Go to 1' }));
    expect(screen.getByRole('button', { name: 'Go to 1' })).toHaveAttribute('aria-current', 'true');
  });

  it('offers a pause/play control', () => {
    render(<HeroSlider slides={heroSlides} labels={heroLabels} />);
    // Reduced motion is on in this test, so autoplay is already off and the control offers Play.
    expect(screen.getByRole('button', { name: 'Play slideshow' })).toBeInTheDocument();
  });
});

describe('AppScroller', () => {
  const slides = ['nagorik', 'rokto', 'sanket'].map((id) => ({
    id,
    name: `App ${id}`,
    eyebrow: 'eyebrow',
    tagline: '',
    body: `Body ${id}`,
    gradient: 'none',
    stage: <div>stage {id}</div>,
    action: <span>action {id}</span>,
  }));
  const labels = { region: 'Our apps', goTo: slides.map((s) => `Go to ${s.name}`), scrollHint: 'Scroll to see the next app' };

  const matches = (value: boolean) => {
    window.matchMedia = ((query: string) => ({
      matches: value,
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    })) as unknown as typeof window.matchMedia;
  };

  /** Pretend the section is 3000px tall, the window 1000px, and the page is scrolled `scrolled` px into it. */
  const scrollTo = async (container: HTMLElement, scrolled: number) => {
    const section = container.querySelector('section')!;
    section.getBoundingClientRect = () => ({ top: -scrolled, height: 3000, bottom: 3000 - scrolled, left: 0, right: 0, width: 0, x: 0, y: -scrolled, toJSON: () => ({}) });
    Object.defineProperty(window, 'innerHeight', { value: 1000, configurable: true });
    // The component reads the position on the next animation frame.
    await act(async () => {
      window.dispatchEvent(new Event('scroll'));
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    });
  };

  const hidden = (container: HTMLElement) => [...container.querySelectorAll('article')].map((a) => a.getAttribute('aria-hidden') === 'true');

  it('when pinned, shows the app that matches the scroll position and hides the others', async () => {
    matches(true);
    window.scrollTo = (() => {}) as typeof window.scrollTo;
    const { container } = render(<AppScroller slides={slides} labels={labels} />);
    expect(hidden(container)).toEqual([false, true, true]);
    await scrollTo(container, 1000); // half of the 2000px of travel: the middle app
    expect(hidden(container)).toEqual([true, false, true]);
    await scrollTo(container, 2000); // the end: the last app, and the page can scroll on
    expect(hidden(container)).toEqual([true, true, false]);
    await scrollTo(container, 0);
    expect(hidden(container)).toEqual([false, true, true]);
  });

  it('hides the apps that are not showing from the keyboard too (inert)', () => {
    matches(true);
    const { container } = render(<AppScroller slides={slides} labels={labels} />);
    const articles = container.querySelectorAll('article');
    expect(articles[0]).not.toHaveAttribute('inert');
    expect(articles[1]).toHaveAttribute('inert');
  });

  it('when there is no room (or less motion is asked for), stacks every app and hides nothing', () => {
    matches(false);
    const { container } = render(<AppScroller slides={slides} labels={labels} />);
    expect(hidden(container)).toEqual([false, false, false]);
    expect(screen.queryByRole('button', { name: 'Go to App rokto' })).not.toBeInTheDocument();
  });

  it('has a dot per app that scrolls to it', async () => {
    matches(true);
    const scroll = vi.fn();
    window.scrollTo = scroll as unknown as typeof window.scrollTo;
    const { container } = render(<AppScroller slides={slides} labels={labels} />);
    await scrollTo(container, 0);
    fireEvent.click(screen.getByRole('button', { name: 'Go to App sanket' }));
    expect(scroll).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Scroll to see the next app')).toBeInTheDocument();
  });
});
