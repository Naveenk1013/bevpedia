/*
  Code-split Data Loader for the Student Hub
  Uses Vite's import.meta.glob so each semester's notes load on demand
  instead of bundling all ~10 MB of study material into one chunk.
*/

import { universities } from './data/universities';
import { semesters } from './data/semesters';

const semesterModules = import.meta.glob('./data/sem_*.js');

export const fetchStudentIndex = async () => ({
  universities,
  semesters,
  subjects: [],
});

export const fetchSemesterData = async (semId) => {
  const loader = semesterModules[`./data/${semId}.js`];
  if (!loader) {
    return { universities, semesters, subjects: [] };
  }
  const mod = await loader();
  const varName = `subjects_${semId.replace(/[^a-zA-Z0-9_]/g, '_')}`;
  const subjects = mod[varName] || Object.values(mod).find(Array.isArray) || [];
  return { universities, semesters, subjects };
};

export const fetchUniversityData = async () => {
  const entries = await Promise.all(
    Object.values(semesterModules).map((loader) => loader())
  );
  const subjects = entries.flatMap((mod) => {
    const arr = Object.values(mod).find(Array.isArray);
    return arr || [];
  });
  return { universities, semesters, subjects };
};
