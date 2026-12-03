import { GoogleLogin } from '@react-oauth/google';
import { getGoogleClientId } from '../googleAuth';

interface GoogleSignInButtonProps {
  onCredential: (credential: string) => void;
  onError: () => void;
}

export function GoogleSignInButton({
  onCredential,
  onError,
}: GoogleSignInButtonProps) {
  if (!getGoogleClientId()) {
    return null;
  }

  return (
    <GoogleLogin
      onSuccess={(response) => {
        if (response.credential) {
          onCredential(response.credential);
        } else {
          onError();
        }
      }}
      onError={onError}
      text="continue_with"
      theme="filled_black"
      size="large"
      shape="rectangular"
    />
  );
}
