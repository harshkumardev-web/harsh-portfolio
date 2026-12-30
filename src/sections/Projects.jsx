import { lazy, Suspense, useState } from 'react';
import Gallery3DCarousel from '../components/Gallery3DCarousel';
import ProjectCard from '../components/ProjectCard';
import ScrollReveal from '../components/ScrollReveal';
import { PROJECTS_DATA } from '../data/projectsData';

const ProjectDetailModal = lazy(() => import('../components/ProjectDetailModal'));

function Projects({ onNotify }) {
  const [activeProject, setActiveProject] = useState(null);

  return (
    <section id="projects" className="section section--alt py-8 md:py-11" aria-label="My projects">
      <div className="container">
        <ScrollReveal>
          <div className="flex flex-col items-center text-center mb-5 md:mb-6">
            <span className="section-eyebrow inline-flex items-center gap-1.5 px-2.5 py-0.5 mb-2 rounded-full font-mono text-[10px] font-semibold uppercase tracking-[0.08em]">
              Project Showcase
            </span>
            <h2 className="font-display text-[clamp(1.42rem,2.2vw,1.82rem)] font-bold leading-tight tracking-[-0.025em] gradient-text">
              My Projects
            </h2>
            <span
              className="mt-1.5 h-[3px] w-14 rounded-full shadow-[var(--glow-soft)]"
              style={{ background: 'var(--accent-gradient)' }}
              aria-hidden="true"
            />
          </div>
        </ScrollReveal>

        <ScrollReveal direction="zoom" delay={60}>
          <Gallery3DCarousel
            items={PROJECTS_DATA}
            variant="projects"
            ariaLabel="Projects 3D gallery carousel"
            autoIntervalMs={3400}
            renderItem={(project) => (
              <ProjectCard
                project={project}
                placeholderFolder="public/images/projects/"
                onViewDetails={setActiveProject}
                onNotify={onNotify}
              />
            )}
          />
        </ScrollReveal>
      </div>

      {activeProject && (
        <Suspense fallback={null}>
          <ProjectDetailModal
            project={activeProject}
            onClose={() => setActiveProject(null)}
          />
        </Suspense>
      )}
    </section>
  );
}

export default Projects;
