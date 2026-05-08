import { useState } from 'react';
import { 
  LayoutDashboard, 
  FileText, 
  Database, 
  PenTool, 
  DownloadCloud, 
  FolderOpen,
  Settings,
  Bell,
  Calculator,
  ScrollText,
  Globe,
  Upload,
  Ruler,
  FileCheck,
  ChevronDown,
  ChevronRight,
  ArrowDown,
  Scale,
  Library,
  LayoutTemplate,
  Target
} from 'lucide-react';
import './App.css';

// Components
import Dashboard from './components/Dashboard';
import FileAnalyzer from './components/FileAnalyzer';
import DatabaseAnalyzer from './components/DatabaseAnalyzer';
import CADViewer from './components/CADViewer';
import DataExporter from './components/DataExporter';
import FileBrowser from './components/FileBrowser';
import PolygonalCalculator from './components/PolygonalCalculator';
import MemorialDescritivo from './components/MemorialDescritivo';
import CoordinateConverter from './components/CoordinateConverter';
import CollectorImport from './components/CollectorImport';
import MeasurementTools from './components/MeasurementTools';
import ProjectValidator from './components/ProjectValidator';
import NivelamentoCalculator from './components/NivelamentoCalculator';
import LegalWorkflow from './components/LegalWorkflow';
import SymbolLibrary from './components/SymbolLibrary';
import ABNTFrame from './components/ABNTFrame';
import AdvancedCADViewer from './components/AdvancedCADViewer';
import GPSMonograph from './components/GPSMonograph';
import { useProject } from './contexts/ProjectContext';

function App() {
  const { points, projectData } = useProject();
  const [currentView, setCurrentView] = useState('dashboard');
  const [expandedGroups, setExpandedGroups] = useState({ principal: true, calculo: true, documentos: true, cartografia: true, ferramentas: true });

  const toggleGroup = (group) => {
    setExpandedGroups(prev => ({ ...prev, [group]: !prev[group] }));
  };

  const navGroups = [
    {
      id: 'principal',
      label: 'Principal',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'browser', label: 'Explorador', icon: FolderOpen },
        { id: 'import', label: 'Importar Coletor', icon: Upload },
      ]
    },
    {
      id: 'calculo',
      label: 'Cálculos',
      items: [
        { id: 'poligonal', label: 'Poligonal', icon: Calculator },
        { id: 'nivelamento', label: 'Nivelamento', icon: ArrowDown },
        { id: 'coordenadas', label: 'Coordenadas', icon: Globe },
        { id: 'medicoes', label: 'Medições', icon: Ruler },
      ]
    },
    {
      id: 'documentos',
      label: 'Documentos',
      items: [
        { id: 'memorial', label: 'Memorial Descritivo', icon: ScrollText },
        { id: 'validador', label: 'Validador SIGEF', icon: FileCheck },
        { id: 'legal', label: 'Fluxo Legal', icon: Scale },
        { id: 'gps', label: 'Monografia GPS', icon: Target },
      ]
    },
    {
      id: 'cartografia',
      label: 'Cartografia',
      items: [
        { id: 'symbols', label: 'Símbolos ABNT', icon: Library },
        { id: 'frames', label: 'Molduras ABNT', icon: LayoutTemplate },
      ]
    },
    {
      id: 'ferramentas',
      label: 'Ferramentas',
      items: [
        { id: 'cad', label: 'CAD Avançado', icon: PenTool },
        { id: 'analyzer', label: 'Analisador', icon: FileText },
        { id: 'database', label: 'Banco de Dados', icon: Database },
        { id: 'export', label: 'Exportação', icon: DownloadCloud },
      ]
    }
  ];

  const renderContent = () => {
    switch (currentView) {
      case 'dashboard': return <Dashboard />;
      case 'browser': return <FileBrowser />;
      case 'import': return <CollectorImport />;
      case 'poligonal': return <PolygonalCalculator points={points} />;
      case 'nivelamento': return <NivelamentoCalculator />;
      case 'coordenadas': return <CoordinateConverter points={points} />;
      case 'medicoes': return <MeasurementTools points={points} />;
      case 'memorial': return <MemorialDescritivo projectData={projectData} />;
      case 'validador': return <ProjectValidator points={points} projectData={projectData} />;
      case 'legal': return <LegalWorkflow points={points} projectData={projectData} />;
      case 'gps': return <GPSMonograph />;
      case 'symbols': return <SymbolLibrary />;
      case 'frames': return <ABNTFrame />;
      case 'analyzer': return <FileAnalyzer />;
      case 'database': return <DatabaseAnalyzer />;
      case 'cad': return <AdvancedCADViewer points={points} />;
      case 'export': return <DataExporter points={points} />;
      default: return <Dashboard />;
    }
  };

  // Find current view label
  const currentLabel = navGroups.flatMap(g => g.items).find(i => i.id === currentView)?.label || 'Dashboard';

  return (
    <div className="app-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <div style={{ background: 'linear-gradient(135deg, var(--primary), var(--secondary))', padding: '0.5rem', borderRadius: '0.5rem' }}>
            <Globe color="white" size={24} />
          </div>
          <h2>WebTOPO <span className="text-gradient">Pro</span></h2>
        </div>
        
        <nav className="sidebar-nav">
          {navGroups.map(group => (
            <div key={group.id} style={{ marginBottom: '0.25rem' }}>
              <button
                onClick={() => toggleGroup(group.id)}
                style={{
                  display: 'flex', alignItems: 'center', gap: '0.5rem',
                  width: '100%', padding: '0.5rem 0.75rem', background: 'none',
                  border: 'none', color: 'var(--text-muted)', cursor: 'pointer',
                  fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase',
                  letterSpacing: '0.05em'
                }}
              >
                {expandedGroups[group.id] ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                {group.label}
              </button>
              {expandedGroups[group.id] && group.items.map(item => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    className={`nav-item ${currentView === item.id ? 'active' : ''}`}
                    onClick={() => setCurrentView(item.id)}
                  >
                    <Icon size={18} />
                    {item.label}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Versão */}
        <div style={{ padding: '1rem', borderTop: '1px solid var(--border-color)', marginTop: 'auto' }}>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textAlign: 'center' }}>
            WebTOPO Pro v3.0.0
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <header className="topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span style={{ fontSize: '1.1rem', fontWeight: 600 }}>{currentLabel}</span>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>— WebTOPO Pro</span>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent)', display: 'inline-block' }}></span>
              API Online
            </span>
            <button className="btn-outline" style={{ border: 'none', padding: '0.5rem' }}><Bell size={20} /></button>
            <button className="btn-outline" style={{ border: 'none', padding: '0.5rem' }}><Settings size={20} /></button>
          </div>
        </header>
        
        <div className="content-area animate-fade-in" key={currentView}>
          {renderContent()}
        </div>
      </main>
    </div>
  );
}

export default App;
