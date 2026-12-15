import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import type { SkillEntry } from '../types';
import { CustomSelect } from './CustomSelect';
import { Icon, type IconName } from './Icons';
import { TiltedCard } from './reactbits/TiltedCard';

interface SkillShowroomProps {
  skills: SkillEntry[];
  sourceBase: string;
  reducedMotion: boolean;
  onInspectSkill: (category: string) => void;
}

const ordinal = (n: number) => String(n).padStart(2, '0');

function readInitialFilters(validCategories: Set<string>) {
  try {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('q') || '';
    const cat = params.get('category') || '';
    return {
      query: q,
      category: validCategories.has(cat) ? cat : '',
    };
  } catch {
    return { query: '', category: '' };
  }
}

export function SkillShowroom({ skills, sourceBase, reducedMotion, onInspectSkill }: SkillShowroomProps) {
  const validCategories = useMemo(() => new Set(skills.map((s) => s.category)), [skills]);
  const initial = useMemo(() => readInitialFilters(validCategories), [validCategories]);

  const [query, setQuery] = useState(initial.query);
  const [category, setCategory] = useState(initial.category);
  const [announcement, setAnnouncement] = useState(() => {
    const count = skills.filter((s) => {
      const text = [s.name, s.displayName, s.description, s.summary, ...s.tags, ...s.references].join(' ').toLowerCase();
      return (!initial.query.trim() || text.includes(initial.query.trim().toLowerCase())) && (!initial.category || s.category === initial.category);
    }).length;
    return `${count} ${count === 1 ? 'skill' : 'skills'}`;
  });

  const searchInputRef = useRef<HTMLInputElement>(null);
  const announceTimerRef = useRef<number | undefined>(undefined);

  const syncUrl = (nextQuery: string, nextCategory: string) => {
    try {
      const url = new URL(window.location.href);
      if (nextQuery.trim()) url.searchParams.set('q', nextQuery.trim());
      else url.searchParams.delete('q');
      if (nextCategory) url.searchParams.set('category', nextCategory);
      else url.searchParams.delete('category');
      window.history.replaceState(null, '', url);
    } catch {
      // Ignore static file history restrictions.
    }
  };

  useEffect(() => {
    const input = searchInputRef.current;
    if (!input) return;
    const onNativeInput = () => {
      setQuery(input.value);
    };
    input.addEventListener('input', onNativeInput);
    return () => input.removeEventListener('input', onNativeInput);
  }, []);

  const matches = useMemo(() => {
    const term = query.trim().toLowerCase();
    return skills.map((skill) => {
      const haystack = [
        skill.name,
        skill.displayName,
        skill.description,
        skill.summary,
        ...skill.tags,
        ...skill.references,
      ]
        .join(' ')
        .toLowerCase();
      const matchQuery = !term || haystack.includes(term);
      const matchCategory = !category || skill.category === category;
      return matchQuery && matchCategory;
    });
  }, [skills, query, category]);

  const visibleCount = matches.filter(Boolean).length;

  useEffect(() => {
    syncUrl(query, category);
    window.clearTimeout(announceTimerRef.current);
    announceTimerRef.current = window.setTimeout(() => {
      setAnnouncement(`${visibleCount} ${visibleCount === 1 ? 'skill' : 'skills'}`);
    }, 180);
    return () => window.clearTimeout(announceTimerRef.current);
  }, [query, category, visibleCount]);

  const categoryOptions = useMemo(
    () => [
      { value: '', label: 'All disciplines' },
      ...skills.map((s) => ({ value: s.category, label: s.displayName })),
    ],
    [skills],
  );

  const resetFilters = () => {
    setQuery('');
    setCategory('');
    setAnnouncement(`${skills.length} skills`);
    searchInputRef.current?.focus();
  };

  return (
    <section className="shell section skills-section" id="skills" aria-labelledby="skills-title">
      <div className="section-heading">
        <div>
          <p className="section-kicker">
            <Icon name="spark" />
            <span>Progressive Disclosure Catalog</span>
          </p>
          <h2 id="skills-title">
            Skill library
            <span className="section-count" aria-hidden="true">
              {ordinal(visibleCount)}
            </span>
          </h2>
        </div>
        <p>Browse by discipline, inspect any 3D form in the hero atelier, or open the deep reference reader.</p>
      </div>

      <div className="discipline-chips" role="group" aria-label="Quick discipline filter">
        <button
          type="button"
          className="discipline-chip"
          aria-pressed={category === ''}
          onClick={() => setCategory('')}
        >
          {category === '' && !reducedMotion && (
            <motion.span
              layoutId="discipline-pill-bg"
              className="discipline-chip__bg"
              transition={{ type: 'spring', stiffness: 360, damping: 30 }}
            />
          )}
          <span className="discipline-chip__label">All ({skills.length})</span>
        </button>
        {skills.map((skill) => {
          const active = category === skill.category;
          return (
            <button
              key={skill.id}
              type="button"
              className="discipline-chip"
              aria-pressed={active}
              onClick={() => setCategory(skill.category)}
            >
              {active && !reducedMotion && (
                <motion.span
                  layoutId="discipline-pill-bg"
                  className="discipline-chip__bg"
                  transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                />
              )}
              <span className="discipline-chip__label">{skill.displayName}</span>
            </button>
          );
        })}
      </div>

      <div className="filter-panel">
        <div className="field">
          <label className="sr-only" htmlFor="skill-search">
            Search skills
          </label>
          <div className="search-control">
            <Icon name="search" />
            <input
              ref={searchInputRef}
              type="search"
              id="skill-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search skills, topics, or references…"
              autoComplete="off"
            />
          </div>
        </div>
        <div className="field">
          <label className="sr-only" htmlFor="category-filter" id="category-filter-label">
            Discipline
          </label>
          <CustomSelect
            id="category-filter"
            variant="field"
            labelledby="category-filter-label"
            leading="filter"
            options={categoryOptions}
            value={category}
            onChange={(val) => setCategory(val)}
          />
        </div>
        <span id="count" className="sr-only" role="status">
          {announcement}
        </span>
      </div>

      <div className="skill-grid">
        {skills.map((skill, idx) => {
          const shown = matches[idx];
          const searchText = [
            skill.name,
            skill.displayName,
            skill.description,
            skill.summary,
            ...skill.tags,
            ...skill.references,
          ]
            .join(' ')
            .toLowerCase();

          return (
            <div
              key={skill.id}
              className="skill-slot"
              data-category={skill.category}
              data-search={searchText}
              hidden={!shown}
            >
              <TiltedCard className="skill-card" reducedMotion={reducedMotion}>
                <div className="card-plate plate" data-category={skill.category}>
                  <span className="plate-index" aria-hidden="true">
                    {ordinal(idx + 1)}
                  </span>
                  <button
                    type="button"
                    className="plate-inspect-btn"
                    aria-label={`Inspect ${skill.displayName} in 3D`}
                    onClick={() => {
                      onInspectSkill(skill.category);
                      document.querySelector('#hero-atelier')?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
                    }}
                  >
                    <Icon name="cube" />
                    <span>3D</span>
                  </button>
                  <img src={`./studies/${skill.category}.svg`} width="400" height="296" loading="lazy" alt="" />
                </div>

                <div className="card-body">
                  <h3>
                    <a className="skill-link" href={`${sourceBase}/${skill.path}`}>
                      <span>{skill.displayName}</span>
                      <Icon name="external" />
                    </a>
                  </h3>
                  <p>{skill.summary}</p>
                  <div className="card-meta">
                    <code className="skill-trigger">{skill.trigger}</code>
                    <a className="read-guide-link" href={`./skills/${skill.id}.html`}>
                      <span>Read guide</span>
                      <Icon name="arrow" />
                    </a>
                  </div>
                </div>

                <details className="skill-details">
                  <summary>
                    <span>
                      <Icon name={(skill.category as IconName) || 'book'} />
                      <span>
                        {skill.references.length} reference {skill.references.length === 1 ? 'guide' : 'guides'}
                      </span>
                    </span>
                    <Icon name="chevron" className="chevron" />
                  </summary>
                  <p className="skill-topics">Topics · {skill.tags.join(', ')}</p>
                  <ul>
                    {skill.references.map((refPath) => {
                      const title = refPath.split('/').pop()?.replace(/\.md$/, '').replaceAll('-', ' ') || refPath;
                      return (
                        <li key={refPath}>
                          <a href={`${sourceBase}/${refPath}`}>
                            <span>{title}</span>
                            <Icon name="external" />
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </details>
              </TiltedCard>
            </div>
          );
        })}
      </div>

      <div className="empty-state" id="empty" hidden={visibleCount > 0}>
        <Icon name="search" />
        <h3>No matching skills</h3>
        <p>Try a broader search or clear your filters.</p>
        <button className="button button--secondary" id="reset" type="button" onClick={resetFilters}>
          <Icon name="reset" />
          <span>Clear filters</span>
        </button>
      </div>
    </section>
  );
}
