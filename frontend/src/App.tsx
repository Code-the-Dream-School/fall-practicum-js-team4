import { BrowserRouter } from 'react-router';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { AppRoutes } from './AppRoutes';
import { AuthProvider } from './context/AuthProvider';
import { QueryProvider } from './app/QueryProvider';

import { getGoogleClientId } from './features/user/googleAuth';

function App() {
  const googleClientId = getGoogleClientId();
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
    <GoogleOAuthProvider clientId={googleClientId} locale="en">
      {app}
    </GoogleOAuthProvider>
  ) : (
    app
  );
}

export default App;
