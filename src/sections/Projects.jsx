import { lazy, Suspense, useState } from 'react';
import Gallery3DCarousel from '../components/Gallery3DCarousel';
import ProjectCard from '../components/ProjectCard';
import ScrollReveal from '../components/ScrollReveal';
import SectionHeading from '../components/SectionHeading';
import { PROJECTS_DATA } from '../data/projectsData';

const ProjectDetailModal = lazy(() => import('../components/ProjectDetailModal'));

function Projects({ onNotify }) {
  const [activeProject, setActiveProject] = useState(null);

  return (
    <section id="projects" className="section section--alt py-8 md:py-12" aria-label="My projects">
      <div className="container">
        <ScrollReveal>
          <SectionHeading
            eyebrow="Project Showcase"
            title="My Projects"
            subtitle="Live client websites and web applications crafted with clean frontend engineering, responsive layouts, and WordPress."
          />
        </ScrollReveal>

        <ScrollReveal delay={20}>
          <Gallery3DCarousel
            items={PROJECTS_DATA}
            variant="projects"
            ariaLabel="Projects 3D gallery carousel"
            autoIntervalMs={5200}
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
