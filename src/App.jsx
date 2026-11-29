import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import HomePage from './pages/HomePage.jsx';
import AboutPage from './pages/AboutPage.jsx';
import ContactPage from './pages/ContactPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import SignupPage from './pages/SignupPage.jsx';
import { ApiProvider } from './context/ApiContext.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { NavigationProvider, useNavigation } from './context/NavigationContext.jsx';
import { AuthProvider } from './context/AuthContext.jsx';

const PAGES = {
  '/': HomePage,
  '/about': AboutPage,
  '/contact': ContactPage,
  '/login': LoginPage,
  '/signup': SignupPage,
};

function AppShell() {
  const { route } = useNavigation();
  const ActivePage = PAGES[route] ?? HomePage;

  return (
    <div id="top">
      <Navbar />
      <main>
        <ActivePage />
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <ApiProvider>
      <ThemeProvider>
        <NavigationProvider>
          <AuthProvider>
            <AppShell />
          </AuthProvider>
        </NavigationProvider>
      </ThemeProvider>
    </ApiProvider>
  );
}
