import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import Button from '../components/Button';
import ProjectCard from '../components/ProjectCard';
import ScrollReveal from '../components/ScrollReveal';
import SectionHeading from '../components/SectionHeading';
import { PROJECTS_DATA } from '../data/projectsData';

const INITIAL_COUNT = 3;

function Projects({ onNotify }) {
  const [showAll, setShowAll] = useState(false);

  const visibleProjects = showAll
    ? PROJECTS_DATA
    : PROJECTS_DATA.slice(0, INITIAL_COUNT);

  const hasMore = PROJECTS_DATA.length > INITIAL_COUNT;

  return (
    <section id="projects" className="section section--alt py-10 md:py-14" aria-label="My projects">
      <div className="container">
        <ScrollReveal>
          <SectionHeading
            eyebrow="Featured Work"
            title="My Projects"
            subtitle="Editable project showcase ready for your real screenshots, live demos, and GitHub repositories."
          />
        </ScrollReveal>

        <div className="projects-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleProjects.map((project, index) => (
            <ScrollReveal key={project.id} delay={(index % 3) * 25}>
              <ProjectCard
                project={project}
                placeholderFolder="public/images/projects/"
                onNotify={onNotify}
              />
            </ScrollReveal>
          ))}
        </div>

        {hasMore && (
          <div className="section-footer-cta">
            <Button
              variant="secondary"
              onClick={() => setShowAll((prev) => !prev)}
              iconRight={showAll ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
            >
              {showAll
                ? 'Show Featured Projects'
                : `View All Projects (${PROJECTS_DATA.length})`}
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}

export default Projects;
