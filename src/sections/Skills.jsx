import { useState } from 'react';
import { Cpu, MonitorSmartphone, Sparkles } from 'lucide-react';
import {
  FaCss3Alt,
  FaGitAlt,
  FaGithub,
  FaHtml5,
  FaJs,
  FaReact,
  FaWordpress,
} from 'react-icons/fa6';
import { SiNetlify, SiTailwindcss, SiVercel } from 'react-icons/si';
import ScrollReveal from '../components/ScrollReveal';
import SectionHeading from '../components/SectionHeading';
import { SKILL_CATEGORIES, SKILLS_DATA } from '../data/skillsData';

const SKILL_ICON_MAP = {
  html5: FaHtml5,
  css3: FaCss3Alt,
  javascript: FaJs,
  react: FaReact,
  tailwind: SiTailwindcss,
  git: FaGitAlt,
  github: FaGithub,
  antigravity: Cpu,
  vercel: SiVercel,
  netlify: SiNetlify,
  wordpress: FaWordpress,
  responsive: MonitorSmartphone,
  ai: Sparkles,
};

function Skills() {
  const [selectedCategory, setSelectedCategory] = useState('All');

  const filteredSkills =
    selectedCategory === 'All'
      ? SKILLS_DATA
      : SKILLS_DATA.filter((skill) => skill.category === selectedCategory);

  return (
    <section id="skills" className="section py-10 md:py-14" aria-label="Skills and technologies">
      <div className="container">
        <ScrollReveal>
          <SectionHeading
            eyebrow="Technical Stack"
            title="Skills & Technologies"
            subtitle="Verified technologies, tools, and deployment platforms I work with — no fabricated proficiency percentages."
          />
        </ScrollReveal>

        <div className="filter-tabs" role="tablist" aria-label="Filter skills by category">
          {SKILL_CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={selectedCategory === category}
              className={`filter-tab ${
                selectedCategory === category ? 'filter-tab--active' : ''
              }`}
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="skills-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {filteredSkills.map((skill, index) => {
            const Icon = SKILL_ICON_MAP[skill.iconKey] || Sparkles;
            return (
              <ScrollReveal key={skill.id} delay={(index % 4) * 20}>
                <article
                  className="skill-card glass-card glass-card--interactive"
                  style={{ '--skill-accent': skill.accent }}
                >
                  <div className="skill-card__top">
                    <div
                      className={`skill-card__icon skill-card__icon--${skill.id}`}
                      aria-hidden="true"
                    >
                      <Icon size={20} />
                    </div>
                    <span className="skill-card__category">{skill.category}</span>
                  </div>
                  <h3 className="skill-card__name">{skill.name}</h3>
                  <p className="skill-card__desc">{skill.description}</p>
                </article>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default Skills;
