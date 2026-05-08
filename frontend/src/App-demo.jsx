import React from 'react';
import ReactDOM from 'react-dom/client';
import WebTOPOCompleteDemo from './components/WebTOPOCompleteDemo';

// Aplicação de demonstração do WebTOPO
function App() {
  return (
    <div style={{ height: '100vh', margin: 0, padding: 0 }}>
      <WebTOPOCompleteDemo />
    </div>
  );
}

// Renderiza a aplicação
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);

export default App;
