import { SpecProvider } from './context/SpecContext';
import { ThemeProvider } from './context/ThemeContext';
import { VersionProvider } from './context/VersionContext';
import { AppShell } from './components/layout/AppShell';
import { ApiDocs } from './components/endpoints/ApiDocs';

function App() {
  return (
    <ThemeProvider>
      <VersionProvider>
        <SpecProvider specUrl="/openapi.yaml">
          <AppShell>
            <ApiDocs />
          </AppShell>
        </SpecProvider>
      </VersionProvider>
    </ThemeProvider>
  );
}

export default App;
