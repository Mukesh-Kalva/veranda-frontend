import { AuthProvider } from '@/context/AuthContext';
import { AppRoutes } from '@/routes';
import '@/css/app.css';

function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}

export default App;
