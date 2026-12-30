import { motion } from 'framer-motion';
import type { ProjectTypeOption } from '../data/projectTypesData';
import ProjectTypeCard from './ProjectTypeCard';

interface ProjectTypeGridProps {
  projects: ProjectTypeOption[];
  onSelect: (project: ProjectTypeOption) => void;
}

/** Responsive 2-column grid of large visually distinct EcoQuest project type cards. */
export default function ProjectTypeGrid({ projects, onSelect }: ProjectTypeGridProps) {
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      {projects.map((project, idx) => (
        <motion.div
          key={project.id}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, delay: idx * 0.06, ease: [0.22, 1, 0.36, 1] }}
        >
          <ProjectTypeCard project={project} onSelect={onSelect} />
        </motion.div>
      ))}
    </div>
  );
}
