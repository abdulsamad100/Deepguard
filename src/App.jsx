import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import ToastViewport from './components/ToastViewport.jsx';
import ScrollProgressBar from './components/ScrollProgressBar.jsx';
import TechCursor from './components/TechCursor.jsx';
import HomePage from './pages/HomePage.jsx';
import ProjectsPage from './pages/ProjectsPage.jsx';
import AboutPage from './pages/AboutPage.jsx';
import ContactPage from './pages/ContactPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import SignupPage from './pages/SignupPage.jsx';
import { ApiProvider } from './context/ApiContext.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import { NavigationProvider, useNavigation } from './context/NavigationContext.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { ProjectsProvider } from './context/ProjectsContext.jsx';

const PAGES = {
  '/': HomePage,
  '/projects': ProjectsPage,
  '/about': AboutPage,
  '/contact': ContactPage,
  '/login': LoginPage,
  '/signup': SignupPage,
};

function AppShell() {
  const { route } = useNavigation();
  const ActivePage = PAGES[route] ?? HomePage;
  const isWorkspace = route === '/projects';

  return (
    <div id="top" className={isWorkspace ? 'workspace-mode' : undefined}>
      {!isWorkspace && <ScrollProgressBar />}
      {!isWorkspace && <Navbar />}
      <main>
        <ActivePage />
      </main>
      {!isWorkspace && <Footer />}
      <ToastViewport />
      <TechCursor />
    </div>
  );
}

export default function App() {
  return (
    <ApiProvider>
      <ThemeProvider>
        <ToastProvider>
          <NavigationProvider>
            <AuthProvider>
              <ProjectsProvider>
                <AppShell />
              </ProjectsProvider>
            </AuthProvider>
          </NavigationProvider>
        </ToastProvider>
      </ThemeProvider>
    </ApiProvider>
  );
}
