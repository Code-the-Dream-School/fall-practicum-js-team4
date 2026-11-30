import { BrowserRouter } from 'react-router';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { AppRoutes } from './AppRoutes';
import { AuthProvider } from './context/AuthProvider';
import { QueryProvider } from './app/QueryProvider';

const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim();

function App() {
  const app = (
    <AuthProvider>
      <QueryProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </QueryProvider>
    </AuthProvider>
  );

  return googleClientId ? (
    <GoogleOAuthProvider clientId={googleClientId}>{app}</GoogleOAuthProvider>
  ) : (
    app
  );
}

export default App;
