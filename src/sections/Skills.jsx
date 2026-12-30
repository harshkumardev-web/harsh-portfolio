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
import {
  SiExpress,
  SiGoogleappsscript,
  SiMongodb,
  SiNetlify,
  SiPhp,
  SiSupabase,
  SiTailwindcss,
  SiVercel,
} from 'react-icons/si';
import ScrollReveal from '../components/ScrollReveal';
import { SKILL_GROUPS } from '../data/skillsData';

const SKILL_ICON_MAP = {
  html5: FaHtml5,
  css3: FaCss3Alt,
  javascript: FaJs,
  react: FaReact,
  tailwind: SiTailwindcss,
  responsive: MonitorSmartphone,
  express: SiExpress,
  supabase: SiSupabase,
  php: SiPhp,
  mongodb: SiMongodb,
  wordpress: FaWordpress,
  appsscript: SiGoogleappsscript,
  git: FaGitAlt,
  github: FaGithub,
  vercel: SiVercel,
  netlify: SiNetlify,
  antigravity: Cpu,
  ai: Sparkles,
};

function Skills() {
  const orderedSkills = SKILL_GROUPS.flatMap((group) => group.items);

  return (
    <section id="skills" className="section py-8 md:py-11" aria-label="Technical skills">
      <div className="container">
        <ScrollReveal>
          <div className="flex flex-col items-center text-center mb-5 md:mb-6">
            <h2 className="font-display text-[clamp(1.42rem,2.2vw,1.82rem)] font-bold leading-tight tracking-[-0.025em] gradient-text">
              Technical Skills
            </h2>
            <span
              className="mt-1.5 h-[3px] w-14 rounded-full shadow-[var(--glow-soft)]"
              style={{ background: 'var(--accent-gradient)' }}
              aria-hidden="true"
            />
          </div>
        </ScrollReveal>

        <div className="skills-compact-grid">
          {SKILL_GROUPS.map((group, groupIndex) => (
            <ScrollReveal
              key={group.id}
              direction={groupIndex === 0 ? 'left' : groupIndex === 1 ? 'zoom' : 'right'}
              delay={groupIndex * 85}
            >
              <div
                className="skills-compact-box glass-card"
                style={{
                  '--box-accent': group.accent,
                  '--box-accent-to': group.accentTo,
                }}
              >
                <div className="skills-compact-box__head">
                  <span className="skills-compact-box__dot" aria-hidden="true" />
                  <h3 className="skills-compact-box__title">{group.title}</h3>
                </div>

                <div className="skills-compact-tiles">
                  {group.items.map((skill) => {
                    const Icon = SKILL_ICON_MAP[skill.iconKey] || Sparkles;
                    return (
                      <div
                        key={skill.id}
                        className="skill-mini-tile"
                        style={{ '--tile-accent': skill.color }}
                        tabIndex={0}
                      >
                        <span className="skill-mini-tile__icon" aria-hidden="true">
                          <Icon
                            size={20}
                            style={
                              skill.themeAware
                                ? { color: 'var(--text-primary)' }
                                : { color: skill.color }
                            }
                          />
                        </span>
                        <span className="skill-mini-tile__name">{skill.name}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>

        {/* Seamless Single-Line Infinite Marquee: Frontend → Backend → Tools & Platforms */}
        <div
          className="skills-marquee"
          aria-label="Scrolling list of technical skills"
        >
          <div className="skills-marquee__track">
            {[0, 1].map((copyIdx) => (
              <div
                key={copyIdx}
                className="skills-marquee__group"
                aria-hidden={copyIdx === 1}
              >
                {orderedSkills.map((skill) => {
                  const Icon = SKILL_ICON_MAP[skill.iconKey] || Sparkles;
                  return (
                    <span
                      key={`${copyIdx}-${skill.id}`}
                      className="skills-marquee__pill"
                      style={{ '--tile-accent': skill.color }}
                    >
                      <Icon
                        size={16}
                        aria-hidden="true"
                        style={
                          skill.themeAware
                            ? { color: 'var(--text-primary)' }
                            : { color: skill.color }
                        }
                        className="shrink-0"
                      />
                      <span>{skill.name}</span>
                    </span>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default Skills;
