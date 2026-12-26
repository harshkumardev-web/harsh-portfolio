import { lazy, Suspense, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import Button from '../components/Button';
import ProjectCard from '../components/ProjectCard';
import ScrollReveal from '../components/ScrollReveal';
import SectionHeading from '../components/SectionHeading';
import { PROJECTS_DATA } from '../data/projectsData';

const ProjectDetailModal = lazy(() => import('../components/ProjectDetailModal'));

const INITIAL_COUNT = 6;

function Projects({ onNotify, defaultShowAll = false }) {
  const [showAll, setShowAll] = useState(defaultShowAll);
  const [activeProject, setActiveProject] = useState(null);

  const visibleProjects = showAll
    ? PROJECTS_DATA
    : PROJECTS_DATA.slice(0, INITIAL_COUNT);

  const hasMore = PROJECTS_DATA.length > INITIAL_COUNT;

  return (
    <section id="projects" className="section section--alt py-10 md:py-14" aria-label="My projects">
      <div className="container">
        <ScrollReveal>
          <SectionHeading
            eyebrow="Project Showcase"
            title="My Projects"
            subtitle="Live client websites and web applications crafted with clean frontend engineering, responsive layouts, and WordPress."
          />
        </ScrollReveal>

        <div className="projects-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleProjects.map((project, index) => (
            <ScrollReveal key={project.id} delay={(index % 3) * 25}>
              <ProjectCard
                project={project}
                placeholderFolder="public/images/projects/"
                onViewDetails={setActiveProject}
                onNotify={onNotify}
              />
            </ScrollReveal>
          ))}
        </div>

        {hasMore && (
          <div className="section-footer-cta">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setShowAll((prev) => !prev)}
              iconRight={showAll ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            >
              {showAll
                ? 'Show Featured Projects'
                : `View All Projects (${PROJECTS_DATA.length})`}
            </Button>
          </div>
        )}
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
