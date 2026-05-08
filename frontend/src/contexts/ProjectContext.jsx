import { createContext, useContext, useState, useCallback } from 'react';

const ProjectContext = createContext(null);

export function ProjectProvider({ children }) {
  const [points, setPoints] = useState([]);
  const [stations, setStations] = useState([]);
  const [projectData, setProjectData] = useState({
    codigoImovel: '',
    municipio: '',
    uf: '',
    proprietario: '',
    area: { area: 0, perimetro: 0 },
    summary: { vertexCount: 0 },
    points: []
  });

  const updatePoints = useCallback((newPoints) => {
    setPoints(newPoints);
    setProjectData(prev => ({
      ...prev,
      points: newPoints,
      summary: { ...prev.summary, vertexCount: newPoints.length }
    }));
  }, []);

  const clearProject = useCallback(() => {
    setPoints([]);
    setStations([]);
    setProjectData({
      codigoImovel: '',
      municipio: '',
      uf: '',
      proprietario: '',
      area: { area: 0, perimetro: 0 },
      summary: { vertexCount: 0 },
      points: []
    });
  }, []);

  const value = {
    points,
    setPoints: updatePoints,
    stations,
    setStations,
    projectData,
    setProjectData,
    clearProject
  };

  return (
    <ProjectContext.Provider value={value}>
      {children}
    </ProjectContext.Provider>
  );
}

export function useProject() {
  const context = useContext(ProjectContext);
  if (!context) {
    throw new Error('useProject must be used within a ProjectProvider');
  }
  return context;
}
